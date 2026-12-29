import type { Invoice, InvoiceLine } from "@prisma/client";
import { GST_STATES, amountInWords, formatAmount, formatBillDate, formatPaise } from "@/lib/billing/gst";
import type { Seller } from "@/lib/billing/invoices";
import { SHOP } from "@/lib/config";

const state = (code: string) => `${GST_STATES[code] ?? "Unknown"} (${code})`;

/** The GST tax invoice, laid out for A4. */
export function InvoiceSheet({ invoice, seller }: { invoice: Invoice & { lines: InvoiceLine[] }; seller: Seller }) {
  const { interState } = invoice;
  const cell = "border border-line px-2 py-1.5 align-top";
  const number = `${cell} text-right tabular-nums whitespace-nowrap`;

  return (
    <article className="text-[12px] leading-relaxed text-ink">
      <header className="flex justify-between gap-6 border-b-2 border-ink pb-4">
        <div className="max-w-[60%]">
          <p className="font-serif text-2xl">{SHOP.name}</p>
          {seller.legalName !== SHOP.name && <p className="font-medium">{seller.legalName}</p>}
          <p className="whitespace-pre-line">{seller.address}</p>
          <p>{[seller.phone, seller.email].filter(Boolean).join(" · ")}</p>
          <p className="font-medium">GSTIN: {seller.gstin}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold">Tax invoice</p>
          <p>
            No. <span className="font-semibold">{invoice.number}</span>
          </p>
          <p>Date: {formatBillDate(invoice.issuedAt)}</p>
          <p>Place of supply: {state(invoice.placeOfSupply)}</p>
          <p>Reverse charge: No</p>
          {invoice.ewayBillNo && <p>E-way bill: {invoice.ewayBillNo}</p>}
        </div>
      </header>

      <div className="grid grid-cols-2 gap-6 py-4">
        <div>
          <p className="text-[11px] text-muted">Billed to</p>
          <p className="font-semibold">{invoice.buyerName ?? "Walk-in customer"}</p>
          {invoice.buyerAddress && <p className="whitespace-pre-line">{invoice.buyerAddress}</p>}
          {invoice.buyerStateCode && <p>{state(invoice.buyerStateCode)}</p>}
          {invoice.buyerPhone && <p>{invoice.buyerPhone}</p>}
          {invoice.buyerGstin && <p className="font-medium">GSTIN: {invoice.buyerGstin}</p>}
        </div>
        {(invoice.deliveryAddress || invoice.buyerAddress) && (
          <div>
            <p className="text-[11px] text-muted">Deliver to</p>
            <p className="whitespace-pre-line">{invoice.deliveryAddress ?? invoice.buyerAddress}</p>
            <p>{state(invoice.placeOfSupply)}</p>
          </div>
        )}
      </div>

      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-sand text-left text-[11px]">
            <th className={cell}>#</th>
            <th className={cell}>Item</th>
            <th className={cell}>HSN</th>
            <th className={number}>Qty</th>
            <th className={number}>
              Price
              <br />
              incl. GST
            </th>
            {invoice.discountPaise > 0 && <th className={number}>Discount</th>}
            <th className={number}>
              Taxable
              <br />
              value
            </th>
            {interState ? (
              <th className={number}>IGST</th>
            ) : (
              <>
                <th className={number}>CGST</th>
                <th className={number}>SGST</th>
              </>
            )}
            <th className={number}>Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.lines.map((l, i) => (
            <tr key={l.id} className="break-inside-avoid">
              <td className={cell}>{i + 1}</td>
              <td className={`${cell} w-full`}>{l.description}</td>
              <td className={cell}>{l.hsnCode}</td>
              <td className={number}>{l.quantity} Nos</td>
              <td className={number}>{formatAmount(l.unitPaise)}</td>
              {invoice.discountPaise > 0 && <td className={number}>{formatAmount(l.discountPaise)}</td>}
              <td className={number}>{formatAmount(l.taxablePaise)}</td>
              {interState ? (
                <Tax className={number} rate={l.gstRate} paise={l.igstPaise} />
              ) : (
                <>
                  <Tax className={number} rate={l.gstRate / 2} paise={l.cgstPaise} />
                  <Tax className={number} rate={l.gstRate / 2} paise={l.sgstPaise} />
                </>
              )}
              <td className={number}>{formatAmount(l.totalPaise)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 flex break-inside-avoid justify-between gap-8">
        <div className="max-w-[55%] space-y-3">
          <div>
            <p className="text-[11px] text-muted">Amount in words</p>
            <p className="font-medium">{amountInWords(invoice.totalPaise)}</p>
          </div>
          {invoice.notes && <p className="whitespace-pre-line">{invoice.notes}</p>}
          {(seller.bankAccount || seller.upiId) && (
            <div>
              <p className="text-[11px] text-muted">Pay to</p>
              {seller.bankAccount && (
                <p>
                  {[seller.bankName, `A/c ${seller.bankAccount}`, seller.bankIfsc && `IFSC ${seller.bankIfsc}`].filter(Boolean).join(" · ")}
                </p>
              )}
              {seller.upiId && <p>UPI: {seller.upiId}</p>}
            </div>
          )}
        </div>
        <dl className="w-64 shrink-0 space-y-1">
          <Sum label="Taxable value" paise={invoice.taxablePaise} />
          {interState ? (
            <Sum label="IGST" paise={invoice.igstPaise} />
          ) : (
            <>
              <Sum label="CGST" paise={invoice.cgstPaise} />
              <Sum label="SGST" paise={invoice.sgstPaise} />
            </>
          )}
          {invoice.roundOffPaise !== 0 && <Sum label="Round-off" paise={invoice.roundOffPaise} />}
          <div className="flex justify-between border-y-2 border-ink py-1.5 text-[15px] font-semibold">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatPaise(invoice.totalPaise)}</dd>
          </div>
          <Sum label="Received" paise={invoice.paidPaise} />
          <Sum label="Balance due" paise={invoice.totalPaise - invoice.paidPaise} />
        </dl>
      </div>

      <footer className="mt-8 flex break-inside-avoid items-end justify-between gap-8">
        <p className="max-w-[60%] text-[11px] whitespace-pre-line text-ink-soft">{seller.terms}</p>
        <div className="text-right">
          <p>For {seller.legalName}</p>
          <p className="mt-12 border-t border-ink pt-1">Authorised signatory</p>
        </div>
      </footer>
    </article>
  );
}

function Tax({ className, rate, paise }: { className: string; rate: number; paise: number }) {
  return (
    <td className={className}>
      {formatAmount(paise)}
      <span className="block text-[10px] text-muted">{rate}%</span>
    </td>
  );
}

function Sum({ label, paise }: { label: string; paise: number }) {
  return (
    <div className="flex justify-between">
      <dt>{label}</dt>
      <dd className="tabular-nums">{formatPaise(paise)}</dd>
    </div>
  );
}
