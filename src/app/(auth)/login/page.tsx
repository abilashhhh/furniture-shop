import type { Metadata } from "next";
import Link from "next/link";
import { getI18n } from "@/i18n/server";
import { LoginForm } from "./login-form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t("common.signIn") };
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const { t } = await getI18n();
  return (
    <>
      <h1 className="heading text-4xl">{t("auth.welcome")}</h1>
      <p className="mt-2 text-muted">{t("auth.loginIntro")}</p>
      <div className="mt-8">
        <LoginForm next={next} />
      </div>
      <p className="mt-8 text-center text-sm text-muted">
        {t("auth.newHere")}{" "}
        <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"} className="font-medium text-ink underline underline-offset-4">
          {t("auth.createAccountLink")}
        </Link>
      </p>
    </>
  );
}
