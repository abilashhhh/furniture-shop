"use client";

import { useState } from "react";
import { MessageCircle, Printer } from "lucide-react";

// GST rules ask for three marked copies when goods are supplied
const COPIES = ["Original for recipient", "Duplicate for transporter", "Triplicate for supplier"];

export function PrintableBill({ whatsapp, children }: { whatsapp: string | null; children: React.ReactNode }) {
  const [copy, setCopy] = useState(COPIES[0]);
  return (
    <div className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center gap-2 print:hidden">
        <button className="btn btn-primary btn-sm h-10" onClick={() => window.print()}>
          <Printer className="size-4" /> Print or save PDF
        </button>
        <select className="input h-10 w-auto" value={copy} onChange={(e) => setCopy(e.target.value)} aria-label="Copy to print">
          {COPIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        {whatsapp && (
          <a href={whatsapp} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm h-10">
            <MessageCircle className="size-4" /> WhatsApp summary
          </a>
        )}
      </div>
      <div className="card overflow-x-auto p-4 sm:p-6 print:overflow-visible print:rounded-none print:border-0 print:p-0">
        <div className="min-w-[620px] print:min-w-0">
          <p className="text-right text-[11px] text-muted">{copy}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
