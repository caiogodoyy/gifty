import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/db";
import { items, reservations } from "@/db/schema";
import { createTables, makeGroup, makeUser, resetData } from "@/test/db";
import { groupCardStats } from "./groupStats";

beforeAll(createTables);
beforeEach(async () => {
  await resetData();
  for (const id of ["ana", "bia", "caio"]) await makeUser(id);
  await makeGroup("familia", "ana", ["bia", "caio"]);
  await db.insert(items).values([
    { id: "a1", userId: "ana", name: "Livro" },
    { id: "a2", userId: "ana", name: "Caneca" },
    { id: "b1", userId: "bia", name: "Tênis" },
    { id: "b2", userId: "bia", name: "Fone" },
    { id: "c1", userId: "caio", name: "Jogo" },
  ]);
  await db.insert(reservations).values([
    { itemId: "a1", reservedBy: "bia" }, // reserva sobre item da ana: ela não pode perceber
    { itemId: "b1", reservedBy: "ana" },
    { itemId: "c1", reservedBy: "bia" },
  ]);
});

describe("groupCardStats", () => {
  it("conta só itens de outros membros: livres e reservados pelo visitante", async () => {
    expect((await groupCardStats("ana", ["familia"])).get("familia")).toEqual({ available: 1, mine: 1 });
  });

  it("reservas sobre os itens do visitante nunca mudam os números dele", async () => {
    const before = (await groupCardStats("ana", ["familia"])).get("familia");
    await db.delete(reservations);
    await db.insert(reservations).values({ itemId: "b1", reservedBy: "ana" });
    expect((await groupCardStats("ana", ["familia"])).get("familia")?.mine).toBe(before?.mine);
    expect((await groupCardStats("ana", ["familia"])).get("familia")?.available).toBe(2);
  });

  it("sem grupos, nada é consultado", async () => {
    expect((await groupCardStats("ana", [])).size).toBe(0);
  });
});
