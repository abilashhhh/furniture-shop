"use client";

import { useActionState } from "react";
import { CircleCheck } from "lucide-react";
import { submitEnquiry } from "@/actions/store";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { ENQUIRY_TOPICS } from "@/lib/config";

type Defaults = { name: string; email: string; phone: string; topic?: string };

export function EnquiryForm({ defaults }: { defaults: Defaults }) {
  const [state, action] = useActionState(submitEnquiry, null);
  const v = state?.values;
  const e = state?.fieldErrors;

  if (state?.ok) {
    return (
      <div className="flex flex-col items-center py-10 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-moss/10 text-moss">
          <CircleCheck className="size-7" />
        </span>
        <p className="mt-5 font-serif text-2xl">Message sent</p>
        <p className="mt-2 max-w-xs text-sm text-muted">{state.message}</p>
      </div>
    );
  }

  const initialTopic = ENQUIRY_TOPICS.includes(defaults.topic ?? "") ? defaults.topic : ENQUIRY_TOPICS[0];

  return (
    <form action={action} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" name="name" defaultValue={v?.name ?? defaults.name} error={e?.name} autoComplete="name" />
        <Field
          label={
            <>
              Phone <span className="font-normal text-muted">(optional)</span>
            </>
          }
          name="phone"
          type="tel"
          defaultValue={v?.phone ?? defaults.phone}
          error={e?.phone}
          autoComplete="tel"
        />
      </div>
      <Field label="Email" name="email" type="email" defaultValue={v?.email ?? defaults.email} error={e?.email} autoComplete="email" />
      <div>
        <label className="label" htmlFor="topic">
          What can we help with?
        </label>
        <select id="topic" name="topic" className="input" defaultValue={v?.topic ?? initialTopic}>
          {ENQUIRY_TOPICS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <Field
        as="textarea"
        label="Message"
        name="message"
        rows={5}
        placeholder="E.g. a 6-seater teak dining table, 180 × 90 cm, natural finish…"
        defaultValue={v?.message}
        error={e?.message}
      />
      <FormAlert state={state} />
      <SubmitButton className="btn-lg w-full" pendingText="Sending…">
        Send message
      </SubmitButton>
    </form>
  );
}
