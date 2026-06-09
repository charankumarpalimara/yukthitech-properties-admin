/** Format Date for <input type="datetime-local" /> in the user's local timezone */
export function toDatetimeLocalValue(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Parse datetime-local string as local wall time → UTC ISO for API storage */
export function datetimeLocalToISO(datetimeLocal) {
  if (!datetimeLocal || typeof datetimeLocal !== 'string') return null;
  const [datePart, timePart] = datetimeLocal.trim().split('T');
  if (!datePart || !timePart) return null;
  const [year, month, day] = datePart.split('-').map(Number);
  const [hours, minutes] = timePart.split(':').map(Number);
  if ([year, month, day, hours, minutes].some((n) => Number.isNaN(n))) return null;
  const local = new Date(year, month - 1, day, hours, minutes, 0, 0);
  return local.toISOString();
}

/** Display stored UTC instant in India time */
export function formatScheduledDisplay(dateInput) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}
