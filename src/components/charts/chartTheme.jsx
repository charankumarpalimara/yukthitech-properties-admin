/** Shared Recharts styling for admin dashboards */

export const CHART_COLORS = {
  primary: '#023526',
  primaryMid: '#034432',
  primaryLight: '#5A9F85',
  gold: '#C5A880',
  goldDark: '#9C7F56',
  slate: '#64748B',
  grid: '#E2E8F0',
  dark: '#2E353A',
};

export const axisTick = {
  fontSize: 11,
  fontWeight: 600,
  fill: '#94A3B8',
};

export const chartMargin = {
  top: 16,
  right: 20,
  left: 4,
  bottom: 8,
};

export const gridProps = {
  strokeDasharray: '4 4',
  stroke: CHART_COLORS.grid,
  vertical: false,
};

export function ChartTooltip({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 text-md shadow-lg">
      {label && <p className="mb-2 font-semibold text-slate-800">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, i) => {
          const value = formatter ? formatter(entry.value, entry.name) : entry.value;
          return (
            <p key={i} className="flex items-center gap-2 text-slate-600">
              <span
                className="inline-block h-2 w-2 shrink-0 rounded-full"
                style={{ background: entry.color || entry.payload?.fill }}
              />
              <span className="font-medium text-slate-500">{entry.name}:</span>
              <span className="font-bold tabular-nums text-slate-800">{value}</span>
            </p>
          );
        })}
      </div>
    </div>
  );
}

export function formatRupeeAxis(value) {
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}K`;
  return `₹${value}`;
}

export function formatRupeeTooltip(value) {
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

export function formatCountAxis(value) {
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return value;
}
