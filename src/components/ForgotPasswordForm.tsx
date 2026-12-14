"use client";

import { useActionState, useState } from "react";
import { SubmitButton } from "./SubmitButton";
import { PageBack } from "./PageBack";
import { ErrorAlert } from "./Alerts";
import { useRequiredFields } from "./useRequiredFields";
import { MailReadIcon } from "./Icons";
import { forgotPassword } from "@/lib/actions/auth";
import { EMAIL_RE } from "@/lib/validation";

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPassword, undefined);
  const [email, setEmail] = useState("");
  const validation = useRequiredFields({ email: (v) => EMAIL_RE.test(v.trim()) });

  return (
    <>
      <PageBack href="/login" label="Login" />
      <section className="card flex flex-col gap-4 !p-5">
        <div className="space-y-1">
          <h1 className="text-headline-md">Esqueceu a senha</h1>
          <p className="text-body-sm text-ink-soft">Informe seu e-mail para receber o link de redefinição.</p>
        </div>
        {state?.error && <ErrorAlert>{state.error}</ErrorAlert>}
        <form action={action} {...validation} className="flex flex-col gap-3">
          <label className="field">
            <span className="field-label">E-mail</span>
            <input className="input" type="email" name="email" placeholder="voce@email.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <SubmitButton className="btn w-full">Enviar link</SubmitButton>
        </form>
        {state?.ok && (
          <div role="status" className="alert-success">
            <MailReadIcon className="h-5 w-5 shrink-0" />
            <p>{state.ok}</p>
          </div>
        )}
      </section>
    </>
  );
}
