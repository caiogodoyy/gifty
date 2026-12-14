"use client";

import { useEffect, useId } from "react";

/**
 * Popup centralizado: escurece e bloqueia o fundo, trava o scroll da página
 * e fecha pelo X, pela tecla Esc ou clicando fora da caixa.
 */
export function Modal({
  title,
  onClose,
  children,
  className = "",
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  const titleId = useId();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  // !mt-0: o `space-y-*` do contêiner deixaria uma faixa sem escurecimento no topo
  return (
    <div className="fixed inset-0 z-50 !mt-0 flex items-center justify-center overscroll-contain bg-black/50 p-4">
      {/* clique fora da caixa; teclado e leitor de tela usam o X ou Esc */}
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={onClose} className="absolute inset-0 cursor-default" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`card relative max-h-[calc(100dvh-2rem)] w-full max-w-md space-y-3 overflow-y-auto shadow-xl ${className}`}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-lg font-bold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="-mr-1 -mt-1 flex h-8 w-8 items-center justify-center rounded-full text-ink-soft transition hover:bg-cream-100 hover:text-ink"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
