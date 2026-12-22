"use client";

import { useActionState, useCallback, useState } from "react";
import { SubmitButton } from "./SubmitButton";
import { Modal } from "./Modal";
import { ErrorAlert } from "./Alerts";
import { SecretSantaReveal, type Receiver } from "./SecretSantaReveal";
import { GiftIcon } from "./Icons";
import { drawSecretSantaAction, endSecretSantaAction } from "@/lib/actions/groups";
import { MIN_DRAW } from "@/lib/secretSanta";

type Props = {
  groupId: string;
  isOwner: boolean;
  memberCount: number;
  /** Quem o usuário logado tirou (só a própria linha do sorteio); null se não houve sorteio. */
  receiver: Receiver | null;
};

/**
 * Botão de presente ao lado do nome do grupo.
 * Com sorteio: popup com quem foi sorteado (`SecretSantaReveal`). Sem sorteio: folha para o criador sortear
 * (o membro não vê o botão).
 */
export function SecretSantaForm({ groupId, isOwner, memberCount, receiver }: Props) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const [drawState, drawAction] = useActionState(drawSecretSantaAction.bind(null, groupId), undefined);
  const [endState, endAction] = useActionState(endSecretSantaAction.bind(null, groupId), undefined);

  if (!receiver && !isOwner) return null;
  const error = drawState?.error ?? endState?.error;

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
        <SecretSantaReveal
          groupId={groupId}
          receiver={receiver}
          endAction={isOwner ? endAction : undefined}
          error={error}
          onClose={close}
        />
      )}

      {open && !receiver && (
        <Modal variant="sheet" title="Amigo secreto" onClose={close}>
          {error && <ErrorAlert>{error}</ErrorAlert>}
          <p className="text-body-md text-ink-soft">
            Cada pessoa do grupo tira outra em segredo. Ninguém vê os pares dos outros, nem você: cada um vê só quem tirou.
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
          <p className="text-body-sm text-ink-soft">
            Se alguém entrar ou sair do grupo depois, o sorteio é apagado e precisa ser refeito.
          </p>
        </Modal>
      )}
    </>
  );
}
