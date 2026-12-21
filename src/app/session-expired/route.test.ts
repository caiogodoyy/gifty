import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { COOKIE_NAME, signToken } from "@/lib/jwt";
import { createTables, loginAs, makeUser, resetData } from "@/test/db";
import { proxy } from "@/proxy";
import { GET } from "./route";

const location = (res: Response) => res.headers.get("location")?.replace("http://localhost", "") ?? null;

/** Segue o caminho do navegador: requireUser na página protegida e depois a rota de saída. */
async function followRequireUser() {
  const error = await requireUser().then(() => null, (e: Error) => e.message);
  expect(error).toBe("REDIRECT:/session-expired");
  return GET(new NextRequest("http://localhost/session-expired"));
}

/** O cookie que o navegador guardaria depois da resposta (vazio se foi apagado). */
function cookieAfter(res: Response) {
  const setCookie = res.headers.get("set-cookie") ?? "";
  expect(setCookie).toContain(`${COOKIE_NAME}=;`);
  return "";
}

async function proxyOn(path: string, token: string) {
  const headers = token ? { cookie: `${COOKIE_NAME}=${token}` } : undefined;
  return location(await proxy(new NextRequest(`http://localhost${path}`, { headers })));
}

describe("sessão inválida com JWT ainda assinado", () => {
  beforeAll(createTables);
  beforeEach(async () => {
    await resetData();
    await makeUser("ana");
  });

  it("sessão antiga (session_version mudou) apaga o cookie e para no /login", async () => {
    const token = await signToken("ana", 0);
    await loginAs("ana");
    await db.update(users).set({ sessionVersion: 1 }).where(eq(users.id, "ana")); // ex.: trocou a senha em outro aparelho

    // antes da correção: o proxy mandava /login para /groups e requireUser mandava de volta
    expect(await proxyOn("/login", token)).toBe("/groups");
    const res = await followRequireUser();
    expect(location(res)).toBe("/login");
    expect(await proxyOn("/login", cookieAfter(res))).toBeNull();
  });

  it("usuário que não existe mais também sai do laço", async () => {
    await loginAs("ana");
    await db.delete(users).where(eq(users.id, "ana"));
    const res = await followRequireUser();
    expect(location(res)).toBe("/login");
    expect(cookieAfter(res)).toBe("");
  });

  it("sessão válida não é derrubada pela rota", async () => {
    await loginAs("ana");
    const res = await GET(new NextRequest("http://localhost/session-expired"));
    expect(location(res)).toBe("/groups");
    expect(res.headers.get("set-cookie")).toBeNull();
  });
});
