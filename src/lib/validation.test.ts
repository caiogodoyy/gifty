import { describe, expect, it } from "vitest";
import { EMAIL_RE } from "./validation";

describe("EMAIL_RE", () => {
  it.each(["a@b.co", "nome.sobrenome+tag@sub.dominio.com.br"])("aceita %s", (email) => {
    expect(EMAIL_RE.test(email)).toBe(true);
  });

  it.each(["", "a@b", "a@b.c", "a b@c.com", "a@@b.com", "a@.com", "a@b..com", "a@b.com."])("rejeita %s", (email) => {
    expect(EMAIL_RE.test(email)).toBe(false);
  });

  it("responde rápido a entradas longas e inválidas", () => {
    const start = performance.now();
    expect(EMAIL_RE.test(`a@${"a.".repeat(50_000)}@`)).toBe(false);
    expect(performance.now() - start).toBeLessThan(500);
  });
});
