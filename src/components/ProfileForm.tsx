"use client";

import { useActionState, useEffect } from "react";
import { SubmitButton } from "./SubmitButton";
import { updateProfile } from "@/lib/actions/profile";

type P = { shirtSize: string | null; pantsSize: string | null; shoeSize: string | null; notes: string | null };

/** Formulário de tamanhos; `onSaved` é chamado após salvar com sucesso (ex.: fechar o popup). */
export function ProfileForm({ profile, onSaved }: { profile: P; onSaved?: () => void }) {
  const [state, action] = useActionState(updateProfile, undefined);
  const saved = state !== undefined && !state?.error;
  useEffect(() => {
    if (saved) onSaved?.();
  }, [state, saved, onSaved]);
  return (
    <form action={action} className="flex flex-col gap-3">
      <label className="field">
        <span className="field-label">Blusa/Camisa</span>
        <input className="input" name="shirtSize" defaultValue={profile.shirtSize ?? ""} placeholder="Ex.: M, G, 42" maxLength={10} />
      </label>
      <label className="field">
        <span className="field-label">Calça/Bermuda</span>
        <input className="input" name="pantsSize" defaultValue={profile.pantsSize ?? ""} placeholder="Ex.: 40, M" maxLength={10} />
      </label>
      <label className="field">
        <span className="field-label">Calçado</span>
        <input className="input" name="shoeSize" defaultValue={profile.shoeSize ?? ""} placeholder="Ex.: 38, 41" maxLength={10} />
      </label>
      <label className="field">
        <span className="field-label">Observações</span>
        <textarea className="input resize-none" rows={3} name="notes" defaultValue={profile.notes ?? ""} maxLength={500} placeholder="Preferências de corte, tecido ou numeração" />
      </label>
      <SubmitButton className="btn mt-1 w-full">Salvar</SubmitButton>
      {saved && !onSaved && <p role="status" className="alert-success">Alterações salvas.</p>}
    </form>
  );
}
