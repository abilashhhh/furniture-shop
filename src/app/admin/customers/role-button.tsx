"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { setUserRole } from "@/actions/admin";
import { cn } from "@/lib/utils";

export function RoleButton({ userId, role, isSelf }: { userId: number; role: string; isSelf: boolean }) {
  const [pending, startTransition] = useTransition();
  const isAdmin = role === "ADMIN";

  return (
    <div className="flex items-center gap-2">
      <span
        className={cn(
          "rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
          isAdmin ? "bg-ink text-cream ring-ink" : "bg-white text-ink-soft ring-line",
        )}
      >
        {isAdmin ? "Admin" : "Customer"}
      </span>
      {!isSelf && (
        <button
          disabled={pending}
          onClick={() => {
            const next = isAdmin ? "CUSTOMER" : "ADMIN";
            const msg = isAdmin ? "Remove admin access for this user?" : "Give this user full admin access?";
            if (!confirm(msg)) return;
            startTransition(async () => {
              const res = await setUserRole(userId, next);
              if (res?.error) toast.error(res.error);
              else toast.success(res?.message);
            });
          }}
          className="text-xs text-muted underline-offset-4 hover:text-ink hover:underline disabled:opacity-50"
        >
          {isAdmin ? "Revoke" : "Make admin"}
        </button>
      )}
    </div>
  );
}
