import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createTables, form, loginAs, makeUser, PASSWORD, resetData } from "@/test/db";
import { changePassword, setAvatarEmoji, updateAccount, updateProfile } from "./profile";

const ana = async () => (await db.select().from(users).where(eq(users.id, "ana")))[0];

beforeAll(createTables);
beforeEach(async () => {
  await resetData();
  await makeUser("ana");
  await makeUser("bia");
  await loginAs("ana");
});

describe("perfil", () => {
  it("salva medidas, limitando o tamanho e tratando vazio como nulo", async () => {
    await updateProfile(undefined, form({ shirtSize: "M", pantsSize: "  ", notes: "x".repeat(600) }));
    const user = await ana();
    expect(user).toMatchObject({ shirtSize: "M", pantsSize: null, shoeSize: null });
    expect(user.notes).toHaveLength(500);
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

  it("troca o nome sem senha, mas exige a senha para trocar o e-mail", async () => {
    await updateAccount(undefined, form({ name: "Ana Maria", email: "ana@teste.com", birthDate: "1990-12-20" }));
    expect((await ana()).name).toBe("Ana Maria");

    const base = { name: "Ana", email: "novo@teste.com", birthDate: "1990-12-20" };
    expect(await updateAccount(undefined, form(base))).toHaveProperty("error", expect.stringContaining("senha atual"));
    await updateAccount(undefined, form({ ...base, currentPassword: PASSWORD }));
    expect((await ana()).email).toBe("novo@teste.com");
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
});
