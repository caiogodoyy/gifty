import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { COOKIE_NAME } from "@/lib/jwt";

// Destino de requireUser quando o cookie não leva a uma sessão válida (usuário apagado ou
// session_version mudou). O proxy só confere a assinatura do JWT e mandaria /login de volta
// para /groups; apagando o cookie aqui o laço acaba. Server Components não gravam cookies,
// por isso é um route handler. Só apaga se a sessão de fato não vale: não serve para
// derrubar a sessão de alguém por um link.
export async function GET(req: NextRequest) {
  if (await getCurrentUser()) return NextResponse.redirect(new URL("/groups", req.url));
  const res = NextResponse.redirect(new URL("/login", req.url));
  res.cookies.delete(COOKIE_NAME);
  return res;
}
