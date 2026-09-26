"use client";

import { useActionState } from "react";
import { register } from "@/actions/auth";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { useI18n } from "@/i18n/client";

export function RegisterForm({ next }: { next?: string }) {
  const { t } = useI18n();
  const [state, action] = useActionState(register, null);
  const v = state?.values;
  const e = state?.fieldErrors;
  return (
    <form action={action} className="space-y-4" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <Field label={t("auth.fullName")} name="name" autoComplete="name" defaultValue={v?.name} error={e?.name} autoFocus />
      <Field label={t("auth.email")} name="email" type="email" autoComplete="email" defaultValue={v?.email} error={e?.email} />
      <Field
        label={
          <>
            {t("auth.phone")} <span className="font-normal text-muted">{t("common.optional")}</span>
          </>
        }
        name="phone"
        type="tel"
        autoComplete="tel"
        defaultValue={v?.phone}
        error={e?.phone}
      />
      <Field
        label={t("auth.password")}
        name="password"
        type="password"
        autoComplete="new-password"
        error={e?.password}
        hint={t("auth.passwordHint")}
      />
      <FormAlert state={state} />
      <SubmitButton className="btn-lg w-full" pendingText={t("auth.creating")}>
        {t("common.createAccount")}
      </SubmitButton>
    </form>
  );
}
