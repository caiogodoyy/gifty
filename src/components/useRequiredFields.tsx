"use client";

/** Checagens extras por nome de campo (além de "não pode ficar vazio"). */
type Checks = Record<string, (value: string) => boolean>;

function shake(el: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  el.animate(
    [0, -8, 8, -6, 6, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
    { duration: 400 },
  );
}

/**
 * Padrão de preenchimento obrigatório do app: espalhe o retorno no <form> e marque os campos com `required`.
 * No envio, cada campo vazio ou inválido ganha contorno vermelho (`data-invalid`, ver globals.css) e treme,
 * e o envio é cancelado. Campos dentro de um elemento `hidden` (outra etapa) são ignorados.
 */
export function useRequiredFields(checks: Checks = {}, onValid?: (e: React.FormEvent<HTMLFormElement>) => void) {
  return {
    noValidate: true,
    onSubmit(e: React.FormEvent<HTMLFormElement>) {
      const fields = Array.from(e.currentTarget.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("[required]"));
      const invalid = fields.filter((el) => {
        if (el.closest("[hidden]")) return false;
        const bad = !el.value.trim() || !el.validity.valid || checks[el.name]?.(el.value) === false;
        el.toggleAttribute("data-invalid", bad);
        el.setAttribute("aria-invalid", String(bad));
        return bad;
      });
      if (invalid.length === 0) return onValid?.(e);
      e.preventDefault();
      invalid[0].focus();
      invalid.forEach(shake);
    },
    onInput(e: React.FormEvent<HTMLFormElement>) {
      const el = e.target as HTMLElement;
      if (!el.hasAttribute("data-invalid")) return;
      el.removeAttribute("data-invalid");
      el.setAttribute("aria-invalid", "false");
    },
  };
}
