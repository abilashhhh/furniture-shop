"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { GST_RATES, GST_STATES, HSN_PATTERN, isValidGstin } from "@/lib/billing/gst";
import { BillingError, addPayment, issueInvoice, voidPayment, type InvoiceInput } from "@/lib/billing/invoices";
import { db } from "@/lib/db";
import { fieldErrors, type ActionState } from "@/lib/form";

/** Turns a problem the staff can fix into a message, and lets anything unexpected through. */
async function attempt<T>(work: () => Promise<T>): Promise<{ ok: true; value: T } | { ok: false; error: string }> {
  try {
    return { ok: true, value: await work() };
  } catch (e) {
    if (e instanceof BillingError) return { ok: false, error: e.message };
    throw e;
  }
}

const optionalText = (max: number) => z.string().trim().max(max).optional().transform((v) => v || null);

const settingsSchema = z.object({
  legalName: z.string().trim().min(2, "Enter the name on the GST certificate").max(120),
  gstin: z.string().trim().toUpperCase().refine(isValidGstin, "That GSTIN isn't valid. Check it for typing mistakes."),
  address: z.string().trim().min(6, "Enter the full address").max(300),
  phone: optionalText(30),
  email: optionalText(120),
  bankName: optionalText(80),
  bankAccount: optionalText(30),
  bankIfsc: optionalText(11).transform((v) => v?.toUpperCase() ?? null),
  upiId: optionalText(80),
  invoicePrefix: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{1,4}$/, "Use 1 to 4 letters or numbers"),
  terms: optionalText(800),
});

export async function saveBusinessSettings(_: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };

  const data = { ...parsed.data, stateCode: parsed.data.gstin.slice(0, 2) };
  await db.businessSettings.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data });
  revalidatePath("/admin/billing", "layout");
  return { ok: true, message: `Settings saved. GST state: ${GST_STATES[data.stateCode]}` };
}

/** Fills in the HSN code and rate for a category's products that have no HSN code yet. */
export async function setCategoryHsn(categoryId: number, hsnCode: string, gstRate: number): Promise<ActionState> {
  await requireAdmin();
  if (!HSN_PATTERN.test(hsnCode)) return { error: "Use an HSN code of 4, 6 or 8 digits." };
  if (!(GST_RATES as readonly number[]).includes(gstRate)) return { error: "Choose a GST rate." };
  const { count } = await db.product.updateMany({ where: { categoryId, hsnCode: null }, data: { hsnCode, gstRate } });
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Updated ${count} ${count === 1 ? "product" : "products"}` };
}

export async function createInvoice(input: InvoiceInput): Promise<{ ok: true; id: number } | { ok: false; error: string }> {
  const me = await requireAdmin();
  const result = await attempt(() => issueInvoice(db, input, me));
  if (!result.ok) return result;
  // Stock has changed, so the store pages need refreshing too
  revalidatePath("/", "layout");
  return { ok: true, id: result.value.id };
}

export async function recordPayment(
  invoiceId: number,
  payment: { amountPaise: number; mode: string; reference?: string },
): Promise<ActionState> {
  const me = await requireAdmin();
  const result = await attempt(() => addPayment(db, invoiceId, payment, me));
  if (!result.ok) return { error: result.error };
  revalidatePath("/admin/billing", "layout");
  return { ok: true, message: "Payment recorded" };
}

export async function cancelPayment(paymentId: number): Promise<ActionState> {
  const me = await requireAdmin();
  const result = await attempt(() => voidPayment(db, paymentId, me));
  if (!result.ok) return { error: result.error };
  revalidatePath("/admin/billing", "layout");
  return { ok: true, message: "Payment voided" };
}

export async function saveEwayBill(invoiceId: number, value: string): Promise<ActionState> {
  await requireAdmin();
  const ewayBillNo = value.replace(/\s/g, "");
  if (ewayBillNo && !/^\d{12}$/.test(ewayBillNo)) return { error: "An e-way bill number has 12 digits." };
  await db.invoice.update({ where: { id: invoiceId }, data: { ewayBillNo: ewayBillNo || null } });
  revalidatePath("/admin/billing", "layout");
  return { ok: true, message: ewayBillNo ? "E-way bill number saved" : "E-way bill number removed" };
}
