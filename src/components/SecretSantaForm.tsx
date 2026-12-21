"use client";

import Link from "next/link";
import { useActionState, useCallback, useState } from "react";
import { ConfirmButton } from "./ConfirmButton";
import { SubmitButton } from "./SubmitButton";
import { Modal } from "./Modal";
import { ErrorAlert } from "./Alerts";
import { Avatar } from "./Avatar";
import { Confetti } from "./Confetti";
import { GiftIcon } from "./Icons";
import { drawSecretSantaAction, endSecretSantaAction } from "@/lib/actions/groups";
import { MIN_DRAW } from "@/lib/secretSanta";

type Props = {
  groupId: string;
  groupName: string;
  isOwner: boolean;
  memberCount: number;
  /** Quem o usuário logado tirou (só a própria linha do sorteio); null se não houve sorteio. */
  receiver: { id: string; name: string; emoji: string | null } | null;
};

/**
 * Botão de presente ao lado do nome do grupo.
 * Com sorteio: popup central com confete e o nome sorteado. Sem sorteio: folha para o criador sortear
 * (o membro não vê o botão).
 */
export function SecretSantaForm({ groupId, groupName, isOwner, memberCount, receiver }: Props) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const [drawState, drawAction] = useActionState(drawSecretSantaAction.bind(null, groupId), undefined);
  const [endState, endAction] = useActionState(endSecretSantaAction.bind(null, groupId), undefined);

  if (!receiver && !isOwner) return null;
  const error = drawState?.error ?? endState?.error;
  const first = receiver?.name.trim().split(/\s+/)[0];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Amigo secreto"
        aria-label={receiver ? "Ver meu amigo secreto" : "Amigo secreto"}
        className="btn-round"
      >
        <GiftIcon className="h-5 w-5" />
        {receiver && <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-primary ring-2 ring-surface" />}
      </button>

      {open && receiver && (
        <Modal
          title={receiver.name}
          onClose={close}
          centered
          className="pop-in"
          icon={
            <div className="flex flex-col items-center gap-3">
              <p className="text-[12px] font-bold uppercase tracking-[1px] text-primary">Amigo secreto · {groupName}</p>
              <Avatar name={receiver.name} emoji={receiver.emoji} size={84} />
              <p className="-mb-3 text-body-md text-ink-soft">Você tirou</p>
            </div>
          }
        >
          <Confetti count={30} />
          <span className="badge">Guarde segredo</span>
          {error && <ErrorAlert>{error}</ErrorAlert>}
          <Link href={`/groups/${groupId}/members/${receiver.id}`} className="btn w-full">
            Ver a lista de {first}
          </Link>
          {isOwner && (
            <form action={endAction} className="-mt-2">
              <ConfirmButton
                title="Encerrar sorteio?"
                message="Os pares são apagados e o amigo secreto deixa de aparecer para os membros."
                confirmLabel="Encerrar sorteio"
                className="btn-link !text-ink-soft"
              >
                Encerrar sorteio
              </ConfirmButton>
            </form>
          )}
        </Modal>
      )}

      {open && !receiver && (
        <Modal variant="sheet" title="Amigo secreto" onClose={close}>
          {error && <ErrorAlert>{error}</ErrorAlert>}
          <p className="text-body-md text-ink-soft">
            Cada pessoa do grupo tira outra em segredo. Ninguém vê os pares dos outros, nem você: cada um vê só quem tirou.
          </p>
          <p className="text-body-sm text-ink-soft">
            Se alguém entrar ou sair do grupo depois, o sorteio é apagado e precisa ser refeito.
          </p>
          {memberCount < MIN_DRAW && (
            <p className="rounded-md bg-highlight p-3 text-body-sm text-ink">
              O sorteio precisa de pelo menos {MIN_DRAW} pessoas. Convide mais gente para o grupo.
            </p>
          )}
          <form action={drawAction} className="grid">
            <SubmitButton className="btn" blocked={memberCount < MIN_DRAW}>
              Sortear
            </SubmitButton>
          </form>
        </Modal>
      )}
    </>
  );
}
