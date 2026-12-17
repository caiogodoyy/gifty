import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, vi } from "vitest";

// Roda antes de cada arquivo de teste. Cada um usa um banco temporário próprio:
// as variáveis são sobrescritas para que os testes nunca alcancem o banco real.
const dir = mkdtempSync(join(tmpdir(), "gifty-test-"));
process.env.TURSO_DATABASE_URL = `file:${join(dir, "test.db")}`;
process.env.AUTH_SECRET = "segredo-somente-para-testes";
delete process.env.TURSO_AUTH_TOKEN;
delete process.env.SMTP_HOST;
afterAll(() => rmSync(dir, { recursive: true, force: true }));

// APIs que só existem dentro do Next
const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("server-only", () => ({}));
vi.mock("react", () => ({ cache: <T>(fn: T) => fn }));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-real-ip": "203.0.113.1" }),
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => jar.set(name, value),
    delete: (name: string) => jar.delete(name),
  }),
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
