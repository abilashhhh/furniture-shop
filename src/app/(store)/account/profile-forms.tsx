"use client";

import { useActionState, useEffect, useRef } from "react";
import { changePassword, updateProfile } from "@/actions/store";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { SubmitButton } from "@/components/ui/submit-button";

export function ProfileForm({ name, phone }: { name: string; phone: string }) {
  const [state, action] = useActionState(updateProfile, null);
  return (
    <form action={action} className="space-y-4">
      <Field label="Name" name="name" defaultValue={state?.values?.name ?? name} error={state?.fieldErrors?.name} />
      <Field label="Phone" name="phone" type="tel" defaultValue={state?.values?.phone ?? phone} error={state?.fieldErrors?.phone} />
      <FormAlert state={state} />
      <SubmitButton className="w-full" pendingText="Saving…">
        Save changes
      </SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePassword, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);

  return (
    <form ref={ref} action={action} className="space-y-4">
      <Field label="Current password" name="current" type="password" autoComplete="current-password" error={state?.fieldErrors?.current} />
      <Field label="New password" name="next" type="password" autoComplete="new-password" error={state?.fieldErrors?.next} />
      <Field label="Confirm new password" name="confirm" type="password" autoComplete="new-password" error={state?.fieldErrors?.confirm} />
      <FormAlert state={state} />
      <SubmitButton className="w-full btn-outline !bg-white !text-ink" pendingText="Updating…">
        Update password
      </SubmitButton>
    </form>
  );
}
