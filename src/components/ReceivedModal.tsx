"use client";

import { useEffect, useState } from "react";
import { deleteItem } from "@/lib/actions/wishlist";
import { GiftIcon } from "./Icons";
import { Modal } from "./Modal";
import { SubmitButton } from "./SubmitButton";

const COLORS = ["#bf6244", "#5f7b59", "#e8b84a", "#4a2c22", "#dbc1b9", "#e0e9db"];

/** Confirmação de presente recebido: comemora e, ao confirmar, tira o desejo da lista. */
export function ReceivedModal({ itemId, itemName, onClose }: { itemId: string; itemName: string; onClose: () => void }) {
  // sorteado uma vez: o popup só é montado no cliente, ao tocar no botão
  const [pieces] = useState(() =>
    Array.from({ length: 36 }, (_, i) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.8,
      duration: 2.2 + Math.random() * 1.8,
      drift: `${(Math.random() - 0.5) * 120}px`,
      color: COLORS[i % COLORS.length],
    })),
  );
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
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
        {pieces.map((p, i) => (
          <span
            key={i}
            className="confetti-piece"
            style={
              {
                left: `${p.left}%`,
                background: p.color,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.duration}s`,
                "--drift": p.drift,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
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
