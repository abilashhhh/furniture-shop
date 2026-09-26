import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, MapPin, Phone, Ruler, ShieldCheck, TreePine, Truck } from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import { getCurrentUser } from "@/lib/auth";
import { FREE_SHIPPING_THRESHOLD, SHOP } from "@/lib/config";
import { db } from "@/lib/db";
import { cardSelect, getWishlistIds, toCard } from "@/lib/products";
import { formatPrice, parseImages } from "@/lib/utils";

const woods = [
  {
    name: "Teak",
    swatch: "linear-gradient(135deg,#a9743f,#7d5129)",
    note: "Naturally oily, termite and moisture resistant. The gold standard for heirloom beds, wardrobes and dining.",
  },
  {
    name: "Rosewood",
    swatch: "linear-gradient(135deg,#6b3a30,#3f201b)",
    note: "Dense and dark with rich grain. Traditional choice for statement pieces that last a lifetime.",
  },
  {
    name: "Sheesham",
    swatch: "linear-gradient(135deg,#8a5634,#5c3620)",
    note: "Strong, beautifully figured Indian hardwood. Great value for beds, sofas and everyday tables.",
  },
  {
    name: "Mango Wood",
    swatch: "linear-gradient(135deg,#c89c6c,#9c6f45)",
    note: "Light, sustainable and warm-toned. Perfect for consoles, sideboards and coffee tables.",
  },
];

