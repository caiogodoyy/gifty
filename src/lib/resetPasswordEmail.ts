// Modelo do e-mail de redefinição de senha. HTML com tabelas e estilos inline,
// para funcionar nos clientes de e-mail (Gmail, Outlook etc.).
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function resetPasswordEmail({ name, link, minutes, logoUrl }: { name: string; link: string; minutes: number; logoUrl: string }) {
  const first = esc(name.trim().split(/\s+/)[0] || "");
  const hello = first ? `Olá, ${first}!` : "Olá!";
  const url = esc(link);
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Redefinição de senha</title></head>
<body style="margin:0;padding:0;background:#f8f4ee;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Use o link para criar uma nova senha. Ele vale por ${minutes} minutos.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f4ee;padding:32px 16px;">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">
    <tr><td align="center" style="padding:0 0 12px;"><img src="${esc(logoUrl)}" width="72" height="72" alt="Gifty" style="display:block;border:0;width:72px;height:72px;font-family:${font};font-size:26px;font-weight:700;color:#bf6244;"></td></tr>
    <tr><td style="background:#ffffff;border-radius:16px;padding:36px 28px;font-family:${font};color:#4a2c22;">
      <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#4a2c22;">Redefinir sua senha</h1>
      <p style="margin:0 0 12px;font-size:16px;line-height:1.6;">${hello}</p>
      <p style="margin:0 0 28px;font-size:16px;line-height:1.6;color:#7a665e;">Recebemos um pedido para criar uma nova senha na sua conta do Gifty. Toque no botão abaixo para continuar.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto 28px;">
        <tr><td align="center" bgcolor="#bf6244" style="border-radius:12px;">
          <a href="${url}" style="display:inline-block;padding:14px 32px;font-family:${font};font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:12px;">Criar nova senha</a>
        </td></tr>
      </table>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#7a665e;">Este link vale por <strong>${minutes} minutos</strong> e só pode ser usado uma vez. Se você pedir outro link, este deixa de funcionar.</p>
      <hr style="border:none;border-top:1px solid #eee5dc;margin:0 0 20px;">
      <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#7a665e;">Se o botão não funcionar, copie e cole este endereço no navegador:</p>
      <p style="margin:0;font-size:13px;line-height:1.5;word-break:break-all;"><a href="${url}" style="color:#bf6244;">${url}</a></p>
    </td></tr>
    <tr><td align="center" style="padding:20px 12px 0;font-family:${font};font-size:12px;line-height:1.6;color:#7a665e;">
      Não pediu para redefinir a senha? Ignore este e-mail: sua senha continua a mesma.<br>Gifty · Listas de presentes com reserva secreta
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;

  const text = `${hello}\n\nRecebemos um pedido para criar uma nova senha na sua conta do Gifty. Acesse o link (válido por ${minutes} minutos, uso único):\n${link}\n\nSe você não pediu isso, ignore este e-mail: sua senha continua a mesma.\n\nGifty`;
  return { html, text };
}
