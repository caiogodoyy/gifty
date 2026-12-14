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
    <div className="mt-0.5 text-sm">
      <p ref={ref} className={`whitespace-pre-line break-words text-ink-soft ${expanded ? "" : "line-clamp-2"}`}>
        {text}
      </p>
      {truncated && (
        <button type="button" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} className="py-1 text-terracotta-600">
          {expanded ? "Ver menos" : "Ver mais"}
        </button>
      )}
    </div>
  );
}
