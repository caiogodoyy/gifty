import "server-only";
import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { groupMembers, items, reservations, users } from "@/db/schema";

/**
 * O que o visitante reservou (só `reservedBy = visitante`; nunca reservas de terceiros),
 * ordenado por dono e, dentro de cada um, da reserva mais nova para a mais antiga.
 * `groupId`: um grupo em comum com o dono, para o link até a lista dele (null se não houver).
 */
export async function reservationsOf(userId: string) {
  const list = await db
    .select({
      id: items.id,
      name: items.name,
      description: items.description,
      url: items.url,
      imageUrl: items.imageUrl,
      priceCents: items.priceCents,
      ownerId: users.id,
      ownerName: users.name,
    })
    .from(reservations)
    .innerJoin(items, eq(items.id, reservations.itemId))
    .innerJoin(users, eq(users.id, items.userId))
    .where(eq(reservations.reservedBy, userId))
    .orderBy(desc(reservations.createdAt));

  const mine = await db.select({ id: groupMembers.groupId }).from(groupMembers).where(eq(groupMembers.userId, userId));
  const ownerIds = [...new Set(list.map((i) => i.ownerId))];
  const groupOf = new Map<string, string>();
  if (mine.length > 0 && ownerIds.length > 0) {
    const myIds = new Set(mine.map((g) => g.id));
    const rows = await db
      .select({ userId: groupMembers.userId, groupId: groupMembers.groupId })
      .from(groupMembers)
      .where(inArray(groupMembers.userId, ownerIds));
    for (const r of rows) if (myIds.has(r.groupId) && !groupOf.has(r.userId)) groupOf.set(r.userId, r.groupId);
  }

  // ordenado por dono (sort estável: a ordem por data se mantém dentro de cada um)
  list.sort((x, y) => x.ownerName.localeCompare(y.ownerName, "pt-BR"));
  return list.map((i) => ({ ...i, groupId: groupOf.get(i.ownerId) ?? null }));
}
