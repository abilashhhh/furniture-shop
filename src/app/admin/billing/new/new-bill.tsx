"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { LoaderCircle, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { createInvoice } from "@/actions/billing";
import { MobileActionBar } from "@/components/mobile-action-bar";
import { Field } from "@/components/ui/field";
import { BUYER_DETAILS_FROM_PAISE, GST_RATES, GST_STATES, PAYMENT_MODES, calculateBill, formatPaise, toPaise, withDeliveryLine } from "@/lib/billing/gst";
import { formatPrice } from "@/lib/utils";
import { Picker } from "./picker";

type Product = { id: number; name: string; price: number; stock: number; material: string; hsnCode: string | null; gstRate: number };
type Customer = { id: number; name: string; phone: string | null; gstin: string | null; address: string | null; stateCode: string | null };

type Line = { key: number; productId: number | null; description: string; hsnCode: string; gstRate: number; quantity: string; price: string; stock?: number };
type Payment = { key: number; mode: string; amount: string; reference: string };

const NO_BUYER = { customerId: null as number | null, name: "", phone: "", gstin: "", address: "", stateCode: "" };

export function NewBill({ shopState, products, customers }: { shopState: string; products: Product[]; customers: Customer[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  // One id per bill, so pressing the button twice, or again after a lost connection, can't bill twice
  const [requestId] = useState(() => crypto.randomUUID());
  const nextKey = useRef(1);

  const [lines, setLines] = useState<Line[]>([]);
  const [buyer, setBuyer] = useState({ ...NO_BUYER, stateCode: shopState });
  const [elsewhere, setElsewhere] = useState(false);
  const [delivery, setDelivery] = useState({ address: "", stateCode: shopState });
  const [deliveryCharge, setDeliveryCharge] = useState("");
  const [discount, setDiscount] = useState("");
  const [payments, setPayments] = useState<Payment[]>([]);
  const [notes, setNotes] = useState("");

  const changeLine = (key: number, change: Partial<Line>) => setLines((all) => all.map((l) => (l.key === key ? { ...l, ...change } : l)));
  const changePayment = (key: number, change: Partial<Payment>) => setPayments((all) => all.map((p) => (p.key === key ? { ...p, ...change } : p)));

  function addProduct(id: number) {
    const product = products.find((p) => p.id === id)!;
    const existing = lines.find((l) => l.productId === id);
    if (existing) {
      changeLine(existing.key, { quantity: String(Number(existing.quantity || 0) + 1) });
      return;
    }
    setLines([
      ...lines,
      {
        key: nextKey.current++,
        productId: id,
        description: product.name,
        hsnCode: product.hsnCode ?? "",
        gstRate: product.gstRate,
        quantity: "1",
        price: String(product.price),
        stock: product.stock,
      },
    ]);
  }

  // Same place-of-supply rule and arithmetic as the server, which has the final say
  const placeOfSupply = (elsewhere && delivery.address.trim() && delivery.stateCode) || (buyer.address.trim() && buyer.stateCode) || shopState;
  const interState = placeOfSupply !== shopState;
  const amount = (text: string) => (text.trim() === "" ? 0 : toPaise(text));
  const goods = lines.map((l) => ({
    productId: l.productId,
    description: l.description.trim(),
    hsnCode: l.hsnCode.trim(),
    gstRate: l.gstRate,
    quantity: /^\d{1,3}$/.test(l.quantity) ? Number(l.quantity) : 0,
    unitPaise: toPaise(l.price) ?? 0,
  }));
  const deliveryChargePaise = amount(deliveryCharge);
  const discountPaise = amount(discount);
  const all = [...goods, ...withDeliveryLine(goods, deliveryChargePaise ?? 0)];
  const gross = all.reduce((s, l) => s + l.quantity * l.unitPaise, 0);
  const totals = calculateBill(all, Math.min(discountPaise ?? 0, gross), interState);
  const paid = payments.reduce((s, p) => s + (amount(p.amount) ?? 0), 0);
  const balance = totals.totalPaise - paid;
  const needsDetails = !buyer.gstin.trim() && totals.taxablePaise >= BUYER_DETAILS_FROM_PAISE && !(buyer.name.trim() && buyer.address.trim());

  function problem() {
    if (lines.length === 0) return "Add at least one item.";
    if (goods.some((l) => l.quantity < 1)) return "Every item needs a quantity of at least 1.";
    if (goods.some((l) => l.unitPaise < 1)) return "Every item needs a price, such as 4500 or 4500.50.";
    if (deliveryChargePaise === null) return "The delivery charge isn't a valid amount.";
    if (discountPaise === null) return "The discount isn't a valid amount.";
    if (payments.some((p) => !amount(p.amount))) return "Enter an amount for each payment, or remove it.";
    return null;
  }

  function issue() {
    const found = problem();
    if (found) {
      setError(found);
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await createInvoice({
        requestId,
        buyer: { ...buyer, stateCode: buyer.address.trim() || buyer.gstin.trim() ? buyer.stateCode : "" },
        delivery: elsewhere ? delivery : {},
        lines: goods,
        deliveryChargePaise: deliveryChargePaise!,
        discountPaise: discountPaise!,
        payments: payments.map((p) => ({ mode: p.mode, amountPaise: amount(p.amount)!, reference: p.reference })),
        notes,
      }).catch(() => ({ ok: false as const, error: "The bill couldn't be sent. Check the connection and press Issue bill again. It won't be billed twice." }));
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success("Bill issued");
      router.push(`/admin/billing/${result.id}`);
    });
  }

  const issueButton = (
    <button type="button" className="btn btn-primary w-full" disabled={pending} onClick={issue}>
      {pending && <LoaderCircle className="size-4 animate-spin" />}
      {pending ? "Issuing…" : `Issue bill · ${formatPaise(totals.totalPaise)}`}
    </button>
  );

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
      <div className="space-y-4 lg:space-y-6">
        <section className="card p-5 sm:p-6">
          <h2 className="mb-4 font-medium">Items</h2>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex-1">
              <Picker
                label="Add a product"
                placeholder="Search products to add…"
                onPick={addProduct}
                // Out-of-stock products go last, so Enter picks one that can be sold
                options={[...products].sort((a, b) => Number(a.stock === 0) - Number(b.stock === 0)).map((p) => ({
                  id: p.id,
                  label: p.name,
                  detail: `${formatPrice(p.price)} · ${p.material} · ${p.stock === 0 ? "out of stock" : `${p.stock} in stock`}`,
                  disabled: p.stock === 0,
                }))}
              />
            </div>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() =>
                setLines([...lines, { key: nextKey.current++, productId: null, description: "", hsnCode: "9403", gstRate: 18, quantity: "1", price: "" }])
              }
            >
              <Plus className="size-4" /> Custom item
            </button>
          </div>

          {lines.length === 0 ? (
            <p className="mt-6 text-sm text-muted">Nothing on the bill yet. Search for a product, or add a custom item.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {lines.map((l, i) => {
                const n = i + 1;
                const over = l.stock !== undefined && goods[i].quantity > l.stock;
                return (
                  <li key={l.key} className="py-4">
                    <div className="flex items-start gap-2">
                      {l.productId ? (
                        <p className="flex-1 py-2 font-medium">{l.description}</p>
                      ) : (
                        <input
                          className="input flex-1"
                          aria-label={`Item ${n} description`}
                          placeholder="e.g. Teak dining table, 7 ft, custom"
                          value={l.description}
                          onChange={(e) => changeLine(l.key, { description: e.target.value })}
                        />
                      )}
                      <button type="button" className="icon-btn" aria-label={`Remove item ${n}`} onClick={() => setLines(lines.filter((x) => x.key !== l.key))}>
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-[80px_1fr_110px_90px_120px] sm:items-end">
                      <Small label="Quantity">
                        <input className="input" inputMode="numeric" value={l.quantity} aria-label={`Item ${n} quantity`} onChange={(e) => changeLine(l.key, { quantity: e.target.value })} />
                      </Small>
                      <Small label="Price each (₹)">
                        <input className="input" inputMode="decimal" value={l.price} aria-label={`Item ${n} price`} onChange={(e) => changeLine(l.key, { price: e.target.value })} />
                      </Small>
                      <Small label="HSN code">
                        <input className="input" inputMode="numeric" value={l.hsnCode} aria-label={`Item ${n} HSN code`} onChange={(e) => changeLine(l.key, { hsnCode: e.target.value })} />
                      </Small>
                      <Small label="GST">
                        <select className="input" value={l.gstRate} aria-label={`Item ${n} GST rate`} onChange={(e) => changeLine(l.key, { gstRate: Number(e.target.value) })}>
                          {GST_RATES.map((r) => (
                            <option key={r} value={r}>
                              {r}%
                            </option>
                          ))}
                        </select>
                      </Small>
                      <p className="col-span-2 text-right font-medium tabular-nums sm:col-span-1 sm:pb-3">{formatPaise(goods[i].quantity * goods[i].unitPaise)}</p>
                    </div>
                    {over && <p className="field-error">Only {l.stock} in stock.</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="font-medium">Customer</h2>
          <p className="mt-1 mb-4 text-sm text-muted">Optional for small sales. Required when the bill is ₹50,000 or more before tax.</p>
          {customers.length > 0 && (
            <div className="mb-4">
              <Picker
                label="Find a saved customer"
                placeholder="Find a saved customer by name or phone…"
                options={customers.map((c) => ({ id: c.id, label: c.name, detail: [c.phone, c.gstin, c.address].filter(Boolean).join(" · ") }))}
                onPick={(id) => {
                  const c = customers.find((x) => x.id === id)!;
                  setBuyer({ customerId: c.id, name: c.name, phone: c.phone ?? "", gstin: c.gstin ?? "", address: c.address ?? "", stateCode: c.stateCode ?? shopState });
                }}
              />
            </div>
          )}
          {buyer.customerId && (
            <p className="mb-4 flex items-center justify-between rounded-xl bg-sand px-3 py-2 text-sm">
              Saved customer. Changes here update their details.
              <button type="button" className="icon-btn size-8" aria-label="Clear customer" onClick={() => setBuyer({ ...NO_BUYER, stateCode: shopState })}>
                <X className="size-4" />
              </button>
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Name" name="name" value={buyer.name} onChange={(e) => setBuyer({ ...buyer, name: e.target.value })} />
            <Field label="Phone" name="phone" type="tel" value={buyer.phone} onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })} />
            <Field as="textarea" rows={2} label="Address" name="address" value={buyer.address} onChange={(e) => setBuyer({ ...buyer, address: e.target.value })} className="sm:col-span-2" />
            <StateSelect id="buyerState" label="State" value={buyer.stateCode} onChange={(stateCode) => setBuyer({ ...buyer, stateCode })} />
            <Field
              label="GSTIN"
              name="gstin"
              value={buyer.gstin}
              hint="Only for GST-registered businesses."
              onChange={(e) => {
                const gstin = e.target.value.toUpperCase();
                const state = gstin.slice(0, 2);
                setBuyer({ ...buyer, gstin, stateCode: GST_STATES[state] ? state : buyer.stateCode });
              }}
            />
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm">
            <input type="checkbox" className="size-4 accent-wood" checked={elsewhere} onChange={(e) => setElsewhere(e.target.checked)} />
            Deliver to a different address
          </label>
          {elsewhere && (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field as="textarea" rows={2} label="Delivery address" name="deliveryAddress" value={delivery.address} onChange={(e) => setDelivery({ ...delivery, address: e.target.value })} className="sm:col-span-2" />
              <StateSelect id="deliveryState" label="Delivery state" value={delivery.stateCode} onChange={(stateCode) => setDelivery({ ...delivery, stateCode })} />
            </div>
          )}
        </section>

        <section className="card p-5 sm:p-6">
          <Field as="textarea" rows={2} label="Note on the bill" name="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional, such as a delivery date or wood finish" />
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
        <section className="card p-5 sm:p-6">
          <h2 className="mb-4 font-medium">Total</h2>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Discount (₹)" name="discount" inputMode="decimal" value={discount} onChange={(e) => setDiscount(e.target.value)} />
            <Field label="Delivery (₹)" name="deliveryCharge" inputMode="decimal" value={deliveryCharge} onChange={(e) => setDeliveryCharge(e.target.value)} />
          </div>
          <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm text-ink-soft">
            <Row label="Before tax" value={totals.taxablePaise} />
            {interState ? (
              <Row label={`IGST (${GST_STATES[placeOfSupply]})`} value={totals.igstPaise} />
            ) : (
              <>
                <Row label="CGST" value={totals.cgstPaise} />
                <Row label="SGST" value={totals.sgstPaise} />
              </>
            )}
            {totals.roundOffPaise !== 0 && <Row label="Round-off" value={totals.roundOffPaise} />}
            <div className="flex justify-between pt-1 text-lg font-semibold text-ink">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatPaise(totals.totalPaise)}</dd>
            </div>
          </dl>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="mb-3 font-medium">Payment received now</h2>
          <div className="space-y-4">
            {payments.map((p, i) => (
              <div key={p.key} className="space-y-2">
                <div className="flex gap-2">
                  <select className="input w-32 shrink-0" value={p.mode} aria-label={`Payment ${i + 1} mode`} onChange={(e) => changePayment(p.key, { mode: e.target.value })}>
                    {PAYMENT_MODES.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <input className="input min-w-0" inputMode="decimal" value={p.amount} aria-label={`Payment ${i + 1} amount`} placeholder="Amount" onChange={(e) => changePayment(p.key, { amount: e.target.value })} />
                  <button type="button" className="icon-btn shrink-0" aria-label={`Remove payment ${i + 1}`} onClick={() => setPayments(payments.filter((x) => x.key !== p.key))}>
                    <X className="size-4" />
                  </button>
                </div>
                {p.mode !== "CASH" && (
                  <input className="input" value={p.reference} aria-label={`Payment ${i + 1} reference`} placeholder="Reference number (optional)" onChange={(e) => changePayment(p.key, { reference: e.target.value })} />
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm mt-3 w-full"
            disabled={payments.length >= 5}
            onClick={() => setPayments([...payments, { key: nextKey.current++, mode: "CASH", amount: balance > 0 ? String(balance / 100) : "", reference: "" }])}
          >
            <Plus className="size-4" /> {payments.length === 0 ? "Add payment" : "Split with another payment"}
          </button>
          <div className="mt-4 flex justify-between border-t border-line pt-3 text-sm">
            <span className="text-ink-soft">{balance < 0 ? "Too much entered" : "Balance due"}</span>
            <span className={balance < 0 ? "font-medium text-red-700 tabular-nums" : "font-medium tabular-nums"}>{formatPaise(Math.abs(balance))}</span>
          </div>
        </section>

        {needsDetails && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">This bill is ₹50,000 or more before tax, so it needs the customer&apos;s name and address.</p>}
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}
        <div className="hidden lg:block">
          {issueButton}
          <p className="mt-2 text-center text-xs text-muted">An issued bill can&apos;t be edited.</p>
        </div>
      </aside>

      <MobileActionBar>{issueButton}</MobileActionBar>
    </div>
  );
}

function Small({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="mb-1 block text-xs text-muted">{label}</span>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between gap-3">
      <dt>{label}</dt>
      <dd className="tabular-nums">{formatPaise(value)}</dd>
    </div>
  );
}

function StateSelect({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(GST_STATES)
          .sort((a, b) => a[1].localeCompare(b[1]))
          .map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
      </select>
    </div>
  );
}
