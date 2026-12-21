"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Modal } from "./Modal";
import { AccountForm, PasswordForm } from "./AccountForms";
import { AvatarPicker } from "./AvatarPicker";
import { Avatar } from "./Avatar";
import { ProfileForm } from "./ProfileForm";
import { ChevronRight, HelpIcon, LockIcon, PencilIcon, UserIcon } from "./Icons";

/** Avatar grande do perfil com lápis: abre "Escolher Avatar". */
export function AvatarButton({ name, emoji }: { name: string; emoji: string | null }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Escolher avatar" className="relative rounded-full">
        <span className="inline-flex rounded-full shadow-[0_8px_20px_-6px_rgba(74,44,34,0.25)] ring-4 ring-surface-card">
          <Avatar name={name} emoji={emoji} size={88} />
        </span>
        <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white ring-2 ring-surface-card">
          <PencilIcon className="h-4 w-4" />
        </span>
      </button>
      {open && (
        <Modal title="Escolher Avatar" onClose={close}>
          <AvatarPicker name={name} current={emoji} onSaved={close} />
        </Modal>
      )}
    </>
  );
}

/** "Editar" de Meus Tamanhos: popup com o formulário, que fecha ao salvar. */
type Sizes = { shirtSize: string | null; pantsSize: string | null; shoeSize: string | null };
export function EditSizesButton({ profile }: { profile: Sizes }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-link !text-primary-on">
        Editar
      </button>
      {open && (
        <Modal title="Meus Tamanhos" onClose={close}>
          <ProfileForm profile={profile} onSaved={close} />
        </Modal>
      )}
    </>
  );
}

function Row({ icon, title, hint, onClick, href }: { icon: React.ReactNode; title: string; hint: string; onClick?: () => void; href?: string }) {
  const body = (
    <>
      <span aria-hidden className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-container text-primary">
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-title-md">{title}</span>
        <span className="text-body-sm text-ink-soft">{hint}</span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-ink-soft" />
    </>
  );
  const cls = "flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left focus-visible:ring-inset";
  return href ? (
    <Link href={href} className={cls}>{body}</Link>
  ) : (
    <button type="button" onClick={onClick} className={cls}>{body}</button>
  );
}

/** Seção Conta: Editar Perfil, Alterar Senha (cada um em popup próprio) e Ajuda & Suporte. */
type Account = { name: string; email: string; birthDate: string | null; notes: string | null };
export function AccountRows({ name, email, birthDate, notes }: Account) {
  const [view, setView] = useState<"profile" | "password" | null>(null);
  const close = useCallback(() => setView(null), []);
  return (
    <>
      <nav aria-label="Conta" className="card divide-y divide-outline overflow-hidden !p-0">
        <Row icon={<UserIcon className="h-5 w-5" />} title="Editar Perfil" hint="Nome, e-mail, nascimento e descrição" onClick={() => setView("profile")} />
        <Row icon={<LockIcon className="h-5 w-5" />} title="Alterar Senha" hint="Desconecta os outros aparelhos" onClick={() => setView("password")} />
        <Row icon={<HelpIcon className="h-5 w-5" />} title="Ajuda & Suporte" hint="Perguntas frequentes e contato" href="/help" />
      </nav>
      {view === "profile" && (
        <Modal title="Editar Perfil" onClose={close}>
          <AccountForm name={name} email={email} birthDate={birthDate} notes={notes} />
        </Modal>
      )}
      {view === "password" && (
        <Modal title="Alterar Senha" onClose={close}>
          <PasswordForm />
        </Modal>
      )}
    </>
  );
}
