import { notFound, redirect } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { groupMembers, groups, items, reservations, secretSanta, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { Avatar } from "@/components/Avatar";
import { PageBack } from "@/components/PageBack";
import { SizeChips } from "@/components/SizeChips";
import { MemberItem } from "@/components/MemberItem";

export default async function MemberPage(props: { params: Promise<{ id: string; userId: string }> }) {
  const params = await props.params;
  const viewer = await requireUser();
  if (params.userId === viewer.id) redirect("/wishlist"); // dono nunca vê reservas

  // visitante e alvo precisam ser membros do grupo da URL
  const rows = await db
    .select({ userId: groupMembers.userId })
    .from(groupMembers)
    .where(eq(groupMembers.groupId, params.id));
  const ids = new Set(rows.map((r) => r.userId));
  if (!ids.has(viewer.id) || !ids.has(params.userId)) notFound();

  // só o que a tela mostra: nunca e-mail, hash de senha nem data de nascimento de outro membro
  const [member] = await db
    .select({ id: users.id, name: users.name, avatarEmoji: users.avatarEmoji, shirtSize: users.shirtSize, pantsSize: users.pantsSize, shoeSize: users.shoeSize, notes: users.notes })
    .from(users)
    .where(eq(users.id, params.userId))
    .limit(1);
  const [group] = await db.select().from(groups).where(eq(groups.id, params.id)).limit(1);
  if (!member || !group) notFound();

  // com amigo secreto ativo no grupo, reservas de outros aparecem só como "Reservado"
  const [draw] = await db.select({ giverId: secretSanta.giverId }).from(secretSanta).where(eq(secretSanta.groupId, group.id)).limit(1);
  const hideReserver = !!draw;

  const list = await db
    .select({
      id: items.id,
      name: items.name,
      description: items.description,
      url: items.url,
      imageUrl: items.imageUrl,
      reservedBy: reservations.reservedBy,
      reserverName: users.name,
    })
    .from(items)
    .leftJoin(reservations, eq(reservations.itemId, items.id))
    .leftJoin(users, eq(users.id, reservations.reservedBy))
    .where(eq(items.userId, member.id))
    .orderBy(desc(items.createdAt));

  return (
    <>
      {/* fixo logo abaixo do header (72px); -mt-4/pt-4 evitam que ele se mova no início da rolagem */}
      <div className="sticky top-[72px] z-10 -mx-4 -mt-4 flex bg-surface px-4 pt-4">
        <PageBack href={`/groups/${group.id}`} label={group.name} />
      </div>

      <section className="flex items-center gap-4">
        <Avatar name={member.name} emoji={member.avatarEmoji} size={64} />
        <div className="min-w-0 space-y-1">
          <h1 className="page-title break-words">{member.name}</h1>
          <p className="text-body-sm text-ink-soft">{list.length === 1 ? "1 desejo" : `${list.length} desejos`}</p>
        </div>
      </section>

      <SizeChips shirt={member.shirtSize} pants={member.pantsSize} shoe={member.shoeSize} />
      {member.notes && <p className="whitespace-pre-line break-words text-body-sm text-ink-soft">{member.notes}</p>}

      <section aria-label="Desejos" className="flex flex-col gap-3">
        {list.length === 0 ? (
          <p className="text-body-sm text-ink-soft">{member.name} ainda não adicionou itens.</p>
        ) : (
          <ul className="space-y-3">
            {list.map((i) => (
              <MemberItem
                key={i.id}
                // só campos visíveis: MemberItem é cliente e tudo que entra aqui vai para o navegador
                item={{ id: i.id, name: i.name, description: i.description, url: i.url, imageUrl: i.imageUrl }}
                // nome só de quem está neste grupo; reserva feita por outro grupo nunca expõe o nome
                reservedByName={!hideReserver && i.reservedBy && ids.has(i.reservedBy) ? i.reserverName ?? "alguém" : null}
                reservedOtherGroup={!!i.reservedBy && i.reservedBy !== viewer.id && (hideReserver || !ids.has(i.reservedBy))}
                reservedByMe={i.reservedBy === viewer.id}
              />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
