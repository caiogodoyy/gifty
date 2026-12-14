"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { passwordResets, users } from "@/db/schema";
import { EMAIL_RE, passwordValid } from "@/lib/validation";
import { birthDateValid } from "@/lib/birthday";
import { createSession, destroySession } from "@/lib/auth";
import { findValidReset } from "@/lib/passwordReset";
import { hashToken, newResetToken } from "@/lib/resetToken";
import { appUrl, sendMail } from "@/lib/mail";

const RESET_MINUTES = 15;
// hash sem senha correspondente conhecida; precisa ter os 60 caracteres do bcrypt, senão a comparação retorna na hora
const FAKE_HASH = `$2a$10$${"invalid".repeat(7)}inva`;

export type FormState = { error?: string; step?: 1 } | undefined; // step: etapa do cadastro onde está o erro

const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.trim() : "");

export async function register(_: FormState, formData: FormData): Promise<FormState> {
  const name = str(formData.get("name"));
  const email = str(formData.get("email")).toLowerCase();
  const password = typeof formData.get("password") === "string" ? (formData.get("password") as string) : "";

  const birthDate = str(formData.get("birthDate"));
  const [shirtSize, pantsSize, shoeSize] = ["shirtSize", "pantsSize", "shoeSize"].map((k) => str(formData.get(k)).slice(0, 10));

  if (name.length < 2) return { error: "Informe seu nome.", step: 1 };
  if (!EMAIL_RE.test(email)) return { error: "E-mail inválido.", step: 1 };
  if (!passwordValid(password)) return { error: "A senha precisa ter 8+ caracteres, letras, números e uma letra maiúscula.", step: 1 };
  if (!birthDateValid(birthDate)) return { error: "Data de nascimento inválida." };
  if (!shirtSize || !pantsSize || !shoeSize) return { error: "Informe todos os tamanhos." };

  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) return { error: "Este e-mail já está cadastrado.", step: 1 };

  const id = crypto.randomUUID();
  await db.insert(users).values({ id, name, email, birthDate, shirtSize, pantsSize, shoeSize, passwordHash: await bcrypt.hash(password, 10) });
  await createSession(id);
  redirect("/groups");
}

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const email = str(formData.get("email")).toLowerCase();
  const password = typeof formData.get("password") === "string" ? (formData.get("password") as string) : "";

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  // compara sempre, para não vazar a existência do e-mail pelo tempo de resposta
  const hash = user?.passwordHash ?? FAKE_HASH;
  const ok = await bcrypt.compare(password, hash);
  if (!user || !ok) return { error: "E-mail ou senha incorretos." };

  await createSession(user.id);
  redirect("/groups");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

export async function forgotPassword(_: (FormState & { ok?: string }) | undefined, formData: FormData): Promise<FormState & { ok?: string }> {
  const email = str(formData.get("email")).toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "E-mail inválido." };

  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (user) {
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
    await sendMail({
      to: email,
      subject: "Gifty: redefinição de senha",
      text: `Para criar uma nova senha, acesse o link (válido por ${RESET_MINUTES} minutos):\n${link}\n\nSe você não pediu isso, ignore este e-mail.`,
      html: `<p>Para criar uma nova senha, <a href="${link}">clique aqui</a> (válido por ${RESET_MINUTES} minutos).</p><p>Se você não pediu isso, ignore este e-mail.</p>`,
    });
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
    db.update(users).set({ passwordHash: await bcrypt.hash(password, 10) }).where(eq(users.id, reset.userId)),
    db.delete(passwordResets).where(eq(passwordResets.userId, reset.userId)),
  ]);
  redirect("/login?reset=1");
}
