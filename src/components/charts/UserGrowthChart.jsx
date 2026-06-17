import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  CHART_COLORS,
  axisTick,
  chartMargin,
  gridProps,
  ChartTooltip,
  formatCountAxis,
} from './chartTheme.jsx';

export default function UserGrowthChart({ data, height = 280 }) {
  if (!data?.length) {
    return (
      <div className="flex items-center justify-center text-md text-slate-400" style={{ height }}>
        No user growth data for this period
      </div>
    );
  }

  const latest = data[data.length - 1];
  const newUsersTotal = data.reduce((sum, row) => sum + (row.newUsers || 0), 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-6 px-1">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total users</p>
          <p className="text-lg font-bold tabular-nums text-slate-900">
            {(latest?.users || 0).toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">New this period</p>
          <p className="text-lg font-bold tabular-nums text-[#9C7F56]">
            +{newUsersTotal.toLocaleString()}
          </p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ ...chartMargin, bottom: 4 }}>
          <defs>
            <linearGradient id="dashboardUsersTotal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.dark} stopOpacity={0.12} />
              <stop offset="100%" stopColor={CHART_COLORS.dark} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="dashboardUsersNew" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.gold} stopOpacity={0.28} />
              <stop offset="100%" stopColor={CHART_COLORS.gold} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} dy={8} />
          <YAxis
            tick={axisTick}
            axisLine={false}
            tickLine={false}
            tickFormatter={formatCountAxis}
            width={44}
            dx={-4}
          />
          <Tooltip
            content={
              <ChartTooltip formatter={v => Number(v).toLocaleString()} />
            }
            cursor={{ stroke: CHART_COLORS.grid, strokeWidth: 1 }}
          />
          <Legend
            verticalAlign="top"
            align="right"
            height={28}
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 12, fontWeight: 600, paddingBottom: 8 }}
          />
          <Area
            type="monotone"
            dataKey="users"
            name="Total users"
            stroke={CHART_COLORS.dark}
            strokeWidth={2.5}
            fill="url(#dashboardUsersTotal)"
            dot={false}
            activeDot={{ r: 5, fill: CHART_COLORS.dark, stroke: '#fff', strokeWidth: 2 }}
          />
          <Area
            type="monotone"
            dataKey="newUsers"
            name="New users"
            stroke={CHART_COLORS.goldDark}
            strokeWidth={2.5}
            fill="url(#dashboardUsersNew)"
            dot={false}
            activeDot={{ r: 5, fill: CHART_COLORS.goldDark, stroke: '#fff', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
