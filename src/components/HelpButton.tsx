"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * Círculo "?" ao lado do rótulo de um campo; abre um balão com seta explicando o que preencher.
 * O pai precisa ser `relative` e ter a largura do campo (o balão ocupa essa largura).
 * Fecha ao tocar de novo, tocar fora ou com Esc (sem fechar a folha que está por baixo).
 */
export function HelpButton({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [arrow, setArrow] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!button.current?.contains(target) && !bubble.current?.contains(target)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation(); // o Modal escuta no window: sem isto o Esc fecharia a folha junto
      setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={(e) => {
          setArrow(e.currentTarget.offsetLeft + e.currentTarget.offsetWidth / 2);
          setOpen((v) => !v);
        }}
        aria-label={`Ajuda: ${label}`}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        // margem negativa: o toque continua com 44px sem aumentar a altura do rótulo
        className="-mx-2 -my-3 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
      >
        <span
          aria-hidden
          className={`inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border-[1.5px] border-ink-soft/50 text-[11px] font-semibold leading-none text-ink-soft/80 ${open ? "bg-surface-high" : ""}`}
        >
          ?
        </span>
      </button>
      {open && (
        <div
          ref={bubble}
          id={id}
          role="tooltip"
          className="absolute inset-x-0 top-full z-20 mt-2.5 animate-fade-in rounded-md border border-outline-strong bg-surface-card p-3 shadow-modal"
        >
          <span aria-hidden className="absolute -top-[7px] h-3 w-3 -translate-x-1/2 rotate-45 border-l border-t border-outline-strong bg-surface-card" style={{ left: arrow }} />
          <p className="text-body-sm text-ink">{children}</p>
        </div>
      )}
    </>
  );
}
