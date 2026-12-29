"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { GST_RATES, HSN_PATTERN } from "@/lib/billing/gst";
import { ORDER_STATUSES } from "@/lib/config";
import { db } from "@/lib/db";
import { fieldErrors, type ActionState } from "@/lib/form";
import { cancelAndRestock, recordStock } from "@/lib/stock";
import { parseImages, slugify } from "@/lib/utils";

function refresh() {
  revalidatePath("/", "layout");
}

async function uniqueSlug(base: string, table: "product" | "category", excludeId?: number) {
  const root = slugify(base) || "item";
  for (let n = 1; ; n++) {
    const slug = n === 1 ? root : `${root}-${n}`;
    const found =
      table === "product"
        ? await db.product.findUnique({ where: { slug }, select: { id: true } })
        : await db.category.findUnique({ where: { slug }, select: { id: true } });
    if (!found || found.id === excludeId) return slug;
  }
}

const imageUrl = z.string().refine((v) => v.startsWith("/") || /^https:\/\//.test(v), "Invalid image URL");
const optionalText = (max: number) => z.string().trim().max(max).optional().transform((v) => v || null);

// ---------- Products ----------

const productSchema = z
  .object({
    name: z.string().trim().min(2, "Enter a product name").max(120),
    slug: z.string().trim().max(80).optional(),
    description: z.string().trim().min(10, "Add a short description (10+ characters)").max(5000),
    categoryId: z.coerce.number().int().positive("Choose a category"),
    material: z.string().trim().min(2, "Choose or type a material").max(60),
    finish: optionalText(80),
    dimensions: optionalText(120),
    warranty: optionalText(60),
    price: z.coerce.number({ invalid_type_error: "Enter a price" }).int("Use whole rupees").min(1, "Enter a price"),
    comparePrice: z
      .union([z.literal(""), z.coerce.number().int("Use whole rupees").min(0)])
      .optional()
      .transform((v) => (v === "" || v === undefined || v === 0 ? null : v)),
    stock: z.coerce.number().int("Use a whole number").min(0, "Stock can't be negative"),
    hsnCode: optionalText(8).refine((v) => v === null || HSN_PATTERN.test(v), "Use 4, 6 or 8 digits"),
    gstRate: z.coerce.number().refine((v) => (GST_RATES as readonly number[]).includes(v), "Choose a GST rate"),
    images: z
      .string()
      .transform((v) => parseImages(v))
      .pipe(z.array(imageUrl).max(10, "Up to 10 images")),
    modelUrl: z
      .string()
      .trim()
      .optional()
      .transform((v) => v || null)
      .refine((v) => v === null || /^\/(models|uploads)\/[\w.-]+\.glb$/.test(v), "Upload a .glb file"),
    featured: z.boolean(),
    active: z.boolean(),
  })
  .refine((v) => v.comparePrice === null || v.comparePrice > v.price, {
    path: ["comparePrice"],
    message: "Compare-at price should be higher than the price",
  });

export async function saveProduct(_: ActionState, formData: FormData): Promise<ActionState> {
  const me = await requireAdmin();
  const id = Number(formData.get("id")) || undefined;
  const parsed = productSchema.safeParse({
    ...Object.fromEntries(formData),
    featured: formData.get("featured") === "on",
    active: formData.get("active") === "on",
  });
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };

  const { images, slug: requestedSlug, ...data } = parsed.data;
  const category = await db.category.findUnique({ where: { id: data.categoryId }, select: { id: true } });
  if (!category) return { fieldErrors: { categoryId: "Choose a category" } };

  const slug = await uniqueSlug(requestedSlug || data.name, "product", id);
  const payload = { ...data, slug, images: JSON.stringify(images) };

  await db.$transaction(async (tx) => {
    const before = id ? await tx.product.findUniqueOrThrow({ where: { id }, select: { stock: true } }) : null;
    const saved = id ? await tx.product.update({ where: { id }, data: payload }) : await tx.product.create({ data: payload });
    await recordStock(tx, [{ productId: saved.id, productName: saved.name, change: saved.stock - (before?.stock ?? 0) }], {
      reason: "CORRECTION",
      createdByName: me.name,
    });
  });
  refresh();
  return { ok: true, message: id ? "Product updated" : "Product created" };
}

export async function deleteProduct(id: number): Promise<ActionState> {
  await requireAdmin();
  await db.product.delete({ where: { id } });
  refresh();
  return { ok: true, message: "Product deleted" };
}

export async function toggleProductFlag(id: number, flag: "active" | "featured"): Promise<ActionState> {
  await requireAdmin();
  const product = await db.product.findUnique({ where: { id }, select: { active: true, featured: true } });
  if (!product) return { error: "Product not found" };
  await db.product.update({ where: { id }, data: { [flag]: !product[flag] } });
  refresh();
  return { ok: true };
}

// ---------- Categories ----------

const categorySchema = z.object({
  name: z.string().trim().min(2, "Enter a name").max(60),
  description: optionalText(300),
  image: z
    .string()
    .trim()
    .optional()
    .transform((v) => v || null)
    .pipe(imageUrl.nullable()),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export async function saveCategory(_: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(formData.get("id")) || undefined;
  const parsed = categorySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const slug = await uniqueSlug(parsed.data.name, "category", id);
  if (id) {
    await db.category.update({ where: { id }, data: { ...parsed.data, slug } });
  } else {
    await db.category.create({ data: { ...parsed.data, slug } });
  }
  refresh();
  return { ok: true, message: id ? "Category updated" : "Category created" };
}

export async function deleteCategory(id: number): Promise<ActionState> {
  await requireAdmin();
  const count = await db.product.count({ where: { categoryId: id } });
  if (count > 0) return { error: `Move or delete its ${count} product${count === 1 ? "" : "s"} first.` };
  await db.category.delete({ where: { id } });
  refresh();
  return { ok: true, message: "Category deleted" };
}

// ---------- Orders ----------

export async function updateOrderStatus(orderId: number, status: string): Promise<ActionState> {
  const me = await requireAdmin();
  if (!ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])) return { error: "Unknown status" };

  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) return { error: "Order not found" };
  if (order.status === status) return { ok: true };
  if (order.status === "CANCELLED") return { error: "Cancelled orders can't be reopened. Ask the customer to order again." };

  // Cancelling returns the items to stock
  if (status === "CANCELLED") {
    await db.$transaction((tx) => cancelAndRestock(tx, order, me.name));
  } else {
    await db.order.update({ where: { id: orderId }, data: { status } });
  }
  refresh();
  return { ok: true, message: `Order marked as ${status.toLowerCase()}` };
}

// ---------- Enquiries ----------

export async function setEnquiryStatus(id: number, status: "NEW" | "RESOLVED"): Promise<ActionState> {
  await requireAdmin();
  await db.enquiry.update({ where: { id }, data: { status } });
  refresh();
  return { ok: true };
}

export async function deleteEnquiry(id: number): Promise<ActionState> {
  await requireAdmin();
  await db.enquiry.delete({ where: { id } });
  refresh();
  return { ok: true, message: "Enquiry deleted" };
}

// ---------- Customers ----------

export async function setUserRole(userId: number, role: "ADMIN" | "CUSTOMER"): Promise<ActionState> {
  const me = await requireAdmin();
  if (me.id === userId) return { error: "You can't change your own role." };
  await db.user.update({ where: { id: userId }, data: { role } });
  refresh();
  return { ok: true, message: role === "ADMIN" ? "User is now an admin" : "Admin access removed" };
}
