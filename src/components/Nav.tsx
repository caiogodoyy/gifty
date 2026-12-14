"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GiftIcon, UserIcon, UsersIcon } from "./Icons";

const TABS = [
  { href: "/groups", label: "Grupos", Icon: UsersIcon },
  { href: "/wishlist", label: "Minha Lista", Icon: GiftIcon },
  { href: "/profile", label: "Perfil", Icon: UserIcon },
];

/** Barra de navegação inferior (estilo app mobile). */
export function BottomNav() {
  const path = usePathname();
  const isActive = (href: string) =>
    path === href || path.startsWith(href + "/") || (href === "/profile" && path.startsWith("/help"));
  return (
    <nav aria-label="Navegação principal" className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md border-t border-outline bg-surface-card">
      <ul className="grid grid-cols-3">
        {TABS.map(({ href, label, Icon }) => {
          const on = isActive(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={on ? "page" : undefined}
                className={`flex min-h-[60px] flex-col items-center justify-center gap-0.5 text-label-sm focus-visible:ring-inset ${on ? "text-primary-on" : "text-ink-soft"}`}
              >
                <Icon className={`h-[22px] w-[22px] ${on ? "fill-primary/25 text-primary" : ""}`} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Área fixa para botões flutuantes de ação, acima da barra inferior. */
export function FloatingBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[76px] z-20">
      <div className="mx-auto flex max-w-md justify-end gap-2 px-4">{children}</div>
    </div>
  );
}

/** Botão flutuante (ex.: "+ Desejo", "+ Criar grupo"); use dentro de `FloatingBar`. */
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
    <button type="button" onClick={onClick} className={`pointer-events-auto btn-sm ${variant === "primary" ? "btn" : "btn-secondary"}`}>
      {children}
    </button>
  );
}
