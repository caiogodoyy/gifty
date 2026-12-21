import { notFound } from "next/navigation";
import { and, count, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { groupMembers, groups, items, secretSanta, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { deleteGroup, leaveGroup, regenerateCode } from "@/lib/actions/groups";
import { SecretSantaForm } from "@/components/SecretSantaForm";
import { ConfirmButton } from "@/components/ConfirmButton";
import { PageBack } from "@/components/PageBack";
import { InviteCodeButton } from "@/components/InviteCodeButton";
import { BirthdayCard } from "@/components/BirthdayCard";
import { MembersSection } from "@/components/MembersSection";
import { birthdayLabel, daysUntilBirthday, REMINDER_DAYS } from "@/lib/birthday";

export default async function GroupPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const user = await requireUser();
  const [membership] = await db
    .select()
    .from(groupMembers)
    .where(and(eq(groupMembers.groupId, params.id), eq(groupMembers.userId, user.id)))
    .limit(1);
  if (!membership) notFound();

  const [group] = await db.select().from(groups).where(eq(groups.id, params.id)).limit(1);
  if (!group) notFound();

  const members = await db
    .select({ id: users.id, name: users.name, emoji: users.avatarEmoji, birthDate: users.birthDate })
    .from(groupMembers)
    .innerJoin(users, eq(users.id, groupMembers.userId))
    .where(eq(groupMembers.groupId, group.id))
    .orderBy(users.name);

  const isOwner = group.ownerId === user.id;
  const owner = members.find((m) => m.id === group.ownerId);

  // quantidade de desejos de cada membro (só a contagem; nada de reservas)
  const wishCounts = await db
    .select({ userId: items.userId, n: count() })
    .from(items)
    .where(inArray(items.userId, members.map((m) => m.id)))
    .groupBy(items.userId);
  const wishesOf = (id: string) => wishCounts.find((w) => w.userId === id)?.n ?? 0;

  // aniversários da próxima semana (o próprio usuário não precisa de lembrete)
  const birthdays = members
    .flatMap((m) =>
      m.id !== user.id && m.birthDate
        ? [{ id: m.id, name: m.name, emoji: m.emoji, date: birthdayLabel(m.birthDate), days: daysUntilBirthday(m.birthDate) }]
        : [],
    )
    .filter((m) => m.days <= REMINDER_DAYS)
    .sort((a, b) => a.days - b.days);

  // só a linha do próprio usuário é consultada: ninguém vê o sorteio dos outros
  const [receiver] = await db
    .select({ id: users.id, name: users.name, emoji: users.avatarEmoji })
    .from(secretSanta)
    .innerJoin(users, eq(users.id, secretSanta.receiverId))
    .where(and(eq(secretSanta.groupId, group.id), eq(secretSanta.giverId, user.id)))
    .limit(1);

  return (
    <>
      <div className="flex flex-col gap-1">
        <PageBack href="/groups" label="Grupos" />
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col">
            <h1 className="page-title break-words">{group.name}</h1>
            <p className="text-body-sm text-ink-soft">
              {members.length === 1 ? "1 membro" : `${members.length} membros`} · criado por{" "}
              {isOwner ? "você" : owner ? owner.name.trim().split(/\s+/)[0] : "outra pessoa"}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            {isOwner && (
              <InviteCodeButton code={group.inviteCode} groupName={group.name} regenerate={regenerateCode.bind(null, group.id)} />
            )}
            <SecretSantaForm
              groupId={group.id}
              groupName={group.name}
              isOwner={isOwner}
              memberCount={members.length}
              receiver={receiver ?? null}
            />
          </div>
        </div>
      </div>

      {birthdays.length > 0 && (
        <ul aria-label="Aniversários próximos" className="flex flex-col gap-2.5">
          {birthdays.map((m) => (
            <BirthdayCard key={m.id} name={m.name} emoji={m.emoji} days={m.days} date={m.date} href={`/groups/${group.id}/members/${m.id}`} />
          ))}
        </ul>
      )}

      <MembersSection
        groupId={group.id}
        groupName={group.name}
        ownerId={group.ownerId}
        viewerId={user.id}
        members={members.map((m) => ({ id: m.id, name: m.name, emoji: m.emoji, wishes: wishesOf(m.id) }))}
      />

      <div className="flex justify-center pt-2">
        {isOwner ? (
          <form action={deleteGroup.bind(null, group.id)}>
            <ConfirmButton
              title="Deletar grupo?"
              message={`Esta ação não pode ser desfeita. Todos os membros perderão acesso ao grupo ${group.name}.`}
              confirmLabel="Deletar grupo"
            >
              Deletar grupo
            </ConfirmButton>
          </form>
        ) : (
          <form action={leaveGroup.bind(null, group.id)}>
            <ConfirmButton title="Sair do grupo?" message={`Você vai perder o acesso ao grupo ${group.name}.`} confirmLabel="Sair do grupo">
              Sair do grupo
            </ConfirmButton>
          </form>
        )}
      </div>
    </>
  );
}
