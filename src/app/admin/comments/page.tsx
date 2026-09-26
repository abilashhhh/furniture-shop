import Image from "next/image";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { ExternalLink, MessagesSquare, X } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { db } from "@/lib/db";
import { cn, formatDate, parseImages } from "@/lib/utils";
import { CommentModeration } from "./comment-moderation";

export const metadata = { title: "Comments" };

const VIEWS = {
  pending: { label: "Needs reply", where: { reply: null, hidden: false } },
  replied: { label: "Replied", where: { reply: { not: null }, hidden: false } },
  hidden: { label: "Hidden", where: { hidden: true } },
  all: { label: "All", where: {} },
} satisfies Record<string, { label: string; where: Prisma.ProductCommentWhereInput }>;
type View = keyof typeof VIEWS;

export default async function AdminCommentsPage({ searchParams }: { searchParams: Promise<{ view?: string; product?: string }> }) {
  const sp = await searchParams;
  const view: View = sp.view && sp.view in VIEWS ? (sp.view as View) : "pending";
  const productId = Number(sp.product) || undefined;
  const scope: Prisma.ProductCommentWhereInput = productId ? { productId } : {};

  const [comments, counts, product] = await Promise.all([
    db.productComment.findMany({
      where: { ...scope, ...VIEWS[view].where },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        user: { select: { name: true, email: true } },
        product: { select: { id: true, name: true, slug: true, images: true } },
      },
    }),
    Promise.all((Object.keys(VIEWS) as View[]).map((v) => db.productComment.count({ where: { ...scope, ...VIEWS[v].where } }))),
    productId ? db.product.findUnique({ where: { id: productId }, select: { name: true } }) : null,
  ]);

  const href = (v: View) => {
    const p = new URLSearchParams();
    if (v !== "pending") p.set("view", v);
    if (productId) p.set("product", String(productId));
    return `/admin/comments${p.size ? `?${p}` : ""}`;
  };

  return (
    <>
      <PageHeader title="Comments" description="Questions and comments customers leave on products. Replies appear under the comment in the store." />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <nav className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
          {(Object.keys(VIEWS) as View[]).map((v, i) => (
            <Link
              key={v}
              href={href(v)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
                v === view ? "bg-ink text-cream" : "text-ink-soft hover:bg-ink/5",
              )}
            >
              {VIEWS[v].label}
              <span className={cn("text-xs tabular-nums", v === view ? "text-cream/70" : "text-muted")}>{counts[i]}</span>
            </Link>
          ))}
        </nav>
        {product && (
          <Link
            href={`/admin/comments${view !== "pending" ? `?view=${view}` : ""}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1.5 text-sm text-ink-soft hover:bg-linen"
          >
            {product.name} <X className="size-3.5" />
          </Link>
        )}
      </div>

      {comments.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<MessagesSquare className="size-5" />}
            title={view === "pending" ? "You're all caught up" : "No comments here"}
            text="New comments from product pages will show up here."
          />
        </div>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => {
            const cover = parseImages(c.product.images)[0];
            return (
              <li key={c.id} className={cn("card p-4 sm:p-6", c.hidden && "bg-white/60")}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <Link href={`/admin/comments?product=${c.product.id}`} className="group flex min-w-0 items-center gap-3">
                    <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-sand">
                      {cover && <Image src={cover} alt="" fill sizes="44px" className="object-cover" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium group-hover:underline">{c.product.name}</span>
                      <span className="block text-xs text-muted">{formatDate(c.createdAt, true)}</span>
                    </span>
                  </Link>
                  <div className="flex items-center gap-2">
                    {c.hidden && (
                      <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-600 ring-1 ring-stone-200 ring-inset">
                        Hidden
                      </span>
                    )}
                    {!c.reply && !c.hidden && (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200 ring-inset">
                        Needs reply
                      </span>
                    )}
                    <Link
                      href={`/product/${c.product.slug}#comments`}
                      target="_blank"
                      className="icon-btn size-8"
                      aria-label="View on product page"
                      title="View on product page"
                    >
                      <ExternalLink className="size-4" />
                    </Link>
                  </div>
                </div>

                <div className="mt-4 flex gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sand text-sm font-semibold text-wood-dark">
                    {c.user.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{c.user.name}</span>{" "}
                      <a href={`mailto:${c.user.email}`} className="break-all text-muted hover:text-ink">
                        {c.user.email}
                      </a>
                    </p>
                    <p className="mt-1 text-[15px] leading-relaxed break-words whitespace-pre-line text-ink-soft">{c.body}</p>
                  </div>
                </div>

                <CommentModeration
                  id={c.id}
                  reply={c.reply}
                  repliedAt={c.repliedAt ? formatDate(c.repliedAt, true) : null}
                  hidden={c.hidden}
                />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
