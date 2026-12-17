"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { PageBack } from "./PageBack";
import { ErrorAlert } from "./Alerts";
import { useRequiredFields } from "./useRequiredFields";
import { MailReadIcon } from "./Icons";
import { forgotPassword } from "@/lib/actions/auth";
import { EMAIL_RE } from "@/lib/validation";

// Espelha o intervalo mínimo do servidor (RESET_COOLDOWN_SECONDS). Vale para qualquer envio,
// exista o e-mail ou não, para não revelar quem tem conta.
const COOLDOWN_SECONDS = 60;

function SendButton({ wait }: { wait: number }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending || wait > 0} className="btn w-full">
      {pending ? "Aguarde…" : wait > 0 ? `Reenviar em ${wait}s` : "Enviar link"}
    </button>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPassword, undefined);
  const [email, setEmail] = useState("");
  const [wait, setWait] = useState(0);
  const validation = useRequiredFields({ email: (v) => EMAIL_RE.test(v.trim()) });

  // cada resposta nova (objeto novo) reinicia a contagem
  useEffect(() => {
    if (state?.ok) setWait(COOLDOWN_SECONDS);
  }, [state]);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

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
          <SendButton wait={wait} />
        </form>
        {state?.ok && (
          <div role="status" className="alert-success">
            <MailReadIcon className="h-5 w-5 shrink-0" />
            <p>{state.ok} Não chegou? Veja o spam ou aguarde o contador para pedir outro link.</p>
          </div>
        )}
      </section>
    </>
  );
}
