"use client";

import { useEffect, useRef, useState } from "react";

/** Texto limitado a 2 linhas, com "Ver mais"/"Ver menos" quando não cabe. */
export function ExpandableText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [truncated, setTruncated] = useState(false);

  useEffect(() => {
    const el = ref.current;
    // Expandido não há corte para medir: mantém o botão como estava.
    if (!el || expanded) return;
    // Mede de novo quando a largura muda (ex.: girar o celular).
    const observer = new ResizeObserver(() => setTruncated(el.scrollHeight > el.clientHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, [text, expanded]);

  return (
    <div className="w-full text-body-sm">
      <p ref={ref} className={`select-text whitespace-pre-line break-words text-ink-soft ${expanded ? "" : "line-clamp-2"}`}>
        {text}
      </p>
      {truncated && (
        <button type="button" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} className="-mb-2 inline-flex min-h-11 items-center rounded-sm text-label-sm text-primary-on">
          {expanded ? "Ver menos" : "Ver mais"}
        </button>
      )}
    </div>
  );
}
