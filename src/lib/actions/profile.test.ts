import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/db";
import { emailChanges, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { createTables, form, loginAs, makeUser, PASSWORD, resetData } from "@/test/db";
import { confirmEmail } from "./auth";
import { changePassword, setAvatarEmoji, updateAccount, updateProfile } from "./profile";

const ana = async () => (await db.select().from(users).where(eq(users.id, "ana")))[0];

beforeAll(createTables);
afterEach(() => vi.restoreAllMocks());
beforeEach(async () => {
  await resetData();
  await makeUser("ana");
  await makeUser("bia");
  await loginAs("ana");
});

describe("perfil", () => {
  it("salva medidas, limitando o tamanho e tratando vazio como nulo", async () => {
    await updateProfile(undefined, form({ shirtSize: "M", pantsSize: "  ", shoeSize: "41" }));
    const user = await ana();
    expect(user).toMatchObject({ shirtSize: "M", pantsSize: null, shoeSize: "41" });
  });

  it("salva a descrição junto com a conta, limitada a 500 caracteres, sem apagar medidas", async () => {
    await updateProfile(undefined, form({ shirtSize: "G" }));
    await updateAccount(undefined, form({ name: "Ana", email: "ana@teste.com", birthDate: "1990-12-20", notes: "x".repeat(600) }));
    const user = await ana();
    expect(user.notes).toHaveLength(500);
    expect(user.shirtSize).toBe("G");
    await updateAccount(undefined, form({ name: "Ana", email: "ana@teste.com", birthDate: "1990-12-20", notes: "  " }));
    expect((await ana()).notes).toBeNull();
  });

  it("aceita apenas emojis da lista como avatar", async () => {
    await setAvatarEmoji("🦊");
    expect((await ana()).avatarEmoji).toBe("🦊");
    await setAvatarEmoji("<img>");
    expect((await ana()).avatarEmoji).toBeNull();
  });

  it("salva, valida e exige a data de nascimento", async () => {
    const base = { name: "Ana", email: "ana@teste.com" };
    await updateAccount(undefined, form({ ...base, birthDate: "1990-12-20" }));
    expect((await ana()).birthDate).toBe("1990-12-20");
    expect(await updateAccount(undefined, form({ ...base, birthDate: "3000-01-01" }))).toHaveProperty("error");
    expect((await ana()).birthDate).toBe("1990-12-20");
    expect(await updateAccount(undefined, form({ ...base, birthDate: "" }))).toHaveProperty("error");
    expect((await ana()).birthDate).toBe("1990-12-20");
  });

  it("troca o nome sem senha, mas exige a senha para pedir a troca do e-mail", async () => {
    await updateAccount(undefined, form({ name: "Ana Maria", email: "ana@teste.com", birthDate: "1990-12-20" }));
    expect((await ana()).name).toBe("Ana Maria");

    const base = { name: "Ana", email: "novo@teste.com", birthDate: "1990-12-20" };
    expect(await updateAccount(undefined, form(base))).toHaveProperty("error", expect.stringContaining("senha atual"));
    expect(await db.select().from(emailChanges)).toHaveLength(0);
  });

  it("só troca o e-mail depois de confirmado pelo link enviado ao endereço novo", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const base = { name: "Ana", email: "Novo@Teste.com", birthDate: "1990-12-20", currentPassword: PASSWORD };
    expect(await updateAccount(undefined, form(base))).toHaveProperty("ok", expect.stringContaining("novo@teste.com"));
    expect((await ana()).email).toBe("ana@teste.com");
    expect(String(log.mock.calls.at(-1)?.[0])).toContain("Para: novo@teste.com");
    const token = /token=([\w-]+)/.exec(String(log.mock.calls.at(-1)?.[0]))![1];

    expect(await confirmEmail({}, form({ token: "invalido" }))).toHaveProperty("error");
    expect(await confirmEmail({}, form({ token }))).toHaveProperty("ok");
    expect((await ana()).email).toBe("novo@teste.com");
    expect(await confirmEmail({}, form({ token }))).toHaveProperty("error"); // uso único
  });

  it("não envia outro link de confirmação dentro do intervalo mínimo e invalida o anterior", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const base = { name: "Ana", birthDate: "1990-12-20", currentPassword: PASSWORD };
    await updateAccount(undefined, form({ ...base, email: "um@teste.com" }));
    expect(await updateAccount(undefined, form({ ...base, email: "dois@teste.com" }))).toHaveProperty("error", expect.stringContaining("Aguarde"));
    expect(log).toHaveBeenCalledOnce();

    const first = /token=([\w-]+)/.exec(String(log.mock.calls[0][0]))![1];
    await db.update(emailChanges).set({ expiresAt: new Date(Date.now() + 30 * 60_000) }); // pedido feito há 30 min
    await updateAccount(undefined, form({ ...base, email: "dois@teste.com" }));
    expect(await confirmEmail({}, form({ token: first }))).toHaveProperty("error");
  });

  it("recusa link de confirmação vencido ou de e-mail que passou a ter dono", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const base = { name: "Ana", birthDate: "1990-12-20", currentPassword: PASSWORD };
    await updateAccount(undefined, form({ ...base, email: "novo@teste.com" }));
    const token = /token=([\w-]+)/.exec(String(vi.mocked(console.log).mock.calls.at(-1)?.[0]))![1];

    await db.update(users).set({ email: "novo@teste.com" }).where(eq(users.id, "bia"));
    expect(await confirmEmail({}, form({ token }))).toHaveProperty("error", expect.stringContaining("outra conta"));
    expect((await ana()).email).toBe("ana@teste.com");

    await updateAccount(undefined, form({ ...base, email: "outro@teste.com" }));
    await db.update(emailChanges).set({ expiresAt: new Date(Date.now() - 60_000) });
    expect(await confirmEmail({}, form({ token }))).toHaveProperty("error");
  });

  it.each<Record<string, string>>([
    { name: "A", email: "ana@teste.com" },
    { name: "Ana", email: "invalido" },
    { name: "Ana", email: "bia@teste.com", currentPassword: PASSWORD },
  ])("recusa dados de conta inválidos: $name / $email", async (values) => {
    expect((await updateAccount(undefined, form({ birthDate: "1990-12-20", ...values })))?.error).toBeTruthy();
    expect((await ana()).email).toBe("ana@teste.com");
  });

  it("só troca a senha com a senha atual correta e uma nova válida", async () => {
    const wrong = form({ currentPassword: "Errada123", newPassword: "Outra1234" });
    const weak = form({ currentPassword: PASSWORD, newPassword: "fraca" });
    expect((await changePassword(undefined, wrong))?.error).toBeTruthy();
    expect((await changePassword(undefined, weak))?.error).toBeTruthy();
    await changePassword(undefined, form({ currentPassword: PASSWORD, newPassword: "Outra1234" }));
    expect(await bcrypt.compare("Outra1234", (await ana()).passwordHash)).toBe(true);
  });

  it("trocar a senha derruba outras sessões, mas mantém este aparelho logado", async () => {
    const { cookies } = await import("next/headers");
    const jar = await cookies();
    const before = jar.get("gifty_session")!.value;
    await changePassword(undefined, form({ currentPassword: PASSWORD, newPassword: "Outra1234" }));
    const after = jar.get("gifty_session")!.value;
    expect(after).not.toBe(before);
    expect((await getCurrentUser())?.id).toBe("ana");
    jar.set("gifty_session", before); // cookie antigo, de outro aparelho
    expect(await getCurrentUser()).toBeNull();
  });

  it("limita as tentativas de senha atual", async () => {
    const wrong = form({ currentPassword: "Errada123", newPassword: "Outra1234" });
    for (let i = 0; i < 5; i++) expect((await changePassword(undefined, wrong))?.error).toBe("Senha atual incorreta.");
    const blocked = await changePassword(undefined, form({ currentPassword: PASSWORD, newPassword: "Outra1234" }));
    expect(blocked?.error).toMatch(/Muitas tentativas/);
  });
});
