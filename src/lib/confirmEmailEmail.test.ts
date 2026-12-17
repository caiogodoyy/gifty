import { describe, expect, it } from "vitest";
import { confirmEmailEmail } from "./confirmEmailEmail";

describe("e-mail de confirmação de troca de e-mail", () => {
  it("inclui saudação, link, validade e logo em HTML e texto", () => {
    const { html, text } = confirmEmailEmail({ name: "Ana Souza", link: "http://x/confirm-email?token=abc", minutes: 60, logoUrl: "http://x/logo.png" });
    expect(html).toContain("Olá, Ana!");
    expect(html).toContain('href="http://x/confirm-email?token=abc"');
    expect(html).toContain("60 minutos");
    expect(html).toContain('<img src="http://x/logo.png"');
    expect(text).toContain("http://x/confirm-email?token=abc");
  });

  it("escapa o nome para não injetar HTML", () => {
    const { html } = confirmEmailEmail({ name: "<script>x</script>", link: "http://x", minutes: 60, logoUrl: "http://x/logo.png" });
    expect(html).not.toContain("<script>");
  });
});
