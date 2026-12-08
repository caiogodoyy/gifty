"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import { SubmitButton } from "./SubmitButton";
import { Modal } from "./Modal";
import { FloatingBar, FloatingButton } from "./Nav";
import { PlusIcon } from "./Icons";
import { createGroup, joinGroup } from "@/lib/actions/groups";

// Em caso de sucesso as actions redirecionam para o grupo; erros aparecem no próprio formulário.

/** Foca o campo ao abrir o popup (nas caixas inline não rouba o foco). */
function useInitialFocus(enabled: boolean) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (enabled) ref.current?.focus();
  }, [enabled]);
  return ref;
}

function CreateGroupForm({ autoFocus = false }: { autoFocus?: boolean }) {
  const [state, action] = useActionState(createGroup, undefined);
  const [name, setName] = useState(""); // controlado para não ser limpo quando há erro
  const inputRef = useInitialFocus(autoFocus);
  return (
    <form action={action} className="space-y-3">
      <p className="text-sm text-ink-soft">Você recebe um código para convidar os outros.</p>
      <input className="input" name="name" placeholder="Ex: Natal Família Silva" maxLength={60} required ref={inputRef} value={name} onChange={(e) => setName(e.target.value)} />
      {state?.error && <p className="text-sm text-terracotta-700">{state.error}</p>}
      <SubmitButton>Criar grupo</SubmitButton>
    </form>
  );
}

function JoinGroupForm({ autoFocus = false }: { autoFocus?: boolean }) {
  const [state, action] = useActionState(joinGroup, undefined);
  const [code, setCode] = useState(""); // controlado para não ser limpo quando há erro
  const inputRef = useInitialFocus(autoFocus);
  return (
    <form action={action} className="space-y-3">
      <p className="text-sm text-ink-soft">Cole o código de convite que você recebeu.</p>
      <input className="input uppercase" name="code" placeholder="SILVA-8821" required ref={inputRef} value={code} onChange={(e) => setCode(e.target.value)} />
      {state?.error && <p className="text-sm text-terracotta-700">{state.error}</p>}
      <SubmitButton>Entrar</SubmitButton>
    </form>
  );
}

/** Caixas inline, usadas quando o usuário ainda não tem grupos. */
export function CreateGroupBox() {
  return (
    <div className="card space-y-2">
      <h3 className="font-semibold">Criar grupo</h3>
      <CreateGroupForm />
    </div>
  );
}

export function JoinGroupBox() {
  return (
    <div className="card space-y-2">
      <h3 className="font-semibold">Entrar em um grupo</h3>
      <JoinGroupForm />
    </div>
  );
}

/** Botões flutuantes "Entrar em grupo" e "+ Criar grupo", cada um abrindo seu popup. */
export function GroupActionButtons() {
  const [open, setOpen] = useState<"create" | "join" | null>(null);
  const close = useCallback(() => setOpen(null), []);
  return (
    <>
      <FloatingBar>
        <FloatingButton variant="secondary" onClick={() => setOpen("join")}>
          Entrar em grupo
        </FloatingButton>
        <FloatingButton onClick={() => setOpen("create")}>
          <PlusIcon className="h-5 w-5" /> Criar grupo
        </FloatingButton>
      </FloatingBar>
      {open === "create" && (
        <Modal title="Criar grupo" onClose={close}>
          <CreateGroupForm autoFocus />
        </Modal>
      )}
      {open === "join" && (
        <Modal title="Entrar em um grupo" onClose={close}>
          <JoinGroupForm autoFocus />
        </Modal>
      )}
    </>
  );
}
