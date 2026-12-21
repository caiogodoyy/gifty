import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { reservationsOf } from "@/lib/myReservations";
import { cancelReservation } from "@/lib/actions/wishlist";
import { PageBack } from "@/components/PageBack";
import { WishCard } from "@/components/WishCard";
import { ExternalIcon } from "@/components/Icons";
import { storeDomain } from "@/lib/url";
import { ConfirmButton } from "@/components/ConfirmButton";

export default async function MyReservationsPage() {
  const user = await requireUser();

  const list = await reservationsOf(user.id);

  return (
    <>
      <div className="flex flex-col gap-1">
        <PageBack href="/profile" label="Perfil" />
        <h1 className="page-title">Minhas Reservas</h1>
        <p className="text-body-md text-ink-soft">
          {list.length === 0 ? "Tudo o que você reservar aparece aqui." : list.length === 1 ? "1 presente reservado por você." : `${list.length} presentes reservados por você.`}
        </p>
      </div>

      {list.length === 0 ? (
        <Link href="/groups" className="btn-secondary self-start">Ver grupos</Link>
      ) : (
        // cards em grade, sem faixa nem laço: o laço fica só nas telas internas dos grupos
        <ul className="grid grid-cols-2 gap-3">
          {list.map((i) => {
            const domain = storeDomain(i.url);
            return (
              <WishCard
                key={i.id}
                name={i.name}
                description={i.description}
                imageUrl={i.imageUrl}
                href={i.groupId ? `/groups/${i.groupId}/members/${i.ownerId}#item-${i.id}` : undefined}
                openLabel={`Ver ${i.name} na lista de ${i.ownerName}`}
              >
                <div className="flex flex-col gap-1">
                  <span className="badge self-start">Para {i.ownerName.trim().split(/\s+/)[0]}</span>
                  {domain && (
                    <a href={i.url!} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex min-h-11 min-w-0 items-center gap-1 text-label-sm text-primary-on">
                      <ExternalIcon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{domain}</span>
                    </a>
                  )}
                </div>
                <form action={cancelReservation.bind(null, i.id)}>
                  <ConfirmButton
                    title="Cancelar reserva?"
                    message="O item volta a ficar disponível para os outros membros reservarem."
                    confirmLabel="Cancelar reserva"
                    className="btn-secondary min-h-10 w-full !px-3 text-label-md"
                  >
                    Cancelar reserva
                  </ConfirmButton>
                </form>
              </WishCard>
            );
          })}
        </ul>
      )}
    </>
  );
}
