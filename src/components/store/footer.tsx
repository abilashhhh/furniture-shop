import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/logo";
import { SHOP } from "@/lib/config";

export function Footer({ categories }: { categories: { name: string; slug: string }[] }) {
  return (
    <footer className="mt-16 bg-ink text-cream sm:mt-24">
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-10 py-12 sm:py-16 md:gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="col-span-2 max-w-xs md:col-span-1">
          <Logo light />
          <p className="mt-5 text-sm leading-relaxed text-cream/60">
            Solid wood furniture, built by hand and finished with care. Beds, sofas, dining and storage made to be lived
            with for generations.
          </p>
        </div>

        <FooterColumn title="Shop">
          <FooterLink href="/shop">All furniture</FooterLink>
          {categories.map((c) => (
            <FooterLink key={c.slug} href={`/shop?category=${c.slug}`}>
              {c.name}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title="Help">
          <FooterLink href="/contact">Custom orders</FooterLink>
          <FooterLink href="/contact">Contact us</FooterLink>
          <FooterLink href="/account">My orders</FooterLink>
          <FooterLink href="/wishlist">Wishlist</FooterLink>
          <FooterLink href="/about">Our story</FooterLink>
        </FooterColumn>

        <FooterColumn title="Visit the showroom" className="col-span-2 md:col-span-1">
          <li className="flex gap-3 text-sm text-cream/70">
            <MapPin className="mt-0.5 size-4 shrink-0 text-wood-light" /> {SHOP.address}
          </li>
          <li className="flex gap-3 text-sm text-cream/70">
            <Clock className="mt-0.5 size-4 shrink-0 text-wood-light" /> {SHOP.hours}
          </li>
          <li>
            <a href={`tel:${SHOP.phone.replace(/\s/g, "")}`} className="flex gap-3 text-sm text-cream/70 hover:text-cream">
              <Phone className="mt-0.5 size-4 shrink-0 text-wood-light" /> {SHOP.phone}
            </a>
          </li>
          <li>
            <a href={`mailto:${SHOP.email}`} className="flex gap-3 text-sm break-all text-cream/70 hover:text-cream">
              <Mail className="mt-0.5 size-4 shrink-0 text-wood-light" /> {SHOP.email}
            </a>
          </li>
        </FooterColumn>
      </div>
      <div className="border-t border-cream/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-cream/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SHOP.name}. All rights reserved.
          </p>
          <p>Handcrafted in Kerala · Delivered with care</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <h3 className="mb-4 text-[11px] font-semibold tracking-[0.18em] text-cream/50 uppercase">{title}</h3>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-sm text-cream/70 transition-colors hover:text-cream">
        {children}
      </Link>
    </li>
  );
}
