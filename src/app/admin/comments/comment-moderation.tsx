"use client";

import { useState, useTransition } from "react";
import { CornerDownRight, Eye, EyeOff, LoaderCircle, Pencil, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteComment, removeReply, replyToComment, setCommentHidden } from "@/actions/comments";
import type { ActionState } from "@/lib/form";

export function CommentModeration({
  id,
  reply,
  repliedAt,
  hidden,
}: {
  id: number;
  reply: string | null;
  repliedAt: string | null;
  hidden: boolean;
}) {
  const [editing, setEditing] = useState(!reply);
  const [text, setText] = useState(reply ?? "");
  const [pending, startTransition] = useTransition();

  const run = (fn: () => Promise<ActionState>, after?: () => void) =>
    startTransition(async () => {
      const res = await fn();
      if (res?.error) toast.error(res.error);
      else {
        if (res?.message) toast.success(res.message);
        after?.();
      }
    });

  return (
    <div className="mt-4 border-t border-line pt-4 sm:pl-12">
      {reply && !editing ? (
        <div className="rounded-xl border-l-2 border-wood bg-sand/70 px-4 py-3">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
            <CornerDownRight className="size-3.5 text-wood" /> Your reply {repliedAt && <>· {repliedAt}</>}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed break-words whitespace-pre-line text-ink-soft">{reply}</p>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(() => replyToComment(id, text), () => setEditing(false));
          }}
        >
          <label htmlFor={`reply-${id}`} className="sr-only">
            Reply
          </label>
          <textarea
            id={`reply-${id}`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="Write a reply the customer (and other shoppers) will see…"
            className="input"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="submit" className="btn btn-primary btn-sm" disabled={pending || text.trim().length < 2}>
              {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}
              {reply ? "Update reply" : "Send reply"}
            </button>
            {reply && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setText(reply);
                  setEditing(false);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-1">
        {reply && !editing && (
          <>
            <button className="btn btn-ghost btn-sm" disabled={pending} onClick={() => setEditing(true)}>
              <Pencil className="size-4" /> Edit reply
            </button>
            <button
              className="btn btn-ghost btn-sm"
              disabled={pending}
              onClick={() => confirm("Remove your reply?") && run(() => removeReply(id), () => setText(""))}
            >
              Remove reply
            </button>
          </>
        )}
        <button className="btn btn-ghost btn-sm" disabled={pending} onClick={() => run(() => setCommentHidden(id, !hidden))}>
          {hidden ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
          {hidden ? "Show in store" : "Hide from store"}
        </button>
        <button
          className="btn btn-ghost btn-sm text-red-700 hover:bg-red-50"
          disabled={pending}
          onClick={() => confirm("Delete this comment permanently?") && run(() => deleteComment(id))}
        >
          <Trash2 className="size-4" /> Delete
        </button>
      </div>
    </div>
  );
}