export default async function HomePage() {
  const user = await getCurrentUser();
  const [categories, featured, latest, heroProduct, wishlist] = await Promise.all([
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
    db.product.findFirst({
      where: { active: true, featured: true, category: { slug: "sofas" } },
      select: { name: true, slug: true, price: true, images: true },
    }),
    getWishlistIds(user?.id),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="container-x pt-4 lg:pt-8">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex animate-fade-up flex-col justify-center py-4 lg:col-span-5 lg:py-14">
            <p className="eyebrow">Handcrafted solid wood furniture</p>
            <h1 className="heading mt-5 text-[44px] leading-[1.02] sm:text-6xl lg:text-[76px]">
              Furniture made to be <em className="text-wood italic">lived with.</em>
            </h1>
            <p className="mt-6 max-w-md text-[17px] leading-relaxed text-muted">
              Beds, sofas, dining sets and storage in teak, rosewood and sheesham — built by hand, finished with care
              and delivered to your door.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-primary btn-lg">
                Shop the collection <ArrowRight className="size-4" />
              </Link>
              <Link href="/contact" className="btn btn-outline btn-lg">
                Request a custom piece
              </Link>
            </div>
            <dl className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6">
              <Stat label="Solid wood" value="100%" />
              <Stat label="Year warranty" value="Up to 10" />
              <Stat label="Wood types" value="9+" />
            </dl>
          </div>

          <div className="relative lg:col-span-7">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-sand sm:aspect-[16/12] lg:aspect-auto lg:h-full lg:min-h-[620px]">
              <Image
                src="/images/scenes/hero.jpg"
                alt="A warm living room furnished with wooden and leather furniture"
                fill
                priority
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent" />
            </div>
            {heroProduct && (
              <Link
                href={`/product/${heroProduct.slug}`}
                className="group absolute bottom-4 left-4 flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-2xl bg-white/90 p-2.5 pr-4 shadow-xl shadow-ink/10 backdrop-blur-md transition hover:bg-white sm:bottom-6 sm:left-6"
              >
                <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                  <Image src={parseImages(heroProduct.images)[0]} alt="" fill sizes="56px" className="object-cover" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-semibold tracking-[0.14em] text-wood uppercase">Bestseller</span>
                  <span className="block truncate text-sm font-medium">{heroProduct.name}</span>
                  <span className="block text-sm text-muted">{formatPrice(heroProduct.price)}</span>
                </span>
                <ArrowUpRight className="ml-1 size-4 shrink-0 text-muted transition group-hover:text-ink" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Promises */}
      <section className="container-x mt-14 lg:mt-20">
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
          <Feature icon={<TreePine className="size-5" />} title="Solid hardwood" text="No particle board, ever." />
          <Feature icon={<Ruler className="size-5" />} title="Made to measure" text="Custom sizes & finishes." />
          <Feature
            icon={<Truck className="size-5" />}
            title="Free delivery"
            text={`On orders over ${formatPrice(FREE_SHIPPING_THRESHOLD)}.`}
          />
          <Feature icon={<ShieldCheck className="size-5" />} title="Built to last" text="Up to 10-year warranty." />
        </ul>
      </section>

      {/* Categories */}
      <section className="container-x mt-20 lg:mt-28">
        <SectionHeading eyebrow="Shop by room" title="Find the piece you've been missing" href="/shop" link="View all" />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
          {categories.map((c, i) => (
            <Link
              key={c.id}
              href={`/shop?category=${c.slug}`}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand sm:aspect-[4/3]"
            >
              {c.image && (
                <Image
                  src={c.image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 33vw, 50vw"
                  priority={i < 3}
                  className="object-cover transition duration-700 ease-out group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-ink/5 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 sm:p-5">
                <div>
                  <h3 className="font-serif text-2xl text-white sm:text-[28px]">{c.name}</h3>
                  <p className="mt-0.5 text-[13px] text-white/75">{c._count.products} pieces</p>
                </div>
                <span className="hidden size-10 place-items-center rounded-full bg-white/90 text-ink transition group-hover:bg-white sm:grid">
                  <ArrowUpRight className="size-4 transition group-hover:rotate-45" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      {featured.length > 0 && (
        <section className="container-x mt-20 lg:mt-28">
          <SectionHeading eyebrow="Customer favourites" title="Pieces people love" href="/shop" link="Shop all" />
          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={toCard(p)} wishlisted={wishlist.has(p.id)} />
            ))}
          </div>
        </section>
      )}

      {/* Wood guide */}
      <section className="container-x mt-20 lg:mt-28">
        <div className="rounded-[28px] bg-sand px-5 py-12 sm:px-10 lg:px-14 lg:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
            <div>
              <p className="eyebrow">Know your wood</p>
              <h2 className="heading mt-3 text-4xl leading-tight sm:text-5xl">Every grain tells a story.</h2>
              <p className="mt-4 max-w-sm leading-relaxed text-muted">
                We work only with seasoned, kiln-dried hardwoods. Not sure which is right for your home? Here&apos;s a
                quick guide.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {woods.map((w) => (
                <Link
                  key={w.name}
                  href={`/shop?material=${encodeURIComponent(w.name)}`}
                  className="group rounded-2xl bg-cream p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/5"
                >
                  <div className="flex items-center justify-between">
                    <span className="size-10 rounded-full ring-4 ring-white" style={{ background: w.swatch }} />
                    <ArrowUpRight className="size-4 text-muted transition group-hover:rotate-45 group-hover:text-ink" />
                  </div>
                  <h3 className="mt-4 font-serif text-2xl">{w.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{w.note}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Custom orders */}
      <section className="container-x mt-20 lg:mt-28">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-sand lg:aspect-[5/4]">
            <Image
              src="/images/scenes/studio.jpg"
              alt="A living room with custom wooden furniture"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="eyebrow">Made to measure</p>
            <h2 className="heading mt-3 text-4xl leading-tight sm:text-5xl">Have a space in mind? We&apos;ll build for it.</h2>
            <p className="mt-4 max-w-lg leading-relaxed text-muted">
              From a seven-foot teak dining table to a wardrobe that fits an awkward alcove — our carpenters make pieces
              to your exact size, wood and finish.
            </p>
            <ol className="mt-8 space-y-5">
              {[
                ["Share your idea", "Send a sketch, photo or just the measurements."],
                ["Get a design & quote", "We suggest woods and finishes, with a clear price."],
                ["Crafted & delivered", "Built in our workshop and installed at your home."],
              ].map(([title, text], i) => (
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
              Start a custom order <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section className="container-x mt-20 lg:mt-28">
        <SectionHeading eyebrow="Just arrived" title="New in the showroom" href="/shop?sort=newest" link="See what's new" />
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 lg:grid-cols-4">
          {latest.map((p) => (
            <ProductCard key={p.id} product={toCard(p)} wishlisted={wishlist.has(p.id)} />
          ))}
        </div>
      </section>

      {/* Showroom */}
      <section className="container-x mt-20 lg:mt-28">
        <div className="flex flex-col gap-8 rounded-[28px] border border-line bg-white p-6 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="eyebrow">Visit us</p>
            <h2 className="heading mt-3 text-3xl sm:text-4xl">Sit on it before you buy it.</h2>
            <ul className="mt-5 space-y-2 text-sm text-muted">
              <li className="flex items-center gap-2.5">
                <MapPin className="size-4 text-wood" /> {SHOP.address}
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="size-4 text-wood" /> {SHOP.hours}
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
              <MapPin className="size-4" /> Get directions
            </a>
            <a href={`tel:${SHOP.phone.replace(/\s/g, "")}`} className="btn btn-outline btn-lg">
              <Phone className="size-4" /> Call the showroom
            </a>
          </div>
        </div>
      </section>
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
    <div className="flex items-end justify-between gap-6">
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
    </div>
  );
}
