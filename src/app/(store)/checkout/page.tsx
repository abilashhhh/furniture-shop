import type { Metadata } from "next";
import { getI18n } from "@/i18n/server";
import { requireUser } from "@/lib/auth";
import { CheckoutForm } from "./checkout-form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t("checkout.title") };
}

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  return <CheckoutForm defaults={{ fullName: user.name, phone: user.phone ?? "" }} />;
}
