"use client";

import { useCallback, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Modal } from "./Modal";
import { WarningIcon } from "./Icons";

/** Botão que abre um popup de confirmação antes de enviar o <form> pai. */
export function ConfirmButton({
  children,
  title,
  message,
  confirmLabel,
  className = "btn-destructive",
}: {
  children: React.ReactNode;
  title: string;
  message: string;
  confirmLabel: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button ref={ref} type="button" disabled={pending} className={className} onClick={() => setOpen(true)}>
        {pending ? "Aguarde…" : children}
      </button>
      {open && (
        <Modal
          title={title}
          onClose={close}
          role="alertdialog"
          icon={
            <span aria-hidden="true" className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-error-container text-error-on">
              <WarningIcon className="h-[22px] w-[22px]" />
            </span>
          }
        >
          <p className="text-body-md text-ink-soft">{message}</p>
          <div className="grid w-full grid-cols-2 gap-2 pt-1">
            <button type="button" onClick={close} className="btn-secondary btn-sm">Cancelar</button>
            <button
              type="button"
              className="btn-danger"
              onClick={() => {
                close();
                ref.current?.form?.requestSubmit();
              }}
            >
              {confirmLabel}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
