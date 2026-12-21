"use client";

import { useEffect } from "react";
import { Confetti } from "./Confetti";
import { deleteItem } from "@/lib/actions/wishlist";
import { GiftIcon } from "./Icons";
import { Modal } from "./Modal";
import { SubmitButton } from "./SubmitButton";

/** Confirmação de presente recebido: comemora e, ao confirmar, tira o desejo da lista. */
export function ReceivedModal({ itemId, itemName, onClose }: { itemId: string; itemName: string; onClose: () => void }) {
  useEffect(() => {
    navigator.vibrate?.([120, 60, 120, 60, 300]);
  }, []);

  return (
    <Modal
      title="Ganhou o presente?"
      onClose={onClose}
      className="pop-in"
      centered
      dismissible={false}
      icon={
        <span aria-hidden="true" className="gift-bounce inline-flex h-[72px] w-[72px] items-center justify-center rounded-full border border-outline bg-highlight text-primary">
          <GiftIcon className="h-9 w-9" />
        </span>
      }
    >
      <Confetti />
      <p className="break-words text-body-md text-ink-soft">
        Ao confirmar, <strong className="text-ink">{itemName}</strong> vai sair da sua lista de desejos.
      </p>
      <form
        action={async () => {
          await deleteItem(itemId);
          onClose();
        }}
        className="grid w-full grid-cols-2 gap-2 pt-1"
      >
        <button type="button" onClick={onClose} className="btn-secondary btn-sm">
          Ainda não
        </button>
        <SubmitButton className="btn btn-sm">Sim, recebi!</SubmitButton>
      </form>
    </Modal>
  );
}
