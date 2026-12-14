// Marcas disponíveis. Para trocar a logo do app, mude `LOGO_MARK` (e os ícones em public/: ver brand/README.md).
const MARKS = {
  /** Etiqueta de presente com laço e brilho (fundo transparente). */
  etiqueta: (size: number) => (
    <svg width={size} height={size} viewBox="300 302 424 424" aria-hidden="true" className="shrink-0">
      <path
        className="fill-primary"
        fillRule="evenodd"
        d="M476 345 486 330Q499 312 520 320L618 362Q638 371 645 392L713 621Q722 649 694 659L532 706Q500 715 490 684L427 480Q420 455 433 431ZM497 387a24 24 0 1 0 48 0a24 24 0 1 0-48 0Z"
      />
      <path
        className="fill-none stroke-secondary"
        strokeWidth="19"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M515 393C495 425 460 440 420 450C390 420 360 375 335 382C310 392 312 425 345 442C375 456 400 450 420 450M420 453C385 478 350 510 333 556M420 455C398 500 385 550 382 602"
      />
      <path fill="#fdf0a8" d="M608 527Q622 570 665 583Q622 598 608 641Q592 598 551 584Q594 570 608 527Z" />
    </svg>
  ),
  /** Caixa de presente com laço em duas cores (fundo transparente). */
  caixa: (size: number) => (
    <svg width={size} height={size} viewBox="352 255 320 320" aria-hidden="true" className="shrink-0">
      {/* caixa: tampa e corpo, com os vãos em volta do laço */}
      <path
        className="fill-primary"
        d="M373 350H446C430 366 417 389 410 411H362V361Q362 350 373 350ZM651 350H578C594 366 607 389 614 411H662V361Q662 350 651 350ZM504 363V411H471C478 392 490 375 504 363ZM520 363V411H553C546 392 534 375 520 363ZM379 421H436L458 458L463 421H504V572H394Q379 572 379 557ZM645 421H588L566 458L561 421H520V572H630Q645 572 645 557Z"
      />
      {/* laço: voltas e pontas */}
      <path
        fill="#7a8b69"
        fillRule="evenodd"
        d="M509 323C498 297 475 257 440 257C415 257 396 272 396 293C396 318 428 330 497 335L512 346L527 335C596 330 628 318 628 293C628 272 609 257 584 257C549 257 526 297 515 323ZM427 285C455 282 480 303 496 324C466 321 435 311 427 285ZM597 285C569 282 544 303 528 324C558 321 589 311 597 285Z"
      />
      <path fill="#7a8b69" d="M497 335H527C562 346 592 373 603 411H583L570 434C562 390 539 362 512 346C485 362 462 390 454 434L441 411H421C432 373 462 346 497 335Z" />
      {/* sombra das dobras */}
      <path fill="#69795a" d="M396 293C404 284 416 283 427 285C435 311 466 321 497 335C428 330 396 318 396 293ZM628 293C620 284 608 283 597 285C589 311 558 321 527 335C596 330 628 318 628 293Z" />
    </svg>
  ),
};

export type LogoMark = keyof typeof MARKS;
export const LOGO_MARK: LogoMark = "caixa";

const SIZES = {
  sm: { mark: 40, text: "text-headline-md" },
  md: { mark: 48, text: "text-headline-lg" },
  stacked: { mark: 112, text: "text-headline-lg" },
};

/** A marca e o nome "Gifty" (ao lado, ou abaixo em `stacked`). */
export function Logo({ size = "sm", mark = LOGO_MARK }: { size?: keyof typeof SIZES; mark?: LogoMark }) {
  const s = SIZES[size];
  return (
    <span className={`inline-flex items-center ${size === "stacked" ? "flex-col gap-3" : "gap-2"}`}>
      {MARKS[mark](s.mark)}
      <span className={s.text}>Gifty</span>
    </span>
  );
}
