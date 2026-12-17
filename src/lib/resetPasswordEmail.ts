// Modelo do e-mail de redefinição de senha.
import { emailLayout, greeting } from "./emailLayout";

export function resetPasswordEmail({ name, link, minutes, logoUrl }: { name: string; link: string; minutes: number; logoUrl: string }) {
  const hello = greeting(name);
  const html = emailLayout({
    title: "Redefinir sua senha",
    preheader: `Use o link para criar uma nova senha. Ele vale por ${minutes} minutos.`,
    hello,
    intro: "Recebemos um pedido para criar uma nova senha na sua conta do Gifty. Toque no botão abaixo para continuar.",
    button: "Criar nova senha",
    link,
    note: `Este link vale por <strong>${minutes} minutos</strong> e só pode ser usado uma vez. Se você pedir outro link, este deixa de funcionar.`,
    footer: "Não pediu para redefinir a senha? Ignore este e-mail: sua senha continua a mesma.",
    logoUrl,
  });
  const text = `${hello}\n\nRecebemos um pedido para criar uma nova senha na sua conta do Gifty. Acesse o link (válido por ${minutes} minutos, uso único):\n${link}\n\nSe você não pediu isso, ignore este e-mail: sua senha continua a mesma.\n\nGifty`;
  return { html, text };
}
