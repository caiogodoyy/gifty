"use client";

/** Campo de data de nascimento (controlado): obrigatório no cadastro e no perfil. */
export function BirthDateField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="field">
      <span className="field-label">Data de nascimento</span>
      <input
        className="input min-w-0 appearance-none"
        type="date"
        name="birthDate"
        autoComplete="bday"
        min="1900-01-01"
        value={value}
        required
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
