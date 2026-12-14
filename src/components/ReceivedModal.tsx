"use client";

import { useEffect, useState } from "react";
import { deleteItem } from "@/lib/actions/wishlist";
import { GiftIcon } from "./Icons";
import { Modal } from "./Modal";
import { SubmitButton } from "./SubmitButton";

const COLORS = ["#c4623f", "#8a9a7b", "#e8b84a", "#4a2c22", "#e59a7f", "#f472b6"];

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
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] !mt-0 overflow-hidden">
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
      <Modal title="Ganhou o presente?" onClose={onClose} className="pop-in">
        <div aria-hidden="true" className="gift-bounce mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-terracotta-50 text-terracotta-600">
          <GiftIcon className="h-8 w-8" />
        </div>
        <p className="break-words text-center text-sm text-ink-soft">
          Que alegria! Ao confirmar, <strong className="text-ink">{itemName}</strong> vai sair da sua lista de desejos.
        </p>
        <form
          action={async () => {
            await deleteItem(itemId);
            onClose();
          }}
          className="flex flex-wrap justify-center gap-2"
        >
          <button type="button" onClick={onClose} className="btn-outline">
            Ainda não
          </button>
          <SubmitButton>Sim, recebi!</SubmitButton>
        </form>
      </Modal>
    </>
  );
}
