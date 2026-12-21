"use client";

import { useOptimistic, useState, useTransition } from "react";
import { cancelReservation, reserveItem } from "@/lib/actions/wishlist";
import { storeDomain } from "@/lib/url";
import { ErrorAlert } from "./Alerts";
import { ExternalIcon } from "./Icons";
import { Modal } from "./Modal";
import { WishCard, WishImage } from "./WishCard";

/** Reserva como o visitante pode vê-la: própria, de outra pessoa (com ou sem nome) ou nenhuma. */
export type VisibleReservation = { mine: true } | { mine: false; label: string } | null;

export type MemberWish = {
  id: string;
  name: string;
  description: string | null;
  url: string | null;
  imageUrl: string | null;
  reservation: VisibleReservation;
};

type Filter = "all" | "available" | "mine";

const badgeOf = (r: VisibleReservation) =>
  r ? { tone: r.mine ? ("mine" as const) : ("other" as const), label: r.mine ? "Reservado por você" : r.label } : null;

/**
 * Desejos de OUTRO membro: filtros, cards em grade e a folha de detalhe.
 * Reservar e cancelar atualizam a tela na hora (useOptimistic); se o servidor recusar,
 * o card volta ao que veio do servidor e o erro aparece.
 * Cuidado: componente cliente; `wishes` só pode ter campos que o visitante pode ver.
 */
export function MemberWishlist({ ownerName, wishes }: { ownerName: string; wishes: MemberWish[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [animateId, setAnimateId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [list, setReservation] = useOptimistic(wishes, (state, change: { id: string; reservation: VisibleReservation }) =>
    state.map((w) => (w.id === change.id ? { ...w, reservation: change.reservation } : w)),
  );

  const first = ownerName.trim().split(/\s+/)[0];
  const available = list.filter((w) => !w.reservation);
  const mine = list.filter((w) => w.reservation?.mine);
  const shown = filter === "available" ? available : filter === "mine" ? mine : list;
  const open = list.find((w) => w.id === openId) ?? null;

  function reserve(id: string) {
    setOpenId(null);
    setError(null);
    setAnimateId(id);
    startTransition(async () => {
      setReservation({ id, reservation: { mine: true } });
      const res = await reserveItem(id, undefined);
      if (res?.error) setError(res.error);
    });
  }
  function cancel(id: string) {
    setOpenId(null);
    setError(null);
    startTransition(async () => {
      setReservation({ id, reservation: null });
      await cancelReservation(id);
    });
  }

  function actions(w: MemberWish) {
    if (!w.reservation)
      return (
        <button type="button" onClick={() => reserve(w.id)} className="btn min-h-10 w-full !px-3 text-label-md">
          Reservar
        </button>
      );
    if (w.reservation.mine)
      return (
        <button type="button" onClick={() => cancel(w.id)} className="btn-secondary min-h-10 w-full !px-3 text-label-md">
          Cancelar reserva
        </button>
      );
    return <span className="flex min-h-10 items-center justify-center text-label-sm text-ink-soft">Já tem dono</span>;
  }

  const tabs: [Filter, string, number][] = [
    ["all", "Todos", list.length],
    ["available", "Disponíveis", available.length],
    ["mine", "Meus", mine.length],
  ];
  const empty =
    filter === "mine" ? "Você ainda não reservou nada desta lista." : filter === "available" ? "Tudo desta lista já foi reservado." : `${first} ainda não adicionou desejos.`;

  return (
    <section aria-labelledby="wishes-title" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <h2 id="wishes-title" className="section-title">Desejos</h2>
        <span className="text-label-sm text-ink-soft">{list.length === 1 ? "1 no total" : `${list.length} no total`}</span>
      </div>

      {list.length > 0 && (
        <div role="group" aria-label="Filtrar desejos" className="grid grid-cols-3 gap-1 rounded-full bg-surface-high p-1">
          {tabs.map(([key, label, n]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={`min-h-10 rounded-full text-label-md transition ${filter === key ? "bg-surface-card text-ink shadow-soft" : "text-ink-soft"}`}
            >
              {label} <span className="opacity-70">{n}</span>
            </button>
          ))}
        </div>
      )}

      {error && <ErrorAlert>{error}</ErrorAlert>}

      {shown.length === 0 ? (
        <p className="py-6 text-center text-body-sm text-ink-soft">{empty}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3">
          {shown.map((w) => (
            <WishCard
              key={w.id}
              id={`item-${w.id}`}
              name={w.name}
              description={w.description}
              imageUrl={w.imageUrl}
              hasLink={!!storeDomain(w.url)}
              reservation={badgeOf(w.reservation)}
              animate={animateId === w.id && !!w.reservation?.mine}
              onOpen={() => setOpenId(w.id)}
            >
              {actions(w)}
            </WishCard>
          ))}
        </ul>
      )}

      {open && <WishDetail wish={open} ownerFirstName={first} onClose={() => setOpenId(null)} actions={actions(open)} />}
    </section>
  );
}

/** Folha com o desejo inteiro: imagem grande, texto selecionável, link da loja e a ação. */
function WishDetail({ wish, ownerFirstName, onClose, actions }: { wish: MemberWish; ownerFirstName: string; onClose: () => void; actions: React.ReactNode }) {
  const domain = storeDomain(wish.url);
  const badge = badgeOf(wish.reservation);
  return (
    <Modal variant="sheet" title={`Desejo de ${ownerFirstName}`} onClose={onClose}>
      <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-lg border border-[#ebe5dc] bg-surface-high">
        <WishImage src={wish.imageUrl} size={44} />
        {badge && (
          <span
            className={`absolute bottom-3 left-3 rounded-full px-2.5 py-1 text-label-sm ${badge.tone === "mine" ? "bg-secondary text-white" : "bg-highlight text-primary-on"}`}
          >
            {badge.label}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="select-text break-words text-headline-md">{wish.name}</h3>
        {wish.description && <p className="select-text whitespace-pre-line break-words text-body-md text-ink-soft">{wish.description}</p>}
      </div>
      {domain && (
        <a href={wish.url!} target="_blank" rel="noopener noreferrer nofollow" className="btn-secondary w-full">
          <ExternalIcon className="h-[18px] w-[18px]" /> Ver na loja · {domain}
        </a>
      )}
      <div className="[&>*]:min-h-11">{actions}</div>
    </Modal>
  );
}
