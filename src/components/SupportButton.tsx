"use client";

import { useActionState, useCallback, useState } from "react";
import { Modal } from "./Modal";
import { SubmitButton } from "./SubmitButton";
import { ErrorAlert } from "./Alerts";
import { MailReadIcon } from "./Icons";
import { useRequiredFields } from "./useRequiredFields";
import { sendSupportMessage } from "@/lib/actions/support";

function SupportForm({ onClose }: { onClose: () => void }) {
  const [state, action] = useActionState(sendSupportMessage, {});
  // controlados: o React 19 limpa o formulário após o envio, e o texto precisa sobreviver a um erro
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const validation = useRequiredFields();

  if (state?.ok) {
    return (
      <div className="flex flex-col gap-3">
        <p role="status" className="alert-success">{state.ok}</p>
        <button type="button" onClick={onClose} className="btn w-full">Fechar</button>
      </div>
    );
  }
  return (
    <form action={action} {...validation} className="flex flex-col gap-3">
      {state?.error && <ErrorAlert>{state.error}</ErrorAlert>}
      <label className="field">
        <span className="field-label">Assunto</span>
        <input className="input" name="subject" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={100} placeholder="Ex.: Dúvida sobre sorteio" required />
      </label>
      <label className="field">
        <span className="field-label">Mensagem</span>
        <textarea className="input min-h-28 resize-none" name="message" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={2000} rows={4} placeholder="Conte como podemos ajudar…" required />
      </label>
      <SubmitButton className="btn w-full">Enviar</SubmitButton>
    </form>
  );
}

/** Botão "Falar com o suporte": abre o popup com assunto e mensagem. */
export function SupportButton() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn w-full">
        <MailReadIcon className="h-[18px] w-[18px]" />
        Falar com o suporte
      </button>
      {open && (
        <Modal title="Enviar mensagem" onClose={close}>
          <SupportForm onClose={close} />
        </Modal>
      )}
    </>
  );
}
