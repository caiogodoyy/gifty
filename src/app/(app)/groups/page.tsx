import { cookies } from "next/headers";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { groupMembers, groups, MAX_GROUPS, secretSanta, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { APPEARANCE_COOKIE, cardBackground, parseAppearance } from "@/lib/appearance";
import { daysUntilBirthday, REMINDER_DAYS } from "@/lib/birthday";
import { groupCardStats } from "@/lib/groupStats";
import { GroupActionButtons } from "@/components/GroupForms";
import { GroupAppearanceButton } from "@/components/GroupAppearanceButton";
import { GroupCard } from "@/components/GroupCard";
import { GiftIcon } from "@/components/Icons";

const firstName = (name: string) => name.trim().split(/\s+/)[0];

/** Selo do card: sorteio feito; senão o aniversário mais próximo (até 7 dias) de outro membro. */
function badgeFor(drawn: boolean, birthdays: { name: string; days: number }[]) {
  if (drawn) return "Amigo secreto sorteado";
  const next = birthdays.filter((b) => b.days <= REMINDER_DAYS).sort((a, b) => a.days - b.days)[0];
  if (!next) return null;
  const who = firstName(next.name);
  if (next.days === 0) return `Aniversário de ${who} hoje`;
  if (next.days === 1) return `Aniversário de ${who} amanhã`;
  return `Aniversário de ${who} em ${next.days} dias`;
}

export default async function GroupsPage() {
  const user = await requireUser();
  const mine = await db
    .select({ id: groups.id, name: groups.name, ownerId: groups.ownerId })
    .from(groupMembers)
    .innerJoin(groups, eq(groups.id, groupMembers.groupId))
    .where(eq(groupMembers.userId, user.id))
    .orderBy(groupMembers.joinedAt);
  const ids = mine.map((g) => g.id);

  const [people, counts, draws] = ids.length
    ? await Promise.all([
        db
          .select({ groupId: groupMembers.groupId, id: users.id, name: users.name, emoji: users.avatarEmoji, birthDate: users.birthDate })
          .from(groupMembers)
          .innerJoin(users, eq(users.id, groupMembers.userId))
          .where(inArray(groupMembers.groupId, ids))
          .orderBy(users.name),
        groupCardStats(user.id, ids),
        // só a existência do sorteio, nunca os pares
        db.selectDistinct({ groupId: secretSanta.groupId }).from(secretSanta).where(inArray(secretSanta.groupId, ids)),
      ])
    : [[], new Map<string, { available: number; mine: number }>(), []];

  const appearance = parseAppearance((await cookies()).get(APPEARANCE_COOKIE)?.value);
  const drawn = new Set(draws.map((d) => d.groupId));

  return (
    <>
      <div className="flex flex-col gap-0.5">
        <p className="text-label-md text-ink-soft">Olá, {firstName(user.name)}</p>
        <h1 className="page-title">Seus Grupos</h1>
      </div>

      {mine.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
          <span className="inline-flex h-20 w-20 items-center justify-center rounded-full border border-outline bg-highlight text-primary">
            <GiftIcon className="h-10 w-10" />
          </span>
          <p className="text-title-md">Você ainda não participa de nenhum grupo.</p>
          <p className="text-body-sm text-ink-soft">Crie um grupo para a família ou os amigos, ou entre com o código de convite de alguém.</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {mine.map((g) => {
            const members = people.filter((p) => p.groupId === g.id);
            const count = counts.get(g.id);
            const owner = members.find((m) => m.id === g.ownerId);
            const ownerLabel = g.ownerId === user.id ? "Criado por você" : `Criado por ${owner ? firstName(owner.name) : "outra pessoa"}`;
            const birthdays = members.flatMap((m) =>
              m.id !== user.id && m.birthDate ? [{ name: m.name, days: daysUntilBirthday(m.birthDate) }] : [],
            );
            const badge = badgeFor(drawn.has(g.id), birthdays);
            const faces = members.map((m) => ({ name: m.name, emoji: m.emoji }));
            return (
              <GroupCard
                key={g.id}
                href={`/groups/${g.id}`}
                name={g.name}
                ownerLabel={ownerLabel}
                badge={badge}
                members={faces}
                stats={{ members: members.length, available: count?.available ?? 0, mine: count?.mine ?? 0 }}
                background={cardBackground(appearance[g.id])}
                action={
                  <GroupAppearanceButton
                    groupId={g.id}
                    name={g.name}
                    ownerLabel={ownerLabel}
                    badge={badge}
                    members={faces}
                    value={appearance[g.id]}
                  />
                }
              />
            );
          })}
        </ul>
      )}

      {mine.length >= MAX_GROUPS ? (
        <p className="py-2 text-center text-body-sm text-ink-soft">
          Você já participa de {MAX_GROUPS} grupos. Saia de um para entrar em outro.
        </p>
      ) : (
        <GroupActionButtons />
      )}
    </>
  );
}
