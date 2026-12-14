import Link from "next/link";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { groupMembers, groups, users, MAX_GROUPS } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { CreateGroupBox, GroupActionButtons, JoinGroupBox } from "@/components/GroupForms";
import { AvatarStack } from "@/components/Avatar";
import { ChevronRight } from "@/components/Icons";

export default async function GroupsPage() {
  const user = await requireUser();
  const mine = await db
    .select({ id: groups.id, name: groups.name, ownerId: groups.ownerId })
    .from(groupMembers)
    .innerJoin(groups, eq(groups.id, groupMembers.groupId))
    .where(eq(groupMembers.userId, user.id));

  const people = mine.length
    ? await db
        .select({ groupId: groupMembers.groupId, name: users.name, emoji: users.avatarEmoji })
        .from(groupMembers)
        .innerJoin(users, eq(users.id, groupMembers.userId))
        .where(inArray(groupMembers.groupId, mine.map((g) => g.id)))
        .orderBy(users.name)
    : [];
  const peopleOf = new Map<string, { name: string; emoji: string | null }[]>();
  for (const p of people) peopleOf.set(p.groupId, [...(peopleOf.get(p.groupId) ?? []), { name: p.name, emoji: p.emoji }]);

  return (
    <>
      <div className="space-y-1">
        <h1 className="page-title">Seus Grupos</h1>
        {mine.length === 0 && <p className="text-body-md text-ink-soft">Você ainda não participa de nenhum grupo.</p>}
      </div>

      {mine.length > 0 && (
        <ul className="space-y-3">
          {mine.map((g) => {
            const names = peopleOf.get(g.id) ?? [];
            return (
              <li key={g.id}>
                <Link href={`/groups/${g.id}`} className="card flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="section-title break-words">{g.name}</h2>
                      {g.ownerId === user.id && <span className="badge">Criador</span>}
                    </div>
                    <div className="flex items-center gap-3">
                      <AvatarStack people={names} />
                      <span className="text-body-sm text-ink-soft">{names.length === 1 ? "1 membro" : `${names.length} membros`}</span>
                    </div>
                  </div>
                  <ChevronRight className="h-[22px] w-[22px] shrink-0 text-ink-soft" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {mine.length >= MAX_GROUPS && (
        <p className="py-2 text-center text-body-sm text-ink-soft">Você atingiu o limite de {MAX_GROUPS} grupos.</p>
      )}

      {mine.length === 0 && (
        <>
          <CreateGroupBox />
          <JoinGroupBox />
        </>
      )}

      {mine.length > 0 && mine.length < MAX_GROUPS && <GroupActionButtons />}
    </>
  );
}
