"use client";

import { useState } from "react";
import { CheckCircleIcon, CircleIcon, EyeIcon, EyeOffIcon } from "./Icons";
import { PASSWORD_RULES } from "@/lib/validation";

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "className"> & { label: string };

/** Campo de senha com rótulo; `reveal` adiciona o botão de mostrar/ocultar. */
export function PasswordField({ label, reveal = false, ...props }: Props & { reveal?: boolean }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="field">
      <label className="field">
        <span className="field-label">{label}</span>
        <input {...props} type={shown ? "text" : "password"} className={`input ${reveal ? "pr-12" : ""}`} />
      </label>
      {reveal && (
        <button
          type="button"
          onClick={() => setShown(!shown)}
          aria-label={shown ? "Ocultar senha" : "Mostrar senha"}
          className="-mt-12 mr-0 inline-flex h-11 w-11 items-center justify-center self-end rounded-md text-ink-soft"
        >
          {shown ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
        </button>
      )}
    </div>
  );
}

/** Requisitos da senha, marcados em tempo real. */
export function PasswordChecklist({ password }: { password: string }) {
  return (
    <ul className="flex flex-col gap-1" aria-live="polite" aria-label="Requisitos da senha">
      {PASSWORD_RULES.map((r) => {
        const ok = r.test(password);
        const Icon = ok ? CheckCircleIcon : CircleIcon;
        return (
          <li key={r.id} className={`flex items-center gap-1 text-body-sm ${ok ? "text-secondary" : "text-ink-soft"}`}>
            <Icon className="h-4 w-4" />
            {r.label}
            <span className="sr-only">{ok ? " (atendido)" : " (pendente)"}</span>
          </li>
        );
      })}
    </ul>
  );
}
