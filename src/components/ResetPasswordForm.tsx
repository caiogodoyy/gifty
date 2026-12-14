"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { SubmitButton } from "./SubmitButton";
import { PasswordChecklist, PasswordField } from "./PasswordField";
import { ErrorAlert } from "./Alerts";
import { useRequiredFields } from "./useRequiredFields";
import { resetPassword } from "@/lib/actions/auth";
import { passwordValid } from "@/lib/validation";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPassword, undefined);
  const [password, setPassword] = useState("");
  const validation = useRequiredFields({ password: passwordValid });

  return (
    <section className="card flex flex-col gap-4 !p-5">
      <h1 className="text-headline-md">Nova senha</h1>
      {state?.error && (
        <ErrorAlert>
          {state.error} <Link href="/forgot-password" className="underline">Pedir novo link</Link>
        </ErrorAlert>
      )}
      <form action={action} {...validation} className="flex flex-col gap-3">
        <input type="hidden" name="token" value={token} />
        <PasswordField
          label="Nova senha"
          name="password"
          placeholder="Crie sua nova senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
        />
        <PasswordChecklist password={password} />
        <SubmitButton className="btn w-full">Redefinir senha</SubmitButton>
      </form>
    </section>
  );
}
