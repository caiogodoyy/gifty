"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** Tempo máximo do indicador, caso a navegação falhe ou seja cancelada. */
const TIMEOUT_MS = 15_000;

/** O clique vai trocar de tela dentro do app? */
function isPageChange(e: MouseEvent) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return false;
  const url = new URL(a.href);
  return url.origin === location.origin && url.pathname + url.search !== location.pathname + location.search;
}

function Indicator() {
  const path = usePathname();
  const search = useSearchParams().toString();
  const [loading, setLoading] = useState(false);

  // a nova tela chegou
  useEffect(() => setLoading(false), [path, search]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => isPageChange(e) && setLoading(true);
    // fase de captura: o <Link> chama preventDefault antes da fase de bolha
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setLoading(false), TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [loading]);

  if (!loading) return null;
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-0 z-[60]">
      <div className="h-1 overflow-hidden bg-terracotta-100">
        <div className="nav-progress h-full w-1/3 bg-terracotta-600" />
      </div>
      <div className="mx-auto mt-3 flex w-fit items-center gap-2 rounded-full border border-cream-200 bg-white px-4 py-2 text-sm text-ink shadow-lg">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-terracotta-200 border-t-terracotta-600" />
        Carregando…
      </div>
    </div>
  );
}

/** Retorno visual imediato ao clicar em qualquer link que troca de tela. */
export function NavigationProgress() {
  // useSearchParams exige Suspense em páginas pré-renderizadas
  return (
    <Suspense fallback={null}>
      <Indicator />
    </Suspense>
  );
}
