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
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-cream-200 bg-white/95 backdrop-blur">
      <ul className="mx-auto flex max-w-md">
        {TABS.map(({ href, label, Icon }) => {
          const on = isActive(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={on ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2.5 text-xs ${on ? "text-terracotta-600" : "text-ink-soft"}`}
              >
                <Icon className="h-6 w-6" />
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
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-10">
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
  const colors =
    variant === "primary"
      ? "bg-terracotta-600 text-white hover:bg-terracotta-700"
      : "border border-terracotta-200 bg-white text-terracotta-700 hover:bg-terracotta-50";
  return (
    <button
      type="button"
      onClick={onClick}
      className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-full px-5 py-3 text-sm font-medium shadow-lg transition ${colors}`}
    >
      {children}
    </button>
  );
}
