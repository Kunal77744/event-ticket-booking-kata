export default function AlertBanner({ type = 'info', message }) {
  if (!message) return null;

  const styles =
    type === 'error'
      ? 'bg-rose-50 border-rose-200 text-rose-700'
      : 'bg-emerald-50 border-emerald-200 text-emerald-700';

  return (
    <div role="status" className={`rounded-xl border px-4 py-3 text-sm ${styles}`}>
      {message}
    </div>
  );
}
