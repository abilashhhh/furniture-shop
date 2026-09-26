import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, MapPin, Phone, Ruler, ShieldCheck, TreePine, Truck } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { ProductCard } from "@/components/store/product-card";
import { HeroShowcase, type ShowcasePiece } from "@/components/three/hero-showcase";
import { WoodExplorer } from "@/components/three/wood-explorer";
import { Tilt } from "@/components/tilt";
import { getI18n } from "@/i18n/server";
import { categoryName } from "@/i18n/translate";
import { getCurrentUser } from "@/lib/auth";
import { FREE_SHIPPING_THRESHOLD, SHOP, WOOD_ONLY_MODELS } from "@/lib/config";
import { db } from "@/lib/db";
import { cardSelect, getWishlistIds, toCard } from "@/lib/products";
import { cn, displayType, formatPrice, parseImages } from "@/lib/utils";

export default async function HomePage() {
  const [user, { t, dict, locale }] = await Promise.all([getCurrentUser(), getI18n()]);
  const [categories, featured, latest, modelled, wishlist] = await Promise.all([
    db.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: { where: { active: true } } } } },
    }),
    db.product.findMany({
      where: { active: true, featured: true },
      orderBy: { updatedAt: "desc" },
      take: 8,
      select: cardSelect,
    }),
    db.product.findMany({ where: { active: true }, orderBy: { createdAt: "desc" }, take: 4, select: cardSelect }),
    db.product.findMany({
      where: { active: true, modelUrl: { not: null } },
      orderBy: [{ featured: "desc" }, { createdAt: "asc" }],
      take: 4,
      select: { slug: true, name: true, price: true, images: true, modelUrl: true },
    }),
    getWishlistIds(user?.id),
  ]);

  const pieces: ShowcasePiece[] = modelled.map((p) => ({
    id: p.slug,
    name: p.name,
    model: p.modelUrl!,
    poster: parseImages(p.images)[0] ?? "/images/scenes/hero.jpg",
    href: `/product/${p.slug}`,
    price: p.price,
    tintable: WOOD_ONLY_MODELS.has(p.modelUrl!),
  }));

  return (
    <>
      {/* Hero */}
      <section className="container-x pt-4 lg:pt-8">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex animate-fade-up flex-col justify-center py-4 lg:col-span-5 lg:py-14">
            <p className="eyebrow">{t("home.eyebrow")}</p>
            <h1
              className={cn(
                "heading mt-5 leading-[1.02]",
                displayType(locale, "text-[44px] sm:text-6xl lg:text-[76px]", "text-[32px] sm:text-5xl lg:text-[52px]"),
              )}
            >
              {t("home.titleStart")} <em className="text-wood italic">{t("home.titleEmphasis")}</em>
            </h1>
            <p className="mt-6 max-w-md text-[17px] leading-relaxed text-muted">{t("home.intro")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-primary btn-lg">
                {t("home.ctaShop")} <ArrowRight className="size-4" />
              </Link>
              <Link href="/contact" className="btn btn-outline btn-lg">
                {t("home.ctaCustom")}
              </Link>
            </div>
            <dl className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6">
              <Stat label={t("home.statSolid")} value="100%" />
              <Stat label={t("home.statWarranty")} value={t("home.statWarrantyValue")} />
              <Stat label={t("home.statWoods")} value="9+" />
            </dl>
          </div>

          <div className="relative animate-fade-up [animation-delay:120ms] lg:col-span-7">
            {pieces.length > 0 ? (
              <HeroShowcase pieces={pieces} />
            ) : (
              <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-sand sm:aspect-[16/12] lg:aspect-auto lg:h-full lg:min-h-[620px]">
                <Image src="/images/scenes/hero.jpg" alt="" fill priority sizes="(min-width: 1024px) 58vw, 100vw" className="object-cover" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Promises */}
      <Reveal as="section" className="container-x mt-14 lg:mt-20">
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
          <Feature icon={<TreePine className="size-5" />} title={t("home.solidTitle")} text={t("home.solidText")} />
          <Feature icon={<Ruler className="size-5" />} title={t("home.measureTitle")} text={t("home.measureText")} />
          <Feature
            icon={<Truck className="size-5" />}
            title={t("home.deliveryTitle")}
            text={t("home.deliveryText", { amount: formatPrice(FREE_SHIPPING_THRESHOLD) })}
          />
          <Feature icon={<ShieldCheck className="size-5" />} title={t("home.lastTitle")} text={t("home.lastText")} />
        </ul>
      </Reveal>

      {/* Categories */}
      <section className="container-x mt-20 lg:mt-28">
        <SectionHeading
          eyebrow={t("home.categoriesEyebrow")}
          title={t("home.categoriesTitle")}
          href="/shop"
          link={t("common.viewAll")}
        />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
          {categories.map((c, i) => (
            <Reveal key={c.id} delay={(i % 3) * 80}>
              <Tilt className="rounded-2xl">
                <Link
                  href={`/shop?category=${c.slug}`}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-sand sm:aspect-[4/3]"
                >
                  {c.image && (
                    <Image
                      src={c.image}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 33vw, 50vw"
                      className="object-cover transition duration-700 ease-out group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-ink/5 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 sm:p-5">
                    <div>
                      <h3 className="font-serif text-2xl text-white sm:text-[28px]">{categoryName(dict, c.slug, c.name)}</h3>
                      <p className="mt-0.5 text-[13px] text-white/75">{t("common.pieces", { count: c._count.products })}</p>
                    </div>
                    <span className="hidden size-10 place-items-center rounded-full bg-white/90 text-ink transition group-hover:bg-white sm:grid">
                      <ArrowUpRight className="size-4 transition group-hover:rotate-45" />
                    </span>
                  </div>
                </Link>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured */}
      {featured.length > 0 && (
        <section className="container-x mt-20 lg:mt-28">
          <SectionHeading eyebrow={t("home.featuredEyebrow")} title={t("home.featuredTitle")} href="/shop" link={t("common.shopAll")} />
          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 lg:grid-cols-4">
            {featured.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 70}>
                <ProductCard product={toCard(p)} wishlisted={wishlist.has(p.id)} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Wood guide, in 3D */}
      <Reveal as="section" className="container-x mt-20 lg:mt-28">
        <div className="relative overflow-hidden rounded-[28px] bg-sand px-4 py-10 sm:px-10 lg:px-14 lg:py-16">
          <div className="grain pointer-events-none absolute inset-0 opacity-25 mix-blend-multiply" aria-hidden />
          <div className="relative max-w-xl">
            <p className="eyebrow">{t("home.woodEyebrow")}</p>
            <h2 className="heading mt-3 text-4xl leading-tight sm:text-5xl">{t("home.woodTitle")}</h2>
            <p className="mt-4 leading-relaxed text-muted">{t("home.woodIntro")}</p>
          </div>
          <div className="relative mt-10">
            <WoodExplorer />
          </div>
        </div>
      </Reveal>

      {/* Custom orders */}
      <section className="container-x mt-20 lg:mt-28">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-sand lg:aspect-[5/4]">
            <Image src="/images/scenes/studio.jpg" alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </Reveal>
          <Reveal delay={100}>
            <p className="eyebrow">{t("home.customEyebrow")}</p>
            <h2 className="heading mt-3 text-4xl leading-tight sm:text-5xl">{t("home.customTitle")}</h2>
            <p className="mt-4 max-w-lg leading-relaxed text-muted">{t("home.customText")}</p>
            <ol className="mt-8 space-y-5">
              {(
                [
                  [t("home.step1Title"), t("home.step1Text")],
                  [t("home.step2Title"), t("home.step2Text")],
                  [t("home.step3Title"), t("home.step3Text")],
                ] as const
              ).map(([title, text], i) => (
                <li key={title} className="flex gap-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-white font-serif text-wood">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium">{title}</p>
                    <p className="text-sm text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="/contact" className="btn btn-wood btn-lg mt-9">
              {t("home.customCta")} <ArrowRight className="size-4" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* New arrivals */}
      <section className="container-x mt-20 lg:mt-28">
        <SectionHeading eyebrow={t("home.newEyebrow")} title={t("home.newTitle")} href="/shop?sort=newest" link={t("home.newLink")} />
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 lg:grid-cols-4">
          {latest.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 70}>
              <ProductCard product={toCard(p)} wishlisted={wishlist.has(p.id)} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Showroom */}
      <Reveal as="section" className="container-x mt-20 lg:mt-28">
        <div className="flex flex-col gap-8 rounded-[28px] border border-line bg-white p-6 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="eyebrow">{t("home.visitEyebrow")}</p>
            <h2 className="heading mt-3 text-3xl sm:text-4xl">{t("home.visitTitle")}</h2>
            <ul className="mt-5 space-y-2 text-sm text-muted">
              <li className="flex items-center gap-2.5">
                <MapPin className="size-4 shrink-0 text-wood" /> {SHOP.address}
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="size-4 shrink-0 text-wood" /> {SHOP.hours}
              </li>
            </ul>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SHOP.address)}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary btn-lg"
            >
              <MapPin className="size-4" /> {t("home.directions")}
            </a>
            <a href={`tel:${SHOP.phone.replace(/\s/g, "")}`} className="btn btn-outline btn-lg">
              <Phone className="size-4" /> {t("home.callShowroom")}
            </a>
          </div>
        </div>
      </Reveal>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd className="font-serif text-2xl text-ink sm:text-3xl">{value}</dd>
      <dd className="mt-1 text-xs text-muted">{label}</dd>
    </div>
  );
}

function Feature({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <li className="flex flex-col gap-3 bg-cream p-5 sm:flex-row sm:items-center sm:gap-4 sm:p-6">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-wood">{icon}</span>
      <div>
        <p className="text-[15px] font-medium">{title}</p>
        <p className="text-[13px] text-muted">{text}</p>
      </div>
    </li>
  );
}

function SectionHeading({ eyebrow, title, href, link }: { eyebrow: string; title: string; href: string; link: string }) {
  return (
    <Reveal className="flex items-end justify-between gap-6">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="heading mt-3 text-3xl leading-tight sm:text-[42px]">{title}</h2>
      </div>
      <Link
        href={href}
        className="group hidden shrink-0 items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink sm:inline-flex"
      >
        {link} <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
      </Link>
    </Reveal>
  );
}
