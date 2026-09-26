"use client";

import { useEffect, useState, type RefObject } from "react";
import { cn } from "@/lib/utils";

/** True while the referenced element is on screen. */
export function useInView(ref: RefObject<Element | null>, initial = true) {
  const [inView, setInView] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}

/**
 * A bar pinned to the bottom of the screen on phones and tablets (hidden from `lg` up),
 * for the page's main action. Slides away when `show` is false.
 */
export function MobileActionBar({ show = true, className, children }: { show?: boolean; className?: string; children: React.ReactNode }) {
  // Reserve room at the bottom of the page so the bar never hides the last bit of content.
  useEffect(() => {
    document.body.classList.add("has-action-bar");
    return () => document.body.classList.remove("has-action-bar");
  }, []);

  return (
    <div
      aria-hidden={!show}
      className={cn(
        "pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-cream/95 px-4 pt-3 backdrop-blur-lg transition-transform duration-300 lg:hidden",
        show ? "translate-y-0" : "pointer-events-none translate-y-full",
        className,
      )}
    >
      <div className="mx-auto flex max-w-3xl items-center gap-3">{children}</div>
    </div>
  );
}
