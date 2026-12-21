import { ProgressBar } from "./NavigationProgress";

/** Tela de carregamento usada pelos `loading.tsx`: header e barra inferior continuam visíveis. */
export default function PageLoading() {
  return (
    <div role="status" className="pointer-events-none fixed inset-0 flex flex-col items-center justify-center gap-2">
      <ProgressBar />
      <div className="loading-delayed flex flex-col items-center gap-2">
        <span aria-hidden className="h-8 w-8 animate-spin rounded-full border-[3px] border-outline border-t-primary" />
        <p className="text-body-sm text-ink-soft">Carregando…</p>
      </div>
    </div>
  );
}
