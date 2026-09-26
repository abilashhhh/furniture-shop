"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { PAYMENT_METHODS, shippingFor } from "@/lib/config";
import { db } from "@/lib/db";
import { fieldErrors, formValues, type ActionState } from "@/lib/form";
import { parseImages } from "@/lib/utils";

// ---------- Checkout ----------

const checkoutSchema = z.object({
  items: z
    .array(z.object({ productId: z.number().int().positive(), quantity: z.number().int().min(1).max(20) }))
    .min(1, "Your cart is empty")
    .max(50),
  fullName: z.string().trim().min(2, "Enter the recipient's name").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{9,15}$/, "Enter a valid phone number"),
  addressLine: z.string().trim().min(6, "Enter the full delivery address").max(300),
  city: z.string().trim().min(2, "Enter your city").max(60),
  state: z.string().trim().min(2, "Enter your state").max(60),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "PIN code should be 6 digits"),
  notes: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(PAYMENT_METHODS.map((m) => m.value) as [string, ...string[]]),
});

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutResult = { ok: true; orderId: number } | { ok?: false; error: string; fieldErrors?: Record<string, string> };

class CheckoutError extends Error {}

export async function placeOrder(input: CheckoutInput): Promise<CheckoutResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in to place your order." };

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Please check the highlighted details.", fieldErrors: fieldErrors(parsed.error) };
  }
  const { items, paymentMethod, notes, ...address } = parsed.data;

  // Merge duplicate lines
  const quantities = new Map<number, number>();
  for (const i of items) quantities.set(i.productId, (quantities.get(i.productId) ?? 0) + i.quantity);

  try {
    const order = await db.$transaction(async (tx) => {
      const products = await tx.product.findMany({ where: { id: { in: [...quantities.keys()] }, active: true } });
      const lines = [...quantities].map(([productId, quantity]) => {
        const product = products.find((p) => p.id === productId);
        if (!product) throw new CheckoutError("An item in your cart is no longer available. Please remove it and try again.");
        return { product, quantity };
      });

      for (const { product, quantity } of lines) {
        const updated = await tx.product.updateMany({
          where: { id: product.id, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (updated.count === 0) {
          throw new CheckoutError(
            product.stock > 0
              ? `Only ${product.stock} of "${product.name}" left in stock. Please update your cart.`
              : `"${product.name}" just sold out. Please remove it from your cart.`,
          );
        }
      }

      const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);
      const shippingFee = shippingFor(subtotal);

      return tx.order.create({
        data: {
          userId: user.id,
          paymentMethod,
          subtotal,
          shippingFee,
          total: subtotal + shippingFee,
          notes: notes || null,
          ...address,
          items: {
            create: lines.map(({ product, quantity }) => ({
              productId: product.id,
              name: product.name,
              image: parseImages(product.images)[0] ?? null,
              price: product.price,
              quantity,
            })),
          },
        },
      });
    });

    if (!user.phone) await db.user.update({ where: { id: user.id }, data: { phone: address.phone } });
    revalidatePath("/", "layout");
    return { ok: true, orderId: order.id };
  } catch (e) {
    if (e instanceof CheckoutError) return { error: e.message };
    throw e;
  }
}

/** Latest price & stock for items in a cart, so the cart can refresh stale data. */
export async function getCartProducts(ids: number[]) {
  const safeIds = ids.filter((id) => Number.isInteger(id) && id > 0).slice(0, 50);
  if (safeIds.length === 0) return [];
  const products = await db.product.findMany({
    where: { id: { in: safeIds } },
    select: { id: true, name: true, slug: true, price: true, stock: true, active: true, images: true },
  });
  return products.map(({ images, ...p }) => ({ ...p, image: parseImages(images)[0] ?? null }));
}

// ---------- Orders ----------

export async function cancelOrder(orderId: number): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in again." };

  const order = await db.order.findFirst({ where: { id: orderId, userId: user.id }, include: { items: true } });
  if (!order) return { error: "Order not found." };
  if (order.status !== "PENDING") return { error: "This order is already being processed. Please call us to make changes." };

  await db.$transaction([
    db.order.update({ where: { id: order.id }, data: { status: "CANCELLED" } }),
    ...order.items
      .filter((i) => i.productId)
      .map((i) => db.product.update({ where: { id: i.productId! }, data: { stock: { increment: i.quantity } } })),
  ]);
  revalidatePath("/account", "layout");
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Your order has been cancelled." };
}

// ---------- Wishlist ----------

export async function toggleWishlist(productId: number): Promise<{ wishlisted?: boolean; error?: "auth" | "not-found" }> {
  const user = await getCurrentUser();
  if (!user) return { error: "auth" };

  const key = { userId_productId: { userId: user.id, productId } };
  const existing = await db.wishlistItem.findUnique({ where: key });
  if (existing) {
    await db.wishlistItem.delete({ where: key });
  } else {
    const product = await db.product.findUnique({ where: { id: productId }, select: { id: true } });
    if (!product) return { error: "not-found" };
    await db.wishlistItem.create({ data: { userId: user.id, productId } });
  }
  revalidatePath("/wishlist");
  return { wishlisted: !existing };
}

// ---------- Enquiries ----------

const enquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  phone: z.string().trim().max(20).optional(),
  topic: z.string().trim().min(1).max(40),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters)").max(2000),
});

export async function submitEnquiry(_: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData, ["name", "email", "phone", "topic", "message"]);
  const parsed = enquirySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  await db.enquiry.create({ data: { ...parsed.data, phone: parsed.data.phone || null } });
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Thank you! We'll get back to you within one working day." };
}

// ---------- Profile ----------

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: z.string().trim().max(20).optional(),
});

export async function updateProfile(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in again." };
  const values = formValues(formData, ["name", "phone"]);
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  await db.user.update({ where: { id: user.id }, data: { name: parsed.data.name, phone: parsed.data.phone || null } });
  revalidatePath("/", "layout");
  return { ok: true, message: "Profile updated.", values };
}

const passwordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password"),
    next: z.string().min(8, "Use at least 8 characters").max(100),
    confirm: z.string(),
  })
  .refine((v) => v.next === v.confirm, { path: ["confirm"], message: "Passwords don't match" });

export async function changePassword(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in again." };
  const parsed = passwordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const record = await db.user.findUnique({ where: { id: user.id } });
  if (!record || !(await bcrypt.compare(parsed.data.current, record.password))) {
    return { fieldErrors: { current: "Current password is incorrect" } };
  }
  await db.user.update({ where: { id: user.id }, data: { password: await bcrypt.hash(parsed.data.next, 10) } });
  return { ok: true, message: "Password changed." };
}
