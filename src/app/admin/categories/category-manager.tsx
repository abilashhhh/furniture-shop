"use client";

import Image from "next/image";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useState, useTransition } from "react";
import { LoaderCircle, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { deleteCategory, saveCategory } from "@/actions/admin";
import { SingleImageUploader } from "@/components/admin/image-uploader";
import { Field } from "@/components/ui/field";

type Category = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  sortOrder: number;
  count: number;
};

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [pending, startDelete] = useTransition();

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((c) => (
          <article key={c.id} className="card overflow-hidden">
            <div className="relative aspect-[16/9] bg-sand">
              {c.image && <Image src={c.image} alt="" fill sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw" className="object-cover" />}
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-medium">{c.name}</h2>
                  <Link href={`/admin/products?category=${c.slug}`} className="text-sm text-muted hover:text-ink hover:underline">
                    {c.count} {c.count === 1 ? "product" : "products"}
                  </Link>
                </div>
                <div className="flex gap-1">
                  <button className="icon-btn size-9" aria-label={`Edit ${c.name}`} onClick={() => setEditing(c)}>
                    <Pencil className="size-4" />
                  </button>
                  <button
                    className="icon-btn size-9 hover:bg-red-50 hover:text-red-700"
                    aria-label={`Delete ${c.name}`}
                    disabled={pending}
                    onClick={() => {
                      if (!confirm(`Delete the "${c.name}" category?`)) return;
                      startDelete(async () => {
                        const res = await deleteCategory(c.id);
                        if (res?.error) toast.error(res.error);
                        else toast.success(res?.message);
                      });
                    }}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              {c.description && <p className="mt-2 line-clamp-2 text-sm text-muted">{c.description}</p>}
            </div>
          </article>
        ))}

        <button
          onClick={() => setEditing("new")}
          className="flex min-h-56 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line text-muted transition hover:border-ink/30 hover:text-ink"
        >
          <Plus className="size-6" />
          <span className="text-sm font-medium">Add category</span>
        </button>
      </div>

      {editing && (
        <CategoryDialog
          key={editing === "new" ? "new" : editing.id}
          category={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          nextSortOrder={categories.length}
        />
      )}
    </>
  );
}

function CategoryDialog({ category, onClose, nextSortOrder }: { category: Category | null; onClose: () => void; nextSortOrder: number }) {
  const [state, action, pending] = useActionState(saveCategory, null);

  useEffect(() => {
    if (state?.ok) {
      toast.success(state.message);
      onClose();
    }
  }, [state, onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-end sm:place-items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="category-dialog-title">
      <div className="absolute inset-0 animate-fade-in bg-ink/40 backdrop-blur-sm" onClick={onClose} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          startTransition(() => action(data));
        }}
        className="relative max-h-[90dvh] w-full animate-fade-up overflow-y-auto rounded-t-3xl bg-white px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:max-w-md sm:rounded-3xl"
        noValidate
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="category-dialog-title" className="text-lg font-semibold">
            {category ? "Edit category" : "New category"}
          </h2>
          <button type="button" className="icon-btn -mr-2" onClick={onClose} aria-label="Close">
            <X className="size-5" />
          </button>
        </div>
        {category && <input type="hidden" name="id" value={category.id} />}
        <div className="space-y-4">
          <Field label="Name" name="name" defaultValue={category?.name} error={state?.fieldErrors?.name} autoFocus />
          <Field
            as="textarea"
            label="Description"
            name="description"
            rows={3}
            defaultValue={category?.description}
            error={state?.fieldErrors?.description}
          />
          <div>
            <p className="label">Cover image</p>
            <SingleImageUploader name="image" initial={category?.image ?? null} />
            {state?.fieldErrors?.image && <p className="field-error">{state.fieldErrors.image}</p>}
          </div>
          <Field
            label="Display order"
            name="sortOrder"
            type="number"
            min={0}
            defaultValue={category?.sortOrder ?? nextSortOrder}
            hint="Lower numbers appear first in menus."
            error={state?.fieldErrors?.sortOrder}
          />
        </div>
        <div className="mt-6 flex gap-2">
          <button type="button" className="btn btn-outline flex-1" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary flex-1" disabled={pending}>
            {pending && <LoaderCircle className="size-4 animate-spin" />}
            {category ? "Save" : "Create"}
          </button>
        </div>
      </form>
    </div>
  );
}
