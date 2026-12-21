"use client";

import { useCallback, useState } from "react";
import { ConfirmButton } from "./ConfirmButton";
import { CopyButton } from "./CopyButton";
import { Modal } from "./Modal";
import { RefreshIcon, ShareIcon, UserPlusIcon } from "./Icons";

type Props = {
  code: string;
  groupName: string;
  /** Server Action que troca o código; só o criador do grupo recebe este botão. */
  regenerate: () => Promise<void>;
};

/** Botão redondo "Convidar" ao lado do nome do grupo: abre a folha com o código de convite. */
export function InviteCodeButton({ code, groupName, regenerate }: Props) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  async function share() {
    const text = `Entre no grupo ${groupName} no Gifty com o código ${code}`;
    try {
      if (navigator.share) await navigator.share({ title: "Convite para o Gifty", text, url: location.origin });
      else await navigator.clipboard.writeText(`${text}: ${location.origin}`);
    } catch {
      // compartilhamento cancelado ou sem permissão: o código continua na tela
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} title="Convidar" aria-label="Convidar para o grupo" className="btn-round">
        <UserPlusIcon className="h-5 w-5" />
      </button>

      {open && (
        <Modal variant="sheet" title="Convidar para o grupo" onClose={close}>
          <p className="break-words text-body-md text-ink-soft">
            Envie este código para quem você quer no grupo {groupName}. A pessoa toca em Entrar em grupo e digita o código.
          </p>
          <p className="select-all rounded-lg border border-outline bg-surface-card py-5 text-center text-[32px] font-bold tabular-nums tracking-[0.15em]">
            {code}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <CopyButton text={code} className="btn-secondary" />
            <button type="button" onClick={share} className="btn btn-sm">
              <ShareIcon className="h-[18px] w-[18px]" /> Compartilhar
            </button>
          </div>
          <p className="rounded-md bg-highlight p-3 text-body-sm text-ink">
            Quando alguém entra, um sorteio de amigo secreto já feito é apagado e precisa ser refeito.
          </p>
          <form action={regenerate} className="flex justify-center">
            <ConfirmButton
              title="Gerar outro código?"
              message="O código atual deixa de funcionar."
              confirmLabel="Gerar outro código"
              className="inline-flex min-h-11 items-center gap-1 rounded-sm px-2 text-label-md text-ink-soft"
            >
              <RefreshIcon className="h-[18px] w-[18px]" /> Gerar outro código
            </ConfirmButton>
          </form>
        </Modal>
      )}
    </>
  );
}
