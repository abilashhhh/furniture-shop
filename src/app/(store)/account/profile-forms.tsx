"use client";

import { useActionState, useEffect, useRef } from "react";
import { changePassword, updateProfile } from "@/actions/store";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { useI18n } from "@/i18n/client";

export function ProfileForm({ name, phone }: { name: string; phone: string }) {
  const { t } = useI18n();
  const [state, action] = useActionState(updateProfile, null);
  return (
    <form action={action} className="space-y-4">
      <Field label={t("account.name")} name="name" defaultValue={state?.values?.name ?? name} error={state?.fieldErrors?.name} />
      <Field label={t("account.phone")} name="phone" type="tel" defaultValue={state?.values?.phone ?? phone} error={state?.fieldErrors?.phone} />
      <FormAlert state={state} />
      <SubmitButton className="w-full" pendingText={t("account.saving")}>
        {t("account.saveChanges")}
      </SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const { t } = useI18n();
  const [state, action] = useActionState(changePassword, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);

  return (
    <form ref={ref} action={action} className="space-y-4">
      <Field label={t("account.currentPassword")} name="current" type="password" autoComplete="current-password" error={state?.fieldErrors?.current} />
      <Field label={t("account.newPassword")} name="next" type="password" autoComplete="new-password" error={state?.fieldErrors?.next} />
      <Field label={t("account.confirmPassword")} name="confirm" type="password" autoComplete="new-password" error={state?.fieldErrors?.confirm} />
      <FormAlert state={state} />
      <SubmitButton className="w-full btn-outline !bg-white !text-ink" pendingText={t("account.updating")}>
        {t("account.updatePassword")}
      </SubmitButton>
    </form>
  );
}
