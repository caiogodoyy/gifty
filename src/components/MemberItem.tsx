"use client";

import { useActionState, useOptimistic } from "react";
import { cancelReservation, reserveItem } from "@/lib/actions/wishlist";
import { ItemThumb } from "./ItemThumb";
import { ExpandableText } from "./ExpandableText";
import { StoreLink } from "./StoreLink";
import { SubmitButton } from "./SubmitButton";
import { ErrorAlert } from "./Alerts";

type Props = {
  item: { id: string; name: string; description: string | null; url: string | null; imageUrl: string | null };
  reservedByName: string | null;
  /** reservado por alguém que não está no grupo atual: sem nome */
  reservedOtherGroup?: boolean;
  reservedByMe: boolean;
};

type Reservation = { byName: string | null; otherGroup: boolean; byMe: boolean };

/**
 * Item na lista de OUTRO membro; aqui a reserva (amarela) é visível.
 * Reservar e cancelar atualizam a tela na hora (useOptimistic); se o servidor recusar,
 * o estado volta ao que veio do servidor e o erro aparece.
 * Cuidado: este componente é cliente, então `item` só pode ter campos que o visitante pode ver.
 */
export function MemberItem({ item, reservedByName, reservedOtherGroup = false, reservedByMe }: Props) {
  const [res, setRes] = useOptimistic<Reservation, Reservation>(
    { byName: reservedByName, otherGroup: reservedOtherGroup, byMe: reservedByMe },
    (_, next) => next,
  );
  const [state, reserve] = useActionState(async (prev: Awaited<ReturnType<typeof reserveItem>>) => {
    setRes({ byName: null, otherGroup: false, byMe: true });
    return reserveItem(item.id, prev);
  }, undefined);
  const cancel = async () => {
    setRes({ byName: null, otherGroup: false, byMe: false });
    await cancelReservation(item.id);
  };

  const reserved = res.byName !== null || res.otherGroup || res.byMe;
  const hasFooter = !!item.url || !reserved || res.byMe;
  return (
    <li id={`item-${item.id}`} className={`card flex scroll-mt-32 flex-col gap-3 ${reserved ? "border border-outline !bg-highlight" : ""}`}>
      <div className="flex items-start gap-3">
        <ItemThumb src={item.imageUrl} />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
          {reserved && (
            <span className={res.byMe ? "badge" : "chip !text-ink-soft"}>
              {res.byMe ? "Reservado por você" : res.otherGroup ? "Reservado" : `Reservado · ${res.byName}`}
            </span>
          )}
          <h3 className="select-text break-words text-title-md">{item.name}</h3>
          {item.description && <ExpandableText text={item.description} />}
        </div>
      </div>
      {state?.error && <ErrorAlert>{state.error}</ErrorAlert>}
      {hasFooter && (
        <footer className="flex items-center justify-between gap-2 border-t border-outline pt-2">
          <span><StoreLink url={item.url} /></span>
          {!reserved && (
            <form action={reserve}>
              <SubmitButton className="btn btn-sm">Reservar</SubmitButton>
            </form>
          )}
          {res.byMe && (
            <form action={cancel}>
              <SubmitButton className="btn-secondary btn-sm">Cancelar reserva</SubmitButton>
            </form>
          )}
        </footer>
      )}
    </li>
  );
}
