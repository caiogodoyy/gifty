export function SizeChips({ shirt, pants, shoe }: { shirt: string | null; pants: string | null; shoe: string | null }) {
  const list = [
    { label: "Camisa", v: shirt },
    { label: "Calça", v: pants },
    { label: "Calçado", v: shoe },
  ].filter((x) => x.v);
  if (list.length === 0) return null;
  return (
    <ul aria-label="Tamanhos" className="flex flex-wrap gap-2">
      {list.map(({ label, v }) => (
        <li key={label} className="chip">{label}: {v}</li>
      ))}
    </ul>
  );
}
