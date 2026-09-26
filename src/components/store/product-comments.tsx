import { MessagesSquare } from "lucide-react";
import { getI18n } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { SHOP } from "@/lib/config";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { CommentForm, DeleteCommentButton } from "./comment-form";

/** "Anu Varghese" → "Anu V." so full names aren't shown publicly. */
function publicName(name: string) {
  const [first, ...rest] = name.trim().split(/\s+/);
  const last = rest.at(-1);
  return last ? `${first} ${last.charAt(0).toUpperCase()}.` : first;
}

export async function ProductComments({ productId }: { productId: number }) {
  const [user, { t, intl }] = await Promise.all([getCurrentUser(), getI18n()]);
  const comments = await db.productComment.findMany({
    where: { productId, hidden: false },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { user: { select: { name: true } } },
  });

  return (
    <section id="comments" className="mt-20 scroll-mt-28 lg:mt-24">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-14">
        <div>
          <p className="eyebrow">{t("comments.count", { count: comments.length })}</p>
          <h2 className="heading mt-3 text-3xl sm:text-4xl">{t("comments.title")}</h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">{t("comments.intro")}</p>
        </div>

        <div>
          <CommentForm productId={productId} signedIn={!!user} userInitial={user?.name.charAt(0).toUpperCase()} />

          {comments.length === 0 ? (
            <div className="mt-8 flex items-center gap-3 rounded-2xl bg-sand/60 px-5 py-6 text-sm text-muted">
              <MessagesSquare className="size-5 shrink-0" /> {t("comments.empty")}
            </div>
          ) : (
            <ul className="mt-8 divide-y divide-line">
              {comments.map((c) => {
                const mine = c.userId === user?.id;
                return (
                  <li key={c.id} className="flex gap-3 py-6 first:pt-0 sm:gap-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sand text-sm font-semibold text-wood-dark">
                      {c.user.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                        <p className="font-medium">{publicName(c.user.name)}</p>
                        {mine && (
                          <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold text-cream">{t("comments.you")}</span>
                        )}
                        <time dateTime={c.createdAt.toISOString()} className="text-xs text-muted">
                          {formatDate(c.createdAt, false, intl)}
                        </time>
                      </div>
                      <p className="mt-1.5 leading-relaxed break-words whitespace-pre-line text-ink-soft">{c.body}</p>
                      {mine && (
                        <div className="mt-2 flex items-center gap-3">
                          {!c.reply && <span className="text-xs text-muted">{t("comments.awaitingReply")}</span>}
                          <DeleteCommentButton commentId={c.id} />
                        </div>
                      )}

                      {c.reply && (
                        <div className="mt-4 rounded-2xl border-l-2 border-wood bg-sand/70 px-4 py-3.5">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="grid size-6 place-items-center rounded-full bg-ink font-serif text-[12px] text-cream">m</span>
                            <p className="text-sm font-medium">{t("comments.replyFrom", { shop: SHOP.name })}</p>
                            {c.repliedAt && <span className="text-xs text-muted">{formatDate(c.repliedAt, false, intl)}</span>}
                          </div>
                          <p className="mt-2 text-sm leading-relaxed break-words whitespace-pre-line text-ink-soft">{c.reply}</p>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
