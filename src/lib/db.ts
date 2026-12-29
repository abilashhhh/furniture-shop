import { PrismaClient } from "@prisma/client";

/**
 * SQLite allows one writer at a time. With several connections, transactions that overlap
 * (two bills, or a bill and an online order) block each other until they time out.
 * One connection makes them queue instead.
 */
export function createDb(url = process.env.DATABASE_URL) {
  if (url?.startsWith("file:") && !url.includes("connection_limit=")) {
    url += `${url.includes("?") ? "&" : "?"}connection_limit=1`;
  }
  return new PrismaClient({
    datasourceUrl: url,
    transactionOptions: { maxWait: 10_000, timeout: 10_000 },
  });
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? createDb();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
