import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";
import { ConfirmEmailForm } from "@/components/ConfirmEmailForm";
import { LinkOffIcon } from "@/components/Icons";
import { findValidEmailChange } from "@/lib/emailChange";

export default async function Page(props: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await props.searchParams;
  // a troca só acontece ao clicar no botão (e não ao abrir o link), para que leitores de e-mail que pré-visitam links não a confirmem
  const change = typeof token === "string" ? await findValidEmailChange(token) : undefined;
  return (
    <AuthShell>
      {token && change ? (
        <ConfirmEmailForm token={token} email={change.newEmail} />
      ) : (
        <section className="card flex flex-col items-center gap-3 !p-5 text-center">
          <span aria-hidden="true" className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-error-container text-error-on">
            <LinkOffIcon className="h-[22px] w-[22px]" />
          </span>
          <div className="space-y-1">
            <h1 className="section-title">Link inválido ou expirado</h1>
            <p className="text-body-sm text-ink-soft">Peça a troca de e-mail de novo no seu perfil.</p>
          </div>
          <Link href="/profile" className="btn-secondary btn-sm w-full">Ir para o perfil</Link>
        </section>
      )}
    </AuthShell>
  );
}
