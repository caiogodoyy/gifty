import "server-only";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { emailChanges } from "@/db/schema";
import { hashToken } from "@/lib/resetToken";

/** Troca de e-mail ainda válida (existe, não foi usada e não expirou) para o token do link. */
export async function findValidEmailChange(token: string) {
  const [change] = await db
    .select()
    .from(emailChanges)
    .where(and(eq(emailChanges.tokenHash, hashToken(token)), gt(emailChanges.expiresAt, new Date())))
    .limit(1);
  return change;
}
