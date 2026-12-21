import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/db";
import { groupMembers, groups, items, MAX_GROUPS, reservations, secretSanta } from "@/db/schema";
import { createTables, form, loginAs, makeGroup, makeUser, resetData } from "@/test/db";
import {
  createGroup,
  deleteGroup,
  drawSecretSantaAction,
  endSecretSantaAction,
  joinGroup,
  leaveGroup,
  regenerateCode,
  removeMember,
  setGroupAppearance,
} from "./groups";
import { APPEARANCE_COOKIE, parseAppearance } from "@/lib/appearance";

const OWNER_ONLY = "Apenas o criador";
const draws = () => db.select().from(secretSanta);
const members = async () =>
  (await db.select().from(groupMembers).where(eq(groupMembers.groupId, "familia"))).map((m) => m.userId).sort();

async function drawAsOwner() {
  await loginAs("dono");
  await drawSecretSantaAction("familia", undefined);
}

beforeAll(createTables);
beforeEach(async () => {
  await resetData();
  for (const id of ["dono", "ana", "bia", "nova"]) await makeUser(id);
  await makeGroup("familia", "dono", ["ana", "bia"]);
});

describe("criar e entrar em grupos", () => {
  it("cria o grupo com código derivado do nome e o criador como membro", async () => {
    await loginAs("nova");
    await expect(createGroup(undefined, form({ name: "Natal da Família Gonçalves" }))).rejects.toThrow("REDIRECT:/groups/");
    const [group] = await db.select().from(groups).where(eq(groups.ownerId, "nova"));
    expect(group.inviteCode).toMatch(/^GON-\d{4}$/);
    expect(await db.select().from(groupMembers).where(eq(groupMembers.userId, "nova"))).toHaveLength(1);
  });

  it("valida o nome e o código", async () => {
    await loginAs("nova");
    expect(await createGroup(undefined, form({ name: "a" }))).toHaveProperty("error");
    expect(await joinGroup(undefined, form({ code: "" }))).toHaveProperty("error");
    expect(await joinGroup(undefined, form({ code: "NADA-0000" }))).toHaveProperty("error");
  });

  it("respeita o limite de grupos por usuário", async () => {
    for (let i = 1; i < MAX_GROUPS; i++) await makeGroup(`extra${i}`, "ana");
    await makeGroup("outro", "nova");
    await loginAs("ana");
    expect((await createGroup(undefined, form({ name: "Mais um" })))?.error).toContain("já participa");
    expect((await joinGroup(undefined, form({ code: "OUTRO-1000" })))?.error).toContain("já participa");
  });

  it("entrar no grupo apaga o sorteio; repetir a entrada não apaga", async () => {
    await drawAsOwner();
    await loginAs("ana");
    await expect(joinGroup(undefined, form({ code: "familia-1000" }))).rejects.toThrow("REDIRECT:/groups/familia");
    expect(await draws()).toHaveLength(3);

    await loginAs("nova");
    await expect(joinGroup(undefined, form({ code: "familia-1000" }))).rejects.toThrow("REDIRECT:/groups/familia");
    expect(await members()).toContain("nova");
    expect(await draws()).toHaveLength(0);
  });
});

describe("ações do criador", () => {
  it("são negadas a quem não é o criador", async () => {
    await loginAs("ana");
    await expect(regenerateCode("familia")).rejects.toThrow(OWNER_ONLY);
    await expect(removeMember("familia", "bia")).rejects.toThrow(OWNER_ONLY);
    await expect(deleteGroup("familia")).rejects.toThrow(OWNER_ONLY);
    await expect(drawSecretSantaAction("familia", undefined)).rejects.toThrow(OWNER_ONLY);
    await expect(endSecretSantaAction("familia", undefined)).rejects.toThrow(OWNER_ONLY);
  });

  it("regera o código de convite", async () => {
    await loginAs("dono");
    await regenerateCode("familia");
    const [group] = await db.select().from(groups);
    expect(group.inviteCode).not.toBe("FAMILIA-1000");
  });

  it("sorteia todos os membros sem ninguém tirar a si mesmo, e encerra", async () => {
    await drawAsOwner();
    const pairs = await draws();
    expect(pairs.map((p) => p.giverId).sort()).toEqual(["ana", "bia", "dono"]);
    expect(pairs.map((p) => p.receiverId).sort()).toEqual(["ana", "bia", "dono"]);
    expect(pairs.every((p) => p.giverId !== p.receiverId)).toBe(true);
    await endSecretSantaAction("familia", undefined);
    expect(await draws()).toHaveLength(0);
  });

  it("não sorteia com menos de 3 pessoas", async () => {
    await loginAs("dono");
    await removeMember("familia", "bia");
    expect((await drawSecretSantaAction("familia", undefined))?.error).toContain("pelo menos 3");
    expect(await draws()).toHaveLength(0);
  });

  it("remove um membro e apaga o sorteio, mas não remove a si mesmo", async () => {
    await drawAsOwner();
    await expect(removeMember("familia", "dono")).rejects.toThrow("não pode se remover");
    await removeMember("familia", "bia");
    expect(await members()).toEqual(["ana", "dono"]);
    expect(await draws()).toHaveLength(0);
  });

  it("deleta o grupo com membros e sorteio", async () => {
    await drawAsOwner();
    await expect(deleteGroup("familia")).rejects.toThrow("REDIRECT:/groups");
    expect(await db.select().from(groups)).toHaveLength(0);
    expect(await db.select().from(groupMembers)).toHaveLength(0);
    expect(await draws()).toHaveLength(0);
  });
});

