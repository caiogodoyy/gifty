import { beforeAll, describe, expect, it } from "vitest";
import { createTables, makeGroup, makeUser } from "@/test/db";
import { groupIdsOf, sharedGroupIds, sharesGroup } from "./access";

beforeAll(async () => {
  await createTables();
  for (const id of ["dono", "membro", "fora"]) await makeUser(id);
  await makeGroup("familia", "dono", ["membro"]);
});

describe("controle de acesso", () => {
  it("lista os grupos do usuário", async () => {
    expect(await groupIdsOf("membro")).toEqual(["familia"]);
    expect(await groupIdsOf("fora")).toEqual([]);
  });

  it("só reconhece grupo em comum entre quem participa dele", async () => {
    expect(await sharedGroupIds("dono", "membro")).toEqual(["familia"]);
    expect(await sharesGroup("fora", "membro")).toBe(false);
    expect(await sharesGroup("membro", "fora")).toBe(false);
  });
});
