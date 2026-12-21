import { describe, expect, it } from "vitest";
import { storeDomain } from "./url";

describe("storeDomain", () => {
  it("tira o www e o caminho", () => {
    expect(storeDomain("https://www.amazon.com.br/livro?x=1")).toBe("amazon.com.br");
    expect(storeDomain("http://loja.exemplo.com")).toBe("loja.exemplo.com");
  });

  it("ignora vazio, inválido e protocolos que não são http(s)", () => {
    expect(storeDomain(null)).toBeNull();
    expect(storeDomain("não é link")).toBeNull();
    expect(storeDomain("javascript:alert(1)")).toBeNull();
  });
});
