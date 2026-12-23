import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { reservationsOf } from "@/lib/myReservations";
import { cancelReservation } from "@/lib/actions/wishlist";
import { PageBack } from "@/components/PageBack";
import { WishRow } from "@/components/WishCard";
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
        {list.length === 0 && <p className="text-body-md text-ink-soft">Tudo o que você reservar aparece aqui.</p>}
      </div>

      {list.length === 0 ? (
        <Link href="/groups" className="btn-secondary self-start">Ver grupos</Link>
      ) : (
        // mesma linha das listas de desejos, sem faixa nem laço: o laço fica só nas telas internas dos grupos
        <ul className="flex flex-col gap-3">
          {list.map((i) => (
            <WishRow
              key={i.id}
              name={i.name}
              description={i.description}
              imageUrl={i.imageUrl}
              priceCents={i.priceCents}
              storeUrl={storeDomain(i.url) ? i.url : null}
              href={i.groupId ? `/groups/${i.groupId}/members/${i.ownerId}#item-${i.id}` : undefined}
              openLabel={`Ver ${i.name} na lista de ${i.ownerName}`}
              status={<span className="badge max-w-full"><span className="truncate">Para {i.ownerName.trim().split(/\s+/)[0]}</span></span>}
              action={
                <form action={cancelReservation.bind(null, i.id)}>
                  <ConfirmButton
                    title="Cancelar reserva?"
                    message="O item volta a ficar disponível para os outros membros reservarem."
                    confirmLabel="Cancelar reserva"
                    className="btn-secondary btn-sm"
                  >
                    Cancelar
                  </ConfirmButton>
                </form>
              }
            />
          ))}
        </ul>
      )}
    </>
  );
}
