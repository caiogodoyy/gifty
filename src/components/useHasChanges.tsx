"use client";

import { useEffect, useState } from "react";
import { clean, hasChanges } from "@/lib/changes";

/**
 * Diz se algum campo difere do último valor salvo. A base começa em `initial`; quando `saved` é true
 * (resposta de sucesso da action, identificada por `saveKey`), o valor atual vira a nova base.
 * Usado para bloquear o botão "Salvar" enquanto nada mudou.
 */
export function useHasChanges(
  initial: Record<string, string | null | undefined>,
  current: Record<string, string>,
  saved = false,
  saveKey?: unknown,
) {
  const [base, setBase] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(initial).map(([k, v]) => [k, clean(v)])));
  useEffect(() => {
    if (saved) setBase(Object.fromEntries(Object.entries(current).map(([k, v]) => [k, clean(v)])));
  }, [saveKey]); // só a resposta da action muda a base; a cada tecla não
  return hasChanges(base, current);
}
