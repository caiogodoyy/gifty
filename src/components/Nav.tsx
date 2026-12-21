"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GiftIcon, UserIcon, UsersIcon } from "./Icons";

const TABS = [
  { href: "/groups", label: "Grupos", Icon: UsersIcon },
  { href: "/wishlist", label: "Minha Lista", Icon: GiftIcon },
  { href: "/profile", label: "Perfil", Icon: UserIcon },
];

/**
 * Barra de navegação inferior: pílula escura flutuante. A aba ativa ganha fundo terracota
 * e rótulo (com animação); as outras mostram só o ícone (com `aria-label`).
 */
export function BottomNav() {
  const path = usePathname();
  const isActive = (href: string) =>
    path === href || path.startsWith(href + "/") || (href === "/profile" && path.startsWith("/help"));
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-30 px-5 pb-[max(20px,env(safe-area-inset-bottom))]"
    >
      <ul className="mx-auto flex h-16 max-w-[calc(28rem-2.5rem)] items-center justify-around rounded-full bg-ink px-2 shadow-nav">
        {TABS.map(({ href, label, Icon }) => {
          const on = isActive(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={on ? "page" : undefined}
                aria-label={on ? undefined : label}
                className={`flex h-11 min-w-[44px] items-center justify-center rounded-full text-label-md transition-all duration-300 ease-out motion-reduce:transition-none focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${
                  on ? "bg-primary px-4 text-white" : "px-3 text-surface-high"
                }`}
              >
                <Icon className="h-[22px] w-[22px]" />
                {/* sempre montado, para o rótulo abrir e fechar com animação */}
                <span
                  className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-out motion-reduce:transition-none ${
                    on ? "ml-1.5 max-w-[8rem] opacity-100" : "max-w-0 opacity-0"
                  }`}
                >
                  {label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Botões fixos no canto inferior direito, acima da barra inferior; ficam parados durante a rolagem. */
export function FloatingBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(max(20px,env(safe-area-inset-bottom))+76px)] z-20">
      <div className="mx-auto flex max-w-md justify-end gap-2 px-4">{children}</div>
    </div>
  );
}

/** Botão flutuante (ex.: "+ Novo desejo", "+ Criar grupo"); use dentro de `FloatingBar`. */
export function FloatingButton({
  onClick,
  variant = "primary",
  children,
}: {
  onClick: () => void;
  variant?: "primary" | "secondary";
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`pointer-events-auto btn-sm ${variant === "primary" ? "btn !shadow-floating" : "btn-secondary !shadow-modal"}`}
    >
      {children}
    </button>
  );
}
