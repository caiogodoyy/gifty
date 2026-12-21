/** Etiquetas de tamanho (rótulo pequeno em cima, valor grande embaixo). Some quando não há nenhum. */
export function SizeTags({ shirt, pants, shoe }: { shirt: string | null; pants: string | null; shoe: string | null }) {
  const list = [
    { label: "Blusa", v: shirt },
    { label: "Calça", v: pants },
    { label: "Calçado", v: shoe },
  ].filter((x) => x.v);
  if (list.length === 0) return null;
  return (
    <ul aria-label="Tamanhos" className="grid gap-2" style={{ gridTemplateColumns: `repeat(${list.length}, minmax(0, 1fr))` }}>
      {list.map(({ label, v }) => (
        <li
          key={label}
          className="relative flex min-w-0 flex-col rounded-l-sm rounded-r-lg border border-outline bg-surface-card py-[7px] pl-6 pr-2.5"
        >
          <span aria-hidden className="absolute left-[9px] top-1/2 h-[7px] w-[7px] -translate-y-1/2 rounded-full bg-outline-strong" />
          <span className="text-[10px] font-bold uppercase tracking-[0.4px] text-ink-soft">{label}</span>
          <b className="truncate text-[16px] leading-[22px]">{v}</b>
        </li>
      ))}
    </ul>
  );
}
