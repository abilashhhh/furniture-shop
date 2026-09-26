import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Toaster } from "sonner";
import { CartProvider } from "@/components/cart-provider";
import { SHOP } from "@/lib/config";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", axes: ["opsz"] });

export const metadata: Metadata = {
  title: { default: `${SHOP.name} · Solid wood furniture`, template: `%s · ${SHOP.name}` },
  description: "Handcrafted solid wood beds, sofas, dining sets, chairs, tables and storage from Meachery Furnitures.",
};

export const viewport: Viewport = {
  themeColor: "#f7f4ef",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="min-h-dvh">
        <CartProvider>{children}</CartProvider>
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
