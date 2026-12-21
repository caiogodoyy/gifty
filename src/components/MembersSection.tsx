"use client";

import Link from "next/link";
import { useState } from "react";
import { removeMember } from "@/lib/actions/groups";
import { Avatar } from "./Avatar";
import { ConfirmButton } from "./ConfirmButton";
import { CloseIcon } from "./Icons";

type Member = { id: string; name: string; emoji: string | null; wishes: number };

/**
 * Membros do grupo em grade de 2: avatar, nome, "Criador" e quantidade de desejos.
 * O criador vê "Gerenciar", que mostra o botão de remover em cada membro (com confirmação).
 */
export function MembersSection({
  groupId,
  groupName,
  ownerId,
  viewerId,
  members,
}: {
  groupId: string;
  groupName: string;
  ownerId: string;
  viewerId: string;
  members: Member[];
}) {
  const [managing, setManaging] = useState(false);
  const canManage = viewerId === ownerId && members.length > 1;

  return (
    <section aria-labelledby="members-title" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 id="members-title" className="section-title">Membros ({members.length})</h2>
        {canManage && (
          <button type="button" onClick={() => setManaging((v) => !v)} aria-pressed={managing} className="btn-link !text-primary-on">
            {managing ? "Concluir" : "Gerenciar"}
          </button>
        )}
      </div>
      <ul className="grid grid-cols-2 gap-3">
        {members.map((m) => {
          const me = m.id === viewerId;
          return (
            <li key={m.id} className="relative">
              <Link
                href={me ? "/wishlist" : `/groups/${groupId}/members/${m.id}`}
                className="flex h-full flex-col gap-2.5 rounded-[18px] bg-surface-card p-3.5 shadow-card transition active:scale-[.98]"
              >
                <span className="flex items-start justify-between gap-1.5">
                  <Avatar name={m.name} emoji={m.emoji} size={44} />
                  {m.id === ownerId && <span className="badge !px-2 !py-0.5 !text-[11px]">Criador</span>}
                </span>
                <span className="flex min-w-0 flex-col">
                  <b className="truncate text-title-md">{me ? "Você" : m.name}</b>
                  <span className="text-body-sm text-ink-soft">
                    {m.wishes === 0 ? "Nenhum desejo" : m.wishes === 1 ? "1 desejo" : `${m.wishes} desejos`}
                  </span>
                </span>
              </Link>
              {managing && !me && (
                <form action={removeMember.bind(null, groupId, m.id)} className="absolute -right-1.5 -top-1.5">
                  <ConfirmButton
                    title="Remover membro?"
                    message={`${m.name} vai perder o acesso ao grupo ${groupName}. Um sorteio já feito será apagado.`}
                    confirmLabel="Remover"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full"
                  >
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-error text-white shadow-soft">
                      <CloseIcon className="h-4 w-4" />
                      <span className="sr-only">Remover {m.name}</span>
                    </span>
                  </ConfirmButton>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
