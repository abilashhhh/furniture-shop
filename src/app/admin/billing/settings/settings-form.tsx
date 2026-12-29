"use client";

import { startTransition, useActionState, useEffect } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { saveBusinessSettings } from "@/actions/billing";
import { Field } from "@/components/ui/field";

export function SettingsForm({ values }: { values: Record<string, string> }) {
  const [state, action, pending] = useActionState(saveBusinessSettings, null);
  const e = state?.fieldErrors;

  useEffect(() => {
    if (state?.ok) toast.success(state.message);
    else if (state?.error) toast.error(state.error);
  }, [state]);

  const field = (name: string) => ({ name, defaultValue: values[name], error: e?.[name] });

  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        const data = new FormData(ev.currentTarget);
        startTransition(() => action(data));
      }}
      className="card space-y-4 p-5 sm:p-6"
      noValidate
    >
      <h2 className="font-medium">Business details</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Legal name" {...field("legalName")} hint="As on the GST certificate." />
        <Field label="GSTIN" {...field("gstin")} hint="15 characters. The first two set the shop's GST state." className="[&_input]:uppercase" />
        <Field as="textarea" rows={2} label="Address" {...field("address")} className="sm:col-span-2" />
        <Field label="Phone" type="tel" {...field("phone")} />
        <Field label="Email" type="email" {...field("email")} />
        <Field label="Bill number prefix" {...field("invoicePrefix")} hint="MF gives numbers like MF/26-27/00001." />
        <Field label="UPI ID" {...field("upiId")} />
        <Field label="Bank name and branch" {...field("bankName")} />
        <Field label="Account number" inputMode="numeric" {...field("bankAccount")} />
        <Field label="IFSC" {...field("bankIfsc")} />
        <Field as="textarea" rows={3} label="Terms printed on the bill" {...field("terms")} className="sm:col-span-2" />
      </div>
      <button className="btn btn-primary" disabled={pending}>
        {pending && <LoaderCircle className="size-4 animate-spin" />} Save settings
      </button>
    </form>
  );
}
