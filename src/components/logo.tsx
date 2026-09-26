import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, href = "/", light = false }: { className?: string; href?: string; light?: boolean }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2.5", className)} aria-label="Meachery Furnitures home">
      <span
        className={cn(
          "grid size-8 place-items-center rounded-full font-serif text-[17px] leading-none transition-transform group-hover:rotate-[-8deg]",
          light ? "bg-cream text-ink" : "bg-ink text-cream",
        )}
      >
        m
      </span>
      <span className="flex flex-col leading-none">
        <span className={cn("font-serif text-[19px] tracking-tight", light ? "text-cream" : "text-ink")}>Meachery</span>
        <span lang="en" className={cn("keep-tracking mt-0.5 text-[9px] font-semibold tracking-[0.32em]", light ? "text-cream/60" : "text-muted")}>
          FURNITURES
        </span>
      </span>
    </Link>
  );
}
