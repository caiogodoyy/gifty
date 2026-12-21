import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { COOKIE_NAME, SESSION_SECONDS, signToken, verifyToken } from "./jwt";

export async function createSession(userId: string) {
  const [row] = await db.select({ version: users.sessionVersion }).from(users).where(eq(users.id, userId)).limit(1);
  const jar = await cookies();
  jar.set(COOKIE_NAME, await signToken(userId, row?.version ?? 0), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE_NAME);
}

export const getCurrentUser = cache(async () => {
  const session = await verifyToken((await cookies()).get(COOKIE_NAME)?.value);
  if (!session) return null;
  // sem passwordHash: o hash só sai do banco onde é preciso (passwordHashOf)
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      shirtSize: users.shirtSize,
      pantsSize: users.pantsSize,
      shoeSize: users.shoeSize,
      notes: users.notes,
      birthDate: users.birthDate,
      avatarEmoji: users.avatarEmoji,
      sessionVersion: users.sessionVersion,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);
  // sessão emitida antes de uma troca de senha/e-mail deixa de valer
  if (!user || user.sessionVersion !== session.version) return null;
  return user;
});

/** Hash bcrypt do usuário, para conferir a senha atual (não faz parte de getCurrentUser). */
export async function passwordHashOf(userId: string) {
  const [row] = await db.select({ hash: users.passwordHash }).from(users).where(eq(users.id, userId)).limit(1);
  return row?.hash ?? "";
}

export async function requireUser() {
  const user = await getCurrentUser();
  // não vai direto a /login: com o cookie ainda assinado o proxy devolveria para /groups (laço)
  if (!user) redirect("/session-expired");
  return user;
}
