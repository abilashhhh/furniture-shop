import type { Metadata, Viewport } from "next";
import {
  Fraunces,
  Inter,
  Noto_Sans_Devanagari,
  Noto_Sans_Malayalam,
  Noto_Sans_Tamil,
  Noto_Serif_Devanagari,
  Noto_Serif_Malayalam,
  Noto_Serif_Tamil,
} from "next/font/google";
import { Toaster } from "sonner";
import { CartProvider } from "@/components/cart-provider";
import { I18nProvider } from "@/i18n/client";
import { getI18n } from "@/i18n/server";
import { SHOP } from "@/lib/config";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", axes: ["opsz"] });

// Indian-script fonts. Not preloaded: browsers only download them when that script is on the page.
// (next/font needs literal options, so each call spells them out.)
const sansMl = Noto_Sans_Malayalam({ subsets: ["malayalam"], variable: "--font-sans-ml", display: "swap", preload: false });
const sansTa = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--font-sans-ta", display: "swap", preload: false });
const sansHi = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-sans-hi", display: "swap", preload: false });
const serifMl = Noto_Serif_Malayalam({ subsets: ["malayalam"], variable: "--font-serif-ml", display: "swap", preload: false });
const serifTa = Noto_Serif_Tamil({ subsets: ["tamil"], variable: "--font-serif-ta", display: "swap", preload: false });
const serifHi = Noto_Serif_Devanagari({ subsets: ["devanagari"], variable: "--font-serif-hi", display: "swap", preload: false });

const fontVars = [inter, fraunces, sansMl, sansTa, sansHi, serifMl, serifTa, serifHi].map((f) => f.variable).join(" ");

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: { default: `${SHOP.name} · ${t("meta.title")}`, template: `%s · ${SHOP.name}` },
    description: t("meta.description"),
  };
}

export const viewport: Viewport = {
  themeColor: "#f7f4ef",
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, dict } = await getI18n();

  return (
    <html lang={locale} className={fontVars}>
      <head>
        {/* Without JavaScript, show content that would otherwise fade in on scroll */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;translate:none!important}`}</style>
        </noscript>
      </head>
      <body className="min-h-dvh">
        <I18nProvider locale={locale} dict={dict}>
          <CartProvider>{children}</CartProvider>
        </I18nProvider>
        <Toaster
          position="bottom-center"
          // lift toasts above the sticky action bars used on phones
          mobileOffset={{ bottom: "calc(84px + env(safe-area-inset-bottom))" }}
          toastOptions={{
            classNames: {
              toast: "!rounded-2xl !border-line !bg-white !text-ink !shadow-lg !font-sans",
              description: "!text-muted",
              actionButton: "!bg-ink !text-cream !rounded-full",
            },
          }}
        />
      </body>
    </html>
  );
}
