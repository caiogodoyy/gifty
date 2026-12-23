import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { items } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { AddItemButton, EditableItem } from "@/components/WishlistEditor";
import { SizeTags } from "@/components/SizeTags";
import { EyeOffIcon, GiftIcon } from "@/components/Icons";

export default async function WishlistPage() {
  const user = await requireUser();
  // Propositalmente NÃO consulta `reservations`: o dono nunca vê reservas.
  const mine = await db.select().from(items).where(eq(items.userId, user.id)).orderBy(desc(items.createdAt));
  return (
    <>
      <div className="flex flex-col gap-0.5">
        <h1 className="page-title">Minha Lista</h1>
        <p className="text-body-sm text-ink-soft">{mine.length === 1 ? "1 desejo" : `${mine.length} desejos`}</p>
      </div>
      <div className="flex items-center gap-3 rounded-lg bg-secondary-container px-4 py-3.5 text-body-md text-secondary-on">
        <EyeOffIcon className="h-[22px] w-[22px] shrink-0" />
        <p>Seus grupos veem esta lista. Reservas continuam secretas para você.</p>
      </div>
      <SizeTags shirt={user.shirtSize} pants={user.pantsSize} shoe={user.shoeSize} />
      {mine.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
          <span aria-hidden="true" className="inline-flex h-20 w-20 items-center justify-center rounded-full border border-outline bg-highlight text-primary">
            <GiftIcon className="h-10 w-10" />
          </span>
          <p className="text-title-md">Sua lista está vazia.</p>
          <p className="text-body-sm text-ink-soft">Adicione o que você gostaria de ganhar. Seus grupos veem, e as reservas ficam em segredo.</p>
          <AddItemButton empty />
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {mine.map((item) => (
              // só os campos que o card mostra vão para o cliente
              <EditableItem key={item.id} item={{ id: item.id, name: item.name, description: item.description, url: item.url, imageUrl: item.imageUrl, priceCents: item.priceCents }} />
            ))}
          </ul>
          <AddItemButton />
        </>
      )}
    </>
  );
}
