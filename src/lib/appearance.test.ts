import { describe, expect, it } from "vitest";
import { CARD_COLORS, CARD_COVERS, cardBackground, DEFAULT_COLOR, isValidAppearance } from "./appearance";

describe("isValidAppearance", () => {
  it("aceita só cores e imagens da lista", () => {
    expect(isValidAppearance("cor:azul")).toBe(true);
    expect(isValidAppearance("capa:natal")).toBe(true);
    expect(isValidAppearance("cor:#ff0000")).toBe(false);
    expect(isValidAppearance("capa:../../etc")).toBe(false);
    expect(isValidAppearance("foto:natal")).toBe(false);
    expect(isValidAppearance(42)).toBe(false);
  });

  it("as listas não repetem ids", () => {
    expect(new Set(CARD_COLORS.map((c) => c.id)).size).toBe(CARD_COLORS.length);
    expect(new Set(CARD_COVERS.map((c) => c.id)).size).toBe(CARD_COVERS.length);
  });
});

describe("cardBackground", () => {
  it("usa a cor padrão sem escolha ou com escolha inválida", () => {
    expect(cardBackground(undefined)).toEqual({ kind: "color", hex: DEFAULT_COLOR.hex });
    expect(cardBackground("cor:inventada")).toEqual({ kind: "color", hex: DEFAULT_COLOR.hex });
  });

  it("traduz cor e imagem", () => {
    expect(cardBackground("cor:azul")).toEqual({ kind: "color", hex: "#3d5a80" });
    expect(cardBackground("capa:natal")).toEqual({ kind: "cover", src: "/covers/natal.svg", hex: DEFAULT_COLOR.hex });
  });

  it("toda imagem da lista existe em public/covers", async () => {
    const { existsSync } = await import("node:fs");
    for (const c of CARD_COVERS) expect(existsSync(`public/covers/${c.id}.svg`), c.id).toBe(true);
  });
});
