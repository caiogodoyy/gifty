import { describe, expect, it } from "vitest";
import { clean, hasChanges, isHttpUrl } from "./changes";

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

  it("aceita só URLs http(s) como prévia", () => {
    expect(isHttpUrl("https://exemplo.com/a.png")).toBe(true);
    expect(isHttpUrl("HTTP://exemplo.com/a.png")).toBe(true);
    expect(isHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isHttpUrl("data:image/png;base64,AAAA")).toBe(false);
    expect(isHttpUrl("")).toBe(false);
  });
});
