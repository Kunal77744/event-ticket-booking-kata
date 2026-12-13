import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function AlertBanner({ type = 'info', message }) {
  if (!message) return null;

  const isError = type === 'error';
  const styles = isError
    ? 'bg-light-error-container text-light-on-error-container border-light-outline-variant'
    : 'bg-success-container text-on-success-container border-light-outline-variant';

  return (
    <div
      role="status"
      className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold ${styles}`}
    >
      {isError ? (
        <AlertCircle className="h-4 w-4 shrink-0" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0" />
      )}
      <span>{message}</span>
    </div>
  );
}
