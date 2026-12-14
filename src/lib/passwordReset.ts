import "server-only";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { passwordResets } from "@/db/schema";
import { hashToken } from "@/lib/resetToken";

/** Pedido de redefinição ainda válido (existe, não foi usado e não expirou) para o token do link. */
export async function findValidReset(token: string) {
  const [reset] = await db
    .select()
    .from(passwordResets)
    .where(and(eq(passwordResets.tokenHash, hashToken(token)), gt(passwordResets.expiresAt, new Date())))
    .limit(1);
  return reset;
}
