import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { groupMembers, reservations } from "@/db/schema";

export async function groupIdsOf(userId: string) {
  const rows = await db.select({ id: groupMembers.groupId }).from(groupMembers).where(eq(groupMembers.userId, userId));
  return rows.map((r) => r.id);
}

/** Grupos em comum entre dois usuários. */
export async function sharedGroupIds(a: string, b: string) {
  const mine = await groupIdsOf(a);
  if (mine.length === 0) return [];
  const rows = await db
    .select({ id: groupMembers.groupId })
    .from(groupMembers)
    .where(and(eq(groupMembers.userId, b), inArray(groupMembers.groupId, mine)));
  return rows.map((r) => r.id);
}

export async function sharesGroup(a: string, b: string) {
  return (await sharedGroupIds(a, b)).length > 0;
}

/**
 * Apaga reservas em que quem reservou e o dono do item deixaram de compartilhar qualquer grupo.
 * Use dentro do `db.batch`, depois das remoções de membros (o batch roda em ordem).
 */
export function pruneOrphanReservations() {
  return db.delete(reservations).where(
    sql`not exists (
      select 1 from items i
      join group_members r on r.user_id = ${reservations.reservedBy}
      join group_members o on o.group_id = r.group_id and o.user_id = i.user_id
      where i.id = ${reservations.itemId}
    )`,
  );
}
