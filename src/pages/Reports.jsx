import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend,
} from 'recharts';
import { Download, TrendingUp, TrendingDown, Users, Building2, CreditCard, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import {
  setDateRange,
  setActiveTab,
  fetchReportsOverview,
} from '../redux/slices/reportsSlice';
import { exportReportsCsv } from '../utils/exportReports';
import Select from '../components/ui/Select';
import { apBtnAction } from '../adminPanelTw';

const selectFieldClass =
  '!bg-white !border-slate-200 hover:!border-slate-300 !rounded-xl focus:!ring-4 focus:!ring-primary/5 focus:!border-primary/20 transition-all !py-2.5 !text-md !font-medium !shadow-sm cursor-pointer';

const selectLabelClass = '!font-semibold !text-slate-500';

const KPI_THEMES = {
  revenue: { icon: CreditCard, style: 'bg-[#F0F7F4] text-primary ring-primary/15' },
  buyers: { icon: Users, style: 'bg-blue-50 text-blue-600 ring-blue-100' },
  properties: { icon: Building2, style: 'bg-emerald-50 text-emerald-600 ring-emerald-100' },
  subscriptions: { icon: TrendingUp, style: 'bg-[#F3EDE2] text-[#9C7F56] ring-[#E7DBC5]' },
};

const RANGE_SUMMARY = { '3months': '3 Months', '6months': '6 Months', '1year': '1 Year' };
const DATE_RANGE_OPTIONS = [
  { value: '3months', label: 'Last 3 months' },
  { value: '6months', label: 'Last 6 months' },
  { value: '1year', label: 'Last 1 year' },
];
const tabs = [
  { key: 'revenue', label: 'Revenue', icon: CreditCard },
  { key: 'users', label: 'Users', icon: Users },
  { key: 'properties', label: 'Properties', icon: Building2 },
];

function RevenueTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 text-md shadow-sm">
      <p className="font-semibold text-slate-700 mb-1.5">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="flex items-center gap-1.5 mb-0.5" style={{ color: p.color }}>
          <span className="w-2 h-2 rounded-sm inline-block shrink-0" style={{ background: p.color }} />
          {p.name}: <span className="font-medium text-slate-700">₹{Number(p.value).toLocaleString('en-IN')}</span>
        </p>
      ))}
    </div>
  );
}

function trendClass(trend) {
  if (trend === 'down') return 'text-rose-600 bg-rose-50 border-rose-100';
  if (trend === 'up') return 'text-emerald-600 bg-emerald-50 border-emerald-100';
  return 'text-slate-500 bg-slate-50 border-slate-100';
}

