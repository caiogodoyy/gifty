import { ExternalIcon } from "./Icons";

export function StoreLink({ url }: { url: string | null }) {
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer nofollow" className="btn-link">
      <ExternalIcon className="h-[18px] w-[18px]" /> Ver na loja
    </a>
  );
}
