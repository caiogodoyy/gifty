import { describe, expect, it } from "vitest";
import { resetPasswordEmail } from "./resetPasswordEmail";

describe("e-mail de redefinição", () => {
  it("inclui saudação, link e validade em HTML e texto", () => {
    const { html, text } = resetPasswordEmail({ name: "Ana Souza", link: "http://x/reset-password?token=abc", minutes: 15, logoUrl: "http://x/logo.png" });
    expect(html).toContain("Olá, Ana!");
    expect(html).toContain('href="http://x/reset-password?token=abc"');
    expect(html).toContain("15 minutos");
    expect(html).toContain('<img src="http://x/logo.png"');
    expect(text).toContain("http://x/reset-password?token=abc");
  });

  it("escapa o nome para não injetar HTML", () => {
    const { html } = resetPasswordEmail({ name: "<script>x</script>", link: "http://x", minutes: 15, logoUrl: "http://x/logo.png" });
    expect(html).not.toContain("<script>");
  });
});
