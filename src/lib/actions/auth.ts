"use server";

import bcrypt from "bcryptjs";
import { eq, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { emailChanges, passwordResets, users } from "@/db/schema";
import { clearFailures, isBlocked, recordFailure } from "@/lib/rateLimit";
import { EMAIL_RE, passwordValid } from "@/lib/validation";
import { birthDateValid } from "@/lib/birthday";
import { createSession, destroySession } from "@/lib/auth";
import { findValidReset } from "@/lib/passwordReset";
import { findValidEmailChange } from "@/lib/emailChange";
import { hashToken, newResetToken } from "@/lib/resetToken";
import { appUrl, sendMail } from "@/lib/mail";
import { resetPasswordEmail } from "@/lib/resetPasswordEmail";

const RESET_MINUTES = 15;
const RESET_COOLDOWN_SECONDS = 60; // intervalo mínimo entre pedidos de link
// hash sem senha correspondente conhecida; precisa ter os 60 caracteres do bcrypt, senão a comparação retorna na hora
const FAKE_HASH = `$2a$10$${"invalid".repeat(7)}inva`;

const LOGIN_MAX_PER_EMAIL = 5; // falhas por e-mail na janela de 15 min
const LOGIN_MAX_PER_IP = 20; // falhas por IP na janela de 15 min
const TOO_MANY = "Muitas tentativas. Tente novamente em alguns minutos.";

async function clientIp() {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "desconhecido";
}

export type FormState = { error?: string; step?: 1 } | undefined; // step: etapa do cadastro onde está o erro

const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.trim() : "");

export async function register(_: FormState, formData: FormData): Promise<FormState> {
  const name = str(formData.get("name"));
  const email = str(formData.get("email")).toLowerCase();
  const password = typeof formData.get("password") === "string" ? (formData.get("password") as string) : "";

  const birthDate = str(formData.get("birthDate"));
  const [shirtSize, pantsSize, shoeSize] = ["shirtSize", "pantsSize", "shoeSize"].map((k) => str(formData.get(k)).slice(0, 10) || null);

  if (name.length < 2) return { error: "Informe seu nome.", step: 1 };
  if (!EMAIL_RE.test(email)) return { error: "E-mail inválido.", step: 1 };
  if (!passwordValid(password)) return { error: "A senha precisa ter 8+ caracteres, letras, números e uma letra maiúscula.", step: 1 };
  if (!birthDateValid(birthDate)) return { error: "Data de nascimento inválida." };

  const [existing] = await db.select({ id: users.id, name: users.name }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) return { error: "Este e-mail já está cadastrado.", step: 1 };

  const id = crypto.randomUUID();
  await db.insert(users).values({ id, name, email, birthDate, shirtSize, pantsSize, shoeSize, passwordHash: await bcrypt.hash(password, 10) });
  await createSession(id);
  redirect("/groups");
}

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const email = str(formData.get("email")).toLowerCase();
  const password = typeof formData.get("password") === "string" ? (formData.get("password") as string) : "";

  // o limite vale também para e-mails que não existem, então a resposta não revela quem tem conta
  const emailKey = `login:email:${email}`;
  const ipKey = `login:ip:${await clientIp()}`;
  if ((await isBlocked(emailKey, LOGIN_MAX_PER_EMAIL)) || (await isBlocked(ipKey, LOGIN_MAX_PER_IP))) return { error: TOO_MANY };

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  // compara sempre, para não vazar a existência do e-mail pelo tempo de resposta
  const hash = user?.passwordHash ?? FAKE_HASH;
  const ok = await bcrypt.compare(password, hash);
  if (!user || !ok) {
    await Promise.all([recordFailure(emailKey), recordFailure(ipKey)]);
    return { error: "E-mail ou senha incorretos." };
  }

  await clearFailures(emailKey);
  await createSession(user.id);
  redirect("/groups");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

/** Já existe um link pedido há menos de RESET_COOLDOWN_SECONDS? (o pedido é `expiresAt` menos a validade) */
async function recentReset(userId: string) {
  const [last] = await db.select({ expiresAt: passwordResets.expiresAt }).from(passwordResets).where(eq(passwordResets.userId, userId)).limit(1);
  if (!last) return false;
  const requestedAt = last.expiresAt.getTime() - RESET_MINUTES * 60_000;
  return Date.now() - requestedAt < RESET_COOLDOWN_SECONDS * 1000;
}

export async function forgotPassword(_: (FormState & { ok?: string }) | undefined, formData: FormData): Promise<FormState & { ok?: string }> {
  const email = str(formData.get("email")).toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "E-mail inválido." };

  const [user] = await db.select({ id: users.id, name: users.name }).from(users).where(eq(users.email, email)).limit(1);
  if (user && !(await recentReset(user.id))) {
    const token = newResetToken();
    await db.batch([
      db.delete(passwordResets).where(eq(passwordResets.userId, user.id)), // só o link mais recente vale
      db.insert(passwordResets).values({
        tokenHash: hashToken(token),
        userId: user.id,
        expiresAt: new Date(Date.now() + RESET_MINUTES * 60_000),
      }),
    ]);
    const link = `${appUrl()}/reset-password?token=${token}`;
    const { html, text } = resetPasswordEmail({ name: user.name, link, minutes: RESET_MINUTES, logoUrl: `${appUrl()}/web-app-manifest-192x192.png` });
    await sendMail({ to: email, subject: "Redefina sua senha do Gifty", html, text });
  }
  // mesma resposta exista o e-mail ou não, para não revelar quem tem conta
  return { ok: "Se esse e-mail estiver cadastrado, enviamos um link para redefinir a senha." };
}

export async function resetPassword(_: FormState, formData: FormData): Promise<FormState> {
  const token = str(formData.get("token"));
  const password = typeof formData.get("password") === "string" ? (formData.get("password") as string) : "";
  if (!passwordValid(password)) return { error: "A senha precisa ter 8+ caracteres, letras, números e uma letra maiúscula." };

  const reset = await findValidReset(token);
  if (!reset) return { error: "Link inválido ou expirado. Peça um novo." };

  await db.batch([
    // sessionVersion + 1: os logins já abertos (inclusive de quem roubou a senha) deixam de valer
    db.update(users).set({ passwordHash: await bcrypt.hash(password, 10), sessionVersion: sql`${users.sessionVersion} + 1` }).where(eq(users.id, reset.userId)),
    db.delete(passwordResets).where(eq(passwordResets.userId, reset.userId)),
  ]);
  redirect("/login?reset=1");
}

/** Confirma a troca de e-mail pelo link enviado ao endereço novo (não exige sessão: o token prova a posse). */
export async function confirmEmail(_: FormState & { ok?: string }, formData: FormData): Promise<FormState & { ok?: string }> {
  const change = await findValidEmailChange(str(formData.get("token")));
  if (!change) return { error: "Link inválido ou expirado. Peça a troca de novo no seu perfil." };

  const [taken] = await db.select({ id: users.id }).from(users).where(eq(users.email, change.newEmail)).limit(1);
  if (taken && taken.id !== change.userId) {
    await db.delete(emailChanges).where(eq(emailChanges.userId, change.userId));
    return { error: "Este e-mail já foi cadastrado por outra conta." };
  }
  await db.batch([
    db.update(users).set({ email: change.newEmail, sessionVersion: sql`${users.sessionVersion} + 1` }).where(eq(users.id, change.userId)),
    db.delete(emailChanges).where(eq(emailChanges.userId, change.userId)),
  ]);
  return { ok: "E-mail confirmado! Use o novo endereço para entrar." };
}
