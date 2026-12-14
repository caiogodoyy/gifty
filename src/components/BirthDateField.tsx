"use client";

/** Campo opcional de data de nascimento (controlado), usado no cadastro e no perfil. */
export function BirthDateField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="field">
      <span className="field-label">
        Data de nascimento <span className="font-normal text-ink-soft">(opcional)</span>
      </span>
      <input
        className="input min-w-0 appearance-none"
        type="date"
        name="birthDate"
        autoComplete="bday"
        min="1900-01-01"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
