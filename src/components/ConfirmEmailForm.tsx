"use client";

import Link from "next/link";
import { useActionState } from "react";
import { SubmitButton } from "./SubmitButton";
import { ErrorAlert } from "./Alerts";
import { confirmEmail } from "@/lib/actions/auth";

export function ConfirmEmailForm({ token, email }: { token: string; email: string }) {
  const [state, action] = useActionState(confirmEmail, {});

  return (
    <section className="card flex flex-col gap-4 !p-5">
      <div className="space-y-1">
        <h1 className="text-headline-md">Confirmar novo e-mail</h1>
        <p className="text-body-sm text-ink-soft">
          {state?.ok ? state.ok : <>Confirme para usar <strong>{email}</strong> como o e-mail da sua conta.</>}
        </p>
      </div>
      {state?.error && <ErrorAlert>{state.error}</ErrorAlert>}
      {state?.ok ? (
        <Link href="/login" className="btn w-full">Ir para o login</Link>
      ) : (
        <form action={action} className="flex flex-col gap-3">
          <input type="hidden" name="token" value={token} />
          <SubmitButton className="btn w-full">Confirmar e-mail</SubmitButton>
        </form>
      )}
    </section>
  );
}
