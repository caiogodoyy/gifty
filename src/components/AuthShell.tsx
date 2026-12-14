import Link from "next/link";
import { Logo } from "./Logo";

/** Moldura das telas públicas: logo centralizada e conteúdo em coluna. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 px-4 py-6">
      <Link href="/" className="mx-auto inline-flex min-h-11 items-center rounded-sm"><Logo size="md" /></Link>
      {children}
    </main>
  );
}
