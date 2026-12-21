"use client";

import { useCallback, useState } from "react";
import { Modal } from "./Modal";
import { AccountForm, PasswordForm } from "./AccountForms";
import { AvatarPicker } from "./AvatarPicker";
import { Avatar } from "./Avatar";
import { ProfileForm } from "./ProfileForm";
import { ChevronRight, LockIcon, PencilIcon, RulerIcon } from "./Icons";

/** Botão "Editar Perfil": popup com os dados da conta; avatar e senha abrem em popups próprios. */
type Account = { name: string; email: string; birthDate: string | null; notes: string | null; emoji: string | null };

export function EditProfileButton({ name, email, birthDate, notes, emoji }: Account) {
  const [view, setView] = useState<"profile" | "avatar" | "password" | null>(null);
  const close = useCallback(() => setView(null), []);
  const back = useCallback(() => setView("profile"), []);
  return (
    <>
      <button type="button" onClick={() => setView("profile")} className="btn-secondary btn-sm">
        Editar Perfil
      </button>
      {view === "profile" && (
        <Modal title="Editar Perfil" onClose={close}>
          <button type="button" onClick={() => setView("avatar")} aria-label="Alterar avatar" className="relative self-center rounded-full">
            <Avatar name={name} emoji={emoji} size={80} />
            <span aria-hidden="true" className="absolute -bottom-1 -right-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white ring-2 ring-surface-card">
              <PencilIcon className="h-4 w-4" />
            </span>
          </button>
          <AccountForm name={name} email={email} birthDate={birthDate} notes={notes} />
          <div className="border-t border-outline pt-3">
            <button type="button" onClick={() => setView("password")} className="flex min-h-11 w-full items-center gap-2 rounded-md border border-outline bg-surface px-3 text-label-md">
              <LockIcon className="h-[18px] w-[18px] text-ink-soft" />
              <span className="flex-1 text-left">Alterar senha</span>
              <ChevronRight className="h-5 w-5 text-ink-soft" />
            </button>
          </div>
        </Modal>
      )}
      {view === "avatar" && (
        <Modal title="Escolher Avatar" onClose={back}>
          <AvatarPicker name={name} current={emoji} onSaved={back} />
        </Modal>
      )}
      {view === "password" && (
        <Modal title="Alterar senha" onClose={back}>
          <PasswordForm />
        </Modal>
      )}
    </>
  );
}

type Sizes = { shirtSize: string | null; pantsSize: string | null; shoeSize: string | null };

/** Linha "Meus Tamanhos": abre popup com o formulário; fecha ao salvar. */
export function MeasuresRow({ profile }: { profile: Sizes }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left focus-visible:ring-inset">
        <RulerIcon className="h-[22px] w-[22px] shrink-0 text-ink-soft" />
        <span className="flex-1 text-title-md">Meus Tamanhos</span>
        <ChevronRight className="h-[22px] w-[22px] shrink-0 text-ink-soft" />
      </button>
      {open && (
        <Modal title="Meus Tamanhos" onClose={close}>
          <ProfileForm profile={profile} onSaved={close} />
        </Modal>
      )}
    </>
  );
}
