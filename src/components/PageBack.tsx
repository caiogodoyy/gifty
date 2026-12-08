import Link from "next/link";
import { ChevronLeft } from "./Icons";

/** Link "voltar" discreto (sem fundo nem borda), com área de toque de 44px. */
export function PageBack({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={`Voltar para ${label}`}
      className="-ml-2 inline-flex h-11 max-w-full touch-manipulation items-center gap-1 rounded-full pl-1 pr-3 text-sm text-ink-soft transition hover:text-ink active:bg-cream-100"
    >
      <ChevronLeft className="h-5 w-5 shrink-0" />
      <span className="truncate">{label}</span>
    </Link>
  );
}
