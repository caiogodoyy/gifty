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
