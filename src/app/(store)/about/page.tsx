import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Hammer, Leaf, Ruler, ShieldCheck } from "lucide-react";

export const metadata: Metadata = { title: "Our story" };

const values = [
  { icon: <Leaf className="size-5" />, title: "Honest materials", text: "Seasoned, kiln-dried hardwoods. No particle board or hidden fillers." },
  { icon: <Hammer className="size-5" />, title: "Real joinery", text: "Mortise-and-tenon and dovetail joints that stay tight for decades." },
  { icon: <Ruler className="size-5" />, title: "Made to fit", text: "Any piece can be resized or refinished to suit your space." },
  { icon: <ShieldCheck className="size-5" />, title: "Backed by warranty", text: "Up to 10 years on frames, and help whenever you need it." },
];

export default function AboutPage() {
  return (
    <div className="pt-8 lg:pt-12">
      <section className="container-x">
        <p className="eyebrow">Our story</p>
        <h1 className="heading mt-3 max-w-4xl text-4xl leading-[1.05] sm:text-6xl lg:text-7xl">
          A family workshop that believes furniture should outlive trends.
        </h1>
      </section>

      <section className="container-x mt-12">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] bg-sand sm:aspect-[21/9]">
          <Image src="/images/scenes/living-2.jpg" alt="A calm living room with wooden furniture" fill priority sizes="100vw" className="object-cover" />
        </div>
      </section>

      <section className="container-x mt-16 grid gap-10 lg:grid-cols-2 lg:gap-20">
        <p className="font-serif text-2xl leading-snug text-ink sm:text-3xl">
          Meachery Furnitures began with a simple idea: make pieces the way they used to be made — from solid wood, by
          hand — and sell them at honest prices.
        </p>
        <div className="space-y-4 leading-relaxed text-muted">
          <p>
            Every bed, sofa frame, dining table and wardrobe starts as rough-sawn timber in our workshop. Our carpenters
            select each board for grain and strength, then shape, join and finish it by hand.
          </p>
          <p>
            We work with teak, rosewood, sheesham, mango wood and more — the same timbers that have furnished homes for
            generations. And because we make everything ourselves, we can build to your exact measurements.
          </p>
        </div>
      </section>

      <section className="container-x mt-20">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <li key={v.title} className="card p-6">
              <span className="grid size-11 place-items-center rounded-full bg-sand text-wood">{v.icon}</span>
              <h3 className="mt-5 font-serif text-xl">{v.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{v.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-x mt-20">
        <div className="flex flex-col items-start gap-6 rounded-[28px] bg-ink px-6 py-12 text-cream sm:px-12 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-serif text-3xl sm:text-4xl">Come see the craft up close.</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-lg bg-cream text-ink hover:bg-white">
              Shop the collection <ArrowRight className="size-4" />
            </Link>
            <Link href="/contact" className="btn btn-lg border border-cream/25 text-cream hover:bg-cream/10">
              Visit the showroom
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
