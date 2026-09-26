import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getI18n } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { SHOP } from "@/lib/config";
import { cn, displayType } from "@/lib/utils";
import { EnquiryForm } from "./enquiry-form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t("contact.metaTitle") };
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const [user, { t, locale }] = await Promise.all([getCurrentUser(), getI18n()]);
  const { topic } = await searchParams;

  return (
    <div className="container-x pt-8 lg:pt-12">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
        <div>
          <p className="eyebrow">{t("contact.eyebrow")}</p>
          <h1 className={cn("heading mt-3 leading-[1.05]", displayType(locale, "text-4xl sm:text-6xl", "text-3xl sm:text-5xl"))}>
            {t("contact.title")}
          </h1>
          <p className="mt-5 max-w-md leading-relaxed text-muted">{t("contact.intro")}</p>

          <ul className="mt-10 space-y-5">
            <ContactRow icon={<Phone className="size-4" />} label={t("contact.callUs")}>
              <a href={`tel:${SHOP.phone.replace(/\s/g, "")}`} className="hover:underline">
                {SHOP.phone}
              </a>
            </ContactRow>
            <ContactRow icon={<MessageCircle className="size-4" />} label={t("contact.whatsapp")}>
              <a href={`https://wa.me/${SHOP.whatsapp}`} target="_blank" rel="noreferrer" className="hover:underline">
                {t("contact.chat")}
              </a>
            </ContactRow>
            <ContactRow icon={<Mail className="size-4" />} label={t("contact.email")}>
              <a href={`mailto:${SHOP.email}`} className="break-all hover:underline">
                {SHOP.email}
              </a>
            </ContactRow>
            <ContactRow icon={<MapPin className="size-4" />} label={t("contact.showroom")}>
              {SHOP.address}
            </ContactRow>
            <ContactRow icon={<Clock className="size-4" />} label={t("contact.open")}>
              {SHOP.hours}
            </ContactRow>
          </ul>
        </div>

        <div className="card p-6 sm:p-8 lg:p-10">
          <h2 className="font-serif text-2xl">{t("contact.formTitle")}</h2>
          <p className="mt-1 text-sm text-muted">{t("contact.formHint")}</p>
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
