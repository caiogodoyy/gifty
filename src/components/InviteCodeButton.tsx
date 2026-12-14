"use client";

import { useCallback, useState } from "react";
import { ConfirmButton } from "./ConfirmButton";
import { CopyButton } from "./CopyButton";
import { Modal } from "./Modal";
import { RefreshIcon, ShareIcon } from "./Icons";

type Props = {
  code: string;
  groupName: string;
  /** Server Action que troca o código; só o criador do grupo recebe este botão. */
  regenerate: () => Promise<void>;
};

/** Botão redondo ao lado do amigo secreto: abre o popup com o código de convite. */
export function InviteCodeButton({ code, groupName, regenerate }: Props) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} title="Código de convite" aria-label="Código de convite" className="btn-round">
        <ShareIcon className="h-5 w-5" />
      </button>

      {open && (
        <Modal
          title="Código de convite"
          titleIcon={
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-outline bg-highlight text-primary">
              <ShareIcon className="h-5 w-5" />
            </span>
          }
          onClose={close}
        >
          <p className="break-words text-body-md text-ink-soft">
            Compartilhe este código para convidar pessoas para o grupo {groupName}.
          </p>
          <div className="flex items-center justify-between gap-3 rounded-md border border-outline bg-surface p-2 pl-4">
            <p className="min-w-0 select-all break-all text-headline-md tabular-nums tracking-wider">{code}</p>
            <CopyButton text={code} className="btn" />
          </div>
          <form action={regenerate}>
            <ConfirmButton
              title="Regerar código?"
              message="O código atual deixa de funcionar."
              confirmLabel="Regerar código"
              className="inline-flex min-h-11 items-center gap-1 rounded-sm pr-2 text-label-md text-ink-soft"
            >
              <RefreshIcon className="h-[18px] w-[18px]" /> Regerar código
            </ConfirmButton>
          </form>
        </Modal>
      )}
    </>
  );
}
