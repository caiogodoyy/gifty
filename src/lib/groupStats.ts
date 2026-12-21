import "server-only";
import { and, eq, inArray, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { groupMembers, items, reservations } from "@/db/schema";

/**
 * Números dos cards da tela Grupos, por grupo: itens de OUTROS membros ainda livres e os reservados
 * pelo visitante. Os itens do próprio visitante nunca entram (o dono não pode saber de reservas).
 */
export async function groupCardStats(viewerId: string, groupIds: string[]) {
  const out = new Map<string, { available: number; mine: number }>();
  if (groupIds.length === 0) return out;
  const rows = await db
    .select({
      groupId: groupMembers.groupId,
      available: sql<number>`sum(case when ${reservations.itemId} is null then 1 else 0 end)`,
      mine: sql<number>`sum(case when ${reservations.reservedBy} = ${viewerId} then 1 else 0 end)`,
    })
    .from(groupMembers)
    .innerJoin(items, eq(items.userId, groupMembers.userId))
    .leftJoin(reservations, eq(reservations.itemId, items.id))
    .where(and(inArray(groupMembers.groupId, groupIds), ne(groupMembers.userId, viewerId)))
    .groupBy(groupMembers.groupId);
  for (const r of rows) out.set(r.groupId, { available: Number(r.available ?? 0), mine: Number(r.mine ?? 0) });
  return out;
}
