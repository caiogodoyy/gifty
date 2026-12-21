import { describe, expect, it } from "vitest";
import { birthDateValid, birthdayLabel, daysUntilBirthday, today } from "./birthday";

describe("aniversário", () => {
  it("usa o dia do Brasil, não o do servidor em UTC", () => {
    expect(today(new Date("2026-12-15T01:00:00Z"))).toBe("2026-12-14");
  });

  it("aceita só datas reais, a partir de 1900 e não futuras", () => {
    expect(birthDateValid("1990-05-20", "2026-12-14")).toBe(true);
    expect(birthDateValid("2000-02-29", "2026-12-14")).toBe(true);
    for (const date of ["", "20/05/1990", "2001-02-29", "1990-13-01", "1899-12-31", "2026-12-15"])
      expect(birthDateValid(date, "2026-12-14"), date).toBe(false);
  });

  it("conta os dias, inclusive na virada do ano", () => {
    expect(daysUntilBirthday("1990-12-14", "2026-12-14")).toBe(0);
    expect(daysUntilBirthday("1990-12-20", "2026-12-14")).toBe(6);
    expect(daysUntilBirthday("1990-01-02", "2026-12-28")).toBe(5);
    expect(daysUntilBirthday("1990-12-13", "2026-12-14")).toBe(364);
  });

  it("comemora 29/02 em 01/03 nos anos comuns", () => {
    expect(daysUntilBirthday("2000-02-29", "2027-03-01")).toBe(0);
    expect(daysUntilBirthday("2000-02-29", "2028-02-29")).toBe(0);
  });
});

describe("birthdayLabel", () => {
  it("mostra dia e mês abreviado, sem o ano", () => {
    expect(birthdayLabel("1990-12-23")).toBe("23 de dez");
    expect(birthdayLabel("2001-01-05")).toBe("5 de jan");
  });
});
