"use client";

import { useCallback, useState } from "react";
import { useFormState } from "react-dom";
import { ConfirmButton } from "./ConfirmButton";
import { SubmitButton } from "./SubmitButton";
import { Modal } from "./Modal";
import { drawSecretSantaAction, endSecretSantaAction } from "@/lib/actions/groups";

type Props = {
  groupId: string;
  isOwner: boolean;
  members: string[];
  /** Nome de quem o usuário logado tirou; null se o sorteio ainda não foi feito. */
  receiverName: string | null;
};

export function SecretSantaForm({ groupId, isOwner, members, receiverName }: Props) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const [drawState, drawAction] = useFormState(drawSecretSantaAction.bind(null, groupId), undefined);
  const [endState, endAction] = useFormState(endSecretSantaAction.bind(null, groupId), undefined);

  const drawn = receiverName !== null;
  const error = drawState?.error ?? endState?.error;
  const okMsg = drawn ? drawState?.ok : undefined;
  if (!drawn && !isOwner) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Amigo secreto"
        aria-label="Amigo secreto"
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-white text-xl shadow-sm transition hover:border-terracotta-200 hover:bg-terracotta-50 ${
          drawn ? "border-terracotta-200" : "border-cream-200"
        }`}
      >
        🎅
        {drawn && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-terracotta-500 ring-2 ring-white" />}
      </button>

      {open && (
        <Modal title="🎅 Amigo secreto" onClose={close}>
          {drawn && (
            <div className="rounded-xl bg-terracotta-50 px-4 py-5 text-center">
              <p className="text-sm text-ink-soft">Você deve presentear</p>
              <p className="mt-1 text-2xl font-semibold text-terracotta-700">{receiverName}</p>
              <p className="mt-2 text-xs text-ink-soft">Guarde segredo! 🤫</p>
            </div>
          )}

          {isOwner && (
            <>
              {!drawn && (
                <p className="text-sm text-ink-soft">
                  Cada membro é sorteado para presentear uma pessoa do grupo. Depois do sorteio, todos veem quem tiraram.
                </p>
              )}
              <div>
                <p className="mb-1 text-sm font-medium">Participantes ({members.length})</p>
                <ul className="flex flex-wrap gap-1.5">
                  {members.map((n, i) => (
                    <li key={i} className="rounded-full bg-sage-50 px-2.5 py-0.5 text-xs text-sage-700">{n}</li>
                  ))}
                </ul>
              </div>
              {error && <p className="text-sm text-terracotta-700">{error}</p>}
              {okMsg && <p className="text-sm text-sage-700">✓ {okMsg}</p>}
            </>
          )}

          <div className="flex justify-end gap-2">
            <button type="button" onClick={close} className="btn-ghost">Fechar</button>
            {isOwner && (
              drawn ? (
                <form action={endAction}>
                  <ConfirmButton
                    className="btn-danger"
                    message="Encerrar o sorteio? O resultado será apagado e o ícone 🎅 deixará de aparecer para os membros."
                  >
                    Encerrar sorteio
                  </ConfirmButton>
                </form>
              ) : (
                <form action={drawAction}>
                  <SubmitButton>Sortear</SubmitButton>
                </form>
              )
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
