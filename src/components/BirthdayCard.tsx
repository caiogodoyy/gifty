import Link from "next/link";
import { Avatar } from "./Avatar";

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "23 de dez" a partir de "AAAA-MM-DD" (o ano nunca aparece para os outros membros). */
export function birthdayLabel(birthDate: string) {
  const [, m, d] = birthDate.split("-").map(Number);
  return `${d} de ${MONTHS[m - 1]}`;
}

const CONFETTI =
  "radial-gradient(circle at 12% 22%,#f2c96b 0 3px,transparent 3.5px),radial-gradient(circle at 86% 18%,#d97757 0 3px,transparent 3.5px)," +
  "radial-gradient(circle at 78% 70%,#7d9a76 0 2.5px,transparent 3px),radial-gradient(circle at 20% 82%,#3d5a80 0 2.5px,transparent 3px)," +
  "radial-gradient(circle at 52% 10%,#d98fa0 0 2px,transparent 2.5px)";

/** Aviso de aniversário no topo do grupo: card horizontal com confete e chapéu de festa. */
export function BirthdayCard({
  name,
  emoji,
  days,
  date,
  href,
}: {
  name: string;
  emoji: string | null;
  days: number;
  /** "23 de dez" */
  date: string;
  href: string;
}) {
  const when = days === 0 ? "Hoje!" : days === 1 ? "Amanhã" : `Em ${days} dias`;
  const first = name.trim().split(/\s+/)[0];
  return (
    <li>
      <Link
        href={href}
        className="flex items-center gap-3.5 rounded-[18px] border border-[#f0dfa8] bg-highlight px-4 py-3.5 shadow-[0_4px_16px_-4px_rgba(185,134,42,0.25)]"
        style={{ backgroundImage: CONFETTI }}
      >
        <span className="relative mt-2 shrink-0">
          <svg aria-hidden width="26" height="26" viewBox="0 0 26 26" className="absolute -top-[21px] left-1/2 -ml-1.5 rotate-[14deg]">
            <path d="M13 2L22 22H4z" fill="#bf6244" />
            <path d="M8.5 12.5l9 4M6.5 17l12 4.5" stroke="#f2c96b" strokeWidth="2" />
            <circle cx="13" cy="2.5" r="2.5" fill="#f2c96b" />
          </svg>
          <span className="inline-flex rounded-full ring-[3px] ring-[#f2c96b]">
            <Avatar name={name} emoji={emoji} size={52} />
          </span>
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[11px] font-bold uppercase tracking-[0.5px] text-primary">{when}</span>
          <b className="truncate text-[15px] leading-5">{first} faz aniversário</b>
          <span className="text-[12px] text-ink-soft">{date}</span>
        </span>
        <span className="inline-flex min-h-8 shrink-0 items-center rounded-full bg-primary px-3 text-[12px] font-bold text-white">Ver lista</span>
      </Link>
    </li>
  );
}
