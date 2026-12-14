"use client";

import { useActionState, useCallback, useState } from "react";
import { ConfirmButton } from "./ConfirmButton";
import { SubmitButton } from "./SubmitButton";
import { Modal } from "./Modal";
import { ErrorAlert } from "./Alerts";
import { drawSecretSantaAction, endSecretSantaAction } from "@/lib/actions/groups";

type Props = {
  groupId: string;
  isOwner: boolean;
  /** Nome de quem o usuário logado tirou; null se o sorteio ainda não foi feito. */
  receiverName: string | null;
};

export function SecretSantaForm({ groupId, isOwner, receiverName }: Props) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const [drawState, drawAction] = useActionState(drawSecretSantaAction.bind(null, groupId), undefined);
  const [endState, endAction] = useActionState(endSecretSantaAction.bind(null, groupId), undefined);

  const drawn = receiverName !== null;
  const error = drawState?.error ?? endState?.error;
  if (!drawn && !isOwner) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Amigo secreto"
        aria-label={drawn ? "Amigo secreto sorteado" : "Amigo secreto"}
        className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-outline bg-highlight text-headline-md shadow-soft"
      >
        <span aria-hidden="true">🎁</span>
        {drawn && <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-primary ring-2 ring-surface" />}
      </button>

      {open && (
        <Modal title="Amigo secreto" onClose={close}>
          {error && <ErrorAlert>{error}</ErrorAlert>}
          {drawn ? (
            <>
              <div className="flex flex-col items-center gap-1 rounded-lg border border-outline bg-highlight p-5 text-center">
                <p className="text-body-sm text-ink-soft">Você deve presentear</p>
                <p className="break-words text-headline-lg">{receiverName}</p>
                <span className="badge mt-1">Guarde segredo!</span>
              </div>
              {isOwner && (
                <form action={endAction} className="flex justify-center">
                  <ConfirmButton
                    title="Encerrar sorteio?"
                    message="O resultado será apagado e o botão do amigo secreto deixa de aparecer para os membros."
                    confirmLabel="Encerrar"
                    className="btn-destructive w-full"
                  >
                    Encerrar sorteio
                  </ConfirmButton>
                </form>
              )}
            </>
          ) : (
            <>
              <p className="text-body-md text-ink-soft">
                Cada participante vai tirar uma pessoa do grupo de forma secreta. Ninguém vê os pares dos outros, e o
                resultado aparece apenas para cada pessoa.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button type="button" onClick={close} className="btn-secondary btn-sm">Fechar</button>
                <form action={drawAction} className="grid">
                  <SubmitButton className="btn btn-sm">Sortear</SubmitButton>
                </form>
              </div>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
