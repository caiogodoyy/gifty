import Link from "next/link";
import { ExternalIcon, GiftIcon } from "./Icons";

/** Cores da faixa e do laço: verde quando a reserva é do visitante, terracota quando é de outra pessoa. */
const RIBBON = {
  mine: { band: "#5f7b59", light: "#7d9a76", dark: "#3f5a3a" },
  other: { band: "#bf6244", light: "#d97757", dark: "#8a3a22" },
};

/** Faixa diagonal no canto da imagem com um laço por cima (reserva "embrulhada"). */
export function GiftRibbon({ tone }: { tone: "mine" | "other" }) {
  const c = RIBBON[tone];
  return (
    <>
      <span aria-hidden className="wrap-band" style={{ background: c.band }} />
      <svg aria-hidden className="wrap-bow" width="56" height="42" viewBox="0 0 64 48">
        <path d="M29 26L20 45l5-2 3 4 4-19z" fill={c.band} />
        <path d="M35 26l9 19-5-2-3 4-4-19z" fill={c.band} />
        <path d="M32 23C23 6 5 3 6 15c1 9 15 11 26 8z" fill={c.light} stroke={c.dark} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M32 23C41 6 59 3 58 15c-1 9-15 11-26 8z" fill={c.light} stroke={c.dark} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M31 22C24 13 14 10 12 14c4-1 11 2 19 8z" fill={c.dark} fillOpacity=".45" />
        <path d="M33 22c7-9 17-12 19-8-4-1-11 2-19 8z" fill={c.dark} fillOpacity=".45" />
        <path d="M12 9c3-3 8-2 11 1" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" />
        <rect x="27" y="17" width="10" height="11" rx="4" fill={c.band} stroke={c.dark} strokeWidth="1.5" />
        <path d="M29.5 19.5h3" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </>
  );
}

/** Imagem do desejo (só por URL http/https; o app não guarda imagens) ou o ícone padrão. */
export function WishImage({ src, size = 30 }: { src: string | null; size?: number }) {
  if (src && /^https?:\/\//i.test(src))
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />;
  return <GiftIcon className="text-ink-soft" style={{ width: size, height: size }} />;
}

type Props = {
  name: string;
  description: string | null;
  imageUrl: string | null;
  hasLink?: boolean;
  /** Reserva como o visitante a vê; sempre nula na lista do próprio dono (regra de sigilo). */
  reservation?: { tone: "mine" | "other"; label: string } | null;
  /** Anima a faixa e o laço (só logo depois de reservar). */
  animate?: boolean;
  /** Abre o detalhe (ou a edição) ao tocar na imagem ou no texto. */
  onOpen?: () => void;
  /** Alternativa a `onOpen` para páginas de servidor: imagem e texto viram link. */
  href?: string;
  openLabel?: string;
  /** Botão no canto da imagem (ex.: "Recebi o presente" na própria lista). */
  corner?: React.ReactNode;
  /** Ações no pé do card (Reservar, Cancelar reserva etc.). */
  children?: React.ReactNode;
  id?: string;
};

/**
 * Card de desejo em grade: imagem numa "bandeja" com borda dentro do card branco,
 * nome e descrição com até 2 linhas e as ações embaixo.
 * Não é "use client", mas recebe `onOpen`: use dentro de componentes cliente.
 */
export function WishCard({
  name,
  description,
  imageUrl,
  hasLink,
  reservation,
  animate,
  onOpen,
  href,
  openLabel,
  corner,
  children,
  id,
}: Props) {
  const mine = reservation?.tone === "mine";
  const other = reservation?.tone === "other";
  // botão (cliente), link (servidor) ou só um bloco; função comum, não componente, para não remontar a cada render
  const open = (className: string, inner: React.ReactNode, extra: { tabIndex?: number; "aria-label"?: string } = {}) =>
    onOpen ? (
      <button type="button" onClick={onOpen} className={className} {...extra}>
        {inner}
      </button>
    ) : href ? (
      <Link href={href} className={className} {...extra}>
        {inner}
      </Link>
    ) : (
      <div className={className}>{inner}</div>
    );
  const opens = !!(onOpen || href);

  return (
    <li
      id={id}
      className={`relative flex scroll-mt-32 flex-col overflow-hidden rounded-[18px] ${
        other
          ? "border border-outline bg-[#fbf8f3]"
          : mine
            ? "bg-surface-card shadow-card ring-2 ring-secondary"
            : "bg-surface-card shadow-card"
      }`}
    >
      {open(
        `relative mx-2 mt-2 flex h-[120px] items-center justify-center overflow-hidden rounded-md border border-[#ebe5dc] bg-surface-high ${
          animate ? "wrap-animate" : ""
        }`,
        <>
          <WishImage src={imageUrl} />
          {reservation && (
            <>
              <GiftRibbon tone={reservation.tone} />
              <span
                className={`absolute bottom-2 left-2 rounded-full px-2 py-[3px] text-[11px] font-bold leading-4 ${
                  mine ? "bg-secondary text-white" : "bg-highlight text-primary-on"
                }`}
              >
                {reservation.label}
              </span>
            </>
          )}
          {hasLink && (
            <span
              aria-hidden
              className="absolute left-2 top-2 flex h-[30px] w-[30px] items-center justify-center rounded-full bg-white/90 text-primary-on"
            >
              <ExternalIcon className="h-3.5 w-3.5" />
            </span>
          )}
        </>,
        { "aria-label": opens ? (openLabel ?? `Ver ${name}`) : undefined },
      )}
      {corner}
      <div className="flex flex-1 flex-col gap-2 px-3 pb-3 pt-2.5">
        {open(
          "flex flex-1 flex-col gap-0.5 text-left",
          <>
            <h3 className={`line-clamp-2 break-words text-[14px] font-bold leading-[19px] ${other ? "text-ink-soft" : ""}`}>{name}</h3>
            {description && <p className="line-clamp-2 break-words text-[12px] leading-4 text-ink-soft">{description}</p>}
          </>,
          { tabIndex: opens ? -1 : undefined },
        )}
        {children}
      </div>
    </li>
  );
}
