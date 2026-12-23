"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import { cancelReservation, reserveItem } from "@/lib/actions/wishlist";
import { storeDomain } from "@/lib/url";
import { formatPrice } from "@/lib/price";
import { ErrorAlert } from "./Alerts";
import { ExternalIcon } from "./Icons";
import { Modal } from "./Modal";
import { WishImage, WishRow } from "./WishCard";

/** Reserva como o visitante pode vê-la: própria, de outra pessoa (com ou sem nome) ou nenhuma. */
export type VisibleReservation = { mine: true } | { mine: false; label: string } | null;

export type MemberWish = {
  id: string;
  name: string;
  description: string | null;
  url: string | null;
  imageUrl: string | null;
  priceCents: number | null;
  reservation: VisibleReservation;
};

type Filter = "all" | "available";

const badgeOf = (r: VisibleReservation) =>
  r ? { tone: r.mine ? ("mine" as const) : ("other" as const), label: r.mine ? "Reservado por você" : r.label } : null;

/**
 * Desejos de OUTRO membro: filtros, cards em linha e a folha de detalhe.
 * Reservar e cancelar atualizam a tela na hora (useOptimistic); se o servidor recusar,
 * o card volta ao que veio do servidor e o erro aparece.
 * Cuidado: componente cliente; `wishes` só pode ter campos que o visitante pode ver.
 */
export function MemberWishlist({ ownerName, wishes }: { ownerName: string; wishes: MemberWish[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  // reservados sem sair de "Disponíveis": continuam na tela até trocar de filtro
  const [kept, setKept] = useState<ReadonlySet<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [animateId, setAnimateId] = useState<string | null>(null);
  // reserva recém-cancelada, enquanto a faixa e o laço saem
  const [unwrapId, setUnwrapId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [list, setReservation] = useOptimistic(wishes, (state, change: { id: string; reservation: VisibleReservation }) =>
    state.map((w) => (w.id === change.id ? { ...w, reservation: change.reservation } : w)),
  );

  // vindo de uma reserva (`#item-<id>`): os cards só existem depois do carregamento, então o navegador não rola sozinho
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id.startsWith("item-")) document.getElementById(id)?.scrollIntoView();
  }, []);

  const first = ownerName.trim().split(/\s+/)[0];
  const available = list.filter((w) => !w.reservation);
  const shown = filter === "available" ? list.filter((w) => !w.reservation || kept.has(w.id)) : list;
  const open = list.find((w) => w.id === openId) ?? null;

  function reserve(id: string) {
    setOpenId(null);
    setError(null);
    setAnimateId(id);
    if (filter === "available") setKept((ids) => new Set(ids).add(id));
    setUnwrapId(null);
    startTransition(async () => {
      setReservation({ id, reservation: { mine: true } });
      const res = await reserveItem(id, undefined);
      if (res?.error) setError(res.error);
    });
  }
  function cancel(id: string) {
    setOpenId(null);
    setError(null);
    setAnimateId(null);
    setUnwrapId(id);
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

  /** Versão compacta da ação, para o rodapé da linha. */
  function rowAction(w: MemberWish) {
    if (!w.reservation)
      return (
        <button type="button" onClick={() => reserve(w.id)} className="btn btn-sm">
          Reservar
        </button>
      );
    if (w.reservation.mine)
      return (
        <button type="button" onClick={() => cancel(w.id)} aria-label={`Cancelar reserva de ${w.name}`} className="btn-secondary btn-sm">
          Cancelar
        </button>
      );
    return null;
  }

  const tabs: [Filter, string, number][] = [
    ["all", "Todos", list.length],
    ["available", "Disponíveis", available.length],
  ];
  const empty =
    filter === "available" ? "Tudo desta lista já foi reservado." : `${first} ainda não adicionou desejos.`;

  return (
    <section aria-label="Desejos" className="flex flex-col gap-3">

      {list.length > 0 && (
        <div role="group" aria-label="Filtrar desejos" className="grid grid-cols-2 gap-1 rounded-full bg-surface-high p-1">
          {tabs.map(([key, label, n]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => {
                if (key !== filter) setKept(new Set());
                setFilter(key);
              }}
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
        <ul className="flex flex-col gap-3">
          {shown.map((w) => (
            <WishRow
              key={w.id}
              id={`item-${w.id}`}
              name={w.name}
              description={w.description}
              imageUrl={w.imageUrl}
              priceCents={w.priceCents}
              storeUrl={storeDomain(w.url) ? w.url : null}
              reservation={w.reservation?.mine ? { tone: "mine", label: "Sua reserva" } : badgeOf(w.reservation)}
              animate={animateId === w.id && !!w.reservation?.mine}
              unwrapping={unwrapId === w.id}
              onUnwrapped={() => setUnwrapId(null)}
              onOpen={() => setOpenId(w.id)}
              action={rowAction(w)}
            />
          ))}
        </ul>
      )}

      {open && <WishDetail wish={open} onClose={() => setOpenId(null)} actions={actions(open)} />}
    </section>
  );
}

/** Folha com o desejo inteiro: imagem grande, texto selecionável, link da loja e a ação. */
function WishDetail({ wish, onClose, actions }: { wish: MemberWish; onClose: () => void; actions: React.ReactNode }) {
  const domain = storeDomain(wish.url);
  const badge = badgeOf(wish.reservation);
  return (
    <Modal variant="sheet" title={<span className="select-text break-words">{wish.name}</span>} onClose={onClose}>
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
      {wish.description && <p className="select-text whitespace-pre-line break-words text-body-md text-ink-soft">{wish.description}</p>}
      {wish.priceCents && <p className="text-title-md">Valor estimado: {formatPrice(wish.priceCents)}</p>}
      {domain && (
        <a href={wish.url!} target="_blank" rel="noopener noreferrer nofollow" className="btn-secondary w-full">
          <ExternalIcon className="h-[18px] w-[18px]" /> Ver na loja · {domain}
        </a>
      )}
      <div className="[&>*]:min-h-11">{actions}</div>
    </Modal>
  );
}
