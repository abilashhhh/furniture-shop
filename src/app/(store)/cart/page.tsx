import type { Metadata } from "next";
import { getI18n } from "@/i18n/server";
import { CartView } from "./cart-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t("cart.title") };
}

export default function CartPage() {
  return <CartView />;
}
