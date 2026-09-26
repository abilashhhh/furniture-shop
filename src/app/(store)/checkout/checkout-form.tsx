"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { ArrowLeft, Check, LoaderCircle, Lock } from "lucide-react";
import { toast } from "sonner";
import { placeOrder } from "@/actions/store";
import { useCart } from "@/components/cart-provider";
import { MobileActionBar, useInView } from "@/components/mobile-action-bar";
import { Totals } from "@/components/store/order-summary";
import { Field } from "@/components/ui/field";
import { useI18n } from "@/i18n/client";
import { PAYMENT_METHODS, shippingFor } from "@/lib/config";
import { cn, formatPrice } from "@/lib/utils";

export function CheckoutForm({ defaults }: { defaults: { fullName: string; phone: string } }) {
  const { t } = useI18n();
  const { items, ready, subtotal, clear } = useCart();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [payment, setPayment] = useState<string>(PAYMENT_METHODS[0].value);
  const [placed, setPlaced] = useState(false);
  const submitRef = useRef<HTMLButtonElement>(null);
  const submitVisible = useInView(submitRef, false);

  if (!ready || placed) return <div className="container-x min-h-[60vh]" />;

  if (items.length === 0) {
    return (
      <div className="container-x flex flex-col items-center py-28 text-center">
        <h1 className="heading text-4xl">{t("checkout.nothingTitle")}</h1>
        <p className="mt-3 text-muted">{t("checkout.nothingText")}</p>
        <Link href="/shop" className="btn btn-primary btn-lg mt-8">
          {t("cart.browse")}
        </Link>
      </div>
    );
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    startTransition(async () => {
      const res = await placeOrder({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        fullName: data.fullName,
        phone: data.phone,
        addressLine: data.addressLine,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        notes: data.notes,
        paymentMethod: payment,
      });
      if (res.ok) {
        toast.dismiss();
        setPlaced(true);
        clear();
        router.push(`/account/orders/${res.orderId}?placed=1`);
        return;
      }
      setErrors(res.fieldErrors ?? {});
      toast.error(res.error);
    });
  }

  return (
    <div className="container-x pt-8 lg:pt-12">
      <Link href="/cart" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> {t("checkout.backToCart")}
      </Link>
      <h1 className="heading mt-4 text-4xl sm:text-5xl">{t("checkout.title")}</h1>

      <form onSubmit={onSubmit} className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-14" noValidate>
        <div className="space-y-10">
          <fieldset>
            <legend className="font-serif text-2xl">{t("checkout.deliveryDetails")}</legend>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={t("checkout.fullName")} name="fullName" defaultValue={defaults.fullName} error={errors.fullName} autoComplete="name" />
              <Field label={t("checkout.phone")} name="phone" type="tel" defaultValue={defaults.phone} error={errors.phone} autoComplete="tel" />
              <div className="sm:col-span-2">
                <Field
                  label={t("checkout.address")}
                  name="addressLine"
                  placeholder={t("checkout.addressPlaceholder")}
                  error={errors.addressLine}
                  autoComplete="street-address"
                />
              </div>
              <Field label={t("checkout.city")} name="city" error={errors.city} autoComplete="address-level2" />
              <div className="grid grid-cols-2 gap-4">
                <Field label={t("checkout.state")} name="state" defaultValue="Kerala" error={errors.state} autoComplete="address-level1" />
                <Field label={t("checkout.pincode")} name="pincode" inputMode="numeric" maxLength={6} error={errors.pincode} autoComplete="postal-code" />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="notes">
                  {t("checkout.notes")} <span className="font-normal text-muted">{t("common.optional")}</span>
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={3}
                  className="input"
                  placeholder={t("checkout.notesPlaceholder")}
                />
              </div>
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-serif text-2xl">{t("checkout.payment")}</legend>
            <p className="mt-1 text-sm text-muted">{t("checkout.paymentNote")}</p>
            <div className="mt-5 grid gap-3">
              {PAYMENT_METHODS.map((m) => (
                <label
                  key={m.value}
                  className={cn(
                    "flex cursor-pointer items-start gap-4 rounded-2xl border bg-white p-4 transition",
                    payment === m.value ? "border-ink ring-1 ring-ink" : "border-line hover:border-ink/30",
                  )}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={m.value}
                    checked={payment === m.value}
                    onChange={() => setPayment(m.value)}
                    className="sr-only"
                  />
                  <span
                    className={cn(
                      "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition",
                      payment === m.value ? "border-ink bg-ink text-cream" : "border-line",
                    )}
                  >
                    {payment === m.value && <Check className="size-3" />}
                  </span>
                  <span>
                    <span className="block text-sm font-medium">{t(`checkout.methods.${m.value}.label`)}</span>
                    <span className="block text-[13px] text-muted">{t(`checkout.methods.${m.value}.hint`)}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <aside>
          <div className="card sticky top-28 p-5 sm:p-6">
            <h2 className="font-serif text-2xl">{t("checkout.yourOrder")}</h2>
            <ul className="mt-5 max-h-72 space-y-4 overflow-y-auto pr-1">
              {items.map((i) => (
                <li key={i.productId} className="flex items-center gap-3">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-sand">
                    {i.image && <Image src={i.image} alt="" fill sizes="56px" className="object-cover" />}
                    <span className="absolute -top-0 -right-0 grid size-5 place-items-center rounded-bl-lg bg-ink text-[10px] font-semibold text-cream">
                      {i.quantity}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm">{i.name}</span>
                  <span className="text-sm font-medium">{formatPrice(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 border-t border-line pt-5">
              <Totals subtotal={subtotal} />
            </div>
            <button ref={submitRef} type="submit" disabled={pending} className="btn btn-primary btn-lg mt-6 w-full">
              {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Lock className="size-4" />}
              {pending ? t("checkout.placing") : t("checkout.placeOrder")}
            </button>
            <p className="mt-3 text-center text-xs text-muted">{t("checkout.callToConfirm")}</p>
          </div>
        </aside>

        <MobileActionBar show={!submitVisible}>
          <div className="flex-1">
            <p className="text-xs text-muted">{t("checkout.totalPayOnDelivery")}</p>
            <p className="text-lg font-semibold">{formatPrice(subtotal + shippingFor(subtotal))}</p>
          </div>
          <button type="submit" disabled={pending} className="btn btn-primary shrink-0 px-6" tabIndex={submitVisible ? -1 : 0}>
            {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Lock className="size-4" />}
            {pending ? t("checkout.placingShort") : t("checkout.placeOrder")}
          </button>
        </MobileActionBar>
      </form>
    </div>
  );
}

