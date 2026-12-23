/** Valor do desejo, sempre em centavos (inteiro). Os dígitos entram pela direita: "8990" vira R$ 89,90. */
const MAX_DIGITS = 9; // até R$ 9.999.999,99

/** Lê o que foi digitado (só os dígitos contam); null se vazio ou zero. */
export function parsePrice(text: string): number | null {
  const digits = text.replace(/\D/g, "").replace(/^0+/, "").slice(0, MAX_DIGITS);
  return digits ? Number(digits) : null;
}

export function formatPrice(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Máscara do campo: reformata a cada tecla; "" quando não sobra valor. */
export function maskPrice(text: string) {
  const cents = parsePrice(text);
  return cents === null ? "" : formatPrice(cents);
}
