import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/db";
import { loginAttempts, passwordResets, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { hashToken } from "@/lib/resetToken";
import { createTables, form, loginAs, makeUser, PASSWORD, resetData } from "@/test/db";
import { forgotPassword, login, logout, register, resetPassword } from "./auth";

beforeAll(createTables);
beforeEach(async () => {
  await resetData();
  await makeUser("ana");
});
afterEach(() => vi.restoreAllMocks());

/** Pede o link e devolve o token impresso no console (sem SMTP o e-mail não é enviado). */
async function requestToken() {
  await db.update(passwordResets).set({ expiresAt: new Date(Date.now() - 60_000) }); // fora do intervalo mínimo
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  await forgotPassword(undefined, form({ email: "ana@teste.com" }));
  return /token=([\w-]+)/.exec(String(log.mock.calls.at(-1)?.[0]))![1];
}

describe("cadastro", () => {
  it.each([
    { name: "A", email: "nova@teste.com", password: PASSWORD },
    { name: "Nova", email: "invalido", password: PASSWORD },
    { name: "Nova", email: "nova@teste.com", password: "fraca" },
    { name: "Nova", email: "ANA@teste.com", password: PASSWORD },
  ])("recusa $name / $email / $password", async (values) => {
    expect(await register(undefined, form(values))).toHaveProperty("error");
    expect(await db.select().from(users)).toHaveLength(1);
  });

  const complete = { name: "Caio", email: "caio@teste.com", password: PASSWORD, birthDate: "1990-12-20", shirtSize: "M", pantsSize: "40", shoeSize: "41" };

  it("exige a data de nascimento", async () => {
    expect(await register(undefined, form({ ...complete, birthDate: " " }))).toHaveProperty("error");
    expect(await db.select().from(users)).toHaveLength(1);
  });

  it("aceita o cadastro sem os tamanhos", async () => {
    await expect(register(undefined, form({ ...complete, shirtSize: " ", pantsSize: "", shoeSize: "" }))).rejects.toThrow("REDIRECT:/groups");
    const [user] = await db.select().from(users).where(eq(users.email, complete.email));
    expect(user).toMatchObject({ shirtSize: null, pantsSize: null, shoeSize: null });
  });

  it("recusa data inválida e grava nascimento e tamanhos", async () => {
    expect(await register(undefined, form({ ...complete, birthDate: "2001-02-30" }))).toHaveProperty("error", "Data de nascimento inválida.");
    await expect(register(undefined, form(complete))).rejects.toThrow("REDIRECT:/groups");
    const [user] = await db.select().from(users).where(eq(users.email, complete.email));
    expect(user).toMatchObject({ birthDate: "1990-12-20", shirtSize: "M", pantsSize: "40", shoeSize: "41" });
  });

  it("cria a conta com a senha em hash e abre a sessão", async () => {
    await expect(register(undefined, form({ ...complete, name: "Nova", email: "Nova@Teste.com" }))).rejects.toThrow(
      "REDIRECT:/groups",
    );
    const user = await getCurrentUser();
    expect(user?.email).toBe("nova@teste.com");
    expect(user).not.toHaveProperty("passwordHash"); // getCurrentUser nunca devolve o hash
    const [row] = await db.select().from(users).where(eq(users.id, user!.id));
    expect(row.passwordHash).not.toContain(PASSWORD);
    expect(await bcrypt.compare(PASSWORD, row.passwordHash)).toBe(true);
  });
});

describe("login e logout", () => {
  it("usa a mesma mensagem para e-mail inexistente e senha errada", async () => {
    const wrong = await login(undefined, form({ email: "ana@teste.com", password: "Errada123" }));
    const unknown = await login(undefined, form({ email: "x@teste.com", password: PASSWORD }));
    expect(wrong).toEqual(unknown);
    expect(await getCurrentUser()).toBeNull();
  });

  // compara o argumento em vez de cronometrar, para o teste não oscilar no CI
  it("compara com um hash bcrypt completo quando o e-mail não existe", async () => {
    const compare = vi.spyOn(bcrypt, "compare");
    await login(undefined, form({ email: "x@teste.com", password: PASSWORD }));
    const hash = compare.mock.calls[0][1];
    expect(hash).toMatch(/^\$2a\$10\$[./A-Za-z0-9]{53}$/);
  });

  it("abre e encerra a sessão", async () => {
    await expect(login(undefined, form({ email: "ana@teste.com", password: PASSWORD }))).rejects.toThrow("REDIRECT:/groups");
    expect((await getCurrentUser())?.id).toBe("ana");
    await expect(logout()).rejects.toThrow("REDIRECT:/login");
    expect(await getCurrentUser()).toBeNull();
  });

  it("ignora sessão de usuário que não existe mais", async () => {
    await loginAs("apagado");
    expect(await getCurrentUser()).toBeNull();
  });
});

describe("redefinição de senha", () => {
  it("responde igual exista o e-mail ou não", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const known = await forgotPassword(undefined, form({ email: "ana@teste.com" }));
    const unknown = await forgotPassword(undefined, form({ email: "x@teste.com" }));
    expect(known).toEqual(unknown);
    expect(await forgotPassword(undefined, form({ email: "invalido" }))).toHaveProperty("error");
  });

  it("guarda só o hash e mantém apenas o link mais recente", async () => {
    const first = await requestToken();
    const second = await requestToken();
    const rows = await db.select().from(passwordResets);
    expect(rows.map((r) => r.tokenHash)).toEqual([hashToken(second)]);
    expect(await resetPassword(undefined, form({ token: first, password: "Outra1234" }))).toHaveProperty("error");
  });

  it("não envia outro link dentro do intervalo mínimo", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const first = await forgotPassword(undefined, form({ email: "ana@teste.com" }));
    const second = await forgotPassword(undefined, form({ email: "ana@teste.com" }));
    expect(second).toEqual(first);
    expect(log).toHaveBeenCalledOnce();
    expect(await db.select().from(passwordResets)).toHaveLength(1);
  });

  it("troca a senha uma única vez", async () => {
    const token = await requestToken();
    expect(await resetPassword(undefined, form({ token, password: "fraca" }))).toHaveProperty("error");
    await expect(resetPassword(undefined, form({ token, password: "Outra1234" }))).rejects.toThrow("REDIRECT:/login?reset=1");
    const [user] = await db.select().from(users);
    expect(await bcrypt.compare("Outra1234", user.passwordHash)).toBe(true);
    expect(await resetPassword(undefined, form({ token, password: "Terceira123" }))).toHaveProperty("error");
  });

  it("recusa link expirado", async () => {
    const token = await requestToken();
    await db.update(passwordResets).set({ expiresAt: new Date(Date.now() - 60_000) });
    expect(await resetPassword(undefined, form({ token, password: "Outra1234" }))).toHaveProperty("error");
  });
});

