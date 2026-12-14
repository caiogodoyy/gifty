const COLORS = [
  "bg-secondary-container text-secondary-on",
  "bg-primary-container text-primary-on",
  "bg-highlight text-ink ring-1 ring-inset ring-outline",
  "bg-surface-high text-ink",
];

function pick(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length];
}

export function Avatar({ name, emoji, size = 44, className = "" }: { name: string; emoji?: string | null; size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold ${pick(name)} ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {emoji || name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

/** Pilha de avatares sobrepostos, com "+N" quando passa do limite. */
export function AvatarStack({ people, max = 4, size = 32 }: { people: { name: string; emoji: string | null }[]; max?: number; size?: number }) {
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <div className="flex shrink-0 items-center">
      {shown.map((n, i) => (
        // o contorno branco fica em um invólucro para não disputar com o do avatar
        <span key={i} className={`inline-flex rounded-full ring-2 ring-surface-card ${i > 0 ? "-ml-2" : ""}`}>
          <Avatar name={n.name} emoji={n.emoji} size={size} />
        </span>
      ))}
      {extra > 0 && (
        <span
          className="-ml-2 inline-flex items-center justify-center rounded-full bg-surface-high text-label-sm ring-2 ring-surface-card"
          style={{ width: size, height: size }}
        >
          +{extra}
        </span>
      )}
    </div>
  );
}
