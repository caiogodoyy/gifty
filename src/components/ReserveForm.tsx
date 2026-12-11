"use client";

import { useActionState } from "react";
import { reserveItem } from "@/lib/actions/wishlist";
import { SubmitButton } from "./SubmitButton";

/** Botão "Reservar"; mostra o erro se outra pessoa reservou o item antes. */
export function ReserveForm({ itemId }: { itemId: string }) {
  const [state, action] = useActionState(reserveItem.bind(null, itemId), undefined);
  return (
    <form action={action} className="flex flex-col items-end gap-1">
      <SubmitButton className="btn !px-4 !py-1.5">Reservar</SubmitButton>
      {state?.error && <p role="alert" className="text-xs text-red-700">{state.error}</p>}
    </form>
  );
}
