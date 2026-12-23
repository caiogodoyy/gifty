import { describe, expect, it } from "vitest";
import { formatPrice, maskPrice, parsePrice } from "./price";

const plain = (s: string) => s.replace(/\s/g, " ");

describe("price", () => {
  it("lê só os dígitos, em centavos", () => {
    expect(parsePrice("R$ 1.234,56")).toBe(123456);
    expect(parsePrice("-5,00")).toBe(500);
    expect(parsePrice("9".repeat(20))).toBe(999999999);
  });

  it("vazio, zero ou sem dígitos viram null", () => {
    expect(parsePrice("")).toBeNull();
    expect(parsePrice("R$ 0,00")).toBeNull();
    expect(parsePrice("abc")).toBeNull();
    expect(maskPrice("R$ 0,0")).toBe("");
  });

  it("formata em real", () => {
    expect(plain(formatPrice(8990))).toBe("R$ 89,90");
    expect(plain(maskPrice("5"))).toBe("R$ 0,05");
  });
});
