import { ReserveForm } from "./ReserveForm";
import { ItemThumb } from "./ItemThumb";
import { ExpandableText } from "./ExpandableText";
import { StoreLink } from "./StoreLink";

type Props = {
  item: { id: string; name: string; description: string | null; url: string | null; imageUrl: string | null };
  reservedByName: string | null;
  /** reservado por alguém que não está no grupo atual: sem nome */
  reservedOtherGroup?: boolean;
  reservedByMe: boolean;
};

/** Item na lista de OUTRO membro; aqui a reserva (amarela) é visível. */
export function MemberItem({ item, reservedByName, reservedOtherGroup = false, reservedByMe }: Props) {
  const reserved = reservedByName !== null || reservedOtherGroup;
  return (
    <li className={`card flex flex-col gap-3 ${reserved ? "border border-outline !bg-highlight" : ""}`}>
      <div className="flex items-start gap-3">
        <ItemThumb src={item.imageUrl} />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
          {reserved && (
            <span className={reservedByMe ? "badge" : "chip !text-ink-soft"}>
              {reservedByMe ? "Reservado por você" : reservedOtherGroup ? "Reservado" : `Reservado · ${reservedByName}`}
            </span>
          )}
          <h3 className="select-text break-words text-title-md">{item.name}</h3>
          {item.description && <ExpandableText text={item.description} />}
        </div>
      </div>
      {/* o formulário fica montado mesmo após a reserva, para o aviso de conflito aparecer */}
      <ReserveForm itemId={item.id} reserved={reserved} reservedByMe={reservedByMe} link={<StoreLink url={item.url} />} hasLink={!!item.url} />
    </li>
  );
}
