import { describe, expect, it } from "vitest";
import { clean, hasChanges, sanitizeImageUrl } from "./changes";

describe("mudanças em formulários", () => {
  it("ignora espaços e quebras de linha nas pontas", () => {
    expect(clean("  oi\n ")).toBe("oi");
    expect(clean(null)).toBe("");
    expect(hasChanges({ email: "ana@teste.com" }, { email: "ana@teste.com \n" })).toBe(false);
    expect(hasChanges({ notes: null }, { notes: "   " })).toBe(false);
  });

  it("detecta mudança real em qualquer campo", () => {
    expect(hasChanges({ name: "Ana", notes: null }, { name: "Ana", notes: "x" })).toBe(true);
    expect(hasChanges({ name: "Ana" }, { name: "Ana" })).toBe(false);
    expect(hasChanges({ name: "Ana" }, { name: " Ana " })).toBe(false);
  });

  it("sanitiza a URL da prévia: só http(s), normalizada, vazia se inválida", () => {
    expect(sanitizeImageUrl("  https://exemplo.com/a.png \n")).toBe("https://exemplo.com/a.png");
    expect(sanitizeImageUrl("HTTP://exemplo.com/a.png")).toBe("http://exemplo.com/a.png");
    expect(sanitizeImageUrl("javascript:alert(1)")).toBe("");
    expect(sanitizeImageUrl("data:image/png;base64,AAAA")).toBe("");
    expect(sanitizeImageUrl("ftp://exemplo.com/a.png")).toBe("");
    expect(sanitizeImageUrl("não é url")).toBe("");
    expect(sanitizeImageUrl("   ")).toBe("");
  });
});
