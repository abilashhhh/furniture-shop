import type { BusinessSettings, Prisma, PrismaClient } from "@prisma/client";
import { z } from "zod";
import {
  BUYER_DETAILS_FROM_PAISE,
  CASH_LIMIT_PAISE,
  GST_RATES,
  GST_STATES,
  HSN_PATTERN,
  PAYMENT_MODES,
  calculateBill,
  financialYear,
  formatPaise,
  invoiceNumber,
  isValidGstin,
  withDeliveryLine,
} from "./gst";

/** A problem the person at the counter can fix. Its message is shown to them. */
export class BillingError extends Error {}

export type Staff = { id: number; name: string };

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || null);
const stateCode = z
  .string()
  .optional()
  .transform((v) => v || null)
  .refine((v) => v === null || v in GST_STATES, "Choose a state from the list");
const paise = z.number().int().min(0).max(1_00_00_000_00, "One amount can be at most ₹1 crore");

export const paymentSchema = z.object({
  amountPaise: paise.min(1, "Enter the amount received"),
  mode: z.enum(PAYMENT_MODES.map((m) => m.value) as [string, ...string[]]),
  reference: optional(60),
});

export const invoiceSchema = z.object({
  requestId: z.string().uuid(),
  buyer: z.object({
    customerId: z.number().int().positive().nullable(),
    name: optional(120),
    phone: optional(20),
    gstin: z
      .string()
      .trim()
      .toUpperCase()
      .optional()
      .transform((v) => v || null)
      .refine((v) => v === null || isValidGstin(v), "That GSTIN isn't valid. Check it for typing mistakes."),
    address: optional(300),
    stateCode,
  }),
  delivery: z.object({ address: optional(300), stateCode }),
  lines: z
    .array(
      z.object({
        productId: z.number().int().positive().nullable(),
        description: z.string().trim().min(2, "Describe every item on the bill").max(200),
        hsnCode: z.string().trim().regex(HSN_PATTERN, "Every item needs an HSN code of 4, 6 or 8 digits"),
        gstRate: z.number().refine((v) => (GST_RATES as readonly number[]).includes(v), "Choose a GST rate"),
        quantity: z.number().int().min(1, "Quantity must be at least 1").max(999, "Quantity can be at most 999"),
        unitPaise: paise.min(1, "Every item needs a price"),
      }),
    )
    .min(1, "Add at least one item")
    .max(50),
  deliveryChargePaise: paise,
  discountPaise: paise,
  payments: z.array(paymentSchema).max(5),
  notes: optional(500),
});

export type InvoiceInput = z.input<typeof invoiceSchema>;

type Line = z.output<typeof invoiceSchema>["lines"][number];

export async function issueInvoice(db: PrismaClient, raw: InvoiceInput, staff: Staff, now = new Date()) {
  const parsed = invoiceSchema.safeParse(raw);
  if (!parsed.success) throw new BillingError(parsed.error.issues[0].message);
  const input = parsed.data;

  const repeat = await db.invoice.findUnique({ where: { requestId: input.requestId }, select: { id: true } });
  if (repeat) return repeat;

  const settings = await db.businessSettings.findUnique({ where: { id: 1 } });
  if (!settings) throw new BillingError("Fill in the business settings before making a bill.");

  const { buyer, delivery } = input;
  if (buyer.gstin) {
    if (!buyer.name || !buyer.address) throw new BillingError("A bill to a GST-registered business needs its name and address.");
    if (buyer.stateCode && buyer.stateCode !== buyer.gstin.slice(0, 2)) {
      throw new BillingError(`This GSTIN belongs to ${GST_STATES[buyer.gstin.slice(0, 2)]}. Correct the state or the GSTIN.`);
    }
    buyer.stateCode = buyer.gstin.slice(0, 2);
  }
  if (buyer.address && !buyer.stateCode) throw new BillingError("Choose the state for the customer's address.");
  if (delivery.address && !delivery.stateCode) throw new BillingError("Choose the state for the delivery address.");

  // GST follows where the goods end up: the delivery address, else the buyer's address, else the showroom
  const placeOfSupply = (delivery.address && delivery.stateCode) || (buyer.address && buyer.stateCode) || settings.stateCode;
  const interState = placeOfSupply !== settings.stateCode;

  const lines: Line[] = [...input.lines, ...withDeliveryLine(input.lines, input.deliveryChargePaise)];
  const gross = lines.reduce((s, l) => s + l.quantity * l.unitPaise, 0);
  if (input.discountPaise >= gross) throw new BillingError("The discount must be less than the bill total.");
  const amounts = calculateBill(lines, input.discountPaise, interState);

  if (!buyer.gstin && amounts.taxablePaise >= BUYER_DETAILS_FROM_PAISE && !(buyer.name && buyer.address)) {
    throw new BillingError("GST rules require the customer's name, address and state on a bill of ₹50,000 or more before tax.");
  }

  checkPayments(input.payments, amounts.totalPaise, []);
  const paidPaise = input.payments.reduce((s, p) => s + p.amountPaise, 0);

  return db.$transaction(async (tx) => {
    const year = financialYear(now);
    // First write in the transaction: it holds off any other bill until this one is finished,
    // so numbers never repeat, and a failed bill gives its number back.
    const counter = await tx.invoiceCounter.upsert({
      where: { financialYear: year },
      create: { financialYear: year, last: 1 },
      update: { last: { increment: 1 } },
    });

    for (const line of input.lines) {
      if (!line.productId) continue;
      const updated = await tx.product.updateMany({
        where: { id: line.productId, stock: { gte: line.quantity } },
        data: { stock: { decrement: line.quantity } },
      });
      if (updated.count === 0) {
        const product = await tx.product.findUnique({ where: { id: line.productId }, select: { stock: true } });
        throw new BillingError(
          product
            ? `Only ${product.stock} of ${line.description} left in stock.`
            : `${line.description} is no longer in the product list. Add it as a custom item.`,
        );
      }
    }

    const customerId = await saveCustomer(tx, buyer);
    return tx.invoice.create({
      data: {
        requestId: input.requestId,
        number: invoiceNumber(settings.invoicePrefix, year, counter.last),
        financialYear: year,
        sequence: counter.last,
        issuedAt: now,
        seller: JSON.stringify(sellerCopy(settings)),
        customerId,
        buyerName: buyer.name,
        buyerPhone: buyer.phone,
        buyerGstin: buyer.gstin,
        buyerAddress: buyer.address,
        buyerStateCode: buyer.stateCode,
        deliveryAddress: delivery.address,
        placeOfSupply,
        interState,
        discountPaise: amounts.discountPaise,
        taxablePaise: amounts.taxablePaise,
        cgstPaise: amounts.cgstPaise,
        sgstPaise: amounts.sgstPaise,
        igstPaise: amounts.igstPaise,
        roundOffPaise: amounts.roundOffPaise,
        totalPaise: amounts.totalPaise,
        paidPaise,
        notes: input.notes,
        createdById: staff.id,
        createdByName: staff.name,
        lines: { create: lines.map((line, i) => ({ ...line, ...amounts.lines[i] })) },
        payments: { create: input.payments.map((p) => ({ ...p, receivedAt: now, createdByName: staff.name })) },
        movements: {
          create: input.lines
            .filter((l) => l.productId)
            .map((l) => ({
              productId: l.productId,
              productName: l.description,
              change: -l.quantity,
              reason: "SHOWROOM_SALE",
              createdByName: staff.name,
            })),
        },
      },
      select: { id: true },
    });
  });
}

