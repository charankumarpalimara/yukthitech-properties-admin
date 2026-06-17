import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import RevenueChart from '../components/charts/RevenueChart';
import UserGrowthChart from '../components/charts/UserGrowthChart';
import SubscriptionPieChart from '../components/charts/SubscriptionPieChart';
import TablePrice from '../components/ui/TablePrice';
import {
  TrendingUp, Users, Building2, Star, Clock, IndianRupee,
  AlertCircle, RefreshCw, Activity, BarChart3, MapPin, Bell,
} from 'lucide-react';
import { fetchAllDashboardData, clearError, sendAlertToExpiredSubscribers } from '../redux/slices/dashboardSlice';

const KPI_ICONS = {
  users: Users,
  star: Star,
  building: Building2,
  rupee: IndianRupee,
  chart: BarChart3,
};

const KPI_STYLES = {
  blue: { icon: 'bg-blue-50 text-blue-600', ring: 'ring-blue-100' },
  amber: { icon: 'bg-[#F3EDE2] text-[#604B30]', ring: 'ring-[#E7DBC5]' },
  primary: { icon: 'bg-[#F0F7F4] text-primary', ring: 'ring-primary/15' },
  gold: { icon: 'bg-[#F3EDE2] text-[#9C7F56]', ring: 'ring-[#E7DBC5]' },
  green: { icon: 'bg-emerald-50 text-emerald-600', ring: 'ring-emerald-100' },
  purple: { icon: 'bg-violet-50 text-violet-600', ring: 'ring-violet-100' },
};

const ACTIVITY_STYLES = {
  new_user: { icon: Users, bg: 'bg-blue-50 text-blue-600' },
  subscription: { icon: Star, bg: 'bg-[#F3EDE2] text-[#604B30]' },
  property: { icon: Building2, bg: 'bg-emerald-50 text-emerald-600' },
};

function Panel({ eyebrow, title, subtitle, action, children, bodyClass = 'p-5', accent }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {accent && (
        <div className="h-0.5 bg-gradient-to-r from-primary via-[#034432] to-[#C5A880]" />
      )}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{eyebrow}</p>
          )}
          <h3 className="text-md font-bold text-slate-900">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 text-md font-medium text-slate-500">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      <div className={bodyClass}>{children}</div>
    </div>
  );
}

