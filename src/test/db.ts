import { createRequire } from "node:module";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { createSession, destroySession } from "@/lib/auth";

const { generateSQLiteDrizzleJson, generateSQLiteMigration } = createRequire(import.meta.url)(
  "drizzle-kit/api",
) as typeof import("drizzle-kit/api");

export const PASSWORD = "Senha1234";

/** Cria as tabelas no banco temporário a partir do schema atual. */
export async function createTables() {
  const empty = await generateSQLiteDrizzleJson({});
  const current = await generateSQLiteDrizzleJson(schema);
  for (const statement of await generateSQLiteMigration(empty, current)) await db.run(sql.raw(statement));
}

export async function resetData() {
  await destroySession();
  const { loginAttempts, passwordResets, emailChanges, secretSanta, reservations, items, groupMembers, groups, users } = schema;
  for (const table of [loginAttempts, passwordResets, emailChanges, secretSanta, reservations, items, groupMembers, groups, users]) {
    await db.delete(table);
  }
}

export async function makeUser(id: string) {
  const passwordHash = await bcrypt.hash(PASSWORD, 4); // custo baixo só para os testes serem rápidos
  await db.insert(schema.users).values({ id, name: `Nome ${id}`, email: `${id}@teste.com`, passwordHash });
}

export async function makeGroup(id: string, ownerId: string, memberIds: string[] = []) {
  await db.insert(schema.groups).values({ id, name: id, inviteCode: `${id.toUpperCase()}-1000`, ownerId });
  for (const userId of [ownerId, ...memberIds]) await db.insert(schema.groupMembers).values({ groupId: id, userId });
}

export const loginAs = (userId: string) => createSession(userId);

export const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
};