function KpiTile({ label, value, change, trend, themeKey }) {
  const theme = KPI_THEMES[themeKey] || KPI_THEMES.revenue;
  const Icon = theme.icon;
  const TrendIcon = trend === 'down' ? TrendingDown : TrendingUp;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ${theme.style}`}>
          <Icon size={18} />
        </div>
        {change && (
          <span className={`inline-flex items-center gap-0.5 rounded-md border px-1.5 py-0.5 text-xs font-bold ${trendClass(trend)}`}>
            <TrendIcon size={10} />
            {change}
          </span>
        )}
      </div>
      <p className="mt-3 text-2xl font-bold tabular-nums leading-none text-slate-900">{value}</p>
      <p className="mt-1.5 text-md font-medium text-slate-500">{label}</p>
    </div>
  );
}

function ReportPanel({ eyebrow, title, action, children, bodyClass = 'p-5' }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{eyebrow}</p>
          )}
          <h3 className="text-md font-bold text-slate-900">{title}</h3>
        </div>
        {action}
      </div>
      <div className={bodyClass}>{children}</div>
    </div>
  );
}

export default function Reports() {
  const dispatch = useDispatch();
  const {
    dateRange,
    activeTab,
    loading,
    error,
    summary,
    revenueByMonth,
    revenueByPlan,
    planKeys,
    revenueMomentum,
    userGrowth,
    propertyByType,
  } = useSelector((s) => s.reports);

  useEffect(() => {
    dispatch(fetchReportsOverview(dateRange));
  }, [dispatch, dateRange]);

  const handleExport = async () => {
    try {
      await exportReportsCsv(dateRange);
      toast.success('Report exported successfully');
    } catch (err) {
      console.error('Export error:', err);
      toast.error('Failed to export report');
    }
  };

  const rangeLabel = RANGE_SUMMARY[dateRange] || '6M';

  const summaryCards = summary
    ? [
        {
          label: `Total Revenue (${rangeLabel})`,
          value: summary.totalRevenue.display,
          change: summary.totalRevenue.change,
          trend: summary.totalRevenue.trend,
          themeKey: 'revenue',
        },
        {
          label: `New Buyers (${rangeLabel})`,
          value: summary.newBuyers.display,
          change: summary.newBuyers.change,
          trend: summary.newBuyers.trend,
          themeKey: 'buyers',
        },
        {
          label: `Properties Listed (${rangeLabel})`,
          value: summary.propertiesListed.display,
          change: summary.propertiesListed.change,
          trend: summary.propertiesListed.trend,
          themeKey: 'properties',
        },
        {
          label: `New Subscriptions (${rangeLabel})`,
          value: summary.newSubscriptions.display,
          change: summary.newSubscriptions.change,
          trend: summary.newSubscriptions.trend,
          themeKey: 'subscriptions',
        },
      ]
    : [];

  const momentumTrend = revenueMomentum?.trend || 'neutral';
  const MomentumIcon = momentumTrend === 'down' ? TrendingDown : TrendingUp;

  return (
    <div className="space-y-6 pb-20">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="h-1 bg-gradient-to-r from-primary via-[#034432] to-[#C5A880]" />
        <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Analytics</p>
            <h1 className="text-xl font-bold text-slate-900">Enterprise Analytics</h1>
            <p className="mt-1 text-md font-medium text-slate-500">
              Platform performance metrics — live data
              <span className="ml-1 font-semibold text-primary">· {RANGE_SUMMARY[dateRange]}</span>
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="w-44 sm:w-48">
              <Select
                label="Period"
                value={dateRange}
                onChange={e => dispatch(setDateRange(e.target.value))}
                options={DATE_RANGE_OPTIONS}
                placeholder={null}
                className={selectFieldClass}
                labelClassName={selectLabelClass}
              />
            </div>
            <button
              type="button"
              onClick={handleExport}
              disabled={loading}
              className={`${apBtnAction} shrink-0 disabled:opacity-50`}
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-md font-medium text-rose-700">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading && !summary
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-[120px] animate-pulse rounded-xl bg-slate-100" />
            ))
          : summaryCards.map(card => (
              <KpiTile
                key={card.label}
                label={card.label}
                value={card.value}
                change={card.change}
                trend={card.trend}
                themeKey={card.themeKey}
              />
            ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => dispatch(setActiveTab(tab.key))}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-md font-semibold transition-all ${
                isActive
                  ? 'border-primary bg-primary text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-500 hover:border-primary/30 hover:text-slate-700'
              }`}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'revenue' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ReportPanel
              eyebrow="Revenue"
              title="Revenue trajectory"
              action={
                <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${trendClass(momentumTrend)}`}>
                  <MomentumIcon size={12} />
                  {revenueMomentum?.change || '0%'} momentum
                </span>
              }
            >
              {loading ? (
                <div className="flex h-[350px] items-center justify-center text-md text-slate-400">Loading chart…</div>
              ) : revenueByMonth?.length > 0 && planKeys?.length > 0 ? (
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={revenueByMonth} margin={{ top: 20, right: 30, left: 20, bottom: 20 }} barSize={12}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fontWeight: 600, fill: '#94A3B8' }} axisLine={false} tickLine={false} dy={10} />
                    <YAxis tick={{ fontSize: 10, fontWeight: 600, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v}`} dx={-10} />
                    <Tooltip content={<RevenueTooltip />} cursor={{ fill: '#F8FAFC' }} />
                    <Legend wrapperStyle={{ fontSize: 11, fontWeight: 600 }} />
                    {planKeys.map(plan => (
                      <Bar key={plan.key} dataKey={plan.key} name={plan.name} fill={plan.color} radius={[2, 2, 0, 0]} stackId="revenue" />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-[350px] items-center justify-center text-md text-slate-400">No subscription revenue in this period</div>
              )}
            </ReportPanel>
          </div>

          <div className="lg:col-span-4">
            <ReportPanel eyebrow="Plans" title="Split by plan" bodyClass="p-5 flex flex-col">
              <div className="min-h-[250px] flex-1">
                {revenueByPlan?.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={revenueByPlan}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={85}
                        paddingAngle={6}
                        dataKey="value"
                        nameKey="name"
                      >
                        {revenueByPlan.map((e, i) => (
                          <Cell key={i} fill={e.color} strokeWidth={0} />
                        ))}
                      </Pie>
                      <Tooltip formatter={v => [`₹${Number(v).toLocaleString('en-IN')}`, '']} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-[250px] items-center justify-center text-md text-slate-400">No data</div>
                )}
              </div>
              <div className="mt-6 space-y-3">
                {(revenueByPlan || []).map(item => (
                  <div key={item.name} className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="h-2 w-2 shrink-0 rounded-full" style={{ background: item.color }} />
                      <span className="truncate text-md font-semibold text-slate-500">{item.name}</span>
                    </div>
                    <span className="shrink-0 text-md font-bold tabular-nums text-slate-700">
                      ₹{item.value.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </ReportPanel>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <ReportPanel eyebrow="Users" title="User acquisition trend">
          {loading ? (
            <div className="flex h-[350px] items-center justify-center text-md text-slate-400">Loading chart…</div>
          ) : userGrowth?.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={userGrowth} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <defs>
                  <linearGradient id="colorTotalUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2E353A" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#2E353A" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorNewUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#023526" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#023526" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 10, fontWeight: 600, fill: '#94A3B8' }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={{ fontSize: 10, fontWeight: 600, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={v => (v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v)} dx={-10} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11, fontWeight: 600 }} />
                <Area type="monotone" dataKey="totalUsers" name="Total Users" stroke="#2E353A" strokeWidth={2.5} fill="url(#colorTotalUsers)" />
                <Area type="monotone" dataKey="newUsers" name="New Users" stroke="#023526" strokeWidth={2.5} fill="url(#colorNewUsers)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[350px] items-center justify-center text-md text-slate-400">No user data in this period</div>
          )}
        </ReportPanel>
      )}

      {activeTab === 'properties' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ReportPanel eyebrow="Properties" title="Asset class allocation">
              <div className="aspect-square w-full max-h-[320px]">
                {propertyByType?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={propertyByType} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={6} dataKey="value" nameKey="name">
                        {propertyByType.map((e, i) => (
                          <Cell key={i} fill={e.color} strokeWidth={0} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-md text-slate-400">No properties in this period</div>
                )}
              </div>
            </ReportPanel>
          </div>
          <div className="lg:col-span-7">
            <ReportPanel eyebrow="Breakdown" title="Distribution matrix" bodyClass="p-5 flex flex-col justify-center">
              <div className="space-y-5">
                {propertyByType?.length > 0 ? (
                  propertyByType.map(d => {
                    const total = propertyByType.reduce((a, x) => a + x.value, 0);
                    const pct = total ? Math.round((d.value / total) * 100) : 0;
                    return (
                      <div key={d.name}>
                        <div className="mb-2 flex justify-between">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full" style={{ background: d.color }} />
                            <span className="text-md font-semibold text-slate-500">{d.name}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-md font-bold tabular-nums text-slate-900">{d.value.toLocaleString()}</span>
                            <span className="text-md font-bold text-slate-400">{pct}%</span>
                          </div>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full border border-slate-100 bg-slate-50">
                          <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${pct}%`, background: d.color }} />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-md text-slate-400">No property listings in this period</p>
                )}
              </div>
            </ReportPanel>
          </div>
        </div>
      )}
    </div>
  );
}
