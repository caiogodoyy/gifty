import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/db";
import { passwordResets } from "@/db/schema";
import { createTables, makeUser, resetData } from "@/test/db";
import { findValidReset } from "./passwordReset";
import { hashToken } from "./resetToken";

beforeAll(createTables);
beforeEach(async () => {
  await resetData();
  await makeUser("ana");
});

const insert = (token: string, minutes: number) =>
  db.insert(passwordResets).values({ tokenHash: hashToken(token), userId: "ana", expiresAt: new Date(Date.now() + minutes * 60_000) });

describe("validade do link de redefinição", () => {
  it("aceita um token dentro do prazo", async () => {
    await insert("valido", 10);
    expect(await findValidReset("valido")).toMatchObject({ userId: "ana" });
  });

  it("recusa token vencido ou desconhecido", async () => {
    await insert("vencido", -1);
    expect(await findValidReset("vencido")).toBeUndefined();
    expect(await findValidReset("inexistente")).toBeUndefined();
  });
});
