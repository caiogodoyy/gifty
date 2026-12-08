"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { SubmitButton } from "./SubmitButton";
import { login, register } from "@/lib/actions/auth";
import { EMAIL_RE, PASSWORD_RULES, passwordValid } from "@/lib/validation";

export function AuthForm({ mode, notice }: { mode: "login" | "register"; notice?: string }) {
  const [state, action] = useActionState(mode === "login" ? login : register, undefined);
  const isLogin = mode === "login";
  // campos controlados: o React 19 limpa os demais após cada envio, mesmo com erro
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const emailOk = EMAIL_RE.test(email.trim());
  const canSubmit = isLogin || (emailOk && passwordValid(password));

  return (
    <form action={action} className="card space-y-4">
      <h1 className="text-2xl font-bold">{isLogin ? "Entrar" : "Criar conta"}</h1>
      {!isLogin && <input className="input" name="name" placeholder="Seu nome" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />}
      <div>
        <input
          className={`input ${!isLogin && emailTouched && email && !emailOk ? "border-red-400" : ""}`}
          type="email"
          name="email"
          placeholder="E-mail"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setEmailTouched(true)}
          required
        />
        {!isLogin && email && (emailTouched || emailOk) && (
          <p className={`mt-1 text-xs ${emailOk ? "text-sage-700" : "text-terracotta-700"}`}>
            {emailOk ? "✓ E-mail válido" : "✗ Informe um e-mail válido (ex.: nome@dominio.com)"}
          </p>
        )}
      </div>
      <input
        className="input"
        type="password"
        name="password"
        placeholder="Senha"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete={isLogin ? "current-password" : "new-password"}
        required
      />
      {!isLogin && (
        <ul className="space-y-0.5 text-xs" aria-live="polite">
          {PASSWORD_RULES.map((r) => {
            const ok = r.test(password);
            return (
              <li key={r.id} className={ok ? "text-sage-700" : "text-ink-soft"}>
                {ok ? "✓" : "○"} {r.label}
              </li>
            );
          })}
        </ul>
      )}
      {isLogin && (
        <p className="text-right text-sm">
          <Link href="/forgot-password" className="text-ink-soft underline">Esqueceu a senha?</Link>
        </p>
      )}
      {notice && !state?.error && <p className="text-sm text-sage-700">{notice}</p>}
      {state?.error && <p className="text-sm text-terracotta-700">{state.error}</p>}
      <SubmitButton disabled={!canSubmit} className="btn w-full">{isLogin ? "Entrar" : "Cadastrar"}</SubmitButton>
      <p className="text-center text-sm text-ink-soft">
        {isLogin ? (
          <>Novo por aqui? <Link href="/register" className="underline">Crie sua conta</Link></>
        ) : (
          <>Já tem conta? <Link href="/login" className="underline">Entrar</Link></>
        )}
      </p>
    </form>
  );
}
