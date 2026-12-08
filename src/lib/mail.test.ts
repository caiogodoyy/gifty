import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { appUrl, sendMail } from "./mail";

const smtp = vi.hoisted(() => ({ send: vi.fn(), create: vi.fn() }));
vi.mock("nodemailer", () => ({ default: { createTransport: smtp.create } }));

const mail = { to: "a@teste.com", subject: "Oi", html: "<p>oi</p>", text: "oi" };

beforeEach(() => {
  smtp.create.mockReturnValue({ sendMail: smtp.send });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("e-mail", () => {
  it("sem SMTP, imprime no console em dev e falha em produção", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    await sendMail(mail);
    expect(log).toHaveBeenCalledOnce();
    vi.stubEnv("NODE_ENV", "production");
    await expect(sendMail(mail)).rejects.toThrow("SMTP_HOST");
  });

  it("envia por SMTP usando a porta 465 por padrão", async () => {
    vi.stubEnv("SMTP_HOST", "smtp.teste.com");
    vi.stubEnv("SMTP_USER", "app@teste.com");
    await sendMail(mail);
    expect(smtp.create).toHaveBeenCalledWith(expect.objectContaining({ port: 465, secure: true }));
    expect(smtp.send).toHaveBeenCalledWith(expect.objectContaining({ from: "app@teste.com", to: mail.to }));
  });

  it("remove a barra final da URL pública", () => {
    vi.stubEnv("APP_URL", "https://gifty.app/");
    expect(appUrl()).toBe("https://gifty.app");
  });
});
