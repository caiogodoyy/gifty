/** Espaços e quebras de linha nas pontas não são mudança: todo valor é comparado com trim. */
export const clean = (v: string | null | undefined) => (v ?? "").trim();

/** Diz se algum campo de `current` difere de `base` (ambos comparados com trim). */
export function hasChanges(base: Record<string, string | null | undefined>, current: Record<string, string>) {
  return Object.keys(current).some((k) => clean(current[k]) !== clean(base[k]));
}

/** URL segura para <img src>: só http(s), normalizada pelo parser; "" se inválida. A entrada crua não muda. */
export function sanitizeImageUrl(candidate: string): string {
  const trimmed = candidate.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") return parsed.toString();
  } catch {
    // URL inválida: sem prévia
  }
  return "";
}
