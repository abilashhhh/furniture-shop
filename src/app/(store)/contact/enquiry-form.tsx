"use client";

import { useActionState } from "react";
import { CircleCheck } from "lucide-react";
import { submitEnquiry } from "@/actions/store";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { useI18n } from "@/i18n/client";
import { ENQUIRY_TOPICS } from "@/lib/config";

type Defaults = { name: string; email: string; phone: string; topic?: string };

export function EnquiryForm({ defaults }: { defaults: Defaults }) {
  const { t, dict } = useI18n();
  const [state, action] = useActionState(submitEnquiry, null);
  const v = state?.values;
  const e = state?.fieldErrors;

  if (state?.ok) {
    return (
      <div className="flex flex-col items-center py-10 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-moss/10 text-moss">
          <CircleCheck className="size-7" />
        </span>
        <p className="mt-5 font-serif text-2xl">{t("contact.sent")}</p>
        <p className="mt-2 max-w-xs text-sm text-muted">{state.message}</p>
      </div>
    );
  }

  const initialTopic = ENQUIRY_TOPICS.includes(defaults.topic ?? "") ? defaults.topic : ENQUIRY_TOPICS[0];

  return (
    <form action={action} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("contact.yourName")} name="name" defaultValue={v?.name ?? defaults.name} error={e?.name} autoComplete="name" />
        <Field
          label={
            <>
              {t("contact.phone")} <span className="font-normal text-muted">{t("common.optional")}</span>
            </>
          }
          name="phone"
          type="tel"
          defaultValue={v?.phone ?? defaults.phone}
          error={e?.phone}
          autoComplete="tel"
        />
      </div>
      <Field label={t("contact.email")} name="email" type="email" defaultValue={v?.email ?? defaults.email} error={e?.email} autoComplete="email" />
      <div>
        <label className="label" htmlFor="topic">
          {t("contact.topic")}
        </label>
        {/* The English topic is saved (the admin panel is in English); the label is translated */}
        <select id="topic" name="topic" className="input" defaultValue={v?.topic ?? initialTopic}>
          {ENQUIRY_TOPICS.map((topic) => (
            <option key={topic} value={topic}>
              {(dict.contact.topics as Record<string, string>)[topic] ?? topic}
            </option>
          ))}
        </select>
      </div>
      <Field
        as="textarea"
        label={t("contact.message")}
        name="message"
        rows={5}
        placeholder={t("contact.messagePlaceholder")}
        defaultValue={v?.message}
        error={e?.message}
      />
      <FormAlert state={state} />
      <SubmitButton className="btn-lg w-full" pendingText={t("contact.sending")}>
        {t("contact.send")}
      </SubmitButton>
    </form>
  );
}
