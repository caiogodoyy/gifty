import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { items } from "@/db/schema";
import { ConfirmButton } from "@/components/ConfirmButton";
import { AccountRows, AvatarButton, EditSizesButton } from "@/components/ProfileSections";
import { SizeTags } from "@/components/SizeTags";
import { WishImage } from "@/components/WishCard";
import { CakeIcon, GiftIcon } from "@/components/Icons";
import { requireUser } from "@/lib/auth";
import { groupIdsOf } from "@/lib/access";
import { daysUntilBirthday, REMINDER_DAYS } from "@/lib/birthday";
import { reservationsOf } from "@/lib/myReservations";
import { logout } from "@/lib/actions/auth";

const firstName = (name: string) => name.trim().split(/\s+/)[0];

export default async function ProfilePage() {
  const user = await requireUser();
  const [[wishes], groupIds, reserved] = await Promise.all([
    db.select({ n: count() }).from(items).where(eq(items.userId, user.id)),
    groupIdsOf(user.id),
    reservationsOf(user.id), // só o que o próprio visitante reservou
  ]);
  const days = user.birthDate ? daysUntilBirthday(user.birthDate) : null;
  const hasSizes = !!(user.shirtSize || user.pantsSize || user.shoeSize);

  const stats: [number, string, string][] = [
    [wishes?.n ?? 0, "desejo", "desejos"],
    [groupIds.length, "grupo", "grupos"],
    [reserved.length, "reserva", "reservas"],
  ];

  return (
    <>
      <h1 className="page-title">Meu Perfil</h1>

      <section className="card flex flex-col items-center gap-1 !p-5 text-center">
        <AvatarButton name={user.name} emoji={user.avatarEmoji} />
        <h2 className="mt-2 break-words text-headline-md">{user.name}</h2>
        <p className="break-all text-body-sm text-ink-soft">{user.email}</p>
        {user.notes && <p className="mt-1 max-w-[300px] whitespace-pre-line break-words text-body-sm">“{user.notes}”</p>}
        {days !== null && days <= REMINDER_DAYS && (
          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-label-sm text-white">
            <CakeIcon className="h-3.5 w-3.5" />
            {days === 0 ? "Seu aniversário é hoje!" : days === 1 ? "Seu aniversário é amanhã" : `Seu aniversário é em ${days} dias`}
          </span>
        )}
      </section>

      <ul className="grid grid-cols-3 gap-2">
        {stats.map(([n, one, many]) => (
          <li key={many} className="flex flex-col items-center rounded-lg bg-surface-card py-3 shadow-card">
            <b className="text-headline-md">{n}</b>
            <span className="text-label-sm text-ink-soft">{n === 1 ? one : many}</span>
          </li>
        ))}
      </ul>

      <section aria-labelledby="sizes-title" className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 id="sizes-title" className="section-title">Meus Tamanhos</h2>
          <EditSizesButton profile={{ shirtSize: user.shirtSize, pantsSize: user.pantsSize, shoeSize: user.shoeSize }} />
        </div>
        {hasSizes ? (
          <SizeTags shirt={user.shirtSize} pants={user.pantsSize} shoe={user.shoeSize} />
        ) : (
          <p className="text-body-sm text-ink-soft">Adicione seus tamanhos para quem for te dar roupa ou calçado.</p>
        )}
      </section>

      <section aria-labelledby="reservations-title" className="flex flex-col gap-2">
        <h2 id="reservations-title" className="section-title">Minhas Reservas</h2>
        {reserved.length === 0 ? (
          <p className="text-body-sm text-ink-soft">O que você reservar nas listas dos grupos aparece aqui.</p>
        ) : (
          // até 2 reservas + o card "Ver todas"; sem faixa nem laço (o laço fica só nas telas internas dos grupos)
          <ul className="grid grid-cols-3 gap-2.5">
            {reserved.slice(0, 2).map((r) => {
              const card = (
                <>
                  <span className="relative mx-1.5 mt-1.5 flex h-[86px] items-center justify-center overflow-hidden rounded-[10px] border border-[#ebe5dc] bg-surface-high">
                    <WishImage src={r.imageUrl} size={26} />
                  </span>
                  <span className="flex flex-col px-2.5 pb-2.5 pt-2">
                    <b className="truncate text-label-md">{r.name}</b>
                    <span className="truncate text-label-sm text-ink-soft">Para {firstName(r.ownerName)}</span>
                  </span>
                </>
              );
              return (
                <li key={r.id} className="min-w-0">
                  {r.groupId ? (
                    <Link href={`/groups/${r.groupId}/members/${r.ownerId}#item-${r.id}`} className="flex h-full flex-col rounded-[14px] bg-surface-card shadow-card">
                      {card}
                    </Link>
                  ) : (
                    <div className="flex h-full flex-col rounded-[14px] bg-surface-card shadow-card">{card}</div>
                  )}
                </li>
              );
            })}
            <li className="min-w-0">
              <Link
                href="/profile/reservations"
                className="flex h-full min-h-[136px] flex-col items-center justify-center gap-2 rounded-[14px] bg-surface-card text-label-md text-primary-on shadow-card"
              >
                <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-container">
                  <GiftIcon className="h-5 w-5" />
                </span>
                Ver todas
              </Link>
            </li>
          </ul>
        )}
      </section>

      <section aria-labelledby="account-title" className="flex flex-col gap-2">
        <h2 id="account-title" className="section-title">Conta</h2>
        <AccountRows name={user.name} email={user.email} birthDate={user.birthDate} notes={user.notes} />
      </section>

      <form action={logout} className="flex justify-center">
        <ConfirmButton title="Sair da conta?" message="Você vai precisar entrar de novo para ver suas listas." confirmLabel="Sair">
          Sair da conta
        </ConfirmButton>
      </form>
    </>
  );
}
