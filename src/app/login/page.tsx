import { AuthShell } from "@/components/AuthShell";
import { AuthForm } from "@/components/AuthForm";

export default async function Page(props: { searchParams: Promise<{ reset?: string }> }) {
  const searchParams = await props.searchParams;
  return (
    <AuthShell>
      <AuthForm mode="login" notice={searchParams.reset ? "Senha redefinida! Entre com a nova senha." : undefined} />
    </AuthShell>
  );
}
