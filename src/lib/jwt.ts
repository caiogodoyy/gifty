import { SignJWT, jwtVerify } from "jose";

export const COOKIE_NAME = "gifty_session";
export const SESSION_SECONDS = 60 * 60 * 24 * 30;

function key() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) throw new Error("AUTH_SECRET ausente ou curto demais (min. 16 chars).");
  return new TextEncoder().encode(secret);
}

export async function signToken(userId: string, version = 0) {
  return new SignJWT({ sv: version })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(key());
}

/** Confere a assinatura e devolve o usuário e a versão da sessão (`sv`; tokens antigos sem ela valem 0). */
export async function verifyToken(token: string | undefined): Promise<{ userId: string; version: number } | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (!payload.sub) return null;
    return { userId: payload.sub, version: typeof payload.sv === "number" ? payload.sv : 0 };
  } catch {
    return null;
  }
}
