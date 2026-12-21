import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createTables, form, loginAs, makeUser, resetData } from "@/test/db";
import { sendSupportMessage } from "./support";

beforeAll(createTables);
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});
beforeEach(async () => {
  await resetData();
  await makeUser("ana");
});

const send = (subject: string, message: string) => sendSupportMessage({}, form({ subject, message }));

describe("mensagem ao suporte", () => {
  it("exige login", async () => {
    await expect(send("Oi", "Olá")).rejects.toThrow("REDIRECT:/session-expired");
  });

  it("exige assunto e mensagem", async () => {
    await loginAs("ana");
    expect(await send("  ", "Olá")).toHaveProperty("error");
    expect(await send("Oi", "  ")).toHaveProperty("error");
  });

  it("envia com o e-mail de quem escreveu para resposta, sem quebra de linha no assunto", async () => {
    await loginAs("ana");
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    expect(await send("Dúvida\nsobre   sorteio", "Como refaço o sorteio?")).toHaveProperty("ok");
    const out = String(log.mock.calls.at(-1)?.[0]);
    expect(out).toContain("Assunto: [Gifty] Dúvida sobre sorteio");
    expect(out).toContain("ana@teste.com");
    expect(out).toContain("Como refaço o sorteio?");
  });

  it("limita a 5 mensagens por janela", async () => {
    await loginAs("ana");
    vi.spyOn(console, "log").mockImplementation(() => {});
    for (let i = 0; i < 5; i++) expect(await send("Oi", `Mensagem ${i}`)).toHaveProperty("ok");
    expect((await send("Oi", "Mais uma"))?.error).toMatch(/muitas mensagens/);
  });

  it("falha com aviso quando o envio dá erro", async () => {
    await loginAs("ana");
    vi.stubEnv("NODE_ENV", "production"); // sem SMTP_HOST, o envio lança erro em produção
    vi.stubEnv("SUPPORT_EMAIL", "suporte@gifty.com");
    expect((await send("Oi", "Olá"))?.error).toMatch(/Não foi possível enviar/);
  });
});
