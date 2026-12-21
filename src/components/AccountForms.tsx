"use client";

import { useActionState, useState } from "react";
import { SubmitButton } from "./SubmitButton";
import { PasswordChecklist, PasswordField } from "./PasswordField";
import { ErrorAlert } from "./Alerts";
import { BirthDateField } from "./BirthDateField";
import { useRequiredFields } from "./useRequiredFields";
import { useHasChanges } from "./useHasChanges";
import { changePassword, updateAccount } from "@/lib/actions/profile";
import { EMAIL_RE, passwordValid } from "@/lib/validation";

export function AccountForm({ name, email, birthDate, notes }: { name: string; email: string; birthDate: string | null; notes: string | null }) {
  const [state, action] = useActionState(updateAccount, undefined);
  const [newName, setNewName] = useState(name);
  const [newEmail, setNewEmail] = useState(email);
  const [newBirthDate, setNewBirthDate] = useState(birthDate ?? "");
  const [newNotes, setNewNotes] = useState(notes ?? "");
  const emailChanged = newEmail.trim().toLowerCase() !== email;
  const emailOk = EMAIL_RE.test(newEmail.trim());
  const validation = useRequiredFields({ name: (v) => v.trim().length >= 2, email: (v) => EMAIL_RE.test(v.trim()) });
  const changed = useHasChanges(
    { name, email, birthDate, notes },
    { name: newName, email: newEmail, birthDate: newBirthDate, notes: newNotes },
    !!state && !state.error,
    state,
  );

  return (
    <form action={action} {...validation} className="flex flex-col gap-3">
      {state?.error && <ErrorAlert>{state.error}</ErrorAlert>}
      {state && !state.error && <p role="status" className="alert-success">{state.ok ?? "Alterações salvas."}</p>}
      <label className="field">
        <span className="field-label">Nome</span>
        <input className="input" name="name" value={newName} onChange={(e) => setNewName(e.target.value)} autoComplete="name" required />
      </label>
      <div className="field">
        <label className="field">
          <span className="field-label">E-mail</span>
          <input className={`input ${emailOk ? "" : "!border-error"}`} type="email" name="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} autoComplete="email" required />
        </label>
        {!emailOk && <p className="text-body-sm text-error">Informe um e-mail válido.</p>}
      </div>
      <BirthDateField value={newBirthDate} onChange={setNewBirthDate} />
      <label className="field">
        <span className="field-label">Descrição</span>
        <textarea className="input resize-none" rows={3} name="notes" value={newNotes} onChange={(e) => setNewNotes(e.target.value)} maxLength={500} placeholder="Preferências de corte, tecido ou numeração" />
      </label>
      {emailChanged && (
        <PasswordField label="Senha atual" name="currentPassword" placeholder="Confirme sua senha atual" autoComplete="current-password" required />
      )}
      <SubmitButton className="btn mt-1 w-full" blocked={!changed}>Salvar alterações</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePassword, undefined);
  const [newPassword, setNewPassword] = useState("");
  const validation = useRequiredFields({ newPassword: passwordValid });

  return (
    <form action={action} {...validation} className="flex flex-col gap-3">
      {state?.error && <ErrorAlert>{state.error}</ErrorAlert>}
      {state && !state.error && <p role="status" className="alert-success">Senha alterada.</p>}
      <PasswordField label="Senha atual" name="currentPassword" placeholder="Digite sua senha atual" autoComplete="current-password" required />
      <PasswordField
        label="Nova senha"
        name="newPassword"
        placeholder="Crie uma nova senha"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        autoComplete="new-password"
        required
      />
      <PasswordChecklist password={newPassword} />
      <SubmitButton className="btn w-full">Alterar senha</SubmitButton>
    </form>
  );
}
