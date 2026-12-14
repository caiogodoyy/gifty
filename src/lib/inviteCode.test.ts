import { describe, expect, it } from "vitest";
import { formatCode, makeCode } from "./inviteCode";

describe("código de convite", () => {
  it("usa 3 letras do sobrenome, sem acentos, e 4 números", () => {
    expect(makeCode("Família Gonçalves")).toMatch(/^GON-\d{4}$/);
    expect(makeCode("Natal dos Sá")).toMatch(/^DOS-\d{4}$/);
  });

  it("sorteia as letras quando o nome não serve", () => {
    expect(makeCode("42 !!")).toMatch(/^[A-Z]{3}-\d{4}$/);
    expect(makeCode("Silva", true)).toMatch(/^[A-Z]{3}-\d{4}$/);
  });

  it("formata o que é digitado ou colado", () => {
    expect(formatCode("si")).toBe("SI");
    expect(formatCode("sil", "SI")).toBe("SIL-");
    expect(formatCode("SIL-8", "SIL-")).toBe("SIL-8");
    expect(formatCode(" sil 8821 9")).toBe("SIL-8821");
  });

  it("permite apagar o hífen", () => {
    expect(formatCode("SIL-", "SIL-8")).toBe("SIL-");
    expect(formatCode("SIL", "SIL-")).toBe("SIL");
  });
});
