import Link from "next/link";
import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { groupMembers, items, reservations, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { cancelReservation } from "@/lib/actions/wishlist";
import { PageBack } from "@/components/PageBack";
import { ItemThumb } from "@/components/ItemThumb";
import { ExpandableText } from "@/components/ExpandableText";
import { StoreLink } from "@/components/StoreLink";
import { ConfirmButton } from "@/components/ConfirmButton";

export default async function MyReservationsPage() {
  const user = await requireUser();

  // só o que o próprio visitante reservou; nunca consulta reservas de terceiros
  const list = await db
    .select({
      id: items.id,
      name: items.name,
      description: items.description,
      url: items.url,
      imageUrl: items.imageUrl,
      ownerId: users.id,
      ownerName: users.name,
    })
    .from(reservations)
    .innerJoin(items, eq(items.id, reservations.itemId))
    .innerJoin(users, eq(users.id, items.userId))
    .where(eq(reservations.reservedBy, user.id))
    .orderBy(desc(reservations.createdAt));

  // um grupo em comum com cada dono, para o link "Ver lista"
  const mine = await db.select({ id: groupMembers.groupId }).from(groupMembers).where(eq(groupMembers.userId, user.id));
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

  // ordenado por dono (a ordem por data se mantém dentro de cada um)
  list.sort((x, y) => x.ownerName.localeCompare(y.ownerName, "pt-BR"));

  return (
    <>
      <div className="flex flex-col gap-1">
        <PageBack href="/profile" label="Perfil" />
        <h1 className="page-title">Minhas Reservas</h1>
        <p className="text-body-md text-ink-soft">
          {list.length === 0 ? "Tudo o que você reservar aparece aqui." : list.length === 1 ? "1 presente reservado por você." : `${list.length} presentes reservados por você.`}
        </p>
      </div>

      {list.length === 0 ? (
        <Link href="/groups" className="btn-secondary self-start">Ver grupos</Link>
      ) : (
        <ul className="space-y-3">
          {list.map((i) => {
            const groupId = groupOf.get(i.ownerId);
            return (
              <li key={i.id} className="card relative flex flex-col gap-3 border border-outline !bg-highlight">
                <div className="flex items-start gap-3">
                  <ItemThumb src={i.imageUrl} />
                  <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                    <span className="badge break-words">Reservado para {i.ownerName}</span>
                    {groupId ? (
                      // link esticado sobre o card inteiro; loja e cancelar ficam acima dele (z-10)
                      <Link
                        href={`/groups/${groupId}/members/${i.ownerId}#item-${i.id}`}
                        className="break-words text-title-md after:absolute after:inset-0 after:rounded-lg"
                      >
                        {i.name}
                      </Link>
                    ) : (
                      <h3 className="break-words text-title-md">{i.name}</h3>
                    )}
                    {i.description && <ExpandableText text={i.description} />}
                  </div>
                </div>
                <footer className="flex items-center justify-between gap-2 border-t border-outline pt-2">
                  <span className="relative z-10"><StoreLink url={i.url} /></span>
                  <form action={cancelReservation.bind(null, i.id)} className="relative z-10">
                    <ConfirmButton
                      title="Cancelar reserva?"
                      message="O item volta a ficar disponível para os outros membros reservarem."
                      confirmLabel="Cancelar reserva"
                      className="btn-secondary btn-sm"
                    >
                      Cancelar reserva
                    </ConfirmButton>
                  </form>
                </footer>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