describe("sair do grupo", () => {
  it("membro sai e o sorteio é apagado", async () => {
    await drawAsOwner();
    await loginAs("ana");
    await expect(leaveGroup("familia")).rejects.toThrow("REDIRECT:/groups");
    expect(await members()).toEqual(["bia", "dono"]);
    expect(await draws()).toHaveLength(0);
  });

  it("quem não é membro não altera o grupo nem apaga o sorteio", async () => {
    await drawAsOwner();
    await loginAs("nova");
    await expect(leaveGroup("familia")).rejects.toThrow("REDIRECT:/groups");
    expect(await members()).toEqual(["ana", "bia", "dono"]);
    expect(await draws()).toHaveLength(3);
  });

  it("o criador não pode sair e grupo inexistente só redireciona", async () => {
    await loginAs("dono");
    await expect(leaveGroup("familia")).rejects.toThrow("não pode sair");
    await expect(leaveGroup("inexistente")).rejects.toThrow("REDIRECT:/groups");
  });
});

describe("reservas e grupos em comum", () => {
  const reservas = async () => (await db.select().from(reservations)).map((r) => `${r.itemId}:${r.reservedBy}`).sort();

  beforeEach(async () => {
    // ana tem 2 itens; bia reservou os dois. Ana e bia também dividem o grupo "amigos".
    await db.insert(items).values([
      { id: "i1", userId: "ana", name: "Livro" },
      { id: "i2", userId: "ana", name: "Boné" },
    ]);
    await db.insert(reservations).values([
      { itemId: "i1", reservedBy: "bia" },
      { itemId: "i2", reservedBy: "bia" },
    ]);
  });

  it("mantém a reserva se ainda sobra um grupo em comum", async () => {
    await makeGroup("amigos", "nova", ["ana", "bia"]);
    await loginAs("bia");
    await expect(leaveGroup("familia")).rejects.toThrow("REDIRECT:/groups");
    expect(await reservas()).toEqual(["i1:bia", "i2:bia"]);
  });

  it("apaga as reservas de quem sai do único grupo em comum", async () => {
    await loginAs("bia");
    await expect(leaveGroup("familia")).rejects.toThrow("REDIRECT:/groups");
    expect(await reservas()).toEqual([]);
  });

  it("apaga as reservas de quem é removido do único grupo em comum, sem tocar nas de outros", async () => {
    await loginAs("dono");
    await removeMember("familia", "bia");
    expect(await reservas()).toEqual([]);
  });

  it("apaga as reservas sobre os itens de quem sai do grupo", async () => {
    await loginAs("ana");
    await expect(leaveGroup("familia")).rejects.toThrow("REDIRECT:/groups");
    expect(await reservas()).toEqual([]);
  });

  it("apaga as reservas ao deletar o único grupo em comum", async () => {
    await loginAs("dono");
    await expect(deleteGroup("familia")).rejects.toThrow("REDIRECT:/groups");
    expect(await reservas()).toEqual([]);
  });
});

describe("aparência do card do grupo", () => {
  const saved = async () => parseAppearance((await cookies()).get(APPEARANCE_COOKIE)?.value);

  beforeEach(async () => (await cookies()).delete(APPEARANCE_COOKIE));

  it("membro escolhe cor ou imagem e pode voltar ao padrão", async () => {
    await loginAs("ana");
    await setGroupAppearance("familia", "cor:azul");
    expect(await saved()).toEqual({ familia: "cor:azul" });
    await setGroupAppearance("familia", "capa:natal");
    expect(await saved()).toEqual({ familia: "capa:natal" });
    await setGroupAppearance("familia", null);
    expect(await saved()).toEqual({});
  });

  it("recusa quem não é membro e valores fora da lista", async () => {
    await loginAs("nova");
    await expect(setGroupAppearance("familia", "cor:azul")).rejects.toThrow("não participa");
    await loginAs("ana");
    await expect(setGroupAppearance("familia", "cor:#000")).rejects.toThrow("inválida");
    expect(await saved()).toEqual({});
  });

  it("tira do cookie grupos de que a pessoa já não participa", async () => {
    (await cookies()).set(APPEARANCE_COOKIE, JSON.stringify({ antigo: "cor:verde" }));
    await loginAs("ana");
    await setGroupAppearance("familia", "cor:azul");
    expect(await saved()).toEqual({ familia: "cor:azul" });
  });
});
