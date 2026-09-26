"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Box, ExternalLink, ImagePlus, LoaderCircle, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

async function upload(files: FileList | File[]) {
  const body = new FormData();
  for (const f of Array.from(files)) body.append("files", f);
  const res = await fetch("/api/upload", { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Upload failed");
  return data.urls as string[];
}

/** Multi-image picker. The first image is the cover. Value is kept in a hidden input as JSON. */
export function ImageUploader({ name, initial, max = 10 }: { name: string; initial: string[]; max?: number }) {
  const [images, setImages] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handle(files: FileList | null) {
    if (!files?.length) return;
    const room = max - images.length;
    if (room <= 0) return toast.error(`Up to ${max} images`);
    setBusy(true);
    try {
      const urls = await upload(Array.from(files).slice(0, room));
      setImages((prev) => [...prev, ...urls]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function move(i: number, dir: -1 | 1) {
    setImages((prev) => {
      const next = [...prev];
      [next[i], next[i + dir]] = [next[i + dir], next[i]];
      return next;
    });
  }

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(images)} />
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {images.map((src, i) => (
          <div key={src} className="group relative aspect-square overflow-hidden rounded-xl bg-sand ring-1 ring-line">
            <Image src={src} alt="" fill sizes="160px" className="object-cover" />
            {i === 0 && (
              <span className="absolute top-2 left-2 rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-semibold text-cream">Cover</span>
            )}
            <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-gradient-to-t from-ink/60 to-transparent p-1.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
              <div className="flex gap-1">
                <IconButton label="Move left" disabled={i === 0} onClick={() => move(i, -1)}>
                  <ArrowLeft className="size-3.5" />
                </IconButton>
                <IconButton label="Move right" disabled={i === images.length - 1} onClick={() => move(i, 1)}>
                  <ArrowRight className="size-3.5" />
                </IconButton>
              </div>
              <IconButton label="Remove image" onClick={() => setImages((prev) => prev.filter((x) => x !== src))}>
                <X className="size-3.5" />
              </IconButton>
            </div>
          </div>
        ))}

        {images.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handle(e.dataTransfer.files);
            }}
            disabled={busy}
            className={cn(
              "flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed text-muted transition",
              dragging ? "border-wood bg-wood/5 text-wood" : "border-line hover:border-ink/30 hover:text-ink",
            )}
          >
            {busy ? <LoaderCircle className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
            <span className="text-xs">{busy ? "Uploading…" : "Add images"}</span>
          </button>
        )}
      </div>
      <p className="mt-2 text-xs text-muted">JPG, PNG or WebP up to 8 MB. The first image is the cover — use the arrows to reorder.</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        className="hidden"
        onChange={(e) => handle(e.target.files)}
      />
    </div>
  );
}

/** Single image picker (used for category covers). */
export function SingleImageUploader({ name, initial }: { name: string; initial: string | null }) {
  const [image, setImage] = useState(initial);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex items-center gap-4">
      <input type="hidden" name={name} value={image ?? ""} />
      <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-sand ring-1 ring-line">
        {image && <Image src={image} alt="" fill sizes="80px" className="object-cover" />}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
          {image ? "Replace" : "Upload image"}
        </button>
        {image && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setImage(null)}>
            Remove
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={async (e) => {
          if (!e.target.files?.length) return;
          setBusy(true);
          try {
            const [url] = await upload(e.target.files);
            setImage(url);
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Upload failed");
          } finally {
            setBusy(false);
            e.target.value = "";
          }
        }}
      />
    </div>
  );
}

/** Optional .glb 3D model for the product's "View in 3D" viewer. */
export function ModelUploader({ name, initial }: { name: string; initial: string | null }) {
  const [model, setModel] = useState(initial);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <input type="hidden" name={name} value={model ?? ""} />
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-cream/50 p-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-ink text-cream">
          <Box className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{model ? model.split("/").pop() : "No 3D model"}</p>
          <p className="text-xs text-muted">{model ? "Shown in the “View in 3D” viewer" : "Optional · .glb file up to 25 MB"}</p>
        </div>
        <div className="flex gap-1.5">
          {model && (
            <a href={model} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm" title="Download model">
              <ExternalLink className="size-4" />
            </a>
          )}
          <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => inputRef.current?.click()}>
            {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />}
            {model ? "Replace" : "Upload .glb"}
          </button>
          {model && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModel(null)}>
              Remove
            </button>
          )}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".glb,model/gltf-binary"
        className="hidden"
        onChange={async (e) => {
          if (!e.target.files?.length) return;
          setBusy(true);
          try {
            const [url] = await upload(e.target.files);
            setModel(url);
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Upload failed");
          } finally {
            setBusy(false);
            e.target.value = "";
          }
        }}
      />
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-7 place-items-center rounded-full bg-white/90 text-ink shadow-sm transition hover:bg-white disabled:opacity-30"
    >
      {children}
    </button>
  );
}
