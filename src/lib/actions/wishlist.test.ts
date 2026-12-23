import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/db";
import { items, reservations } from "@/db/schema";
import { createTables, form, loginAs, makeGroup, makeUser, resetData } from "@/test/db";
import { addItem, cancelReservation, deleteItem, reserveItem, updateItem } from "./wishlist";

const allItems = () => db.select().from(items);
const allReservations = () => db.select().from(reservations);

async function itemOfAna() {
  await loginAs("ana");
  await addItem(form({ name: "Livro" }));
  const [item] = await allItems();
  return item.id;
}

beforeAll(createTables);
beforeEach(async () => {
  await resetData();
  for (const id of ["ana", "bia", "caio", "fora"]) await makeUser(id);
  await makeGroup("familia", "caio", ["ana", "bia"]);
});

describe("itens da lista", () => {
  it("exige login", async () => {
    await expect(addItem(form({ name: "Livro" }))).rejects.toThrow("REDIRECT:/session-expired");
  });

  it("completa o protocolo dos links e limita o tamanho dos campos", async () => {
    await loginAs("ana");
    await addItem(form({ name: "x".repeat(200), url: "loja.com/p", image: "http://img.com/a.png" }));
    const [item] = await allItems();
    expect(item.name).toHaveLength(70);
    expect(item.url).toBe("https://loja.com/p");
    expect(item.imageUrl).toBe("http://img.com/a.png");
  });

  it("descarta links inválidos e ignora item sem nome", async () => {
    await loginAs("ana");
    await addItem(form({ name: "  " }));
    await addItem(form({ name: "Livro", url: "http://", image: "http://" }));
    const list = await allItems();
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ url: null, imageUrl: null });
  });

  it("salva o valor em centavos e limpa quando o campo fica vazio", async () => {
    await loginAs("ana");
    await addItem(form({ name: "Livro", price: "R$ 1.089,90" }));
    const [item] = await allItems();
    expect(item.priceCents).toBe(108990);
    await updateItem(item.id, form({ name: "Livro", price: "" }));
    expect((await allItems())[0].priceCents).toBeNull();
  });

  it("só o dono edita ou apaga, e apagar remove a reserva", async () => {
    const id = await itemOfAna();
    await loginAs("bia");
    await reserveItem(id, undefined);
    await updateItem(id, form({ name: "Invadido" }));
    await deleteItem(id);
    expect((await allItems())[0].name).toBe("Livro");
    expect(await allReservations()).toHaveLength(1);

    await loginAs("ana");
    await updateItem(id, form({ name: "" }));
    await updateItem(id, form({ name: "Livro novo" }));
    expect((await allItems())[0].name).toBe("Livro novo");
    await deleteItem(id);
    expect(await allItems()).toHaveLength(0);
    expect(await allReservations()).toHaveLength(0);
  });
});

describe("reserva secreta", () => {
  it("não permite reservar o próprio item nem item de quem não é do grupo", async () => {
    const id = await itemOfAna();
    await reserveItem(id, undefined);
    await loginAs("fora");
    await reserveItem(id, undefined);
    await reserveItem("inexistente", undefined);
    expect(await allReservations()).toHaveLength(0);
  });

  it("mantém só a primeira reserva do item", async () => {
    const id = await itemOfAna();
    await loginAs("bia");
    await reserveItem(id, undefined);
    await loginAs("caio");
    expect(await reserveItem(id, undefined)).toEqual({ error: "Este item já foi reservado por outra pessoa." });
    expect(await allReservations()).toMatchObject([{ itemId: id, reservedBy: "bia" }]);
  });

  it("não deixa terceiros, o dono do item nem o criador do grupo cancelarem", async () => {
    const id = await itemOfAna();
    await loginAs("bia");
    await reserveItem(id, undefined);
    for (const intruder of ["ana", "caio", "fora"]) {
      await loginAs(intruder);
      await cancelReservation(id);
    }
    expect(await allReservations()).toHaveLength(1);
  });

  it("permite o cancelamento por quem reservou", async () => {
    const id = await itemOfAna();
    await loginAs("bia");
    await reserveItem(id, undefined);
    await cancelReservation(id);
    await cancelReservation(id); // sem reserva: nada acontece
    expect(await allReservations()).toHaveLength(0);
  });
});
