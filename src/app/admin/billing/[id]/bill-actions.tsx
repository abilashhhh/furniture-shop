"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { cancelPayment, recordPayment, saveEwayBill } from "@/actions/billing";
import type { ActionState } from "@/lib/form";
import { PAYMENT_MODES, toPaise } from "@/lib/billing/gst";

function useAction() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const run = (work: () => Promise<ActionState>) =>
    startTransition(async () => {
      const res = await work();
      if (res?.error) toast.error(res.error);
      else {
        toast.success(res?.message ?? "Saved");
        router.refresh();
      }
    });
  return { pending, run };
}

export function PaymentForm({ invoiceId, balancePaise }: { invoiceId: number; balancePaise: number }) {
  const { pending, run } = useAction();
  const [amount, setAmount] = useState(String(balancePaise / 100));
  const [mode, setMode] = useState("CASH");
  const [reference, setReference] = useState("");

  return (
    <form
      className="mt-4 space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        const amountPaise = toPaise(amount);
        if (!amountPaise) toast.error("Enter an amount, such as 4500 or 4500.50.");
        else run(() => recordPayment(invoiceId, { amountPaise, mode, reference }));
      }}
    >
      <div className="flex gap-2">
        <input className="input min-w-0" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Amount received" />
        <select className="input w-32 shrink-0" value={mode} onChange={(e) => setMode(e.target.value)} aria-label="Payment mode">
          {PAYMENT_MODES.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </div>
      {mode !== "CASH" && (
        <input className="input" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Reference number (optional)" aria-label="Reference number" />
      )}
      <button className="btn btn-primary w-full" disabled={pending}>
        Record payment
      </button>
    </form>
  );
}

export function VoidPayment({ id, amount }: { id: number; amount: string }) {
  const { pending, run } = useAction();
  return (
    <button
      className="text-xs text-red-700 hover:underline"
      disabled={pending}
      onClick={() => {
        if (confirm(`Void this payment of ${amount}? It stays in the record, crossed out, and the balance goes up.`)) run(() => cancelPayment(id));
      }}
    >
      Void
    </button>
  );
}

export function EwayBill({ invoiceId, value }: { invoiceId: number; value: string }) {
  const { pending, run } = useAction();
  const [number, setNumber] = useState(value);
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveEwayBill(invoiceId, number));
      }}
    >
      <input className="input min-w-0" inputMode="numeric" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="12-digit number" aria-label="E-way bill number" />
      <button className="btn btn-outline" disabled={pending}>
        Save
      </button>
    </form>
  );
}
