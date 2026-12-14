"use client";

/** Campo de data de nascimento (controlado): obrigatório no cadastro, opcional no perfil. */
export function BirthDateField({ value, onChange, required = false }: { value: string; onChange: (value: string) => void; required?: boolean }) {
  return (
    <label className="field">
      <span className="field-label">
        Data de nascimento {!required && <span className="font-normal text-ink-soft">(opcional)</span>}
      </span>
      <input
        className="input min-w-0 appearance-none"
        type="date"
        name="birthDate"
        autoComplete="bday"
        min="1900-01-01"
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
