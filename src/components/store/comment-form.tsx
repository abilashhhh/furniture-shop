"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { LoaderCircle, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteMyComment, postComment } from "@/actions/comments";
import { useI18n } from "@/i18n/client";

const MAX = 1000;

export function CommentForm({ productId, signedIn, userInitial }: { productId: number; signedIn: boolean; userInitial?: string }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const [state, action, pending] = useActionState(postComment, null);
  const [body, setBody] = useState("");

  useEffect(() => {
    if (state?.ok) {
      setBody("");
      toast.success(state.message);
    }
  }, [state]);

  if (!signedIn) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-line bg-white/60 p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-soft">{t("comments.signInPrompt")}</p>
        <Link href={`/login?next=${encodeURIComponent(pathname)}`} className="btn btn-primary btn-sm shrink-0">
          {t("common.signIn")}
        </Link>
      </div>
    );
  }

  return (
    <form
      // Submit manually so a failed post keeps what the customer typed
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="flex gap-3"
    >
      <span className="hidden size-10 shrink-0 place-items-center rounded-full bg-wood-light/40 text-sm font-semibold text-wood-dark sm:grid">
        {userInitial}
      </span>
      <div className="flex-1">
        <input type="hidden" name="productId" value={productId} />
        <label htmlFor="comment-body" className="sr-only">
          {t("comments.label")}
        </label>
        <div className="rounded-2xl border border-line bg-white transition focus-within:border-ink/35 focus-within:ring-4 focus-within:ring-ink/5">
          <textarea
            id="comment-body"
            name="body"
            value={body}
            onChange={(e) => setBody(e.target.value.slice(0, MAX))}
            rows={3}
            placeholder={t("comments.placeholder")}
            className="block w-full resize-none rounded-2xl bg-transparent px-4 pt-3 text-base outline-none placeholder:text-muted/60 sm:text-sm"
          />
          <div className="flex items-center justify-between gap-3 px-3 pb-3">
            <span className="text-xs text-muted tabular-nums">
              {body.length}/{MAX}
            </span>
            <button type="submit" disabled={pending || body.trim().length < 3} className="btn btn-primary btn-sm">
              {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}
              {pending ? t("comments.posting") : t("comments.post")}
            </button>
          </div>
        </div>
        {state?.error && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}

export function DeleteCommentButton({ commentId }: { commentId: number }) {
  const { t } = useI18n();
  const [pending, setPending] = useState(false);
  return (
    <button
      disabled={pending}
      onClick={async () => {
        if (!confirm(t("comments.deleteConfirm"))) return;
        setPending(true);
        const res = await deleteMyComment(commentId);
        setPending(false);
        if (res?.error) toast.error(res.error);
        else toast.success(res?.message);
      }}
      className="inline-flex items-center gap-1 text-xs text-muted hover:text-red-700 disabled:opacity-50"
    >
      <Trash2 className="size-3.5" /> {t("comments.delete")}
    </button>
  );
}
