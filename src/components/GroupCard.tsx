import Link from "next/link";
import type { CardBackground } from "@/lib/appearance";
import { Avatar } from "./Avatar";

type Props = {
  href: string;
  name: string;
  /** "Criado por você" ou "Criado por Nome". */
  ownerLabel: string;
  /** Selo do canto (ex.: "Amigo secreto sorteado", "Aniversário do Bruno em 5 dias"). */
  badge?: string | null;
  members: { name: string; emoji: string | null }[];
  /** Contagens só com itens de OUTROS membros (nunca os do visitante). */
  stats: { members: number; available: number; mine: number };
  background: CardBackground;
  /** Botão "Personalizar" (cliente), sobreposto ao canto do card. */
  action?: React.ReactNode;
};

/** Parte colorida do card de grupo; também usada como prévia na folha "Personalizar". */
export function GroupCardTop({ name, ownerLabel, badge, members, background }: Omit<Props, "href" | "stats" | "action">) {
  const shown = members.slice(0, 4);
  const extra = members.length - shown.length;
  return (
    <div
      className="relative h-[132px] bg-cover bg-center"
      style={{ backgroundColor: background.hex, backgroundImage: background.kind === "cover" ? `url(${background.src})` : undefined }}
    >
      {background.kind === "cover" && (
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent from-30% to-[rgba(42,26,20,0.7)]" />
      )}
      {badge && (
        <span className="absolute left-3.5 top-3.5 max-w-[calc(100%-4.5rem)] truncate rounded-full bg-highlight px-3 py-1 text-[13px] font-bold leading-[18px] text-primary-on">
          {badge}
        </span>
      )}
      <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-2.5 text-white">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[22px] font-bold leading-7 tracking-[-0.3px]">{name}</span>
          <span className="text-[13px] font-semibold opacity-90">{ownerLabel}</span>
        </div>
        <div aria-hidden className="flex shrink-0 items-center">
          {shown.map((m, i) => (
            <span key={i} className={`inline-flex rounded-full ring-2 ring-white ${i > 0 ? "-ml-2" : ""}`}>
              <Avatar name={m.name} emoji={m.emoji} size={32} />
            </span>
          ))}
          {extra > 0 && (
            <span className="-ml-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white ring-2 ring-white">
              +{extra}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/** Card da tela Grupos: parte colorida (cor ou imagem escolhida pelo visitante) e a faixa de números. */
export function GroupCard({ href, stats, action, ...top }: Props) {
  const items: [number, string][] = [
    [stats.members, stats.members === 1 ? "membro" : "membros"],
    [stats.available, "para reservar"],
    [stats.mine, stats.mine === 1 ? "reserva sua" : "reservas suas"],
  ];
  return (
    <li className="relative">
      <Link href={href} className="block overflow-hidden rounded-xl bg-surface-card shadow-group transition active:scale-[.98]">
        <GroupCardTop {...top} />
        <div className="grid grid-cols-3 px-1.5 py-1.5">
          {items.map(([n, label], k) => (
            <span key={label} className={`flex flex-col items-center ${k ? "border-l border-outline" : ""}`}>
              <b className="text-[15px] leading-5">{n}</b>
              <span className="text-[11px] font-semibold leading-[14px] text-ink-soft">{label}</span>
            </span>
          ))}
        </div>
      </Link>
      {action && <div className="absolute right-3 top-3">{action}</div>}
    </li>
  );
}
