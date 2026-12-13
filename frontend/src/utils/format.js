export function parseUtcDate(isoString) {
  if (!isoString) return new Date(NaN);
  const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(isoString);
  return new Date(hasTimezone ? isoString : `${isoString}Z`);
}

export function isEventStarted(isoString) {
  const dt = parseUtcDate(isoString);
  return Number.isNaN(dt.getTime()) ? false : dt.getTime() <= Date.now();
}

export function formatDateTime(isoString) {
  if (!isoString) return '';
  const dt = parseUtcDate(isoString);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export function toLocalDateTimeInput(isoString) {
  if (!isoString) return '';
  const dt = parseUtcDate(isoString);
  if (Number.isNaN(dt.getTime())) return '';
  const pad = (value) => String(value).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(
    dt.getHours()
  )}:${pad(dt.getMinutes())}`;
}
