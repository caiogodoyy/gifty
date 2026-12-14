import { ErrorIcon } from "./Icons";

export function ErrorAlert({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="alert-error">
      <ErrorIcon className="h-5 w-5 shrink-0" />
      <p>{children}</p>
    </div>
  );
}
