"use client";

import { useTransition } from "react";
import { Check, Reply, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteEnquiry, setEnquiryStatus } from "@/actions/admin";

export function EnquiryActions({ id, status, email, topic }: { id: number; status: string; email: string; topic: string }) {
  const [pending, startTransition] = useTransition();
  const resolved = status === "RESOLVED";

  return (
    <div className="flex gap-1.5">
      <a
        href={`mailto:${email}?subject=${encodeURIComponent(`Re: ${topic} — Meachery Furnitures`)}`}
        className="btn btn-outline btn-sm"
      >
        <Reply className="size-4" /> Reply
      </a>
      <button
        className="btn btn-outline btn-sm"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            await setEnquiryStatus(id, resolved ? "NEW" : "RESOLVED");
            toast.success(resolved ? "Marked as new" : "Marked as resolved");
          })
        }
      >
        {resolved ? <RotateCcw className="size-4" /> : <Check className="size-4" />}
        {resolved ? "Reopen" : "Resolve"}
      </button>
      <button
        className="icon-btn size-9 hover:bg-red-50 hover:text-red-700"
        aria-label="Delete enquiry"
        disabled={pending}
        onClick={() => {
          if (!confirm("Delete this enquiry?")) return;
          startTransition(async () => {
            const res = await deleteEnquiry(id);
            toast.success(res?.message ?? "Deleted");
          });
        }}
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}
