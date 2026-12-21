import Link from "next/link";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Avatar } from "@/components/Avatar";
import { EditProfileButton, MeasuresRow } from "@/components/ProfileSections";
import { ChevronRight, GiftIcon, HelpIcon } from "@/components/Icons";
import { requireUser } from "@/lib/auth";
import { logout } from "@/lib/actions/auth";

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <>
      <h1 className="page-title">Meu Perfil</h1>
      <section className="card flex flex-col items-center gap-3 !p-5 text-center">
        <Avatar name={user.name} emoji={user.avatarEmoji} size={80} />
        <div className="w-full space-y-1">
          <h2 className="section-title break-words">{user.name}</h2>
          <p className="break-all text-body-sm text-ink-soft">{user.email}</p>
        </div>
        <EditProfileButton name={user.name} email={user.email} birthDate={user.birthDate} notes={user.notes} emoji={user.avatarEmoji} />
      </section>

      <nav aria-label="Opções da conta" className="card divide-y divide-outline overflow-hidden !p-0">
        <MeasuresRow profile={{ shirtSize: user.shirtSize, pantsSize: user.pantsSize, shoeSize: user.shoeSize }} />
        <Link href="/profile/reservations" className="flex min-h-14 items-center gap-3 px-4 py-3 focus-visible:ring-inset">
          <GiftIcon className="h-[22px] w-[22px] shrink-0 text-ink-soft" />
          <span className="flex-1 text-title-md">Minhas Reservas</span>
          <ChevronRight className="h-[22px] w-[22px] shrink-0 text-ink-soft" />
        </Link>
        <Link href="/help" className="flex min-h-14 items-center gap-3 px-4 py-3 focus-visible:ring-inset">
          <HelpIcon className="h-[22px] w-[22px] shrink-0 text-ink-soft" />
          <span className="flex-1 text-title-md">Ajuda & Suporte</span>
          <ChevronRight className="h-[22px] w-[22px] shrink-0 text-ink-soft" />
        </Link>
      </nav>

      <form action={logout} className="flex justify-center">
        <ConfirmButton title="Sair da conta?" message="Você vai precisar entrar de novo para ver suas listas." confirmLabel="Sair">
          Sair da conta
        </ConfirmButton>
      </form>
    </>
  );
}
