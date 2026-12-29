"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { saveProduct } from "@/actions/admin";
import { Field } from "@/components/ui/field";
import { GST_RATES } from "@/lib/billing/gst";
import { MATERIALS } from "@/lib/config";
import { cn, slugify } from "@/lib/utils";
import { MobileActionBar } from "@/components/mobile-action-bar";
import { ImageUploader, ModelUploader } from "./image-uploader";

export type ProductFormValues = {
  id?: number;
  name: string;
  slug: string;
  description: string;
  categoryId: number | "";
  material: string;
  finish: string;
  dimensions: string;
  warranty: string;
  price: number | "";
  comparePrice: number | "";
  stock: number | "";
  hsnCode: string;
  gstRate: number;
  images: string[];
  modelUrl: string | null;
  featured: boolean;
  active: boolean;
};

export function ProductForm({
  product,
  categories,
}: {
  product: ProductFormValues;
  categories: { id: number; name: string }[];
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState(saveProduct, null);
  const [name, setName] = useState(product.name);
  const [slugTouched, setSlugTouched] = useState(!!product.id);
  const [slug, setSlug] = useState(product.slug);
  const e = state?.fieldErrors;

  useEffect(() => {
    if (state?.ok) {
      toast.success(state.message);
      router.push("/admin/products");
    } else if (state?.error) {
      toast.error(state.error);
    }
  }, [state, router]);

  const materials = MATERIALS.includes(product.material) || !product.material ? MATERIALS : [...MATERIALS, product.material];

  return (
    <form
      // Submit manually so React doesn't reset the form when validation fails
      onSubmit={(ev) => {
        ev.preventDefault();
        const data = new FormData(ev.currentTarget);
        startTransition(() => action(data));
      }}
      className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6"
      noValidate
    >
      {product.id && <input type="hidden" name="id" value={product.id} />}

      <div className="space-y-4 lg:space-y-6">
        <Section title="Details">
          <Field
            label="Product name"
            name="name"
            value={name}
            onChange={(ev) => {
              setName(ev.target.value);
              if (!slugTouched) setSlug(slugify(ev.target.value));
            }}
            error={e?.name}
            placeholder="e.g. Kaya Teak Platform Bed"
          />
          <Field
            label="URL slug"
            name="slug"
            value={slug}
            onChange={(ev) => {
              setSlugTouched(true);
              setSlug(slugify(ev.target.value));
            }}
            error={e?.slug}
            hint={`/product/${slug || "…"}`}
          />
          <Field
            as="textarea"
            label="Description"
            name="description"
            rows={6}
            defaultValue={product.description}
            error={e?.description}
            placeholder="What makes this piece special — wood, joinery, comfort, where it works best."
          />
        </Section>

        <Section title="Images">
          <ImageUploader name="images" initial={product.images} />
          {e?.images && <p className="field-error">{e.images}</p>}
        </Section>

        <Section title="3D model">
          <ModelUploader name="modelUrl" initial={product.modelUrl} />
          {e?.modelUrl && <p className="field-error">{e.modelUrl}</p>}
        </Section>

        <Section title="Materials & size">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="material">
                Wood
              </label>
              <input
                id="material"
                name="material"
                list="materials"
                defaultValue={product.material}
                className={cn("input", e?.material && "border-red-400")}
                placeholder="Teak"
              />
              <datalist id="materials">
                {materials.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
              {e?.material && <p className="field-error">{e.material}</p>}
            </div>
            <Field label="Finish / upholstery" name="finish" defaultValue={product.finish} error={e?.finish} placeholder="Natural oil" />
            <Field
              label="Dimensions"
              name="dimensions"
              defaultValue={product.dimensions}
              error={e?.dimensions}
              placeholder="King · 213 × 190 × 30 cm"
            />
            <Field label="Warranty" name="warranty" defaultValue={product.warranty} error={e?.warranty} placeholder="10 years" />
          </div>
        </Section>
      </div>

      <div className="space-y-4 lg:space-y-6">
        <Section title="Status">
          <Toggle name="active" defaultChecked={product.active} label="Visible in store" hint="Hidden products can't be bought." />
          <Toggle name="featured" defaultChecked={product.featured} label="Featured" hint="Shown on the home page." />
        </Section>

        <Section title="Organise">
          <div>
            <label className="label" htmlFor="categoryId">
              Category
            </label>
            <select
              id="categoryId"
              name="categoryId"
              defaultValue={product.categoryId}
              className={cn("input", e?.categoryId && "border-red-400")}
            >
              <option value="">Choose…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {e?.categoryId && <p className="field-error">{e.categoryId}</p>}
          </div>
        </Section>

        <Section title="Pricing & stock">
          <Field label="Price (₹)" name="price" type="number" min={0} inputMode="numeric" defaultValue={product.price} error={e?.price} />
          <Field
            label="Compare-at price (₹)"
            name="comparePrice"
            type="number"
            min={0}
            inputMode="numeric"
            defaultValue={product.comparePrice}
            error={e?.comparePrice}
            hint="Optional. Shows the price as a sale."
          />
          <Field label="Units in stock" name="stock" type="number" min={0} inputMode="numeric" defaultValue={product.stock} error={e?.stock} />
        </Section>

        <Section title="GST">
          <Field
            label="HSN code"
            name="hsnCode"
            inputMode="numeric"
            defaultValue={product.hsnCode}
            error={e?.hsnCode}
            hint="Usually 9401 for chairs and sofas, 9403 for other furniture. Check with your accountant."
          />
          <div>
            <label className="label" htmlFor="gstRate">
              GST rate
            </label>
            <select id="gstRate" name="gstRate" defaultValue={product.gstRate} className="input">
              {GST_RATES.map((r) => (
                <option key={r} value={r}>
                  {r}%
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-muted">Already included in the price above.</p>
          </div>
        </Section>

        <div className="hidden gap-2 lg:sticky lg:top-6 lg:flex">
          <FormActions pending={pending} isEdit={!!product.id} />
        </div>
      </div>

      {/* On phones and tablets the save button stays pinned to the bottom of the screen */}
      <MobileActionBar>
        <FormActions pending={pending} isEdit={!!product.id} />
      </MobileActionBar>
    </form>
  );
}

function FormActions({ pending, isEdit }: { pending: boolean; isEdit: boolean }) {
  return (
    <>
      <Link href="/admin/products" className="btn btn-outline flex-1">
        Cancel
      </Link>
      <button type="submit" disabled={pending} className="btn btn-primary flex-1">
        {pending && <LoaderCircle className="size-4 animate-spin" />}
        {pending ? "Saving…" : isEdit ? "Save changes" : "Create product"}
      </button>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="mb-4 font-medium">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Toggle({ name, label, hint, defaultChecked }: { name: string; label: string; hint: string; defaultChecked: boolean }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-muted">{hint}</span>
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
        <span className="h-6 w-11 rounded-full bg-line transition peer-checked:bg-moss peer-focus-visible:ring-2 peer-focus-visible:ring-wood peer-focus-visible:ring-offset-2" />
        <span className="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}
