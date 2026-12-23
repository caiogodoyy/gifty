import Link from "next/link";
import { ExternalIcon, GiftIcon } from "./Icons";
import { formatPrice } from "@/lib/price";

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

type RowProps = {
  name: string;
  description: string | null;
  imageUrl: string | null;
  priceCents: number | null;
  id?: string;
  /** Reserva como o visitante a vê; sempre nula na lista do próprio dono (regra de sigilo). */
  reservation?: { tone: "mine" | "other"; label: string } | null;
  /** Anima a faixa e o laço (só logo depois de reservar). */
  animate?: boolean;
  /** Alternativa a `onOpen` para páginas de servidor: nome e descrição viram link. */
  href?: string;
  openLabel?: string;
  /** Texto à esquerda do rodapé quando não há reserva (ex.: "Para X"). */
  status?: React.ReactNode;
  /** Reserva própria recém-cancelada: a faixa e o laço saem com a animação inversa. */
  unwrapping?: boolean;
  onUnwrapped?: () => void;
  /** Link da loja: vira um botão com o ícone, ao lado do título. */
  storeUrl: string | null;
  /** Abre o detalhe pelo nome/descrição; sem ele (própria lista), o texto não é clicável. */
  onOpen?: () => void;
  /** Botão no fim da linha (Reservar ou Cancelar); ausente quando outra pessoa reservou. */
  action?: React.ReactNode;
};

/** Card de desejo em linha (listas de desejos): imagem, texto e um rodapé com o estado e a ação. O detalhe abre só pelo nome/descrição, e só se o item não estiver reservado. */
export function WishRow({ id, name, description, imageUrl, priceCents, storeUrl, reservation, animate, unwrapping, onUnwrapped, onOpen, href, openLabel, status, action }: RowProps) {
  const mine = reservation?.tone === "mine";
  const other = reservation?.tone === "other";
  const leaving = unwrapping && !reservation;
  const textClass = "flex min-h-11 min-w-0 flex-1 flex-col gap-0.5";
  const text = (
    <>
      <h3 className={`line-clamp-2 break-words text-title-md ${other ? "text-ink-soft" : ""}`}>{name}</h3>
      {description && <p className="line-clamp-2 break-words text-body-sm text-ink-soft">{description}</p>}
      {priceCents && <p className={`text-label-md ${other ? "text-ink-soft" : ""}`}>{formatPrice(priceCents)}</p>}
    </>
  );
  return (
    <li
      id={id}
      // a faixa é a última a sair: quando termina, o desembrulho acabou
      onAnimationEnd={leaving ? (e) => e.animationName === "unwrap-band" && onUnwrapped?.() : undefined}
      className={`flex scroll-mt-32 gap-3 rounded-2xl p-2.5 transition-colors ${
        reservation ? "bg-[#f2f2f1]" : "bg-surface-card shadow-card"
      }`}
    >
      <div
        className={`relative flex h-28 w-28 shrink-0 items-center justify-center self-center overflow-hidden rounded-xl bg-surface-high ${leaving ? "wrap-reverse" : animate ? "wrap-animate" : ""}`}
      >
        {/* reservado: a foto fica em preto e branco; o véu e a faixa mantêm a cor */}
        <span className={`absolute inset-0 flex items-center justify-center ${reservation ? "grayscale" : ""}`}>
          <WishImage src={imageUrl} />
        </span>
        {/* véu sobre a imagem reservada, na cor da faixa (verde: sua; vermelho: de outra pessoa) */}
        {reservation && <span aria-hidden className={`absolute inset-0 ${mine ? "bg-secondary-container/80" : "bg-error/15"}`} />}
        {(reservation || leaving) && <GiftRibbon tone={reservation?.tone ?? "mine"} />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col pt-0.5">
        <div className="flex items-start gap-1">
          {/* item reservado, ou sem `onOpen` nem `href`: o texto vira um bloco sem clique */}
          {!reservation && onOpen ? (
            <button type="button" onClick={onOpen} className={`${textClass} rounded-sm text-left`}>
              {text}
            </button>
          ) : !reservation && href ? (
            <Link href={href} aria-label={openLabel} className={`${textClass} rounded-sm`}>
              {text}
            </Link>
          ) : (
            <div className={textClass}>{text}</div>
          )}
          {storeUrl && (
            // margem negativa: o toque continua com 44px sem aumentar a altura do card
            <a
              href={storeUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              aria-label={`Ver ${name} na loja`}
              title="Ver na loja"
              className="-mr-1.5 -mt-1.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-outline bg-surface-card text-primary-on">
                <ExternalIcon className="h-4 w-4" />
              </span>
            </a>
          )}
        </div>
        <div className="mt-auto flex min-h-11 items-end justify-between gap-2 pt-1">
          {reservation ? (
            <span className={`mb-2.5 flex min-w-0 items-center gap-1.5 text-label-sm ${mine ? "text-secondary-on" : "text-ink-soft"}`}>
              <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${mine ? "bg-secondary" : "bg-primary"}`} />
              <span className="truncate">{reservation.label}</span>
            </span>
          ) : (
            <span className="flex min-h-11 min-w-0 items-center">{status}</span>
          )}
          {action && <div className="shrink-0">{action}</div>}
        </div>
      </div>
    </li>
  );
}
