"use client";

import { useCallback, useState } from "react";
import { addItem, deleteItem, updateItem } from "@/lib/actions/wishlist";
import { ConfirmButton } from "./ConfirmButton";
import { SubmitButton } from "./SubmitButton";
import { ImageField } from "./ImageField";
import { ItemThumb } from "./ItemThumb";
import { ExpandableText } from "./ExpandableText";
import { Modal } from "./Modal";
import { ReceivedModal } from "./ReceivedModal";
import { FloatingBar, FloatingButton } from "./Nav";
import { CheckIcon, PlusIcon } from "./Icons";
import { StoreLink } from "./StoreLink";

type Item = { id: string; name: string; description: string | null; url: string | null; imageUrl: string | null };

/** Formulário de desejo (novo ou edição). Só o título é obrigatório, marcado com "*". */
function ItemForm({ item, action, submitLabel }: { item?: Item; action: (fd: FormData) => Promise<void>; submitLabel: string }) {
  const [invalid, setInvalid] = useState(false);

  // Sem título: não envia; contorna o campo de vermelho e o faz tremer.
  function validate(e: React.FormEvent<HTMLFormElement>) {
    const input = e.currentTarget.elements.namedItem("name") as HTMLInputElement;
    if (input.value.trim()) return;
    e.preventDefault();
    setInvalid(true);
    input.focus();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const shake = [0, -8, 8, -6, 6, -3, 0].map((x) => ({ transform: `translateX(${x}px)` }));
    input.animate(shake, { duration: 400 });
  }

  return (
    <form action={action} onSubmit={validate} noValidate className="flex flex-col gap-3">
      <ImageField initial={item?.imageUrl} />
      <label className="field">
        <span className="field-label">Nome do produto *</span>
        <input
          className={`input ${invalid ? "!border-error !ring-2 !ring-error/20" : ""}`}
          name="name"
          placeholder="Ex.: Caneca de Cerâmica"
          defaultValue={item?.name}
          onChange={() => setInvalid(false)}
          aria-required="true"
          aria-invalid={invalid}
          maxLength={120}
        />
      </label>
      <label className="field">
        <span className="field-label">Descrição</span>
        <textarea className="input resize-none" rows={3} name="description" placeholder="Marca, cor, modelo, tamanho" defaultValue={item?.description ?? ""} maxLength={500} />
      </label>
      <label className="field">
        <span className="field-label">Link da loja</span>
        <input className="input" name="url" inputMode="url" placeholder="https://..." defaultValue={item?.url ?? ""} maxLength={500} />
      </label>
      <SubmitButton className="btn mt-1 w-full">{submitLabel}</SubmitButton>
    </form>
  );
}

/** Botão flutuante "+ Desejo" que abre o formulário de novo item em um popup. */
export function AddItemButton() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <FloatingBar>
        <FloatingButton onClick={() => setOpen(true)}>
          <PlusIcon className="h-4 w-4" /> Desejo
        </FloatingButton>
      </FloatingBar>
      {open && (
        <Modal title="Novo desejo" onClose={close}>
          <ItemForm
            submitLabel="Adicionar"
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

/** Lista do próprio usuário: nunca mostra nem consulta reservas. */
export function EditableItem({ item }: { item: Item }) {
  const [editing, setEditing] = useState(false);
  const close = useCallback(() => setEditing(false), []);
  const [received, setReceived] = useState(false);
  const closeReceived = useCallback(() => setReceived(false), []);
  return (
    <li className="card flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <ItemThumb src={item.imageUrl} />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
          <h3 className="select-text break-words text-title-md">{item.name}</h3>
          {item.description && <ExpandableText text={item.description} />}
        </div>
        <button
          type="button"
          onClick={() => setReceived(true)}
          aria-label="Recebi o presente"
          title="Recebi o presente"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-container text-secondary-on transition hover:bg-secondary hover:text-white"
        >
          <CheckIcon className="h-5 w-5" />
        </button>
      </div>
      <footer className="flex items-center justify-between gap-2 border-t border-outline pt-2">
        <span><StoreLink url={item.url} /></span>
        <button type="button" onClick={() => setEditing(true)} className="inline-flex min-h-11 items-center rounded-full px-3 text-label-md text-ink-soft hover:bg-surface-high">
          Editar
        </button>
      </footer>
      {received && <ReceivedModal itemId={item.id} itemName={item.name} onClose={closeReceived} />}
      {/* O formulário só é montado ao abrir, sempre a partir dos dados atuais do item. */}
      {editing && (
        <Modal title="Editar desejo" onClose={close}>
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
              Remover desejo
            </ConfirmButton>
          </form>
        </Modal>
      )}
    </li>
  );
}
