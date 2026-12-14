import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { items } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { AddItemButton, EditableItem } from "@/components/WishlistEditor";
import { SizeChips } from "@/components/SizeChips";
import { EyeOffIcon, GiftIcon } from "@/components/Icons";

export default async function WishlistPage() {
  const user = await requireUser();
  // Propositalmente NÃO consulta `reservations`: o dono nunca vê reservas.
  const mine = await db.select().from(items).where(eq(items.userId, user.id)).orderBy(desc(items.createdAt));
  return (
    <>
      <div className="space-y-1">
        <h1 className="page-title">Minha Lista</h1>
        <h2 className="text-title-md text-ink-soft">Meus Desejos</h2>
      </div>
      <SizeChips shirt={user.shirtSize} pants={user.pantsSize} shoe={user.shoeSize} />
      <div className="alert-success !rounded-lg">
        <EyeOffIcon className="h-5 w-5 shrink-0" />
        <p>Seus grupos veem esta lista. Reservas continuam secretas para você.</p>
      </div>
      {mine.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 !py-10 text-center">
          <span aria-hidden="true" className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-surface-high text-ink-soft">
            <GiftIcon className="h-6 w-6" />
          </span>
          <p className="text-title-md">Sua lista está vazia.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {mine.map((item) => (
            <EditableItem key={item.id} item={item} />
          ))}
        </ul>
      )}
      <AddItemButton />
    </>
  );
}
