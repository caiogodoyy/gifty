import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";
import { LinkOffIcon } from "@/components/Icons";
import { ResetPasswordForm } from "@/components/ResetPasswordForm";
import { findValidReset } from "@/lib/passwordReset";

export default async function Page(props: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await props.searchParams;
  // só mostra o formulário se o link ainda vale; a action valida de novo no envio
  const valid = typeof token === "string" && Boolean(await findValidReset(token));
  return (
    <AuthShell>
      {token && valid ? (
        <ResetPasswordForm token={token} />
      ) : (
        <section className="card flex flex-col items-center gap-3 !p-5 text-center">
          <span aria-hidden="true" className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-error-container text-error-on">
            <LinkOffIcon className="h-[22px] w-[22px]" />
          </span>
          <div className="space-y-1">
            <h1 className="section-title">Link inválido ou expirado</h1>
            <p className="text-body-sm text-ink-soft">Solicite um novo link para continuar a redefinição.</p>
          </div>
          <Link href="/forgot-password" className="btn-secondary btn-sm w-full">Pedir novo link</Link>
          <Link href="/login" className="btn-link">Voltar ao login</Link>
        </section>
      )}
    </AuthShell>
  );
}
