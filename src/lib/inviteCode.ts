/** Código de convite: 3 letras e 4 números, ex.: SIL-8821. */
export const CODE_LENGTH = 8;

/** Máscara do campo: maiúsculas e o "-" depois de 3 caracteres. `previous` permite apagar o "-". */
export function formatCode(raw: string, previous = "") {
  const c = raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, CODE_LENGTH - 1);
  if (c.length > 3) return `${c.slice(0, 3)}-${c.slice(3)}`;
  const deleting = raw.length < previous.length;
  return c.length === 3 && (!deleting || raw.endsWith("-")) ? `${c}-` : c;
}

const randomLetter = () => String.fromCharCode(65 + Math.floor(Math.random() * 26));

/** Letras do sobrenome do grupo; sem uma palavra que sirva (ou com `random`), letras sorteadas. */
export function makeCode(name: string, random = false) {
  const word = name
    .normalize("NFD")
    .toUpperCase()
    .replace(/[^A-Z\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length >= 3)
    .pop();
  const letters = !random && word ? word.slice(0, 3) : randomLetter() + randomLetter() + randomLetter();
  return `${letters}-${Math.floor(1000 + Math.random() * 9000)}`;
}
