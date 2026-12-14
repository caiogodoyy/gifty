import { AuthShell } from "@/components/AuthShell";
import { AuthForm } from "@/components/AuthForm";

export default function Page() {
  return (
    <AuthShell>
      <AuthForm mode="register" />
    </AuthShell>
  );
}
