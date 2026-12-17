// Estrutura comum dos e-mails: HTML com tabelas e estilos inline, para funcionar
// nos clientes de e-mail (Gmail, Outlook etc.).
export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

type Layout = {
  title: string;
  preheader: string;
  hello: string;
  intro: string; // HTML já escapado
  button: string;
  link: string;
  note: string; // HTML já escapado
  footer: string;
  logoUrl: string;
};

export function emailLayout(o: Layout) {
  const url = esc(o.link);
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(o.title)}</title></head>
<body style="margin:0;padding:0;background:#f8f4ee;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(o.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f4ee;padding:32px 16px;">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">
    <tr><td align="center" style="padding:0 0 12px;"><img src="${esc(o.logoUrl)}" width="72" height="72" alt="Gifty" style="display:block;border:0;width:72px;height:72px;font-family:${font};font-size:26px;font-weight:700;color:#bf6244;"></td></tr>
    <tr><td style="background:#ffffff;border-radius:16px;padding:36px 28px;font-family:${font};color:#4a2c22;">
      <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#4a2c22;">${esc(o.title)}</h1>
      <p style="margin:0 0 12px;font-size:16px;line-height:1.6;">${o.hello}</p>
      <p style="margin:0 0 28px;font-size:16px;line-height:1.6;color:#7a665e;">${o.intro}</p>
      <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto 28px;">
        <tr><td align="center" bgcolor="#bf6244" style="border-radius:12px;">
          <a href="${url}" style="display:inline-block;padding:14px 32px;font-family:${font};font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:12px;">${esc(o.button)}</a>
        </td></tr>
      </table>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#7a665e;">${o.note}</p>
      <hr style="border:none;border-top:1px solid #eee5dc;margin:0 0 20px;">
      <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#7a665e;">Se o botão não funcionar, copie e cole este endereço no navegador:</p>
      <p style="margin:0;font-size:13px;line-height:1.5;word-break:break-all;"><a href="${url}" style="color:#bf6244;">${url}</a></p>
    </td></tr>
    <tr><td align="center" style="padding:20px 12px 0;font-family:${font};font-size:12px;line-height:1.6;color:#7a665e;">
      ${esc(o.footer)}<br>Gifty · Listas de presentes com reserva secreta
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

/** "Olá, Ana!" (só o primeiro nome, já escapado). */
export function greeting(name: string) {
  const first = esc(name.trim().split(/\s+/)[0] || "");
  return first ? `Olá, ${first}!` : "Olá!";
}
