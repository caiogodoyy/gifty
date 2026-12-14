import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { getCurrentUser } from "@/lib/auth";

export default async function Home() {
  if (await getCurrentUser()) redirect("/groups");
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-4 py-6 text-center">
      <h1><Logo size="stacked" /></h1>
      <p className="max-w-xs text-body-md text-ink-soft">
        Listas de presentes para família e amigos, com reservas secretas, para manter a surpresa.
      </p>
      <div className="flex gap-2 pt-1">
        <Link href="/register" className="btn btn-sm">Criar conta</Link>
        <Link href="/login" className="btn-secondary btn-sm">Entrar</Link>
      </div>
    </main>
  );
}
