"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "./Icons";

/** Botão discreto que copia `text` para a área de transferência. */
export function CopyButton({ text, className = "" }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Sem permissão/contexto seguro: o código continua selecionável manualmente.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Código copiado" : "Copiar código"}
      title={copied ? "Copiado!" : "Copiar código"}
      className={`flex h-8 w-8 items-center justify-center rounded-lg text-sage-700/70 transition hover:bg-sage-200/60 hover:text-sage-700 ${className}`}
    >
      {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
    </button>
  );
}
