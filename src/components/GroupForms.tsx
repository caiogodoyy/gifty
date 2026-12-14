"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import { SubmitButton } from "./SubmitButton";
import { Modal } from "./Modal";
import { FloatingBar, FloatingButton } from "./Nav";
import { ErrorAlert } from "./Alerts";
import { useRequiredFields } from "./useRequiredFields";
import { PlusIcon } from "./Icons";
import { CODE_LENGTH, formatCode } from "@/lib/inviteCode";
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

function CreateGroupForm({ popup = false }: { popup?: boolean }) {
  const [state, action] = useActionState(createGroup, undefined);
  const [name, setName] = useState(""); // controlado para não ser limpo quando há erro
  const inputRef = useInitialFocus(popup);
  const validation = useRequiredFields({ name: (v) => v.trim().length >= 2 });
  return (
    <form action={action} {...validation} className="flex w-full flex-col gap-4">
      {state?.error && <ErrorAlert>{state.error}</ErrorAlert>}
      <label className="field">
        <span className="field-label">Nome</span>
        <input className="input" name="name" placeholder="Ex.: Natal Família Silva" maxLength={60} required ref={inputRef} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <SubmitButton className="btn w-full">Criar grupo</SubmitButton>
    </form>
  );
}

function JoinGroupForm({ popup = false }: { popup?: boolean }) {
  const [state, action] = useActionState(joinGroup, undefined);
  const [code, setCode] = useState(""); // controlado para não ser limpo quando há erro
  const inputRef = useInitialFocus(popup);
  const validation = useRequiredFields({ code: (v) => v.length === CODE_LENGTH });
  return (
    <form action={action} {...validation} className="flex w-full flex-col gap-4">
      {state?.error && <ErrorAlert>{state.error}</ErrorAlert>}
      <label className="field">
        <span className="field-label">Código</span>
        <input
          className="input uppercase"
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
      <SubmitButton className={`w-full ${popup ? "btn" : "btn-secondary"}`}>{popup ? "Entrar no grupo" : "Entrar em um grupo"}</SubmitButton>
    </form>
  );
}

function Box({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="card flex flex-col gap-4 !p-5">
      <header className="space-y-1">
        <h2 className="section-title">{title}</h2>
        <p className="text-body-sm text-ink-soft">{description}</p>
      </header>
      {children}
    </section>
  );
}

/** Caixas inline, usadas quando o usuário ainda não tem grupos. */
export function CreateGroupBox() {
  return (
    <Box title="Criar grupo" description="Crie um grupo para reunir as listas de presentes da família ou dos amigos.">
      <CreateGroupForm />
    </Box>
  );
}

export function JoinGroupBox() {
  return (
    <Box title="Entrar em um grupo" description="Use o código enviado por quem criou o grupo.">
      <JoinGroupForm />
    </Box>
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
          <PlusIcon className="h-4 w-4" /> Criar grupo
        </FloatingButton>
      </FloatingBar>
      {open === "create" && (
        <Modal title="Criar grupo" onClose={close}>
          <CreateGroupForm popup />
        </Modal>
      )}
      {open === "join" && (
        <Modal title="Entrar em um grupo" onClose={close}>
          <JoinGroupForm popup />
        </Modal>
      )}
    </>
  );
}
