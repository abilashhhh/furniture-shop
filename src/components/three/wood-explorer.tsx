"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowUpRight, Hand } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { cn } from "@/lib/utils";
import { use3D } from "./use-3d";

const Stage = dynamic(() => import("./wood-stage"), { ssr: false });

const WOODS = [
  { key: "teak", material: "Teak", swatch: "linear-gradient(135deg,#b0773f,#7d5129)" },
  { key: "rosewood", material: "Rosewood", swatch: "linear-gradient(135deg,#7a3522,#401a12)" },
  { key: "sheesham", material: "Sheesham", swatch: "linear-gradient(135deg,#9a5a37,#5c3620)" },
  { key: "mango", material: "Mango Wood", swatch: "linear-gradient(135deg,#d7b98f,#a78156)" },
] as const;

/** "Know your wood": pick a timber and turn a 3D sample of its grain. */
export function WoodExplorer() {
  const { t } = useI18n();
  const frame = useRef<HTMLDivElement>(null);
  const { supported, near, visible, reducedMotion } = use3D(frame);
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const wood = WOODS[active];
  const allWoods = useMemo(() => WOODS.map((w) => w.key), []);

  return (
    <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-10">
      <ul className="order-2 grid gap-2 sm:grid-cols-2 lg:order-1 lg:grid-cols-1">
        {WOODS.map((w, i) => {
          const selected = i === active;
          return (
            <li key={w.key}>
              <button
                onClick={() => setActive(i)}
                aria-pressed={selected}
                className={cn(
                  "group w-full rounded-2xl p-4 text-left transition sm:p-5",
                  selected ? "bg-cream shadow-lg shadow-ink/5 ring-1 ring-ink/10" : "hover:bg-cream/60",
                )}
              >
                <div className="flex items-center gap-3">
                  <span className="size-9 shrink-0 rounded-full ring-4 ring-white" style={{ background: w.swatch }} />
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl leading-tight">{t(`woods.${w.key}.name`)}</h3>
                    <p className="text-xs text-muted">{t(`woods.${w.key}.local`)}</p>
                  </div>
                </div>
                <div
                  className={cn(
                    "grid transition-[grid-template-rows] duration-500",
                    selected ? "grid-rows-[1fr]" : "grid-rows-[0fr] lg:grid-rows-[0fr]",
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="pt-3 text-sm leading-relaxed text-muted">{t(`woods.${w.key}.note`)}</p>
                    <Link
                      href={`/shop?material=${encodeURIComponent(w.material)}`}
                      className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-wood hover:underline"
                    >
                      {t("home.shopThisWood", { wood: t(`woods.${w.key}.name`) })} <ArrowUpRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      <div ref={frame} className="relative order-1 aspect-[4/3] overflow-hidden rounded-3xl lg:order-2 lg:aspect-square">
        <div className="absolute inset-0 bg-[radial-gradient(90%_80%_at_50%_40%,#fdfaf5_0%,#efe6da_70%)]" />
        {/* Flat texture preview until 3D is ready (and without WebGL) */}
        <div
          className={cn(
            "absolute inset-[18%] rounded-2xl bg-cover bg-center shadow-2xl shadow-ink/20 transition-opacity duration-700",
            ready && supported ? "opacity-0" : "opacity-100",
          )}
          style={{ backgroundImage: `url(/textures/wood/${wood.key}/diff.webp)` }}
        />
        {supported && near && (
          <div className={cn("absolute inset-0 transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}>
            <Stage wood={wood.key} allWoods={allWoods} active={visible} reducedMotion={reducedMotion} onReady={() => setReady(true)} />
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between">
          <span className="rounded-full bg-white/80 px-3 py-1.5 font-serif text-lg shadow-sm backdrop-blur">
            {t(`woods.${wood.key}.name`)}
          </span>
          {supported && (
            <span className="hidden items-center gap-1.5 rounded-full bg-ink/75 px-3 py-1.5 text-[12px] text-cream backdrop-blur sm:inline-flex">
              <Hand className="size-3.5" /> {t("three.dragSample")}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
