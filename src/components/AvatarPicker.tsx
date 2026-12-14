"use client";

import { useState, useTransition } from "react";
import { Avatar } from "./Avatar";
import { AVATAR_EMOJIS } from "@/lib/avatars";
import { setAvatarEmoji } from "@/lib/actions/profile";

/** Escolha de avatar: inicial do nome ou emoji da lista fixa (nenhuma imagem é aceita). */
export function AvatarPicker({ name, current, onSaved }: { name: string; current: string | null; onSaved: () => void }) {
  const [selected, setSelected] = useState(current ?? "");
  const [pending, start] = useTransition();
  const option = (value: string) =>
    `inline-flex aspect-square w-full max-w-11 items-center justify-center justify-self-center rounded-full text-headline-md ${
      selected === value ? "bg-primary-container ring-2 ring-primary" : "bg-surface hover:bg-surface-high"
    }`;

  return (
    <>
      <div className="grid grid-cols-6 gap-1" role="radiogroup" aria-label="Escolher avatar">
        <button type="button" role="radio" aria-checked={selected === ""} aria-label="Usar inicial do nome" onClick={() => setSelected("")} className={option("")}>
          <Avatar name={name} size={36} />
        </button>
        {AVATAR_EMOJIS.map((e) => (
          <button key={e} type="button" role="radio" aria-checked={selected === e} aria-label={`Usar ${e}`} onClick={() => setSelected(e)} className={option(e)}>
            {e}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={pending}
        className="btn w-full"
        onClick={() =>
          start(async () => {
            await setAvatarEmoji(selected);
            onSaved();
          })
        }
      >
        {pending ? "Aguarde…" : "Salvar avatar"}
      </button>
    </>
  );
}
