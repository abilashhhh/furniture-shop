import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Hammer, Leaf, Ruler, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { getI18n } from "@/i18n/server";
import { cn, displayType } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t("about.eyebrow") };
}

export default async function AboutPage() {
  const { t, locale } = await getI18n();
  const values = [
    { icon: <Leaf className="size-5" />, title: t("about.honestTitle"), text: t("about.honestText") },
    { icon: <Hammer className="size-5" />, title: t("about.joineryTitle"), text: t("about.joineryText") },
    { icon: <Ruler className="size-5" />, title: t("about.fitTitle"), text: t("about.fitText") },
    { icon: <ShieldCheck className="size-5" />, title: t("about.warrantyTitle"), text: t("about.warrantyText") },
  ];

  return (
    <div className="pt-8 lg:pt-12">
      <section className="container-x">
        <p className="eyebrow">{t("about.eyebrow")}</p>
        <h1
          className={cn(
            "heading mt-3 max-w-4xl leading-[1.05]",
            displayType(locale, "text-4xl sm:text-6xl lg:text-7xl", "text-3xl sm:text-4xl lg:text-5xl"),
          )}
        >
          {t("about.title")}
        </h1>
      </section>

      <Reveal as="section" className="container-x mt-12">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] bg-sand sm:aspect-[21/9]">
          <Image src="/images/scenes/living-2.jpg" alt={t("about.imageAlt")} fill priority sizes="100vw" className="object-cover" />
        </div>
      </Reveal>

      <Reveal as="section" className="container-x mt-16 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-20">
        <p className="font-serif text-2xl leading-snug text-ink sm:text-3xl">{t("about.lead")}</p>
        <div className="space-y-4 leading-relaxed text-muted">
          <p>{t("about.p1")}</p>
          <p>{t("about.p2")}</p>
        </div>
      </Reveal>

      <section className="container-x mt-20">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v, i) => (
            <Reveal as="li" key={v.title} delay={i * 80} className="card p-6">
              <span className="grid size-11 place-items-center rounded-full bg-sand text-wood">{v.icon}</span>
              <h3 className="mt-5 font-serif text-xl">{v.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{v.text}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      <Reveal as="section" className="container-x mt-20">
        <div className="flex flex-col items-start gap-6 rounded-[28px] bg-ink px-6 py-12 text-cream sm:px-12 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-serif text-3xl sm:text-4xl">{t("about.ctaTitle")}</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-lg bg-cream text-ink hover:bg-white">
              {t("about.ctaShop")} <ArrowRight className="size-4" />
            </Link>
            <Link href="/contact" className="btn btn-lg border border-cream/25 text-cream hover:bg-cream/10">
              {t("about.ctaVisit")}
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
