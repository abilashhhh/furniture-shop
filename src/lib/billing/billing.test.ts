import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, beforeEach, describe, test } from "node:test";
import { createDb } from "../db";
import { amountInWords, calculateBill, financialYear, invoiceNumber, isValidGstin, toPaise } from "./gst";
import { BillingError, addPayment, issueInvoice, voidPayment, type InvoiceInput } from "./invoices";

const KERALA_GSTIN = "32AAAAA0000A1ZB";

describe("GST arithmetic", () => {
  test("splits an 18% inclusive price into equal CGST and SGST", () => {
    const bill = calculateBill([{ quantity: 1, unitPaise: 48_500_00, gstRate: 18 }], 0, false);
    assert.equal(bill.taxablePaise, 41_101_70);
    assert.equal(bill.cgstPaise, 3_699_15);
    assert.equal(bill.sgstPaise, 3_699_15);
    assert.equal(bill.igstPaise, 0);
    assert.equal(bill.totalPaise, 48_500_00);
  });

  test("uses IGST alone for another state", () => {
    const bill = calculateBill([{ quantity: 2, unitPaise: 11_800_00, gstRate: 18 }], 0, true);
    assert.deepEqual([bill.taxablePaise, bill.cgstPaise, bill.sgstPaise, bill.igstPaise], [20_000_00, 0, 0, 3_600_00]);
  });

  test("handles 5% and untaxed lines on one bill", () => {
    const bill = calculateBill(
      [
        { quantity: 1, unitPaise: 1_050_00, gstRate: 5 },
        { quantity: 1, unitPaise: 500_00, gstRate: 0 },
      ],
      0,
      false,
    );
    assert.equal(bill.taxablePaise, 1_500_00);
    assert.equal(bill.cgstPaise, 25_00);
  });

  test("parts always add up, whatever the prices and discount", () => {
    for (let i = 1; i < 3000; i++) {
      const lines = [
        { quantity: (i % 4) + 1, unitPaise: i * 137 + 1, gstRate: 18 },
        { quantity: 1, unitPaise: i * 91 + 3, gstRate: 5 },
        { quantity: 3, unitPaise: i * 13 + 7, gstRate: 0 },
      ];
      const discount = (i * 29) % 5000 < 700 ? (i * 29) % 300 : 0;
      for (const interState of [true, false]) {
        const b = calculateBill(lines, discount, interState);
        assert.equal(b.lines.reduce((s, l) => s + l.discountPaise, 0), discount);
        assert.ok(b.lines.every((l) => l.discountPaise >= 0 && l.taxablePaise >= 0));
        assert.equal(b.cgstPaise, b.sgstPaise);
        assert.equal(b.taxablePaise + b.cgstPaise + b.sgstPaise + b.igstPaise + b.roundOffPaise, b.totalPaise);
        assert.equal(b.totalPaise % 100, 0);
        assert.ok(Math.abs(b.roundOffPaise) <= 50);
      }
    }
  });
});

test("checks GSTINs", () => {
  assert.ok(isValidGstin(KERALA_GSTIN));
  assert.ok(isValidGstin("27AAPFU0939F1ZV"));
  assert.ok(!isValidGstin("27AAPFU0939F1ZW"), "wrong check character");
  assert.ok(!isValidGstin("99AAPFU0939F1ZV"), "unknown state");
});

test("the financial year turns over at midnight on 1 April in India", () => {
  assert.equal(financialYear(new Date("2027-03-31T18:29:59Z")), "26-27");
  assert.equal(financialYear(new Date("2027-03-31T18:30:00Z")), "27-28");
  assert.equal(financialYear(new Date("2026-12-29T00:00:00Z")), "26-27");
  assert.equal(invoiceNumber("MEAC", "26-27", 1).length, 16);
});

test("reads and writes rupees", () => {
  assert.equal(toPaise("48,500"), 48_500_00);
  assert.equal(toPaise("99.5"), 99_50);
  assert.equal(toPaise("-5"), null);
  assert.equal(toPaise("1.234"), null);
  assert.equal(amountInWords(1_48_519_00), "Rupees One Lakh Forty Eight Thousand Five Hundred Nineteen Only");
  assert.equal(amountInWords(2_00_00_000_00), "Rupees Two Crore Only");
});

