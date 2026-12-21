"use client";

import { useCallback, useState } from "react";
import { addItem, deleteItem, updateItem } from "@/lib/actions/wishlist";
import { storeDomain } from "@/lib/url";
import { ConfirmButton } from "./ConfirmButton";
import { SubmitButton } from "./SubmitButton";
import { ImageField } from "./ImageField";
import { Modal } from "./Modal";
import { ReceivedModal } from "./ReceivedModal";
import { FloatingBar, FloatingButton } from "./Nav";
import { CheckIcon, ExternalIcon, PencilIcon, PlusIcon } from "./Icons";
import { WishCard } from "./WishCard";
import { useRequiredFields } from "./useRequiredFields";
import { useHasChanges } from "./useHasChanges";

type Item = { id: string; name: string; description: string | null; url: string | null; imageUrl: string | null };

const noData = (v: string | null | undefined) => (v?.startsWith("data:") ? "" : v ?? "");

/** Formulário de desejo (novo ou edição). Só o nome é obrigatório, e isso fica bem à vista. */
function ItemForm({ item, action, submitLabel }: { item?: Item; action: (fd: FormData) => Promise<void>; submitLabel: string }) {
  const validation = useRequiredFields();
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [url, setUrl] = useState(item?.url ?? "");
  const [image, setImage] = useState(noData(item?.imageUrl));
  // na edição, "Salvar" só habilita com alguma mudança (espaços nas pontas não contam)
  const changed = useHasChanges(
    { name: item?.name, description: item?.description, url: item?.url, image: noData(item?.imageUrl) },
    { name, description, url, image },
  );

  return (
    <form action={action} {...validation} className="flex flex-col gap-3">
      <p className="rounded-md border border-primary/25 bg-primary-container px-3 py-2.5 text-body-sm text-primary-on">
        <strong>Só o nome do produto é obrigatório.</strong> O resto é opcional.
      </p>
      <ImageField initial={item?.imageUrl} onChange={setImage} />
      <label className="field">
        <span className="field-label">
          Nome do produto <span className="text-primary">*</span>
        </span>
        <input
          className="input"
          name="name"
          placeholder="Ex.: Caneca de Cerâmica"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={70}
        />
      </label>
      <label className="field">
        <span className="field-label">Descrição</span>
        <textarea className="input resize-none" rows={3} name="description" placeholder="Marca, cor, modelo, tamanho" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} />
      </label>
      <label className="field">
        <span className="field-label">Link da loja</span>
        <input className="input" name="url" inputMode="url" placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} maxLength={500} />
      </label>
      <SubmitButton className="btn mt-1 w-full" blocked={!!item && !changed}>{submitLabel}</SubmitButton>
    </form>
  );
}

/** "+ Novo desejo": botão fixo no canto; com a lista vazia, um botão no meio da tela. */
export function AddItemButton({ empty = false }: { empty?: boolean }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      {empty ? (
        <button type="button" onClick={() => setOpen(true)} className="btn">
          <PlusIcon className="h-4 w-4" /> Adicionar o primeiro desejo
        </button>
      ) : (
        <FloatingBar>
          <FloatingButton onClick={() => setOpen(true)}>
            <PlusIcon className="h-4 w-4" /> Novo desejo
          </FloatingButton>
        </FloatingBar>
      )}
      {open && (
        <Modal variant="sheet" title="Novo desejo" onClose={close}>
          <ItemForm
            submitLabel="Adicionar à lista"
            action={async (fd) => {
              await addItem(fd);
              close();
            }}
          />
        </Modal>
      )}
    </>
  );
}

/** Card da própria lista: nunca mostra nem consulta reservas. Tocar abre a edição. */
export function EditableItem({ item }: { item: Item }) {
  const [editing, setEditing] = useState(false);
  const close = useCallback(() => setEditing(false), []);
  const [received, setReceived] = useState(false);
  const closeReceived = useCallback(() => setReceived(false), []);
  const domain = storeDomain(item.url);

  return (
    <>
      <WishCard
        name={item.name}
        description={item.description}
        imageUrl={item.imageUrl}
        onOpen={() => setEditing(true)}
        openLabel={`Editar ${item.name}`}
        corner={
          <button
            type="button"
            onClick={() => setReceived(true)}
            aria-label={`Recebi ${item.name}`}
            title="Recebi o presente"
            className="absolute right-2 top-2 inline-flex h-11 w-11 items-center justify-center rounded-full"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-secondary bg-surface-card/95 text-secondary transition hover:bg-secondary hover:text-white">
              <CheckIcon className="h-[18px] w-[18px]" />
            </span>
          </button>
        }
      >
        <div className="flex items-center justify-between gap-1">
          {domain ? (
            <a
              href={item.url!}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex min-h-11 min-w-0 items-center gap-1 text-label-sm text-primary-on"
            >
              <ExternalIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{domain}</span>
            </a>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label={`Editar ${item.name}`}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-high text-ink">
              <PencilIcon className="h-4 w-4" />
            </span>
          </button>
        </div>
      </WishCard>
      {received && <ReceivedModal itemId={item.id} itemName={item.name} onClose={closeReceived} />}
      {/* O formulário só é montado ao abrir, sempre a partir dos dados atuais do item. */}
      {editing && (
        <Modal variant="sheet" title="Editar desejo" onClose={close}>
          <ItemForm
            item={item}
            submitLabel="Salvar alterações"
            action={async (fd) => {
              await updateItem(item.id, fd);
              close();
            }}
          />
          <form
            action={async () => {
              await deleteItem(item.id);
              close();
            }}
            className="-mt-2 flex justify-center"
          >
            <ConfirmButton title="Remover desejo?" message={`${item.name} vai sair da sua lista.`} confirmLabel="Remover">
              Remover da lista
            </ConfirmButton>
          </form>
        </Modal>
      )}
    </>
  );
}
