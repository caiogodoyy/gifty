import { notFound, redirect } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { groupMembers, groups, items, reservations, secretSanta, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { birthdayLabel, daysUntilBirthday, REMINDER_DAYS } from "@/lib/birthday";
import { Avatar } from "@/components/Avatar";
import { PageBack } from "@/components/PageBack";
import { SizeTags } from "@/components/SizeTags";
import { MemberWishlist, type VisibleReservation } from "@/components/MemberWishlist";
import { CakeIcon, GiftIcon } from "@/components/Icons";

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

  // só o que a tela mostra: nunca e-mail nem hash de senha. A data de nascimento fica no servidor:
  // dela só saem a contagem de dias e "26 de dez", nunca o ano.
  const [member] = await db
    .select({ id: users.id, name: users.name, avatarEmoji: users.avatarEmoji, shirtSize: users.shirtSize, pantsSize: users.pantsSize, shoeSize: users.shoeSize, notes: users.notes, birthDate: users.birthDate })
    .from(users)
    .where(eq(users.id, params.userId))
    .limit(1);
  const [group] = await db.select().from(groups).where(eq(groups.id, params.id)).limit(1);
  if (!member || !group) notFound();

  // com amigo secreto ativo no grupo, reservas de outros aparecem só como "Reservado"
  const [draw] = await db.select({ giverId: secretSanta.giverId }).from(secretSanta).where(eq(secretSanta.groupId, group.id)).limit(1);
  const hideReserver = !!draw;
  // só a linha do próprio visitante no sorteio: o selo aparece se ele tirou esta pessoa
  const [myDraw] = await db
    .select({ receiverId: secretSanta.receiverId })
    .from(secretSanta)
    .where(and(eq(secretSanta.groupId, group.id), eq(secretSanta.giverId, viewer.id)))
    .limit(1);
  const isMySecretFriend = myDraw?.receiverId === member.id;
  const birthdayDays = member.birthDate ? daysUntilBirthday(member.birthDate) : null;
  const showBirthday = birthdayDays !== null && birthdayDays <= REMINDER_DAYS;

  const list = await db
    .select({
      id: items.id,
      name: items.name,
      description: items.description,
      url: items.url,
      imageUrl: items.imageUrl,
      priceCents: items.priceCents,
      reservedBy: reservations.reservedBy,
      reserverName: users.name,
    })
    .from(items)
    .leftJoin(reservations, eq(reservations.itemId, items.id))
    .leftJoin(users, eq(users.id, reservations.reservedBy))
    .where(eq(items.userId, member.id))
    .orderBy(desc(items.createdAt));

  // reserva como o visitante pode vê-la: o nome só aparece se quem reservou está neste grupo
  // e não há amigo secreto ativo; reservas de fora do grupo nunca expõem o nome
  const visible = (reservedBy: string | null, reserverName: string | null): VisibleReservation => {
    if (!reservedBy) return null;
    if (reservedBy === viewer.id) return { mine: true };
    if (hideReserver || !ids.has(reservedBy)) return { mine: false, label: "Reservado" };
    return { mine: false, label: `Reservado · ${(reserverName ?? "alguém").trim().split(/\s+/)[0]}` };
  };

  return (
    <>
      {/* fixo logo abaixo do header (72px); -mt-4/pt-4 evitam que ele se mova no início da rolagem */}
      <div className="sticky top-[72px] z-10 -mx-4 -mt-4 flex bg-surface px-4 pt-4">
        <PageBack href={`/groups/${group.id}`} label={group.name} />
      </div>

      <section className="flex flex-col items-center px-2 text-center">
        <span className="inline-flex rounded-full shadow-[0_8px_20px_-6px_rgba(74,44,34,0.25)] ring-4 ring-surface-card">
          <Avatar name={member.name} emoji={member.avatarEmoji} size={88} />
        </span>
        <h1 className="page-title mt-2.5 break-words">{member.name}</h1>
        {member.notes && (
          <p className="mt-1 max-w-[300px] select-text whitespace-pre-line break-words text-body-sm">“{member.notes}”</p>
        )}
        {(showBirthday || isMySecretFriend) && (
          <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
            {showBirthday && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-label-sm text-white">
                <CakeIcon className="h-3.5 w-3.5" />
                {birthdayDays === 0 ? "Aniversário hoje" : birthdayDays === 1 ? "Aniversário amanhã" : `Aniversário em ${birthdayDays} dias`} ·{" "}
                {birthdayLabel(member.birthDate!).replace(" de ", " ")}
              </span>
            )}
            {isMySecretFriend && (
              <span className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-label-sm text-[#f2c96b]">
                <GiftIcon className="h-3.5 w-3.5" /> Seu amigo secreto
              </span>
            )}
          </div>
        )}
      </section>

      <SizeTags shirt={member.shirtSize} pants={member.pantsSize} shoe={member.shoeSize} />

      <MemberWishlist
        ownerName={member.name}
        // só campos visíveis: MemberWishlist é cliente e tudo que entra aqui vai para o navegador
        wishes={list.map((i) => ({
          id: i.id,
          name: i.name,
          description: i.description,
          url: i.url,
          imageUrl: i.imageUrl,
          priceCents: i.priceCents,
          reservation: visible(i.reservedBy, i.reserverName),
        }))}
      />
    </>
  );
}
