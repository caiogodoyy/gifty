import { PageBack } from "@/components/PageBack";
import { CheckCircleIcon, ChevronDown, EyeOffIcon } from "@/components/Icons";

const WHY = [
  {
    title: "Reservas secretas",
    text: "Quem vai ganhar o presente nunca vê o que foi reservado.",
    Icon: EyeOffIcon,
    color: "border border-outline bg-highlight",
  },
  {
    title: "Sem presentes repetidos",
    text: "Os outros membros do grupo veem quando um item já foi reservado.",
    Icon: CheckCircleIcon,
    color: "bg-secondary-container text-secondary-on",
  },
];

const STEPS = [
  "Crie um grupo ou entre usando o código de convite.",
  "Adicione seus desejos e informe seus tamanhos no perfil.",
  "Abra a lista de um membro e toque em Reservar.",
  "Se o grupo fizer amigo secreto, confira seu par no botão do grupo.",
];

const FAQ = [
  ["A pessoa vê quem reservou o presente?", "Não. Na tela Minha Lista nunca aparece nenhuma informação sobre reservas. Apenas os outros participantes do grupo veem que o item foi reservado."],
  ["Quantos grupos posso participar?", "Você pode participar de até 3 grupos ao mesmo tempo. Sua lista de desejos fica disponível em todos eles."],
  ["Quem vê os pares do amigo secreto?", "Ninguém vê os pares dos outros, nem mesmo quem criou o grupo. Cada participante vê apenas quem deve presentear."],
  ["Posso cancelar uma reserva?", "Sim, mas só quem reservou pode cancelar."],
  ["Esqueci minha senha.", "Na tela de login, use “Esqueceu a senha?” para receber um link de redefinição por e-mail."],
];

export default function HelpPage() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <PageBack href="/profile" label="Perfil" />
        <h1 className="page-title">Ajuda & Suporte</h1>
      </div>

      <section className="card flex flex-col gap-2 !p-5">
        <h2 className="section-title">O que é o Gifty?</h2>
        <p className="text-body-md text-ink-soft">
          O Gifty é um espaço simples para organizar listas de presentes entre família e amigos, evitando presentes
          repetidos e mantendo a surpresa intacta.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="section-title">Por que usar?</h2>
        <ul className="space-y-2">
          {WHY.map(({ title, text, Icon, color }) => (
            <li key={title} className="card flex items-start gap-3">
              <span aria-hidden="true" className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${color}`}>
                <Icon className="h-5 w-5" />
              </span>
              <div className="space-y-1">
                <h3 className="text-title-md">{title}</h3>
                <p className="text-body-sm text-ink-soft">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card flex flex-col gap-3 !p-5">
        <h2 className="section-title">Como usar</h2>
        <ol className="space-y-3">
          {STEPS.map((step, i) => (
            <li key={step} className="flex items-start gap-3">
              <span aria-hidden="true" className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-label-sm tabular-nums text-white">
                {i + 1}
              </span>
              <p className="pt-0.5 text-body-md">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="section-title">Perguntas frequentes</h2>
        <div className="space-y-2">
          {FAQ.map(([q, a]) => (
            <details key={q} className="card group !p-0">
              <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-4 py-3 text-title-md [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown className="h-[22px] w-[22px] shrink-0 text-ink-soft transition-transform group-open:rotate-180" />
              </summary>
              <p className="px-4 pb-4 text-body-sm text-ink-soft">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
