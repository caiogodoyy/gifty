"use client";

import { useState } from "react";
import { GiftIcon } from "./Icons";

/** Imagem do desejo: somente a URL da imagem (nada é enviado nem armazenado). */
export function ImageField({ initial }: { initial?: string | null }) {
  const [value, setValue] = useState(initial?.startsWith("data:") ? "" : initial ?? "");
  const [broken, setBroken] = useState(false);
  return (
    <div className="space-y-1">
      <div className="flex items-end gap-3">
        <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-md border border-outline bg-surface-high text-ink-soft">
          {value && !broken ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Prévia da imagem do desejo" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="h-full w-full object-cover" />
          ) : (
            <GiftIcon className="h-7 w-7" />
          )}
        </div>
        <label className="field min-w-0 flex-1">
          <span className="field-label">URL da imagem</span>
          <input
            className="input"
            name="image"
            placeholder="https://..."
            value={value}
            onChange={(e) => { setValue(e.target.value.trim()); setBroken(false); }}
            maxLength={500}
            inputMode="url"
          />
        </label>
      </div>
      {broken && <p className="text-body-sm text-error">Não foi possível carregar essa imagem.</p>}
    </div>
  );
}
