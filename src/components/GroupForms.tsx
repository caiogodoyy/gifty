"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import { SubmitButton } from "./SubmitButton";
import { Modal } from "./Modal";
import { FloatingBar, FloatingButton } from "./Nav";
import { ErrorAlert } from "./Alerts";
import { useRequiredFields } from "./useRequiredFields";
import { LoginIcon, PlusIcon } from "./Icons";
import { CODE_LENGTH, formatCode } from "@/lib/inviteCode";
import { createGroup, joinGroup } from "@/lib/actions/groups";

// Em caso de sucesso as actions redirecionam para o grupo; erros aparecem no próprio formulário.

/** Foca o campo ao abrir a folha. */
function useInitialFocus() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return ref;
}

function CreateGroupForm() {
  const [state, action] = useActionState(createGroup, undefined);
  const [name, setName] = useState(""); // controlado para não ser limpo quando há erro
  const inputRef = useInitialFocus();
  const validation = useRequiredFields({ name: (v) => v.trim().length >= 2 });
  return (
    <form action={action} {...validation} className="flex w-full flex-col gap-4">
      {state?.error && <ErrorAlert>{state.error}</ErrorAlert>}
      <label className="field">
        <span className="field-label">Nome do grupo</span>
        <input className="input" name="name" placeholder="Ex.: Natal Família Silva" maxLength={60} required ref={inputRef} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <SubmitButton className="btn w-full">Criar grupo</SubmitButton>
    </form>
  );
}

function JoinGroupForm() {
  const [state, action] = useActionState(joinGroup, undefined);
  const [code, setCode] = useState(""); // controlado para não ser limpo quando há erro
  const inputRef = useInitialFocus();
  const validation = useRequiredFields({ code: (v) => v.length === CODE_LENGTH });
  return (
    <form action={action} {...validation} className="flex w-full flex-col gap-4">
      {state?.error && <ErrorAlert>{state.error}</ErrorAlert>}
      <label className="field">
        <span className="field-label">Código de convite</span>
        <input
          className="input !min-h-14 text-center text-headline-md uppercase tracking-[0.2em]"
          name="code"
          placeholder="ABC-1234"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          required
          ref={inputRef}
          value={code}
          onChange={(e) => setCode(formatCode(e.target.value, code))}
        />
      </label>
      <p className="text-body-sm text-ink-soft">
        Peça o código a quem criou o grupo. Se o grupo já tiver sorteado o amigo secreto, o sorteio é apagado e precisa ser refeito.
      </p>
      <SubmitButton className="btn w-full">Entrar no grupo</SubmitButton>
    </form>
  );
}

/** Botões fixos "Entrar em grupo" e "+ Criar grupo", cada um abrindo sua folha. */
export function GroupActionButtons() {
  const [open, setOpen] = useState<"create" | "join" | null>(null);
  const close = useCallback(() => setOpen(null), []);
  return (
    <>
      <FloatingBar>
        <FloatingButton variant="secondary" onClick={() => setOpen("join")}>
          <LoginIcon className="h-[18px] w-[18px]" /> Entrar em grupo
        </FloatingButton>
        <FloatingButton onClick={() => setOpen("create")}>
          <PlusIcon className="h-4 w-4" /> Criar grupo
        </FloatingButton>
      </FloatingBar>
      {open === "create" && (
        <Modal variant="sheet" title="Criar grupo" onClose={close}>
          <CreateGroupForm />
        </Modal>
      )}
      {open === "join" && (
        <Modal variant="sheet" title="Entrar em grupo" onClose={close}>
          <JoinGroupForm />
        </Modal>
      )}
    </>
  );
}
