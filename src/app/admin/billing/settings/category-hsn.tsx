"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { setCategoryHsn } from "@/actions/billing";
import { GST_RATES } from "@/lib/billing/gst";

type Category = { id: number; name: string; count: number; suggested: string };

export function CategoryHsn({ categories }: { categories: Category[] }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="font-medium">Products without an HSN code</h2>
      <p className="mt-1 text-sm text-muted">Set a code for a whole category, after checking it with your accountant. You can change single products on their own page.</p>
      <ul className="mt-3 divide-y divide-line">
        {categories.map((c) => (
          <Row key={c.id} category={c} />
        ))}
      </ul>
    </section>
  );
}

function Row({ category }: { category: Category }) {
  const router = useRouter();
  const [hsn, setHsn] = useState(category.suggested);
  const [rate, setRate] = useState(18);
  const [pending, startTransition] = useTransition();

  return (
    <li className="flex flex-wrap items-center gap-2 py-3">
      <span className="min-w-36 flex-1 text-sm">
        <span className="font-medium">{category.name}</span>{" "}
        <span className="text-muted">
          · {category.count} {category.count === 1 ? "product" : "products"}
        </span>
      </span>
      <input value={hsn} onChange={(e) => setHsn(e.target.value)} inputMode="numeric" className="input h-10 w-28" aria-label={`HSN code for ${category.name}`} />
      <select value={rate} onChange={(e) => setRate(Number(e.target.value))} className="input h-10 w-24" aria-label={`GST rate for ${category.name}`}>
        {GST_RATES.map((r) => (
          <option key={r} value={r}>
            {r}%
          </option>
        ))}
      </select>
      <button
        className="btn btn-outline btn-sm h-10"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const res = await setCategoryHsn(category.id, hsn.trim(), rate);
            if (res?.error) toast.error(res.error);
            else toast.success(res?.message);
            router.refresh();
          })
        }
      >
        Apply
      </button>
    </li>
  );
}
