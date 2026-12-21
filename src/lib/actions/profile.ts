"use server";

import bcrypt from "bcryptjs";
import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { emailChanges, users } from "@/db/schema";
import { createSession, passwordHashOf, requireUser } from "@/lib/auth";
import { clearFailures, isBlocked, recordFailure } from "@/lib/rateLimit";
import { EMAIL_RE, passwordValid } from "@/lib/validation";
import { birthDateValid } from "@/lib/birthday";
import { AVATAR_EMOJIS } from "@/lib/avatars";
import { hashToken, newResetToken } from "@/lib/resetToken";
import { appUrl, sendMail } from "@/lib/mail";
import { confirmEmailEmail } from "@/lib/confirmEmailEmail";
import type { FormState } from "./auth";

const EMAIL_CHANGE_MINUTES = 60;
const EMAIL_CHANGE_COOLDOWN_SECONDS = 60; // intervalo mínimo entre pedidos de confirmação

const PASSWORD_MAX_FAILURES = 5; // senhas atuais erradas por usuário na janela de 15 min
const TOO_MANY = "Muitas tentativas. Tente novamente em alguns minutos.";

/** Confere a senha atual com limite de tentativas (protege contra quem usa uma sessão alheia aberta). */
async function currentPasswordOk(userId: string, password: string) {
  const key = `password:user:${userId}`;
  if (await isBlocked(key, PASSWORD_MAX_FAILURES)) return "blocked" as const;
  if (await bcrypt.compare(password, await passwordHashOf(userId))) {
    await clearFailures(key);
    return "ok" as const;
  }
  await recordFailure(key);
  return "wrong" as const;
}

const field = (f: FormData, k: string, max: number) => {
  const v = f.get(k);
  return typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
};

export async function updateProfile(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  await db
    .update(users)
    .set({
      shirtSize: field(formData, "shirtSize", 10),
      pantsSize: field(formData, "pantsSize", 10),
      shoeSize: field(formData, "shoeSize", 10),
    })
    .where(eq(users.id, user.id));
  revalidatePath("/profile");
  return { error: undefined };
}


/** Troca o avatar por um emoji da lista fixa (vazio = inicial do nome). Nenhuma imagem é aceita. */
export async function setAvatarEmoji(emoji: string) {
  const user = await requireUser();
  const value = AVATAR_EMOJIS.includes(emoji) ? emoji : null;
  await db.update(users).set({ avatarEmoji: value }).where(eq(users.id, user.id));
  revalidatePath("/", "layout");
}

const text = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v : "";
};

/** Já existe um pedido de troca feito há menos de EMAIL_CHANGE_COOLDOWN_SECONDS? (o pedido é `expiresAt` menos a validade) */
async function recentEmailChange(userId: string) {
  const [last] = await db.select({ expiresAt: emailChanges.expiresAt }).from(emailChanges).where(eq(emailChanges.userId, userId)).limit(1);
  if (!last) return false;
  return Date.now() - (last.expiresAt.getTime() - EMAIL_CHANGE_MINUTES * 60_000) < EMAIL_CHANGE_COOLDOWN_SECONDS * 1000;
}

/** Nome e nascimento valem na hora; o e-mail novo só vale depois de confirmado pelo link enviado a ele. */
export async function updateAccount(_: FormState, formData: FormData): Promise<(FormState & { ok?: string }) | undefined> {
  const user = await requireUser();
  const name = text(formData, "name").trim();
  const email = text(formData, "email").trim().toLowerCase();
  const currentPassword = text(formData, "currentPassword");
  const birthDate = text(formData, "birthDate").trim();
  const notes = field(formData, "notes", 500);

  if (!birthDateValid(birthDate)) return { error: "Data de nascimento inválida." };
  if (name.length < 2) return { error: "Informe seu nome." };
  if (!EMAIL_RE.test(email)) return { error: "E-mail inválido." };

  const emailChanged = email !== user.email;
  if (emailChanged) {
    const check = await currentPasswordOk(user.id, currentPassword);
    if (check === "blocked") return { error: TOO_MANY };
    if (check === "wrong") return { error: "Para alterar o e-mail, informe sua senha atual corretamente." };
    const [taken] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (taken) return { error: "Este e-mail já está cadastrado." };
    if (await recentEmailChange(user.id)) return { error: "Aguarde 1 minuto para pedir outro link de confirmação." };
  }

  await db.update(users).set({ name, birthDate, notes }).where(eq(users.id, user.id));
  revalidatePath("/", "layout");
  if (!emailChanged) return { error: undefined };

  const token = newResetToken();
  await db.batch([
    db.delete(emailChanges).where(eq(emailChanges.userId, user.id)), // só o pedido mais recente vale
    db.insert(emailChanges).values({
      tokenHash: hashToken(token),
      userId: user.id,
      newEmail: email,
      expiresAt: new Date(Date.now() + EMAIL_CHANGE_MINUTES * 60_000),
    }),
  ]);
  const link = `${appUrl()}/confirm-email?token=${token}`;
  const mail = confirmEmailEmail({ name, link, minutes: EMAIL_CHANGE_MINUTES, logoUrl: `${appUrl()}/web-app-manifest-192x192.png` });
  await sendMail({ to: email, subject: "Confirme seu novo e-mail do Gifty", ...mail });
  return { ok: `Enviamos um link de confirmação para ${email}. Seu e-mail só muda depois que você confirmar.` };
}

export async function changePassword(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const currentPassword = text(formData, "currentPassword");
  const newPassword = text(formData, "newPassword");

  const check = await currentPasswordOk(user.id, currentPassword);
  if (check === "blocked") return { error: TOO_MANY };
  if (check === "wrong") return { error: "Senha atual incorreta." };
  if (!passwordValid(newPassword))
    return { error: "A nova senha precisa ter 8+ caracteres, letras, números e uma letra maiúscula." };

  await db
    .update(users)
    .set({ passwordHash: await bcrypt.hash(newPassword, 10), sessionVersion: sql`${users.sessionVersion} + 1` })
    .where(eq(users.id, user.id));
  await createSession(user.id); // mantém este aparelho logado; os demais caem
  return { error: undefined };
}
