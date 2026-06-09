export default function ISTDate({ date, dateString, className = '', showTime = true }) {
  const raw = date ?? dateString;
  if (!raw) return <span className={className}>—</span>;

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return <span className={className}>—</span>;

  const datePart = parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });

  if (!showTime) {
    return <span className={className}>{datePart}</span>;
  }

  const timePart = parsed.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  });

  return (
    <span className={className}>
      {datePart}
      <span className="text-slate-400 font-medium"> · {timePart}</span>
    </span>
  );
}
