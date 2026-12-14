"use client";

import { useActionState } from "react";
import { cancelReservation, reserveItem } from "@/lib/actions/wishlist";
import { SubmitButton } from "./SubmitButton";
import { ErrorAlert } from "./Alerts";

type Props = {
  itemId: string;
  reserved: boolean;
  reservedByMe: boolean;
  link: React.ReactNode;
  hasLink: boolean;
};

/** Rodapé do item: link da loja, "Reservar"/"Cancelar reserva" e o erro se outra pessoa reservou antes. */
export function ReserveForm({ itemId, reserved, reservedByMe, link, hasLink }: Props) {
  const [state, action] = useActionState(reserveItem.bind(null, itemId), undefined);
  const hasFooter = hasLink || !reserved || reservedByMe;
  return (
    <>
      {state?.error && <ErrorAlert>{state.error}</ErrorAlert>}
      {hasFooter && (
        <footer className="flex items-center justify-between gap-2 border-t border-outline pt-2">
          <span>{link}</span>
          {!reserved && (
            <form action={action}>
              <SubmitButton className="btn btn-sm">Reservar</SubmitButton>
            </form>
          )}
          {reservedByMe && (
            <form action={cancelReservation.bind(null, itemId)}>
              <SubmitButton className="btn-secondary btn-sm">Cancelar reserva</SubmitButton>
            </form>
          )}
        </footer>
      )}
    </>
  );
}
