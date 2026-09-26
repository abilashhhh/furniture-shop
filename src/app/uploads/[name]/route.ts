import { readFile } from "node:fs/promises";
import path from "node:path";

// Serves images uploaded from the admin panel (stored outside /public so
// they're available without rebuilding the app).
const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  glb: "model/gltf-binary",
};

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const match = /^[a-f0-9-]{36}\.(jpg|png|webp|avif|glb)$/.exec(name);
  if (!match) return new Response("Not found", { status: 404 });

  try {
    const file = await readFile(path.join(process.cwd(), "uploads", name));
    return new Response(file, {
      headers: {
        "Content-Type": TYPES[match[1]],
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
