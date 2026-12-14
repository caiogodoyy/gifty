import { GiftIcon } from "./Icons";

export function ItemThumb({ src }: { src: string | null }) {
  return (
    <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface-high text-ink-soft">
      {src && /^https?:\/\//i.test(src) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
      ) : (
        <GiftIcon className="h-[30px] w-[30px]" />
      )}
    </div>
  );
}
