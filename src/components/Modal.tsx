"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "./Icons";

// popups abertos, do mais antigo ao mais novo: o Esc fecha só o de cima
const stack: string[] = [];

/**
 * Popup: escurece e bloqueia o fundo, trava o scroll da página
 * e fecha pelo X ou pela tecla Esc (clicar fora da caixa não fecha).
 * Com `icon`, o título vai abaixo do ícone (confirmações e comemoração).
 * `variant="sheet"`: folha que sobe de baixo, com alça e rolagem própria (formulários e listas);
 * o padrão é a caixa centralizada. Nos dois casos só fecha pelo X ou pelo Esc.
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
  variant = "center",
  stickyHeader = false,
}: {
  title: React.ReactNode;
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
  variant?: "center" | "sheet";
  /** Só em folhas sem `icon`: título e X ficam fixos no topo durante a rolagem. */
  stickyHeader?: boolean;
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

  const sheet = variant === "sheet";
  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex justify-center overscroll-contain bg-ink/45 animate-fade-in ${
        sheet ? "items-end" : "items-center p-4"
      }`}
    >
      <div
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative flex w-full flex-col gap-4 overflow-y-auto ${
          sheet
            ? "max-h-[88dvh] max-w-md animate-sheet-up rounded-t-2xl bg-surface px-5 pb-[max(28px,env(safe-area-inset-bottom))] pt-2.5 shadow-modal"
            : "max-h-[calc(100dvh-2rem)] max-w-[400px] rounded-lg bg-surface-card p-5 shadow-modal"
        } ${centered ? "items-center text-center" : ""} ${className}`}
      >
        {sheet && <span aria-hidden className="-mb-2 h-[5px] w-10 shrink-0 self-center rounded-full bg-outline-strong" />}
        {!icon ? (
          <div
            className={`flex items-center justify-between gap-2 ${
              stickyHeader ? "sticky -top-2.5 z-10 -mx-5 shrink-0 bg-surface px-5 py-2" : "w-full"
            }`}
          >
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
