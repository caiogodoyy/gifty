"use client";

import { useActionState, useState } from "react";
import { SubmitButton } from "./SubmitButton";
import { PasswordChecklist, PasswordField } from "./PasswordField";
import { ErrorAlert } from "./Alerts";
import { BirthDateField } from "./BirthDateField";
import { changePassword, updateAccount } from "@/lib/actions/profile";
import { EMAIL_RE, passwordValid } from "@/lib/validation";

export function AccountForm({ name, email, birthDate }: { name: string; email: string; birthDate: string | null }) {
  const [state, action] = useActionState(updateAccount, undefined);
  const [newName, setNewName] = useState(name);
  const [newEmail, setNewEmail] = useState(email);
  const [newBirthDate, setNewBirthDate] = useState(birthDate ?? "");
  const emailChanged = newEmail.trim().toLowerCase() !== email;
  const emailOk = EMAIL_RE.test(newEmail.trim());

  return (
    <form action={action} className="flex flex-col gap-3">
      {state?.error && <ErrorAlert>{state.error}</ErrorAlert>}
      {state && !state.error && <p role="status" className="alert-success">Alterações salvas.</p>}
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
      {emailChanged && (
        <PasswordField label="Senha atual" name="currentPassword" placeholder="Confirme sua senha atual" autoComplete="current-password" required />
      )}
      <SubmitButton disabled={!emailOk || newName.trim().length < 2} className="btn mt-1 w-full">Salvar alterações</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePassword, undefined);
  const [newPassword, setNewPassword] = useState("");

  return (
    <form action={action} className="flex flex-col gap-3">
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
      <SubmitButton disabled={!passwordValid(newPassword)} className="btn w-full">Alterar senha</SubmitButton>
    </form>
  );
}
