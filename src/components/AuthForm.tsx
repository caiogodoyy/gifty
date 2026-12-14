"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { SubmitButton } from "./SubmitButton";
import { PasswordChecklist, PasswordField } from "./PasswordField";
import { ErrorAlert } from "./Alerts";
import { BirthDateField } from "./BirthDateField";
import { login, register } from "@/lib/actions/auth";
import { EMAIL_RE, passwordValid } from "@/lib/validation";

export function AuthForm({ mode, notice }: { mode: "login" | "register"; notice?: string }) {
  const [state, action] = useActionState(mode === "login" ? login : register, undefined);
  const isLogin = mode === "login";
  // campos controlados: o React 19 limpa os demais após cada envio, mesmo com erro
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const emailOk = EMAIL_RE.test(email.trim());
  const canSubmit = isLogin || (emailOk && passwordValid(password));
  const emailBad = !isLogin && emailTouched && email !== "" && !emailOk;

  return (
    <>
      <section className="card flex flex-col gap-4 !p-5">
        <h1 className="text-headline-md">{isLogin ? "Entrar" : "Criar conta"}</h1>
        {notice && !state?.error && <p role="status" className="alert-success">{notice}</p>}
        {state?.error && <ErrorAlert>{state.error}</ErrorAlert>}
        <form action={action} className="flex flex-col gap-3">
          {!isLogin && (
            <label className="field">
              <span className="field-label">Nome</span>
              <input className="input" name="name" placeholder="Como quer ser chamado" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
          )}
          <div className="field">
            <label className="field">
              <span className="field-label">E-mail</span>
              <input
                className={`input ${emailBad ? "!border-error" : ""}`}
                type="email"
                name="email"
                placeholder="voce@email.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setEmailTouched(true)}
                aria-invalid={emailBad}
                required
              />
            </label>
            {emailBad && <p className="text-body-sm text-error">Informe um e-mail válido.</p>}
          </div>
          <PasswordField
            label="Senha"
            name="password"
            placeholder={isLogin ? "Sua senha" : "Crie sua senha"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isLogin ? "current-password" : "new-password"}
            reveal={isLogin}
            required
          />
          {!isLogin && <PasswordChecklist password={password} />}
          {!isLogin && <BirthDateField value={birthDate} onChange={setBirthDate} />}
          {isLogin && <Link href="/forgot-password" className="btn-link self-end text-label-sm">Esqueceu a senha?</Link>}
          <SubmitButton disabled={!canSubmit} className="btn w-full">{isLogin ? "Entrar" : "Cadastrar"}</SubmitButton>
        </form>
      </section>
      <p className="text-center text-body-sm text-ink-soft">
        {isLogin ? "Ainda não tem conta?" : "Já tem conta?"}{" "}
        <Link href={isLogin ? "/register" : "/login"} className="btn-link px-1 text-label-sm">
          {isLogin ? "Criar conta" : "Entrar"}
        </Link>
      </p>
    </>
  );
}
