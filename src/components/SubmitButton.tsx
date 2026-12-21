"use client";

import { useFormStatus } from "react-dom";

/** `blocked`: nada mudou para salvar (botão apagado, ver useHasChanges). */
export function SubmitButton({ children, className = "btn", blocked = false }: { children: React.ReactNode; className?: string; blocked?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending || blocked} className={className}>
      {pending ? "Aguarde…" : children}
    </button>
  );
}