describe("issuing bills", () => {
  const dir = mkdtempSync(join(tmpdir(), "billing-test-"));
  const url = `file:${join(dir, "test.db")}`;
  const db = createDb(url);
  const staff = { id: 1, name: "Asha" };
  let productId: number;

  before(() => {
    execFileSync("npx", ["prisma", "db", "push", "--skip-generate"], { env: { ...process.env, DATABASE_URL: url }, stdio: "pipe" });
  });
  after(async () => {
    await db.$disconnect();
    rmSync(dir, { recursive: true });
  });
  beforeEach(async () => {
    await db.stockMovement.deleteMany();
    await db.invoicePayment.deleteMany();
    await db.invoiceLine.deleteMany();
    await db.invoice.deleteMany();
    await db.invoiceCounter.deleteMany();
    await db.billingCustomer.deleteMany();
    await db.product.deleteMany();
    await db.category.deleteMany();
    await db.businessSettings.deleteMany();
    await db.businessSettings.create({
      data: { legalName: "Test Shop", gstin: KERALA_GSTIN, stateCode: "32", address: "Kottayam" },
    });
    const category = await db.category.create({ data: { name: "Beds", slug: "beds" } });
    const product = await db.product.create({
      data: { name: "Teak bed", slug: "teak-bed", description: "", price: 20000, stock: 5, material: "Teak", categoryId: category.id, hsnCode: "9403" },
    });
    productId = product.id;
  });

  const bill = (changes: Partial<InvoiceInput> = {}): InvoiceInput => ({
    requestId: randomUUID(),
    buyer: { customerId: null },
    delivery: {},
    lines: [{ productId, description: "Teak bed", hsnCode: "9403", gstRate: 18, quantity: 1, unitPaise: 20_000_00 }],
    deliveryChargePaise: 0,
    discountPaise: 0,
    payments: [],
    ...changes,
  });
  const custom = (unitPaise: number) => [
    { productId: null, description: "Custom table", hsnCode: "9403", gstRate: 18, quantity: 1, unitPaise },
  ];
  const load = (id: number) => db.invoice.findUniqueOrThrow({ where: { id }, include: { lines: true, payments: true, movements: true } });

  test("a walk-in cash sale takes stock and logs it", async () => {
    const { id } = await issueInvoice(db, bill({ payments: [{ amountPaise: 20_000_00, mode: "CASH" }] }), staff, new Date("2026-12-29T10:00:00Z"));
    const invoice = await load(id);
    assert.equal(invoice.number, "MF/26-27/00001");
    assert.equal(invoice.paidPaise, invoice.totalPaise);
    assert.equal(invoice.customerId, null);
    assert.equal(invoice.movements[0].change, -1);
    assert.equal((await db.product.findUniqueOrThrow({ where: { id: productId } })).stock, 4);
  });

  test("bills issued together get different, unbroken numbers", async () => {
    const results = await Promise.all(Array.from({ length: 5 }, () => issueInvoice(db, bill(), staff)));
    const rows = await db.invoice.findMany({ where: { id: { in: results.map((r) => r.id) } } });
    assert.deepEqual(rows.map((r) => r.sequence).sort(), [1, 2, 3, 4, 5]);
    assert.equal((await db.product.findUniqueOrThrow({ where: { id: productId } })).stock, 0);
  });

  test("a failed bill uses no number and no stock", async () => {
    const lines = [...bill().lines, { ...bill().lines[0], quantity: 5 }];
    await assert.rejects(issueInvoice(db, bill({ lines, discountPaise: 90_000_00 }), staff), /left in stock/);
    assert.equal((await db.product.findUniqueOrThrow({ where: { id: productId } })).stock, 5);
    const { id } = await issueInvoice(db, bill(), staff);
    assert.equal((await load(id)).sequence, 1);
  });

  test("submitting the same bill twice makes one bill", async () => {
    const input = bill();
    const first = await issueInvoice(db, input, staff);
    const second = await issueInvoice(db, input, staff);
    assert.equal(first.id, second.id);
    assert.equal(await db.invoice.count(), 1);
  });

  test("numbering restarts in a new financial year", async () => {
    await issueInvoice(db, bill(), staff, new Date("2027-03-31T10:00:00Z"));
    const { id } = await issueInvoice(db, bill(), staff, new Date("2027-04-01T10:00:00Z"));
    assert.equal((await load(id)).number, "MF/27-28/00001");
  });

  test("₹50,000 before tax needs the buyer's details", async () => {
    await assert.rejects(issueInvoice(db, bill({ lines: custom(59_000_00) }), staff), /name, address and state/);
    await issueInvoice(db, bill({ lines: custom(58_999_00) }), staff);
    const buyer = { customerId: null, name: "Anu", address: "Kochi", stateCode: "32" };
    await issueInvoice(db, bill({ lines: custom(59_000_00), buyer }), staff);
  });

  test("the delivery state decides between CGST with SGST and IGST", async () => {
    const buyer = { customerId: null, name: "Anu", address: "Kochi", stateCode: "32" };
    const local = await load((await issueInvoice(db, bill({ buyer }), staff)).id);
    assert.equal(local.interState, false);
    const away = await load((await issueInvoice(db, bill({ buyer, delivery: { address: "Coimbatore", stateCode: "33" } }), staff)).id);
    assert.equal(away.placeOfSupply, "33");
    assert.ok(away.igstPaise > 0 && away.cgstPaise === 0);
  });

  test("a business buyer needs a GSTIN that matches its state", async () => {
    const buyer = { customerId: null, name: "Hotel", address: "Pune", gstin: "27AAPFU0939F1ZV", stateCode: "32" };
    await assert.rejects(issueInvoice(db, bill({ buyer }), staff), /Maharashtra/);
    const invoice = await load((await issueInvoice(db, bill({ buyer: { ...buyer, stateCode: "27" } }), staff)).id);
    assert.ok(invoice.interState);
  });

  test("delivery is a line at the main item's rate", async () => {
    const invoice = await load((await issueInvoice(db, bill({ deliveryChargePaise: 1_180_00 }), staff)).id);
    const line = invoice.lines.find((l) => l.description === "Delivery charge");
    assert.equal(line?.taxablePaise, 1_000_00);
    assert.equal(invoice.totalPaise, 21_180_00);
  });

  test("a returning customer is reused", async () => {
    const buyer = { customerId: null, name: "Anu", phone: "9000011111" };
    const first = await load((await issueInvoice(db, bill({ buyer }), staff)).id);
    const second = await load((await issueInvoice(db, bill({ buyer }), staff)).id);
    assert.equal(first.customerId, second.customerId);
    assert.equal(await db.billingCustomer.count(), 1);
  });

  test("payments can't exceed the balance, and a voided one frees it", async () => {
    const { id } = await issueInvoice(db, bill(), staff);
    await addPayment(db, id, { amountPaise: 15_000_00, mode: "UPI", reference: "123" }, staff);
    await assert.rejects(addPayment(db, id, { amountPaise: 5_001_00, mode: "CASH" }, staff), BillingError);
    let invoice = await load(id);
    assert.equal(invoice.paidPaise, 15_000_00);
    assert.equal(invoice.payments.length, 1);
    await voidPayment(db, invoice.payments[0].id, staff);
    await assert.rejects(voidPayment(db, invoice.payments[0].id, staff), /already/);
    invoice = await load(id);
    assert.equal(invoice.paidPaise, 0);
  });

  test("₹2 lakh in cash for one sale is refused", async () => {
    const buyer = { customerId: null, name: "Anu", address: "Kochi", stateCode: "32" };
    const { id } = await issueInvoice(db, bill({ buyer, lines: custom(3_00_000_00), payments: [{ amountPaise: 1_50_000_00, mode: "CASH" }] }), staff);
    await assert.rejects(addPayment(db, id, { amountPaise: 50_000_00, mode: "CASH" }, staff), /2 lakh/);
    await addPayment(db, id, { amountPaise: 1_50_000_00, mode: "BANK" }, staff);
  });

  test("later settings changes don't alter an issued bill", async () => {
    const { id } = await issueInvoice(db, bill(), staff);
    await db.businessSettings.update({ where: { id: 1 }, data: { legalName: "New name" } });
    assert.equal(JSON.parse((await load(id)).seller).legalName, "Test Shop");
  });
});
