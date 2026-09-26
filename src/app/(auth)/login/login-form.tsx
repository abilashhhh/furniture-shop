"use client";

import { useActionState } from "react";
import { login } from "@/actions/auth";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { SubmitButton } from "@/components/ui/submit-button";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(login, null);
  return (
    <form action={action} className="space-y-4" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state?.values?.email}
        error={state?.fieldErrors?.email}
        autoFocus
      />
      <Field label="Password" name="password" type="password" autoComplete="current-password" error={state?.fieldErrors?.password} />
      <FormAlert state={state} />
      <SubmitButton className="btn-lg w-full" pendingText="Signing in…">
        Sign in
      </SubmitButton>
    </form>
  );
}
