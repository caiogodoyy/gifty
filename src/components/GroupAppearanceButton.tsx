"use client";

import { useCallback, useState, useTransition } from "react";
import { setGroupAppearance } from "@/lib/actions/groups";
import { CARD_COLORS, CARD_COVERS, cardBackground, DEFAULT_COLOR } from "@/lib/appearance";
import { GroupCardTop } from "./GroupCard";
import { CheckIcon, PaletteIcon } from "./Icons";
import { Modal } from "./Modal";

type Props = {
  groupId: string;
  name: string;
  ownerLabel: string;
  badge: string | null;
  members: { name: string; emoji: string | null }[];
  /** Escolha atual do visitante (`cor:<id>`, `capa:<id>`) ou undefined (padrão). */
  value: string | undefined;
};

/**
 * Botão de paleta no card do grupo: abre a folha "Personalizar" com a prévia do card no topo,
 * que muda na hora a cada toque. A escolha vale só para o visitante, neste aparelho (cookie).
 */
export function GroupAppearanceButton({ groupId, name, ownerLabel, badge, members, value }: Props) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const [current, setCurrent] = useState(value);
  const [, startTransition] = useTransition();
  const selected = current ?? `cor:${DEFAULT_COLOR.id}`;

  function choose(next: string | null) {
    setCurrent(next ?? undefined);
    startTransition(() => setGroupAppearance(groupId, next));
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Personalizar o card de ${name}`}
        title="Personalizar"
        className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-highlight/90 text-ink shadow-soft"
      >
        <PaletteIcon className="h-[18px] w-[18px]" />
      </button>

      {open && (
        <Modal variant="sheet" title={`Personalizar ${name}`} onClose={close} className="!pt-2.5">
          <div className="sticky -top-2.5 z-10 -mx-5 bg-surface px-5 pb-3 pt-1">
            <div className="overflow-hidden rounded-xl shadow-group">
              <GroupCardTop name={name} ownerLabel={ownerLabel} badge={badge} members={members} background={cardBackground(current)} />
            </div>
            <p className="mt-2.5 text-body-sm text-ink-soft">
              Prévia do card. Só você vê, neste aparelho; os outros membros continuam vendo a cor padrão.
            </p>
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="field-label mb-2">Cor</legend>
            <div className="grid grid-cols-8 gap-2.5">
              {CARD_COLORS.map((c) => {
                const on = selected === `cor:${c.id}`;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => choose(c.id === DEFAULT_COLOR.id ? null : `cor:${c.id}`)}
                    aria-label={c.name}
                    aria-pressed={on}
                    title={c.name}
                    className={`aspect-square rounded-full outline outline-[3px] outline-offset-2 ${on ? "outline-ink" : "outline-transparent"}`}
                    style={{ background: c.hex }}
                  />
                );
              })}
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className="field-label mb-2">Imagem</legend>
            <div className="grid grid-cols-2 gap-2.5">
              {CARD_COVERS.map((c) => {
                const on = selected === `capa:${c.id}`;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => choose(`capa:${c.id}`)}
                    aria-pressed={on}
                    className="flex flex-col gap-1.5 text-left"
                  >
                    <span
                      className={`relative h-[78px] w-full rounded-[14px] bg-cover bg-center outline outline-[3px] outline-offset-2 ${on ? "outline-primary" : "outline-transparent"}`}
                      style={{ backgroundImage: `url(/covers/${c.id}.svg)` }}
                    >
                      {on && (
                        <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-primary">
                          <CheckIcon className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </span>
                    <span className="text-label-sm">{c.name}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {current && (
            <button type="button" onClick={() => choose(null)} className="btn-secondary w-full">
              Voltar para a cor padrão
            </button>
          )}
        </Modal>
      )}
    </>
  );
}
