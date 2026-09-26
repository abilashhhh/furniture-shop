"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef, useState } from "react";
import { LoaderCircle, RotateCcw, Rotate3d } from "lucide-react";
import { use3D } from "@/components/three/use-3d";
import { useI18n } from "@/i18n/client";
import { cn } from "@/lib/utils";

const ProductStage = dynamic(() => import("@/components/three/product-stage"), { ssr: false });

export function ProductGallery({ images, name, modelUrl }: { images: string[]; name: string; modelUrl?: string | null }) {
  const { t } = useI18n();
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState<"photo" | "3d">("photo");
  const [ready, setReady] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const [resetKey, setResetKey] = useState(0);
  const { supported, visible, reducedMotion } = use3D(frame);
  const has3D = !!modelUrl && supported !== false;
  const current = images[active];
  const showThumbs = images.length > 1 || has3D;

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {showThumbs && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto sm:w-20 sm:shrink-0 sm:flex-col">
          {has3D && (
            <button
              onClick={() => setMode("3d")}
              aria-label={t("three.view3d")}
              aria-pressed={mode === "3d"}
              className={cn(
                "relative grid aspect-square w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-ink text-cream transition sm:w-full",
                mode === "3d" ? "ring-2 ring-wood ring-offset-2 ring-offset-cream" : "opacity-85 hover:opacity-100",
              )}
            >
              <span className="flex flex-col items-center gap-1 text-[11px] font-semibold">
                <Rotate3d className="size-6" /> {t("three.badge3d")}
              </span>
            </button>
          )}
          {images.map((src, i) => (
            <button
              key={src}
              onClick={() => {
                setActive(i);
                setMode("photo");
              }}
              aria-label={t("product.showImage", { n: i + 1 })}
              className={cn(
                "relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl bg-sand transition sm:w-full",
                mode === "photo" && i === active ? "ring-2 ring-ink ring-offset-2 ring-offset-cream" : "opacity-70 hover:opacity-100",
              )}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      <div ref={frame} className="relative aspect-square flex-1 overflow-hidden rounded-3xl bg-sand">
        {mode === "photo" || !has3D ? (
          current ? (
            <Image key={current} src={current} alt={name} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="animate-fade-in object-cover" />
          ) : (
            <div className="grid h-full place-items-center font-serif text-muted">{t("product.noImage")}</div>
          )
        ) : (
          <>
            <div className="absolute inset-0 bg-[radial-gradient(110%_90%_at_50%_30%,#fbf7f1_0%,#efe6da_60%,#e2d5c4_100%)]" />
            {!ready && (
              <div className="absolute inset-0 grid place-items-center text-sm text-muted">
                <span className="inline-flex items-center gap-2">
                  <LoaderCircle className="size-4 animate-spin" /> {t("three.loading")}
                </span>
              </div>
            )}
            <div className={cn("absolute inset-0 transition-opacity duration-500", ready ? "opacity-100" : "opacity-0")}>
              <ProductStage
                url={modelUrl!}
                active={visible}
                reducedMotion={reducedMotion}
                resetKey={resetKey}
                onReady={() => setReady(true)}
              />
            </div>
            <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-end gap-3 sm:justify-between">
              <span className="hidden rounded-full bg-white/85 px-3 py-1.5 text-[12px] text-ink-soft shadow-sm backdrop-blur sm:inline">
                {t("three.viewerHint")}
              </span>
              <button
                onClick={() => setResetKey((k) => k + 1)}
                className="pointer-events-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-[12px] font-medium whitespace-nowrap shadow-sm backdrop-blur hover:bg-white"
              >
                <RotateCcw className="size-3.5" /> {t("three.resetView")}
              </button>
            </div>
          </>
        )}

        {has3D && mode === "photo" && (
          <button
            onClick={() => setMode("3d")}
            className="absolute right-4 bottom-4 inline-flex items-center gap-2 rounded-full bg-ink/85 px-4 py-2.5 text-sm font-medium text-cream shadow-lg backdrop-blur transition hover:bg-ink"
          >
            <Rotate3d className="size-4" /> {t("three.view3d")}
          </button>
        )}
        {has3D && mode === "3d" && (
          <button
            onClick={() => setMode("photo")}
            className="absolute top-4 right-4 rounded-full bg-white/85 px-3 py-1.5 text-[12px] font-medium shadow-sm backdrop-blur hover:bg-white"
          >
            {t("three.photos")}
          </button>
        )}
      </div>
    </div>
  );
}
