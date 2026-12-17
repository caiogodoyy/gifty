import { PageBack } from "@/components/PageBack";
import { HelpCenter } from "@/components/HelpCenter";
import { SupportButton } from "@/components/SupportButton";
import { HelpIcon } from "@/components/Icons";

export default function HelpPage() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <PageBack href="/profile" label="Perfil" />
        <h1 className="page-title">Ajuda & Suporte</h1>
        <p className="text-body-md text-ink-soft">
          Encontre respostas rápidas sobre grupos, desejos e amigo secreto ou fale com a gente.
        </p>
      </div>

      <HelpCenter />

      <section aria-labelledby="support-title" className="flex flex-col gap-3 rounded-lg border border-outline bg-highlight p-5 shadow-card">
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white">
            <HelpIcon className="h-[22px] w-[22px]" />
          </span>
          <div className="space-y-1">
            <h2 id="support-title" className="text-title-md">Ainda precisa de ajuda?</h2>
            <p className="text-body-sm text-ink-soft">Envie sua dúvida ou sugestão para nossa equipe e respondemos por e-mail.</p>
          </div>
        </div>
        <SupportButton />
      </section>
    </>
  );
}
