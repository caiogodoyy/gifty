"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { SubmitButton } from "./SubmitButton";
import { PasswordChecklist, PasswordField } from "./PasswordField";
import { ErrorAlert } from "./Alerts";
import { BirthDateField } from "./BirthDateField";
import { useRequiredFields } from "./useRequiredFields";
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
  const [shirtSize, setShirtSize] = useState("");
  const [pantsSize, setPantsSize] = useState("");
  const [shoeSize, setShoeSize] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const [emailTouched, setEmailTouched] = useState(false);
  const emailOk = EMAIL_RE.test(email.trim());
  const emailBad = !isLogin && emailTouched && email !== "" && !emailOk;
  const inFirstStep = !isLogin && step === 1;

  // erro do servidor em um campo da primeira etapa (ex.: e-mail já cadastrado): volta para ela
  useEffect(() => {
    if (state && "step" in state && state.step === 1) setStep(1);
  }, [state]);

  const validation = useRequiredFields(
    isLogin ? {} : { name: (v) => v.trim().length >= 2, email: (v) => EMAIL_RE.test(v.trim()), password: passwordValid },
    (e) => {
      if (!inFirstStep) return;
      e.preventDefault(); // "Continuar": só avança, ainda não envia
      setStep(2);
    },
  );

  return (
    <>
      <section className="card flex flex-col gap-4 !p-5">
        <header className="flex items-center justify-between gap-2">
          <h1 className="text-headline-md">{isLogin ? "Entrar" : "Criar conta"}</h1>
          {!isLogin && <span className="chip !border-transparent !bg-highlight">Etapa {step} de 2</span>}
        </header>
        {notice && !state?.error && <p role="status" className="alert-success">{notice}</p>}
        {state?.error && <ErrorAlert>{state.error}</ErrorAlert>}
        <form action={action} {...validation} className="flex flex-col gap-3">
          <div className={!isLogin && step !== 1 ? "hidden" : "flex flex-col gap-3"} hidden={!isLogin && step !== 1}>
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
          </div>
          {!isLogin && (
            <div className={step !== 2 ? "hidden" : "flex flex-col gap-3"} hidden={step !== 2}>
              <BirthDateField value={birthDate} onChange={setBirthDate} required />
              <label className="field">
                <span className="field-label">Blusa / Camisa</span>
                <input className="input" name="shirtSize" placeholder="Ex.: P, M, G, GG" maxLength={10} value={shirtSize} onChange={(e) => setShirtSize(e.target.value)} required />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="field">
                  <span className="field-label">Calça / Bermuda</span>
                  <input className="input" name="pantsSize" placeholder="Ex.: 40, M" maxLength={10} value={pantsSize} onChange={(e) => setPantsSize(e.target.value)} required />
                </label>
                <label className="field">
                  <span className="field-label">Calçado</span>
                  <input className="input" name="shoeSize" placeholder="Ex.: 38, 41" maxLength={10} value={shoeSize} onChange={(e) => setShoeSize(e.target.value)} required />
                </label>
              </div>
            </div>
          )}
          {isLogin && <Link href="/forgot-password" className="btn-link self-end text-label-sm">Esqueceu a senha?</Link>}
          <div className="flex gap-2">
            {!isLogin && step === 2 && (
              <button type="button" onClick={() => setStep(1)} className="btn-secondary">Voltar</button>
            )}
            <SubmitButton className="btn flex-1">{isLogin ? "Entrar" : step === 1 ? "Continuar" : "Cadastrar"}</SubmitButton>
          </div>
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
