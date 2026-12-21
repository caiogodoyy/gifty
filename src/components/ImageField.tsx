"use client";

import { useState } from "react";
import { GiftIcon } from "./Icons";
import { sanitizeImageUrl } from "@/lib/changes";

/** Imagem do desejo: somente a URL da imagem (nada é enviado nem armazenado). */
export function ImageField({ initial, onChange }: { initial?: string | null; onChange?: (value: string) => void }) {
  const [value, setValue] = useState(initial?.startsWith("data:") ? "" : initial ?? "");
  const [broken, setBroken] = useState(false);
  // a entrada crua segue no campo; só a versão sanitizada vai para <img src>
  const safeUrl = sanitizeImageUrl(value);
  return (
    <div className="space-y-1">
      <div className="flex items-end gap-3">
        <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-md border border-outline bg-surface-high text-ink-soft">
          {safeUrl && !broken ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={safeUrl} alt="Prévia da imagem do desejo" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="h-full w-full object-cover" />
          ) : (
            <GiftIcon className="h-7 w-7" />
          )}
        </div>
        <label className="field min-w-0 flex-1">
          <span className="field-label">Endereço da Imagem</span>
          <input
            className="input"
            name="image"
            placeholder="https://loja.com.br/foto.jpg"
            value={value}
            onChange={(e) => {
              const v = e.target.value.trim();
              setValue(v);
              setBroken(false);
              onChange?.(v);
            }}
            maxLength={500}
            inputMode="url"
          />
        </label>
      </div>
      {broken && <p className="text-body-sm text-error">Não foi possível carregar essa imagem.</p>}
    </div>
  );
}
