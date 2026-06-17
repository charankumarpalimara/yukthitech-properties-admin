import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartTooltip } from './chartTheme.jsx';

export default function SubscriptionPieChart({ data }) {
  if (!data?.length) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center text-md text-slate-400">
        No subscription data available
      </div>
    );
  }

  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="relative mx-auto w-full max-w-[220px]">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={68}
              outerRadius={96}
              paddingAngle={4}
              dataKey="value"
              stroke="#fff"
              strokeWidth={3}
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              content={
                <ChartTooltip formatter={v => `${Number(v).toLocaleString()} subscribers`} />
              }
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-3xl font-bold tabular-nums leading-none text-slate-900">{total}</p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Subscribers</p>
        </div>
      </div>

      <div className="space-y-4">
        {data.map(item => {
          const pct = total ? Math.round((item.value / total) * 100) : 0;
          return (
            <div key={item.name}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: item.color }}
                  />
                  <span className="truncate text-md font-semibold text-slate-600">{item.name}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-md font-bold tabular-nums text-slate-800">{item.value}</span>
                  <span className="text-xs font-bold text-slate-400">{pct}%</span>
                </div>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${pct}%`, background: item.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
