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
import { CheckIcon, ExternalIcon, PlusIcon } from "./Icons";

type Item = { id: string; name: string; description: string | null; url: string | null; imageUrl: string | null };

const PLACEHOLDER = "Ex: Marca preferida, cor, modelo, tamanho...";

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
    <form action={action} onSubmit={validate} noValidate className="space-y-3">
      <div className="space-y-2">
        <ImageField initial={item?.imageUrl} />
        <div className="relative">
          <input
            className={`input pr-8 ${invalid ? "!border-red-600 !ring-2 !ring-red-200" : ""}`}
            name="name"
            placeholder="Nome do produto"
            defaultValue={item?.name}
            onChange={() => setInvalid(false)}
            aria-required="true"
            aria-invalid={invalid}
            maxLength={120}
          />
          <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-terracotta-600">
            *
          </span>
        </div>
        <textarea className="input min-h-20" name="description" placeholder={PLACEHOLDER} defaultValue={item?.description ?? ""} maxLength={500} />
        <input className="input" name="url" placeholder="Link da loja" defaultValue={item?.url ?? ""} maxLength={500} />
      </div>
      <SubmitButton>{submitLabel}</SubmitButton>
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
          <PlusIcon className="h-5 w-5" /> Desejo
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
    <li className="card">
      <div className="flex gap-3">
        <ItemThumb src={item.imageUrl} />
        <div className="min-w-0 flex-1">
          <p className="font-bold leading-snug">{item.name}</p>
          {item.description && <ExpandableText text={item.description} />}
          {item.url && (
            <a href={item.url} target="_blank" rel="noopener noreferrer nofollow" className="mt-1 inline-flex items-center gap-1 text-sm text-ink underline">
              Ver na loja <ExternalIcon className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-cream-200 pt-2">
        <button type="button" onClick={() => setEditing(true)} className="py-1 text-sm text-terracotta-600">
          Editar
        </button>
        <button
          type="button"
          onClick={() => setReceived(true)}
          aria-label="Recebi o presente"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-sage-700 text-white transition active:scale-90"
        >
          <CheckIcon className="h-4 w-4" />
        </button>
      </div>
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
          >
            <ConfirmButton message="Remover este item?">Remover desejo</ConfirmButton>
          </form>
        </Modal>
      )}
    </li>
  );
}
