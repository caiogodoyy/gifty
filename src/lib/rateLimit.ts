import "server-only";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { loginAttempts } from "@/db/schema";

export const WINDOW_SECONDS = 15 * 60;
const nowSec = () => Math.floor(Date.now() / 1000);

/** A chave já falhou `max` vezes dentro da janela atual? */
export async function isBlocked(key: string, max: number) {
  const [row] = await db.select().from(loginAttempts).where(eq(loginAttempts.key, key)).limit(1);
  return !!row && row.resetAt.getTime() / 1000 > nowSec() && row.count >= max;
}

/**
 * Soma uma falha; se a janela anterior já venceu, começa outra (upsert atômico).
 * Na mesma ida ao banco, apaga as chaves vencidas de qualquer um, para a tabela não crescer sem limite.
 */
export async function recordFailure(key: string) {
  const now = nowSec();
  const end = now + WINDOW_SECONDS;
  await db.batch([
    db.delete(loginAttempts).where(sql`${loginAttempts.resetAt} <= ${now} and ${loginAttempts.key} <> ${key}`),
    db
      .insert(loginAttempts)
      .values({ key, count: 1, resetAt: new Date(end * 1000) })
      .onConflictDoUpdate({
        target: loginAttempts.key,
        set: {
          count: sql`case when ${loginAttempts.resetAt} <= ${now} then 1 else ${loginAttempts.count} + 1 end`,
          resetAt: sql`case when ${loginAttempts.resetAt} <= ${now} then ${end} else ${loginAttempts.resetAt} end`,
        },
      }),
  ]);
}

export async function clearFailures(key: string) {
  await db.delete(loginAttempts).where(eq(loginAttempts.key, key));
}
