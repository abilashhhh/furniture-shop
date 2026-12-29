import type { Order, OrderItem, Prisma } from "@prisma/client";

export type StockReason = "SHOWROOM_SALE" | "ONLINE_ORDER" | "ORDER_CANCELLED" | "CORRECTION";

export const STOCK_REASON_LABEL: Record<string, string> = {
  SHOWROOM_SALE: "Showroom sale",
  ONLINE_ORDER: "Online order",
  ORDER_CANCELLED: "Order cancelled",
  CORRECTION: "Changed by staff",
} satisfies Record<StockReason, string>;

type Change = { productId: number; productName: string; change: number };

/** Logs stock changes. Call it in the same transaction as the change itself. */
export async function recordStock(
  tx: Prisma.TransactionClient,
  changes: Change[],
  details: { reason: StockReason; createdByName: string; orderId?: number },
) {
  const data = changes.filter((c) => c.change !== 0).map((c) => ({ ...c, ...details }));
  if (data.length > 0) await tx.stockMovement.createMany({ data });
}

/** Cancels an online order and puts its items back in stock, once. */
export async function cancelAndRestock(tx: Prisma.TransactionClient, order: Order & { items: OrderItem[] }, by: string) {
  const cancelled = await tx.order.updateMany({
    where: { id: order.id, status: { not: "CANCELLED" } },
    data: { status: "CANCELLED" },
  });
  if (cancelled.count === 0) return;

  const items = order.items.filter((i) => i.productId !== null);
  for (const i of items) {
    await tx.product.update({ where: { id: i.productId! }, data: { stock: { increment: i.quantity } } });
  }
  await recordStock(
    tx,
    items.map((i) => ({ productId: i.productId!, productName: i.name, change: i.quantity })),
    { reason: "ORDER_CANCELLED", orderId: order.id, createdByName: by },
  );
}
