import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { parseImages } from "./utils";

export const cardSelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  comparePrice: true,
  stock: true,
  material: true,
  images: true,
  modelUrl: true,
  category: { select: { name: true, slug: true } },
} satisfies Prisma.ProductSelect;

type CardRow = Prisma.ProductGetPayload<{ select: typeof cardSelect }>;
export type CardProduct = Omit<CardRow, "images"> & { images: string[] };

export function toCard(row: CardRow): CardProduct {
  return { ...row, images: parseImages(row.images) };
}

export async function getWishlistIds(userId: number | undefined) {
  if (!userId) return new Set<number>();
  const rows = await db.wishlistItem.findMany({ where: { userId }, select: { productId: true } });
  return new Set(rows.map((r) => r.productId));
}