async function saveCustomer(tx: Prisma.TransactionClient, buyer: z.output<typeof invoiceSchema>["buyer"]) {
  const { customerId, name, ...details } = buyer;
  if (!name) return null;
  const existing = customerId
    ? await tx.billingCustomer.findUnique({ where: { id: customerId } })
    : details.phone
      ? await tx.billingCustomer.findFirst({ where: { phone: details.phone, name } })
      : null;
  if (!existing) return (await tx.billingCustomer.create({ data: { name, ...details } })).id;

  // Keep saved details that were left blank on this bill
  const filled = Object.fromEntries(Object.entries(details).filter(([, v]) => v !== null));
  await tx.billingCustomer.update({ where: { id: existing.id }, data: { name, ...filled } });
  return existing.id;
}

type Received = { amountPaise: number; mode: string };

function checkPayments(incoming: Received[], duePaise: number, earlier: Received[]) {
  if (incoming.reduce((s, p) => s + p.amountPaise, 0) > duePaise) {
    throw new BillingError(`That is more than the ${formatPaise(duePaise)} due.`);
  }
  const cash = [...earlier, ...incoming].filter((p) => p.mode === "CASH").reduce((s, p) => s + p.amountPaise, 0);
  if (incoming.some((p) => p.mode === "CASH") && cash >= CASH_LIMIT_PAISE) {
    throw new BillingError("Income tax rules don't allow ₹2 lakh or more in cash for one sale. Take the rest by UPI, card or bank transfer.");
  }
}

export async function addPayment(db: PrismaClient, invoiceId: number, raw: z.input<typeof paymentSchema>, staff: Staff) {
  const parsed = paymentSchema.safeParse(raw);
  if (!parsed.success) throw new BillingError(parsed.error.issues[0].message);
  const payment = parsed.data;

  await db.$transaction(async (tx) => {
    // Update first, so two payments saved together can't both pass the balance check
    const invoice = await tx.invoice.update({
      where: { id: invoiceId },
      data: { paidPaise: { increment: payment.amountPaise } },
      include: { payments: { where: { voidedAt: null } } },
    });
    checkPayments([payment], invoice.totalPaise - (invoice.paidPaise - payment.amountPaise), invoice.payments);
    await tx.invoicePayment.create({ data: { invoiceId, ...payment, createdByName: staff.name } });
  });
}

export async function voidPayment(db: PrismaClient, paymentId: number, staff: Staff) {
  await db.$transaction(async (tx) => {
    const voided = await tx.invoicePayment.updateMany({
      where: { id: paymentId, voidedAt: null },
      data: { voidedAt: new Date(), voidedByName: staff.name },
    });
    if (voided.count === 0) throw new BillingError("This payment has already been voided.");
    const payment = await tx.invoicePayment.findUniqueOrThrow({ where: { id: paymentId } });
    await tx.invoice.update({ where: { id: payment.invoiceId }, data: { paidPaise: { decrement: payment.amountPaise } } });
  });
}

export type Seller = Omit<BusinessSettings, "id" | "updatedAt" | "invoicePrefix">;

function sellerCopy({ id: _id, updatedAt: _updatedAt, invoicePrefix: _prefix, ...seller }: BusinessSettings): Seller {
  return seller;
}
