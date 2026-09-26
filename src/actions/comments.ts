"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getI18n } from "@/i18n/server";
import { getCurrentUser, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ActionState } from "@/lib/form";

const MAX_LENGTH = 1000;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 5;

async function refreshProduct(productId: number) {
  const product = await db.product.findUnique({ where: { id: productId }, select: { slug: true } });
  if (product) revalidatePath(`/product/${product.slug}`);
  revalidatePath("/account");
  revalidatePath("/admin", "layout");
}

// ---------- Customers ----------

export async function postComment(_: ActionState, formData: FormData): Promise<ActionState> {
  const [user, { t }] = await Promise.all([getCurrentUser(), getI18n()]);
  if (!user) return { error: t("comments.signInPrompt") };

  const parsed = z
    .object({
      productId: z.coerce.number().int().positive(),
      body: z.string().trim().min(3, t("comments.tooShort")).max(MAX_LENGTH, t("comments.tooLong")),
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? t("common.somethingWrong") };

  const product = await db.product.findFirst({ where: { id: parsed.data.productId, active: true }, select: { id: true } });
  if (!product) return { error: t("common.somethingWrong") };

  const recent = await db.productComment.count({
    where: { userId: user.id, createdAt: { gte: new Date(Date.now() - RATE_WINDOW_MS) } },
  });
  if (recent >= RATE_LIMIT) return { error: t("comments.tooMany") };

  await db.productComment.create({ data: { productId: product.id, userId: user.id, body: parsed.data.body } });
  await refreshProduct(product.id);
  return { ok: true, message: t("comments.posted") };
}

export async function deleteMyComment(commentId: number): Promise<ActionState> {
  const [user, { t }] = await Promise.all([getCurrentUser(), getI18n()]);
  if (!user) return { error: t("validation.signInAgain") };
  const comment = await db.productComment.findFirst({ where: { id: commentId, userId: user.id } });
  if (!comment) return { error: t("common.somethingWrong") };
  await db.productComment.delete({ where: { id: comment.id } });
  await refreshProduct(comment.productId);
  return { ok: true, message: t("comments.deleted") };
}

// ---------- Admin ----------

export async function replyToComment(commentId: number, reply: string): Promise<ActionState> {
  await requireAdmin();
  const text = reply.trim();
  if (text.length < 2) return { error: "Write a reply first." };
  if (text.length > MAX_LENGTH) return { error: `Keep replies under ${MAX_LENGTH} characters.` };
  const comment = await db.productComment.update({
    where: { id: commentId },
    data: { reply: text, repliedAt: new Date() },
  });
  await refreshProduct(comment.productId);
  return { ok: true, message: "Reply posted" };
}

export async function removeReply(commentId: number): Promise<ActionState> {
  await requireAdmin();
  const comment = await db.productComment.update({ where: { id: commentId }, data: { reply: null, repliedAt: null } });
  await refreshProduct(comment.productId);
  return { ok: true, message: "Reply removed" };
}

export async function setCommentHidden(commentId: number, hidden: boolean): Promise<ActionState> {
  await requireAdmin();
  const comment = await db.productComment.update({ where: { id: commentId }, data: { hidden } });
  await refreshProduct(comment.productId);
  return { ok: true, message: hidden ? "Hidden from the store" : "Visible in the store" };
}

export async function deleteComment(commentId: number): Promise<ActionState> {
  await requireAdmin();
  const comment = await db.productComment.delete({ where: { id: commentId } });
  await refreshProduct(comment.productId);
  return { ok: true, message: "Comment deleted" };
}
