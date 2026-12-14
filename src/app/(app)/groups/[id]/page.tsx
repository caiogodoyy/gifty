import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { groupMembers, groups, secretSanta, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { deleteGroup, leaveGroup, regenerateCode, removeMember } from "@/lib/actions/groups";
import { SecretSantaForm } from "@/components/SecretSantaForm";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Avatar } from "@/components/Avatar";
import { PageBack } from "@/components/PageBack";
import { ChevronRight, RefreshIcon } from "@/components/Icons";
import { CopyButton } from "@/components/CopyButton";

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
    .select({ id: users.id, name: users.name, emoji: users.avatarEmoji })
    .from(groupMembers)
    .innerJoin(users, eq(users.id, groupMembers.userId))
    .where(eq(groupMembers.groupId, group.id))
    .orderBy(users.name);

  const isOwner = group.ownerId === user.id;

  // só a linha do próprio usuário é consultada: ninguém vê o sorteio dos outros
  const [mine] = await db
    .select({ name: users.name })
    .from(secretSanta)
    .innerJoin(users, eq(users.id, secretSanta.receiverId))
    .where(and(eq(secretSanta.groupId, group.id), eq(secretSanta.giverId, user.id)))
    .limit(1);

  return (
    <>
      <div className="flex flex-col gap-1">
        <PageBack href="/groups" label="Grupos" />
        <div className="flex items-center justify-between gap-3">
          <h1 className="page-title min-w-0 break-words">{group.name}</h1>
          <SecretSantaForm groupId={group.id} isOwner={isOwner} receiverName={mine?.name ?? null} />
        </div>
      </div>

      {isOwner && (
        <section aria-labelledby="invite-title" className="card flex flex-col gap-3 !px-5 !pb-2 !pt-5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <h2 id="invite-title" className="text-label-md text-ink-soft">Código de convite</h2>
              <p className="select-all break-all text-headline-md tabular-nums tracking-wider">{group.inviteCode}</p>
            </div>
            <CopyButton text={group.inviteCode} />
          </div>
          <form action={regenerateCode.bind(null, group.id)} className="border-t border-outline pt-1">
            <ConfirmButton
              title="Regerar código?"
              message="O código atual deixa de funcionar."
              confirmLabel="Regerar código"
              className="inline-flex min-h-11 items-center gap-1 rounded-sm pr-2 text-label-md text-ink-soft"
            >
              <RefreshIcon className="h-[18px] w-[18px]" /> Regerar código
            </ConfirmButton>
          </form>
        </section>
      )}

      <section aria-labelledby="members-title" className="flex flex-col gap-3">
        <h2 id="members-title" className="section-title">Membros ({members.length})</h2>
        <ul className="space-y-2">
          {members.map((m) => {
            const me = m.id === user.id;
            const href = me ? "/wishlist" : `/groups/${group.id}/members/${m.id}`;
            return (
              <li key={m.id} className="card flex min-h-[68px] items-center gap-2 !p-3">
                <Link href={href} className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-sm">
                  <Avatar name={m.name} emoji={m.emoji} />
                  <span className="flex min-w-0 flex-col items-start gap-1">
                    <span className="break-words text-title-md">
                      {m.name}
                      {me && <span className="text-body-sm font-normal text-ink-soft"> (você)</span>}
                    </span>
                    {m.id === group.ownerId && <span className="badge !py-0.5">criador</span>}
                  </span>
                </Link>
                {isOwner && !me && (
                  <form action={removeMember.bind(null, group.id, m.id)}>
                    <ConfirmButton
                      title="Remover membro?"
                      message={`${m.name} vai perder o acesso ao grupo ${group.name}. Um sorteio já feito será apagado.`}
                      confirmLabel="Remover"
                      className="btn-destructive !px-2 !text-label-sm"
                    >
                      Remover
                    </ConfirmButton>
                  </form>
                )}
                <Link href={href} tabIndex={-1} aria-hidden="true" className="inline-flex h-11 w-7 shrink-0 items-center justify-end text-ink-soft">
                  <ChevronRight className="h-[22px] w-[22px]" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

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