describe("limite de tentativas de login", () => {
  const wrong = async (email = "ana@teste.com") => (await login(undefined, form({ email, password: "Errada123" })))!;

  it("bloqueia o e-mail após 5 falhas, mesmo com a senha certa, e também e-mails inexistentes", async () => {
    for (let i = 0; i < 5; i++) expect((await wrong()).error).toMatch(/incorretos/);
    expect((await wrong()).error).toMatch(/Muitas tentativas/);
    expect((await login(undefined, form({ email: "ana@teste.com", password: PASSWORD })))?.error).toMatch(/Muitas tentativas/);
    for (let i = 0; i < 5; i++) await wrong("ninguem@teste.com");
    expect((await wrong("ninguem@teste.com")).error).toMatch(/Muitas tentativas/); // mesma resposta de quem tem conta
  });

  it("zera a contagem do e-mail ao entrar e libera depois da janela", async () => {
    for (let i = 0; i < 4; i++) await wrong();
    await expect(login(undefined, form({ email: "ana@teste.com", password: PASSWORD }))).rejects.toThrow("REDIRECT:/groups");
    expect(await db.select().from(loginAttempts).where(eq(loginAttempts.key, "login:email:ana@teste.com"))).toHaveLength(0);

    for (let i = 0; i < 5; i++) await wrong();
    await db.update(loginAttempts).set({ resetAt: new Date(Date.now() - 1000) }); // janela vencida
    expect((await wrong()).error).toMatch(/incorretos/);
  });
});

describe("limpeza do limite de tentativas", () => {
  it("apaga as chaves vencidas a cada nova falha, sem tocar nas vigentes", async () => {
    await db.insert(loginAttempts).values([
      { key: "login:email:velho@teste.com", count: 3, resetAt: new Date(Date.now() - 1000) },
      { key: "login:email:vigente@teste.com", count: 2, resetAt: new Date(Date.now() + 60_000) },
    ]);
    await login(undefined, form({ email: "ana@teste.com", password: "Errada123" }));
    const keys = (await db.select().from(loginAttempts)).map((r) => r.key).sort();
    expect(keys).toEqual(["login:email:ana@teste.com", "login:email:vigente@teste.com", "login:ip:203.0.113.1"]);
  });
});

describe("sessões e troca de senha", () => {
  it("a redefinição de senha derruba as sessões já abertas", async () => {
    await loginAs("ana");
    expect((await getCurrentUser())?.id).toBe("ana");
    const token = await requestToken();
    await expect(resetPassword(undefined, form({ token, password: "Outra1234" }))).rejects.toThrow("REDIRECT:/login?reset=1");
    expect(await getCurrentUser()).toBeNull();
    await loginAs("ana"); // nova sessão, com a versão atual
    expect((await getCurrentUser())?.id).toBe("ana");
  });
});
