import { CircleCheck, TriangleAlert } from "lucide-react";
import type { ActionState } from "@/lib/form";

export function FormAlert({ state }: { state: ActionState }) {
  if (state?.error) {
    return (
      <p role="alert" className="flex items-start gap-2.5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
        <TriangleAlert className="mt-0.5 size-4 shrink-0" /> {state.error}
      </p>
    );
  }
  if (state?.ok && state.message) {
    return (
      <p role="status" className="flex items-start gap-2.5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        <CircleCheck className="mt-0.5 size-4 shrink-0" /> {state.message}
      </p>
    );
  }
  return null;
}
