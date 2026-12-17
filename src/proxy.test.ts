import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { COOKIE_NAME, signToken, verifyToken } from "@/lib/jwt";
import { proxy } from "./proxy";

async function visit(path: string, token?: string) {
  const headers = token ? { cookie: `${COOKIE_NAME}=${token}` } : undefined;
  const response = await proxy(new NextRequest(`http://localhost${path}`, { headers }));
  return response.headers.get("location")?.replace("http://localhost", "") ?? null;
}

describe("proxy", () => {
  it("manda visitante para o login nas páginas protegidas", async () => {
    expect(await visit("/groups")).toBe("/login");
    expect(await visit("/wishlist", "token-falso")).toBe("/login");
  });

  it("libera as páginas públicas", async () => {
    for (const path of ["/login", "/register", "/forgot-password", "/reset-password"]) {
      expect(await visit(path)).toBeNull();
    }
  });

  it("redireciona quem já está logado para fora do login", async () => {
    const token = await signToken("ana");
    expect(await visit("/login", token)).toBe("/groups");
    expect(await visit("/profile", token)).toBeNull();
    expect(await verifyToken(token)).toEqual({ userId: "ana", version: 0 });
  });
});
