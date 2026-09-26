import Link from "next/link";
import { Logo } from "@/components/logo";
import { getI18n } from "@/i18n/server";

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <Logo />
      <p className="mt-12 font-serif text-8xl text-wood-light">404</p>
      <h1 className="heading mt-4 text-3xl">{t("notFound.title")}</h1>
      <p className="mt-2 max-w-sm text-muted">{t("notFound.text")}</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn btn-outline">
          {t("common.home")}
        </Link>
        <Link href="/shop" className="btn btn-primary">
          {t("notFound.browse")}
        </Link>
      </div>
    </div>
  );
}
