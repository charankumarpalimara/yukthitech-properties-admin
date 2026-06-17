import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  CHART_COLORS,
  axisTick,
  chartMargin,
  gridProps,
  ChartTooltip,
  formatRupeeAxis,
  formatRupeeTooltip,
} from './chartTheme.jsx';

export default function RevenueChart({ data, height = 300 }) {
  if (!data?.length) {
    return (
      <div className="flex items-center justify-center text-md text-slate-400" style={{ height }}>
        No revenue data for this period
      </div>
    );
  }

  const peak = Math.max(...data.map(d => d.revenue || 0));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4 px-1">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Peak month</p>
          <p className="text-lg font-bold tabular-nums text-slate-900">{formatRupeeTooltip(peak)}</p>
        </div>
        <div className="ml-auto flex items-center gap-4 text-md">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-500">
            <span className="h-0.5 w-4 rounded-full bg-primary" />
            Revenue
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={chartMargin}>
          <defs>
            <linearGradient id="dashboardRevenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.primary} stopOpacity={0.22} />
              <stop offset="55%" stopColor={CHART_COLORS.primaryMid} stopOpacity={0.08} />
              <stop offset="100%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="dashboardRevenueStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={CHART_COLORS.primary} />
              <stop offset="100%" stopColor={CHART_COLORS.gold} />
            </linearGradient>
          </defs>
          <CartesianGrid {...gridProps} />
          <XAxis
            dataKey="month"
            tick={axisTick}
            axisLine={false}
            tickLine={false}
            dy={8}
          />
          <YAxis
            tick={axisTick}
            axisLine={false}
            tickLine={false}
            tickFormatter={formatRupeeAxis}
            width={56}
            dx={-4}
          />
          <Tooltip
            content={
              <ChartTooltip formatter={v => formatRupeeTooltip(v)} />
            }
            cursor={{ stroke: CHART_COLORS.primary, strokeWidth: 1, strokeDasharray: '4 4' }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke="url(#dashboardRevenueStroke)"
            strokeWidth={2.5}
            fill="url(#dashboardRevenueFill)"
            dot={{ r: 3, fill: CHART_COLORS.primary, stroke: '#fff', strokeWidth: 2 }}
            activeDot={{
              r: 6,
              fill: CHART_COLORS.primary,
              stroke: '#fff',
              strokeWidth: 3,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
