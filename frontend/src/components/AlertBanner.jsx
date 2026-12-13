import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function AlertBanner({ type = 'info', message, onDismiss, floating = false }) {
  if (!message) return null;

  const isError = type === 'error';
  const styles = isError
    ? 'bg-light-error-container text-light-on-error-container border-light-outline-variant'
    : 'bg-success-container text-on-success-container border-light-outline-variant';

  const position = floating
    ? 'fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100%-2.5rem)] shadow-lg'
    : '';

  return (
    <div
      role="status"
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${styles} ${position}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {isError ? (
          <AlertCircle className="h-4 w-4 shrink-0" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0" />
        )}
        <span className="break-words">{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="p-1 rounded-md hover:bg-black/10 transition-colors shrink-0"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
