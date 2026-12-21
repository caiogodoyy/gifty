"use client";

import { useActionState, useEffect, useState } from "react";
import { SubmitButton } from "./SubmitButton";
import { updateProfile } from "@/lib/actions/profile";
import { useHasChanges } from "./useHasChanges";

type P = { shirtSize: string | null; pantsSize: string | null; shoeSize: string | null };

/** Formulário de tamanhos; `onSaved` é chamado após salvar com sucesso (ex.: fechar o popup). */
export function ProfileForm({ profile, onSaved }: { profile: P; onSaved?: () => void }) {
  const [state, action] = useActionState(updateProfile, undefined);
  const saved = state !== undefined && !state?.error;
  const [shirtSize, setShirtSize] = useState(profile.shirtSize ?? "");
  const [pantsSize, setPantsSize] = useState(profile.pantsSize ?? "");
  const [shoeSize, setShoeSize] = useState(profile.shoeSize ?? "");
  const changed = useHasChanges(
    { shirtSize: profile.shirtSize, pantsSize: profile.pantsSize, shoeSize: profile.shoeSize },
    { shirtSize, pantsSize, shoeSize },
    saved,
    state,
  );
  useEffect(() => {
    if (saved) onSaved?.();
  }, [state, saved, onSaved]);
  return (
    <form action={action} className="flex flex-col gap-3">
      <label className="field">
        <span className="field-label">Blusa/Camisa</span>
        <input className="input" name="shirtSize" value={shirtSize} onChange={(e) => setShirtSize(e.target.value)} placeholder="Ex.: M, G, 42" maxLength={10} />
      </label>
      <label className="field">
        <span className="field-label">Calça/Bermuda</span>
        <input className="input" name="pantsSize" value={pantsSize} onChange={(e) => setPantsSize(e.target.value)} placeholder="Ex.: 40, M" maxLength={10} />
      </label>
      <label className="field">
        <span className="field-label">Calçado</span>
        <input className="input" name="shoeSize" value={shoeSize} onChange={(e) => setShoeSize(e.target.value)} placeholder="Ex.: 38, 41" maxLength={10} />
      </label>
      <SubmitButton className="btn mt-1 w-full" blocked={!changed}>Salvar</SubmitButton>
      {saved && !onSaved && <p role="status" className="alert-success">Alterações salvas.</p>}
    </form>
  );
}
