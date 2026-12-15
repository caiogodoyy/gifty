"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "./Icons";

// popups abertos, do mais antigo ao mais novo: o Esc fecha só o de cima
const stack: string[] = [];

/**
 * Popup centralizado: escurece e bloqueia o fundo, trava o scroll da página
 * e fecha pelo X ou pela tecla Esc (clicar fora da caixa não fecha).
 * Com `icon`, o título vai abaixo do ícone (confirmações e comemoração).
 * Só pode ser montado no cliente (usa portal no <body>).
 */
export function Modal({
  title,
  onClose,
  children,
  icon,
  titleIcon,
  centered = false,
  role = "dialog",
  className = "",
  dismissible = true,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  icon?: React.ReactNode;
  /** Ícone ao lado do título, na mesma linha. */
  titleIcon?: React.ReactNode;
  centered?: boolean;
  role?: "dialog" | "alertdialog";
  className?: string;
  /** false: sem X nem Esc; o fechamento fica por conta dos botões do conteúdo. */
  dismissible?: boolean;
}) {
  const titleId = useId();
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useEffect(() => {
    stack.push(titleId);
    const onKey = (e: KeyboardEvent) => dismissible && e.key === "Escape" && stack.at(-1) === titleId && close.current();
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      stack.splice(stack.indexOf(titleId), 1);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [titleId, dismissible]);

  const closeButton = dismissible && (
    <button
      type="button"
      onClick={onClose}
      aria-label="Fechar"
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-high text-ink transition hover:bg-outline"
    >
      <CloseIcon className="h-5 w-5" />
    </button>
  );
  const heading = <h2 id={titleId} className="text-headline-md">{title}</h2>;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-ink/45 p-4">
      <div
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative flex max-h-[calc(100dvh-2rem)] w-full max-w-[400px] flex-col gap-4 overflow-y-auto rounded-lg bg-surface-card p-5 shadow-modal ${centered ? "items-center text-center" : ""} ${className}`}
      >
        {!icon ? (
          <div className="flex w-full items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-3">
              {titleIcon}
              {heading}
            </div>
            {closeButton}
          </div>
        ) : (
          <>
            {(dismissible || !centered) && (
              <div className={`flex w-full items-start ${centered ? "justify-end" : "justify-between"}`}>
                {!centered && icon}
                {closeButton}
              </div>
            )}
            {centered && <div className={dismissible ? "-mt-6" : ""}>{icon}</div>}
            {heading}
          </>
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
}
