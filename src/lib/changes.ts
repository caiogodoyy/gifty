/** Espaços e quebras de linha nas pontas não são mudança: todo valor é comparado com trim. */
export const clean = (v: string | null | undefined) => (v ?? "").trim();

/** Diz se algum campo de `current` difere de `base` (ambos comparados com trim). */
export function hasChanges(base: Record<string, string | null | undefined>, current: Record<string, string>) {
  return Object.keys(current).some((k) => clean(current[k]) !== clean(base[k]));
}

/** Só http(s) vira prévia de imagem, a mesma regra que o servidor aplica ao salvar. */
export function isHttpUrl(v: string) {
  return /^https?:\/\//i.test(v);
}
