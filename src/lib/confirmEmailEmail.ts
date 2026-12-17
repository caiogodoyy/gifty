// Modelo do e-mail de confirmação de troca de e-mail (enviado ao endereço novo).
import { emailLayout, greeting } from "./emailLayout";

export function confirmEmailEmail({ name, link, minutes, logoUrl }: { name: string; link: string; minutes: number; logoUrl: string }) {
  const hello = greeting(name);
  const html = emailLayout({
    title: "Confirmar novo e-mail",
    preheader: `Confirme este endereço para usá-lo na sua conta do Gifty. O link vale por ${minutes} minutos.`,
    hello,
    intro: "Alguém pediu para usar este endereço como o e-mail da conta do Gifty. Toque no botão abaixo para confirmar a troca.",
    button: "Confirmar e-mail",
    link,
    note: `Este link vale por <strong>${minutes} minutos</strong> e só pode ser usado uma vez. Até a confirmação, o e-mail da conta continua o mesmo.`,
    footer: "Não foi você? Ignore este e-mail: nada será alterado.",
    logoUrl,
  });
  const text = `${hello}\n\nAlguém pediu para usar este endereço como o e-mail da conta do Gifty. Para confirmar a troca, acesse o link (válido por ${minutes} minutos, uso único):\n${link}\n\nSe não foi você, ignore este e-mail: nada será alterado.\n\nGifty`;
  return { html, text };
}
