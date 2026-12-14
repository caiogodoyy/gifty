import Link from "next/link";
import { Logo } from "./Logo";
import { Avatar } from "./Avatar";

export function AppHeader({ name, emoji }: { name: string; emoji: string | null }) {
  return (
    <header className="sticky top-0 z-20 -mx-4 flex items-center justify-between bg-surface px-4 pb-3 pt-4">
      <Link href="/groups" className="inline-flex min-h-11 items-center rounded-sm"><Logo /></Link>
      <Link href="/profile" aria-label="Meu perfil" className="rounded-full"><Avatar name={name} emoji={emoji} size={44} /></Link>
    </header>
  );
}
