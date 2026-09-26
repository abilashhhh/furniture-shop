"use client";

import { useActionState } from "react";
import { register } from "@/actions/auth";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { SubmitButton } from "@/components/ui/submit-button";

export function RegisterForm({ next }: { next?: string }) {
  const [state, action] = useActionState(register, null);
  const v = state?.values;
  const e = state?.fieldErrors;
  return (
    <form action={action} className="space-y-4" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <Field label="Full name" name="name" autoComplete="name" defaultValue={v?.name} error={e?.name} autoFocus />
      <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={v?.email} error={e?.email} />
      <Field
        label={
          <>
            Phone <span className="font-normal text-muted">(optional)</span>
          </>
        }
        name="phone"
        type="tel"
        autoComplete="tel"
        defaultValue={v?.phone}
        error={e?.phone}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        error={e?.password}
        hint="At least 8 characters"
      />
      <FormAlert state={state} />
      <SubmitButton className="btn-lg w-full" pendingText="Creating account…">
        Create account
      </SubmitButton>
    </form>
  );
}
