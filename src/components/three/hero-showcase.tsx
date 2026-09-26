"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowUpRight, Hand, Rotate3d } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { cn, formatPrice } from "@/lib/utils";
import { FINISHES, type Finish } from "./finishes";
import { use3D } from "./use-3d";

const Stage = dynamic(() => import("./showcase-stage"), { ssr: false });

export type ShowcasePiece = {
  id: string;
  name: string;
  model: string;
  poster: string;
  href: string | null;
  price: number | null;
  tintable: boolean;
};

export function HeroShowcase({ pieces }: { pieces: ShowcasePiece[] }) {
  const { t } = useI18n();
  const frame = useRef<HTMLDivElement>(null);
  const { supported, near, visible, reducedMotion } = use3D(frame);
  const [index, setIndex] = useState(0);
  const [finish, setFinish] = useState<Finish>("natural");
  const [ready, setReady] = useState(false);
  const piece = pieces[index];
  const allModels = useMemo(() => pieces.map((p) => p.model), [pieces]);
  const show3D = supported && near;

  return (
    <div className="relative h-full">
      <div
        ref={frame}
        className="relative aspect-[4/5] overflow-hidden rounded-[28px] sm:aspect-[16/12] lg:aspect-auto lg:h-full lg:min-h-[620px]"
      >
        {/* Warm studio backdrop */}
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_30%,#fbf7f1_0%,#efe6da_55%,#e2d5c4_100%)]" />
        <div className="grain absolute inset-0 opacity-[0.35] mix-blend-multiply" aria-hidden />
        <div
          className="absolute inset-x-[12%] bottom-[16%] h-[38%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(166,95,40,0.16),transparent)] blur-2xl"
          aria-hidden
        />

        {/* Still image until the 3D view is ready (and for devices without WebGL) */}
        <Image
          src={piece.poster}
          alt={piece.name}
          fill
          priority
          sizes="(min-width: 1024px) 58vw, 100vw"
          className={cn("object-contain p-[6%] transition-opacity duration-700", ready && show3D ? "opacity-0" : "opacity-100")}
        />

        {show3D && (
          <div className={cn("absolute inset-0 transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}>
            <Stage
              model={piece.model}
              allModels={allModels}
              tint={piece.tintable ? FINISHES[finish].tint : "#ffffff"}
              active={visible}
              reducedMotion={reducedMotion}
              onReady={() => setReady(true)}
            />
          </div>
        )}

        {/* Top chips */}
        <div className="pointer-events-none absolute inset-x-4 top-4 flex items-start justify-between gap-3 sm:inset-x-6 sm:top-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-[12px] font-medium text-ink shadow-sm backdrop-blur">
            <Rotate3d className="size-3.5 text-wood" /> {t("three.badge")}
          </span>
          {show3D && (
            <span className="hidden items-center gap-1.5 rounded-full bg-ink/75 px-3 py-1.5 text-[12px] text-cream backdrop-blur sm:inline-flex">
              <Hand className="size-3.5" /> {t("three.dragToRotate")}
            </span>
          )}
        </div>

        {/* Controls */}
        <div className="absolute inset-x-3 bottom-3 sm:inset-x-6 sm:bottom-6">
          <div className="rounded-2xl bg-white/80 p-2 shadow-xl shadow-ink/10 backdrop-blur-xl sm:p-2.5">
            <div className="flex items-center gap-2">
              <div className="no-scrollbar flex flex-1 gap-1 overflow-x-auto" role="tablist" aria-label={t("three.pickPiece")}>
                {pieces.map((p, i) => (
                  <button
                    key={p.id}
                    role="tab"
                    aria-selected={i === index}
                    onClick={() => setIndex(i)}
                    className={cn(
                      "shrink-0 rounded-xl px-3 py-2 text-left text-[13px] leading-tight transition",
                      i === index ? "bg-ink text-cream" : "text-ink-soft hover:bg-ink/5",
                    )}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between gap-3 border-t border-line/70 px-1.5 pt-2">
              <div className="flex items-center gap-2">
                <span className="text-[12px] text-muted">{t("three.finish")}</span>
                <div className="flex gap-1.5">
                  {(Object.keys(FINISHES) as Finish[]).map((f) => (
                    <button
                      key={f}
                      disabled={!piece.tintable}
                      onClick={() => setFinish(f)}
                      aria-label={t(`three.finishes.${f}`)}
                      title={t(`three.finishes.${f}`)}
                      aria-pressed={finish === f}
                      className={cn(
                        "size-6 rounded-full ring-offset-2 ring-offset-white transition disabled:cursor-not-allowed disabled:opacity-30",
                        finish === f && piece.tintable ? "ring-2 ring-ink" : "hover:scale-110",
                      )}
                      style={{ background: FINISHES[f].swatch }}
                    />
                  ))}
                </div>
                <span className="hidden text-[12px] font-medium text-ink-soft sm:inline">
                  {piece.tintable ? t(`three.finishes.${finish}`) : ""}
                </span>
              </div>
              {piece.href && (
                <Link
                  href={piece.href}
                  className="group inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-ink hover:underline"
                >
                  {piece.price ? formatPrice(piece.price) : t("three.viewPiece")}
                  <ArrowUpRight className="size-3.5 transition group-hover:rotate-45" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
