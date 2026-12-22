"use client";

import Link from "next/link";
import { useState } from "react";
import { Confetti } from "./Confetti";
import { ConfirmButton } from "./ConfirmButton";
import { ErrorAlert } from "./Alerts";
import { LockIcon } from "./Icons";
import { Modal } from "./Modal";

export type Receiver = { id: string; name: string };

/** Popup do sorteio já feito: um presente se abre e revela o nome. */
export function SecretSantaReveal({
  groupId,
  receiver,
  endAction,
  error,
  onClose,
}: {
  groupId: string;
  receiver: Receiver;
  /** Só o criador recebe: mostra "Encerrar sorteio". */
  endAction?: () => void;
  error?: string;
  onClose: () => void;
}) {
  const first = receiver.name.trim().split(/\s+/)[0];

  // o presente treme, a tampa voa e o nome sai da caixa (tempos em globals.css)
  const [revealed, setRevealed] = useState(false);

  return (
    <Modal title="Seu amigo secreto é..." onClose={onClose} className="pop-in" centered>
      {revealed && <Confetti />}

      <div className="relative flex min-h-48 w-full shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl border border-outline bg-highlight px-4 py-12">
        <span aria-hidden className="reveal-rays" />
        <div className="reveal-name relative w-full">
          <p className="gift-bounce break-words text-[32px] font-bold leading-10">{receiver.name}</p>
        </div>
        <span className="reveal-after badge absolute bottom-3 gap-1.5">
          <LockIcon className="h-3.5 w-3.5" />
          Guarde segredo
        </span>
        <span
          aria-hidden
          className="reveal-box"
          // só o fim da própria caixa: o da tampa também sobe até aqui
          onAnimationEnd={(e) => e.target === e.currentTarget && setRevealed(true)}
        >
          <svg width="112" height="112" viewBox="0 0 96 96" overflow="visible">
            <rect x="16" y="44" width="64" height="44" rx="5" fill="#bf6244" />
            <rect x="42" y="44" width="12" height="44" fill="#f2c96b" />
            <g className="reveal-lid">
              <rect x="10" y="30" width="76" height="17" rx="4" fill="#d97757" />
              <rect x="42" y="30" width="12" height="17" fill="#f2c96b" />
              <path d="M48 30C38 10 18 12 24 23c4 7 16 8 24 7zM48 30c10-20 30-18 24-7-4 7-16 8-24 7z" fill="#f2c96b" stroke="#b9862a" strokeWidth="2" strokeLinejoin="round" />
            </g>
          </svg>
        </span>
      </div>

      <div className="reveal-after flex w-full flex-col items-center gap-4">
        {error && <ErrorAlert>{error}</ErrorAlert>}
        <Link href={`/groups/${groupId}/members/${receiver.id}`} className="btn btn-sm w-full shrink-0">
          Ver a lista de {first}
        </Link>
        {endAction && (
          <form action={endAction} className="-my-2">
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
      </div>
    </Modal>
  );
}
