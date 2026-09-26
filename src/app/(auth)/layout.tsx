import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LanguageMenu } from "@/components/language-switcher";
import { Logo } from "@/components/logo";
import { getI18n } from "@/i18n/server";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const { t } = await getI18n();
  return (
    <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between gap-3">
          <Logo className="shrink-0" />
          <div className="flex items-center gap-1">
            <LanguageMenu compact />
            <Link href="/" className="hidden items-center gap-1.5 px-2 text-sm text-muted hover:text-ink sm:inline-flex">
              <ArrowLeft className="size-4" /> {t("auth.backToShop")}
            </Link>
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm animate-fade-up">{children}</div>
        </div>
      </div>
      <div className="relative hidden p-3 lg:block">
        <div className="relative h-full overflow-hidden rounded-[28px] bg-sand">
          <Image src="/images/scenes/bedroom.jpg" alt="" fill priority sizes="50vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
          <blockquote className="absolute inset-x-10 bottom-10 text-white">
            <p className="font-serif text-3xl leading-snug">{t("auth.quote")}</p>
            <p className="mt-3 text-sm text-white/70">{t("auth.quoteCaption")}</p>
          </blockquote>
        </div>
      </div>
    </div>
  );
}