function KpiCard({ kpi, onClick }) {
  const Icon = KPI_ICONS[kpi.icon] || BarChart3;
  const style = KPI_STYLES[kpi.color] || KPI_STYLES.primary;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all hover:border-primary/30 hover:shadow-md ${onClick ? 'cursor-pointer' : 'cursor-default'}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ${style.icon} ${style.ring}`}>
          <Icon size={18} />
        </div>
        {kpi.change && (
          <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-50 px-1.5 py-0.5 text-xs font-bold text-emerald-700">
            <TrendingUp size={10} />
            {kpi.change}
          </span>
        )}
      </div>
      <p className="mt-3 text-2xl font-bold tabular-nums leading-none text-slate-900">{kpi.value}</p>
      <p className="mt-1.5 text-md font-medium text-slate-500">{kpi.label}</p>
    </button>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="h-[120px] rounded-xl bg-slate-100" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-[360px] rounded-xl bg-slate-100 lg:col-span-8" />
        <div className="h-[360px] rounded-xl bg-slate-100 lg:col-span-4" />
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-[340px] rounded-xl bg-slate-100 lg:col-span-7" />
        <div className="h-[340px] rounded-xl bg-slate-100 lg:col-span-5" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    kpis, revenueData, userGrowthData, recentActivity, topCities,
    subscriptionPieData, expiredSubscribers, analytics, isLoading, error,
  } = useSelector(s => s.dashboard);

  useEffect(() => {
    dispatch(fetchAllDashboardData());
  }, [dispatch]);

  const handleRetry = () => {
    dispatch(clearError());
    dispatch(fetchAllDashboardData());
  };

  const handleDraftClick = () => {
    navigate('/properties?status=draft');
  };

  const handleSendAlert = (e) => {
    const subject = 'Subscription Renewal Reminder';
    const message = 'Your subscription has expired. Please renew to continue enjoying our services.';

    const button = e.currentTarget;
    button.disabled = true;
    button.innerHTML = '<svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Sending...';

    dispatch(sendAlertToExpiredSubscribers({ subject, message }))
      .unwrap()
      .then((result) => {
        const notification = document.createElement('div');
        notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg z-50 max-w-md';
        notification.innerHTML = `
          <div class="flex items-start gap-3">
            <div class="flex-shrink-0">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
            <div class="flex-1">
              <h4 class="font-bold">Alert Sent Successfully!</h4>
              <p class="text-md mt-1">Alert sent to ${result.user?.name || 'last expired user'}</p>
              <div class="mt-2 text-md opacity-90">
                <div>📧 ${result.user?.email || 'N/A'}</div>
                <div>📱 Plan: ${result.user?.plan || 'N/A'}</div>
                <div>📅 Expired: ${result.user?.expiredDate ? new Date(result.user.expiredDate).toLocaleDateString() : 'N/A'}</div>
              </div>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" class="flex-shrink-0">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        `;
        document.body.appendChild(notification);
        setTimeout(() => {
          if (notification.parentElement) notification.remove();
        }, 5000);
      })
      .catch((err) => {
        const errorMessage =
          typeof err === 'string'
            ? err
            : err?.message || 'Something went wrong while sending the alert';
        const isNoExpiredUsers = /no expired users found/i.test(errorMessage);
        const errorNotification = document.createElement('div');
        errorNotification.className = `fixed top-4 right-4 text-white px-6 py-4 rounded-lg shadow-lg z-50 max-w-md ${
          isNoExpiredUsers ? 'bg-primary' : 'bg-red-500'
        }`;
        errorNotification.innerHTML = `
          <div class="flex items-start gap-3">
            <div class="flex-shrink-0">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
            <div class="flex-1">
              <h4 class="font-bold">${isNoExpiredUsers ? 'No Expired Subscribers' : 'Alert Not Sent'}</h4>
              <p class="text-md mt-1">${errorMessage}</p>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" class="flex-shrink-0">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        `;
        document.body.appendChild(errorNotification);
        setTimeout(() => {
          if (errorNotification.parentElement) errorNotification.remove();
        }, 5000);
      })
      .finally(() => {
        button.disabled = false;
        button.innerHTML = '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> Send Alert';
      });
  };

  const maxListings = Math.max(...(topCities?.map(c => c.listings) || [1]), 1);
  const momentumDown = analytics?.revenueMomentumTrend === 'down';
  const hasExpired = expiredSubscribers.length > 0;

  return (
    <div className="space-y-6 pb-20">
      {/* Page header */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="h-1 bg-gradient-to-r from-primary via-[#034432] to-[#C5A880]" />
        <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Overview</p>
            <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>
            <p className="mt-1 text-md font-medium text-slate-500">
              Live analytics for revenue, users, properties, and subscriptions
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-md font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              All systems operational
            </span>
            {isLoading && (
              <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-md font-medium text-slate-600">
                <RefreshCw size={13} className="animate-spin text-slate-400" />
                Updating…
              </span>
            )}
            <button
              type="button"
              onClick={handleRetry}
              className="btn-page-action gap-2 font-semibold"
            >
              <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
              Refresh data
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="shrink-0 text-rose-500" size={20} />
            <div>
              <p className="font-bold text-rose-900">Failed to load dashboard data</p>
              <p className="text-md text-rose-700">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-md font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw size={13} />
            Retry
          </button>
        </div>
      )}

      {isLoading && !error && <DashboardSkeleton />}

      {(!isLoading && !error) && (
        <>
          {/* KPI row — equal cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {kpis.map(kpi => (
              <KpiCard
                key={kpi.id}
                kpi={kpi}
                onClick={kpi.id === 'draft-properties' ? handleDraftClick : undefined}
              />
            ))}
          </div>

          {/* Expired alert — compact, only prominent when needed */}
          <Panel
            eyebrow="Subscription health"
            title={hasExpired ? `${expiredSubscribers.length} expired subscriber${expiredSubscribers.length > 1 ? 's' : ''}` : 'No expired subscribers'}
            bodyClass="p-0"
            action={
              <button
                type="button"
                onClick={handleSendAlert}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-md font-semibold text-white transition-colors ${
                  hasExpired ? 'bg-rose-600 hover:bg-rose-700' : 'bg-primary hover:bg-primary-dark'
                }`}
              >
                <Bell size={15} />
                Send alert
              </button>
            }
          >
            {hasExpired ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/80">
                      <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">Name</th>
                      <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">Email</th>
                      <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">Mobile</th>
                      <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">Plan</th>
                      <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">Expired on</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {expiredSubscribers.map(subscriber => (
                      <tr key={subscriber._id} className="hover:bg-slate-50/50">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-50 text-sm font-bold text-rose-600">
                              {(subscriber.userId?.name || '?')[0]}
                            </span>
                            <span className="font-semibold text-slate-800">{subscriber.userId?.name || 'N/A'}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-md text-slate-600">{subscriber.userId?.email || 'N/A'}</td>
                        <td className="px-5 py-3.5 text-md text-slate-600">{subscriber.userId?.mobile || 'N/A'}</td>
                        <td className="px-5 py-3.5">
                          <span className="rounded-md bg-[#F3EDE2] px-2 py-0.5 text-xs font-bold text-[#604B30]">
                            {subscriber.plan?.name || 'N/A'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="inline-flex items-center gap-1 text-md font-semibold text-rose-600">
                            <Clock size={13} />
                            {new Date(subscriber.endDate).toLocaleDateString()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex items-center gap-3 px-5 py-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <Star size={18} />
                </div>
                <div>
                  <p className="font-semibold text-slate-800">All subscriptions are active</p>
                  <p className="text-md text-slate-500">No renewal reminders needed right now</p>
                </div>
              </div>
            )}
          </Panel>

          {/* Charts — revenue + subscriptions */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <Panel
                accent
                eyebrow="Revenue"
                title="Market performance"
                subtitle="Monthly subscription revenue trend"
                bodyClass="bg-gradient-to-b from-slate-50/80 to-white p-5"
                action={
                  analytics?.revenueMomentum ? (
                    <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${
                      momentumDown
                        ? 'border-rose-100 bg-rose-50 text-rose-600'
                        : 'border-emerald-100 bg-emerald-50 text-emerald-600'
                    }`}>
                      <Activity size={12} />
                      {analytics.revenueMomentum} momentum
                    </span>
                  ) : null
                }
              >
                <RevenueChart data={revenueData} height={320} />
              </Panel>
            </div>

            <div className="lg:col-span-4">
              <Panel
                eyebrow="Plans"
                title="Subscription mix"
                subtitle="Active plan distribution"
                bodyClass="p-5"
              >
                <SubscriptionPieChart data={subscriptionPieData} />
              </Panel>
            </div>
          </div>

          {/* User growth + activity */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Panel
                eyebrow="Growth"
                title="User acquisition"
                subtitle="Total vs new sign-ups by month"
                bodyClass="bg-gradient-to-b from-slate-50/80 to-white p-5"
              >
                <UserGrowthChart data={userGrowthData} height={300} />
              </Panel>
            </div>

            <div className="lg:col-span-5">
              <Panel eyebrow="Activity" title="Recent events" bodyClass="p-0">
                <div className="max-h-[380px] overflow-y-auto">
                  {recentActivity.length === 0 ? (
                    <p className="px-5 py-12 text-center text-md text-slate-400">No recent activity</p>
                  ) : (
                    <div className="relative px-5 py-4">
                      <div className="absolute bottom-4 left-[2.35rem] top-4 w-px bg-slate-200" />
                      <div className="space-y-1">
                        {recentActivity.map(item => {
                          const config = ACTIVITY_STYLES[item.type] || ACTIVITY_STYLES.new_user;
                          const Icon = config.icon;
                          return (
                            <div key={item.id} className="relative flex gap-3 rounded-xl py-3 pl-0 pr-2 transition-colors hover:bg-slate-50/80">
                              <div className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-4 ring-white ${config.bg}`}>
                                <Icon size={15} />
                              </div>
                              <div className="min-w-0 flex-1 pt-0.5">
                                <p className="text-md font-medium leading-snug text-slate-700">{item.message}</p>
                                <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-slate-400">
                                  <Clock size={11} />
                                  {item.time}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </Panel>
            </div>
          </div>

          {/* Top cities — full width table */}
          <Panel
            eyebrow="Geography"
            title="Top cities by listings"
            subtitle="Market share and revenue by location"
            bodyClass="p-0"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80">
                    <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">Rank</th>
                    <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">City</th>
                    <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">Listings</th>
                    <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">Revenue</th>
                    <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">Growth</th>
                    <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">Market share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {topCities?.slice(0, 6)?.map((city, i) => {
                    const pct = Math.round((city.listings / maxListings) * 100);
                    return (
                      <tr key={city.city} className="transition-colors hover:bg-slate-50/60">
                        <td className="px-5 py-4">
                          <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${
                            i === 0
                              ? 'bg-[#F3EDE2] text-[#604B30]'
                              : 'bg-slate-100 text-slate-400'
                          }`}>
                            {i + 1}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0F7F4] text-primary ring-1 ring-primary/10">
                              <MapPin size={15} />
                            </div>
                            <span className="font-semibold text-slate-800">{city.city}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-md font-bold tabular-nums text-slate-700">
                          {city.listings.toLocaleString()}
                        </td>
                        <td className="px-5 py-4">
                          <TablePrice>{city.revenue}</TablePrice>
                        </td>
                        <td className="px-5 py-4">
                          <span className="inline-flex rounded-lg border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                            {city.growth}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex min-w-[140px] items-center gap-3">
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-primary to-[#C5A880] transition-all duration-700"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-10 text-right text-md font-bold tabular-nums text-slate-600">
                              {pct}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        </>
      )}
    </div>
  );
}
