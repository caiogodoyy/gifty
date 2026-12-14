import Link from "next/link";
import { CakeIcon, PartyIcon } from "./Icons";

/** Aviso no topo do grupo: aniversário de um membro chegando (contagem em dias) ou hoje. */
export function BirthdayReminder({ name, days, href }: { name: string; days: number; href: string }) {
  const isToday = days === 0;
  const Icon = isToday ? PartyIcon : CakeIcon;
  return (
    <li className={`card flex items-center gap-3 border !p-3 ${isToday ? "border-primary/40 !bg-highlight" : "border-outline"}`}>
      <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${isToday ? "bg-primary text-white" : "bg-primary-container text-primary"}`}>
        <Icon className="h-[22px] w-[22px]" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <span className={`badge !py-0.5 ${isToday ? "!bg-primary !text-white" : "!bg-primary-container !text-primary-on"}`}>
          {isToday ? "Hoje!" : days === 1 ? "Falta 1 dia" : `Faltam ${days} dias`}
        </span>
        <p className="break-words text-label-md">
          Aniversário de {name}
          {isToday && "!"}
        </p>
      </div>
      <Link href={href} className={`btn-sm shrink-0 ${isToday ? "btn" : "btn-secondary !bg-surface-high"}`}>
        Ver lista
      </Link>
    </li>
  );
}
