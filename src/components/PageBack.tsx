import Link from "next/link";
import { ArrowLeft } from "./Icons";

/** Link "voltar" discreto (sem fundo nem borda), com área de toque de 44px. */
export function PageBack({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={`Voltar para ${label}`}
      className="inline-flex min-h-11 max-w-full touch-manipulation items-center gap-1 self-start rounded-sm pr-2 text-label-md text-ink-soft transition hover:text-ink"
    >
      <ArrowLeft className="h-[18px] w-[18px] shrink-0" />
      <span className="truncate">{label}</span>
    </Link>
  );
}
