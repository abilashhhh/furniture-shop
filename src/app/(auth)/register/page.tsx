import type { Metadata } from "next";
import Link from "next/link";
import { getI18n } from "@/i18n/server";
import { RegisterForm } from "./register-form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t("common.createAccount") };
}

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const { t } = await getI18n();
  return (
    <>
      <h1 className="heading text-4xl">{t("auth.createTitle")}</h1>
      <p className="mt-2 text-muted">{t("auth.registerIntro")}</p>
      <div className="mt-8">
        <RegisterForm next={next} />
      </div>
      <p className="mt-8 text-center text-sm text-muted">
        {t("auth.haveAccount")}{" "}
        <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-medium text-ink underline underline-offset-4">
          {t("common.signIn")}
        </Link>
      </p>
    </>
  );
}
