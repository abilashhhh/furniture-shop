import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

const MAX_BYTES = 8 * 1024 * 1024;
const MAX_MODEL_BYTES = 25 * 1024 * 1024;
const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  }

  const form = await request.formData();
  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  if (files.length === 0) return NextResponse.json({ error: "No files received" }, { status: 400 });
  if (files.length > 10) return NextResponse.json({ error: "Upload up to 10 images at a time" }, { status: 400 });

  const dir = path.join(process.cwd(), "uploads");
  await mkdir(dir, { recursive: true });

  const urls: string[] = [];
  for (const file of files) {
    const bytes = Buffer.from(await file.arrayBuffer());

    // 3D models: binary glTF (.glb), recognised by its "glTF" signature
    if (file.name.toLowerCase().endsWith(".glb")) {
      if (bytes.subarray(0, 4).toString("latin1") !== "glTF") {
        return NextResponse.json({ error: `${file.name} isn't a valid .glb file` }, { status: 400 });
      }
      if (file.size > MAX_MODEL_BYTES) return NextResponse.json({ error: `${file.name} is larger than 25 MB` }, { status: 400 });
      const name = `${randomUUID()}.glb`;
      await writeFile(path.join(dir, name), bytes);
      urls.push(`/uploads/${name}`);
      continue;
    }

    const ext = TYPES[file.type];
    if (!ext) return NextResponse.json({ error: `${file.name}: use JPG, PNG, WebP or AVIF` }, { status: 400 });
    if (file.size > MAX_BYTES) return NextResponse.json({ error: `${file.name} is larger than 8 MB` }, { status: 400 });

    const name = `${randomUUID()}.${ext}`;
    await writeFile(path.join(dir, name), bytes);
    urls.push(`/uploads/${name}`);
  }

  return NextResponse.json({ urls });
}
