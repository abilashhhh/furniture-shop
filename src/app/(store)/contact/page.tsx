import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { SHOP } from "@/lib/config";
import { EnquiryForm } from "./enquiry-form";

export const metadata: Metadata = { title: "Custom orders & contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const user = await getCurrentUser();
  const { topic } = await searchParams;

  return (
    <div className="container-x pt-8 lg:pt-12">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
        <div>
          <p className="eyebrow">Custom orders & contact</p>
          <h1 className="heading mt-3 text-4xl leading-[1.05] sm:text-6xl">Let&apos;s make something for your home.</h1>
          <p className="mt-5 max-w-md leading-relaxed text-muted">
            Tell us what you have in mind — a size, a wood, a photo you saved. Our team will reply within one working
            day with ideas and a quote. Questions about an order or delivery are welcome too.
          </p>

          <ul className="mt-10 space-y-5">
            <ContactRow icon={<Phone className="size-4" />} label="Call us">
              <a href={`tel:${SHOP.phone.replace(/\s/g, "")}`} className="hover:underline">
                {SHOP.phone}
              </a>
            </ContactRow>
            <ContactRow icon={<MessageCircle className="size-4" />} label="WhatsApp">
              <a href={`https://wa.me/${SHOP.whatsapp}`} target="_blank" rel="noreferrer" className="hover:underline">
                Chat with us
              </a>
            </ContactRow>
            <ContactRow icon={<Mail className="size-4" />} label="Email">
              <a href={`mailto:${SHOP.email}`} className="break-all hover:underline">
                {SHOP.email}
              </a>
            </ContactRow>
            <ContactRow icon={<MapPin className="size-4" />} label="Showroom">
              {SHOP.address}
            </ContactRow>
            <ContactRow icon={<Clock className="size-4" />} label="Open">
              {SHOP.hours}
            </ContactRow>
          </ul>
        </div>

        <div className="card p-6 sm:p-8 lg:p-10">
          <h2 className="font-serif text-2xl">Send us a message</h2>
          <p className="mt-1 text-sm text-muted">All fields except phone are required.</p>
          <div className="mt-6">
            <EnquiryForm defaults={{ name: user?.name ?? "", email: user?.email ?? "", phone: user?.phone ?? "", topic }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function ContactRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-wood ring-1 ring-line">{icon}</span>
      <div>
        <p className="text-xs tracking-wide text-muted uppercase">{label}</p>
        <p className="mt-0.5 text-[15px]">{children}</p>
      </div>
    </li>
  );
}
