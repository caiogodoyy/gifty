"use server";

import { requireUser } from "@/lib/auth";
import { esc } from "@/lib/emailLayout";
import { sendMail } from "@/lib/mail";
import { isBlocked, recordFailure } from "@/lib/rateLimit";
import type { FormState } from "./auth";

const MAX_MESSAGES = 5; // mensagens por usuário na janela de 15 min
const text = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v.trim() : "";
};

/** Envia a dúvida do usuário logado por e-mail à equipe (SUPPORT_EMAIL); a resposta vai para o e-mail dele. */
export async function sendSupportMessage(_: FormState & { ok?: string }, formData: FormData): Promise<FormState & { ok?: string }> {
  const user = await requireUser();
  const subject = text(formData, "subject").replace(/\s+/g, " ").slice(0, 100); // sem quebras de linha no assunto
  const message = text(formData, "message").slice(0, 2000);
  if (!subject) return { error: "Informe o assunto." };
  if (!message) return { error: "Escreva sua mensagem." };

  const to = process.env.SUPPORT_EMAIL ?? process.env.EMAIL_FROM ?? process.env.SMTP_USER;
  if (!to && process.env.NODE_ENV === "production") return { error: "O suporte está indisponível no momento." };

  // reaproveita o contador de tentativas: cada envio conta, para ninguém lotar a caixa da equipe
  const key = `support:user:${user.id}`;
  if (await isBlocked(key, MAX_MESSAGES)) return { error: "Você enviou muitas mensagens. Tente novamente em alguns minutos." };

  try {
    await sendMail({
      to: to ?? "suporte@gifty.local",
      replyTo: user.email,
      subject: `[Gifty] ${subject}`,
      text: `De: ${user.name} <${user.email}>\n\n${message}`,
      html: `<p><strong>De:</strong> ${esc(user.name)} &lt;${esc(user.email)}&gt;</p><p style="white-space:pre-wrap">${esc(message)}</p>`,
    });
  } catch {
    return { error: "Não foi possível enviar agora. Tente novamente em instantes." };
  }
  await recordFailure(key);
  return { ok: "Mensagem enviada! Respondemos por e-mail." };
}
