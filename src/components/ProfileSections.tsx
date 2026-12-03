"use client";

import { useCallback, useState } from "react";
import { Modal } from "./Modal";
import { AccountForms } from "./AccountForms";
import { EmojiPicker } from "./EmojiPicker";
import { ProfileForm } from "./ProfileForm";
import { ChevronRight, RulerIcon } from "./Icons";

/** Botão "Editar Perfil": abre popup com avatar, dados da conta e senha. */
export function EditProfileButton({ name, email, emoji }: { name: string; email: string; emoji: string | null }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-outline mt-2">
        Editar Perfil
      </button>
      {open && (
        <Modal title="Editar Perfil" onClose={close}>
          <div className="space-y-4">
            <EmojiPicker current={emoji} />
            <AccountForms key={`${name}|${email}`} name={name} email={email} />
          </div>
        </Modal>
      )}
    </>
  );
}

type Sizes = { shirtSize: string | null; pantsSize: string | null; shoeSize: string | null; notes: string | null };

/** Linha "Minhas Medidas & Tamanhos": abre popup com o formulário; fecha ao salvar. */
export function MeasuresRow({ profile }: { profile: Sizes }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3 border-b border-cream-200 py-3 text-left"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage-100 text-ink">
          <RulerIcon className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold">Minhas Medidas & Tamanhos</span>
          <span className="block truncate text-sm text-ink-soft">Camiseta, Calça, Calçado...</span>
        </span>
        <ChevronRight className="h-5 w-5 text-ink-soft" />
      </button>
      {open && (
        <Modal title="Minhas Medidas & Tamanhos" onClose={close}>
          <p className="text-sm text-ink-soft">Seus tamanhos ficam visíveis para quem está nos seus grupos.</p>
          <ProfileForm profile={profile} onSaved={close} />
        </Modal>
      )}
    </>
  );
}
