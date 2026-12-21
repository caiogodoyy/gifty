// Aparência dos cards de grupo escolhida pelo criador (cor ou imagem pronta), em `groups.appearance`.
// Sem `server-only`: as listas também são usadas na folha "Personalizar" (cliente).

export const CARD_COLORS = [
  { id: "terracota", name: "Terracota", hex: "#bf6244" },
  { id: "laranja", name: "Laranja", hex: "#d9822b" },
  { id: "mostarda", name: "Mostarda", hex: "#c9a227" },
  { id: "canela", name: "Canela", hex: "#9a5a3c" },
  { id: "vermelho", name: "Vermelho", hex: "#a63d40" },
  { id: "rosa", name: "Rosa", hex: "#c25b7a" },
  { id: "ameixa", name: "Ameixa", hex: "#7a4a6e" },
  { id: "roxo", name: "Roxo", hex: "#5b4b8a" },
  { id: "azul", name: "Azul", hex: "#3d5a80" },
  { id: "turquesa", name: "Turquesa", hex: "#2f7f8a" },
  { id: "verde", name: "Verde", hex: "#5f7b59" },
  { id: "pinheiro", name: "Pinheiro", hex: "#2f4a33" },
  { id: "oliva", name: "Oliva", hex: "#6b6b5e" },
  { id: "cinza", name: "Cinza", hex: "#7a665e" },
  { id: "cafe", name: "Café", hex: "#4a2c22" },
  { id: "noite", name: "Noite", hex: "#26314f" },
] as const;

/** Imagens prontas em `public/covers/<id>.svg`. */
export const CARD_COVERS = [
  { id: "listras", name: "Listras" },
  { id: "bolinhas", name: "Bolinhas" },
  { id: "natal", name: "Natal" },
  { id: "aniversario", name: "Aniversário" },
  { id: "xadrez", name: "Xadrez" },
  { id: "estrelas", name: "Noite estrelada" },
  { id: "baloes", name: "Balões" },
  { id: "botanico", name: "Folhagens" },
  { id: "coracoes", name: "Corações" },
  { id: "kraft", name: "Papel kraft" },
] as const;

export const DEFAULT_COLOR = CARD_COLORS[0];

/** Valor salvo no grupo: `cor:<id>` ou `capa:<id>`. */
export type Appearance = `cor:${string}` | `capa:${string}`;
export function isValidAppearance(value: unknown): value is Appearance {
  if (typeof value !== "string") return false;
  const [kind, id] = value.split(":");
  if (kind === "cor") return CARD_COLORS.some((c) => c.id === id);
  if (kind === "capa") return CARD_COVERS.some((c) => c.id === id);
  return false;
}

export type CardBackground = { kind: "color"; hex: string } | { kind: "cover"; src: string; hex: string };

/** Fundo do card de grupo; sem escolha (ou escolha inválida), a cor padrão. */
export function cardBackground(value: string | null | undefined): CardBackground {
  if (value && isValidAppearance(value)) {
    const [kind, id] = value.split(":");
    if (kind === "capa") return { kind: "cover", src: `/covers/${id}.svg`, hex: DEFAULT_COLOR.hex };
    const color = CARD_COLORS.find((c) => c.id === id)!;
    return { kind: "color", hex: color.hex };
  }
  return { kind: "color", hex: DEFAULT_COLOR.hex };
}
