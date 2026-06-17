import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Search, Download, AlertCircle, Users, ShieldCheck, CheckCircle, Shield, Eye, Clock, Crown, ChevronRight, Calendar, CreditCard } from 'lucide-react';
import Select from '../components/ui/Select';
import DataTable from '../components/ui/DataTable';
import TableBadge from '../components/ui/TableBadge';
import TablePrice from '../components/ui/TablePrice';
import Pagination from '../components/ui/Pagination';
import { fetchSubscribers, setStatusFilter, setPlanFilter, setSearch } from '../redux/slices/subscriptionsSlice';
import { API_URL } from '../service/api';
import { toast } from 'react-hot-toast';
import { apBtnAction, apBtnSecondary } from '../adminPanelTw';

const plans = ['All', 'Basic', 'Standard', 'Premium'];
const statuses = ['All', 'Active', 'Expired'];

const selectFieldClass =
  '!bg-white !border-slate-200 hover:!border-slate-300 !rounded-xl focus:!ring-4 focus:!ring-primary/5 focus:!border-primary/20 transition-all !py-2.5 !text-md !font-medium !shadow-sm cursor-pointer';

const selectLabelClass = '!font-semibold !text-slate-500';

const FILTER_INPUT =
  'w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 font-sans text-md font-medium text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-primary focus:ring-1 focus:ring-primary/20';

const KPI_THEME = {
  total: { icon: Users, style: 'bg-[#F0F7F4] text-primary ring-primary/15' },
  active: { icon: CheckCircle, style: 'bg-emerald-50 text-emerald-600 ring-emerald-100' },
  expired: { icon: Shield, style: 'bg-rose-50 text-rose-600 ring-rose-100' },
};

function KpiTile({ label, value, themeKey }) {
  const { icon: Icon, style } = KPI_THEME[themeKey];
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ring-1 ${style}`}>
        <Icon size={18} />
      </div>
      <p className="text-2xl font-bold tabular-nums leading-none text-slate-900">{value}</p>
      <p className="mt-1.5 text-md font-medium text-slate-500">{label}</p>
    </div>
  );
}

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const end = new Date(dateStr);
  const now = new Date();
  end.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return Math.ceil((end - now) / (1000 * 60 * 60 * 24));
}

function SubscriberMiniCard({ subscriber, variant = 'expiring', onView }) {
  const initials = subscriber.user?.name?.substring(0, 1)?.toUpperCase() || 'U';
  const daysLeft = daysUntil(subscriber.endDate);
  const isExpiring = variant === 'expiring';

  return (
    <div
      className={`group flex items-center gap-3 rounded-xl border p-3 transition-all ${
        isExpiring
          ? 'border-rose-100 bg-rose-50/40 hover:border-rose-200 hover:bg-rose-50/70'
          : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white'
      }`}
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-md font-bold uppercase ${
          isExpiring ? 'bg-white text-rose-600 ring-1 ring-rose-100' : 'bg-white text-slate-600 ring-1 ring-slate-200'
        }`}
      >
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-md font-bold text-slate-900">{subscriber.user?.name || 'Unknown'}</p>
        <p className="mt-0.5 truncate text-md font-medium text-slate-500">{subscriber.plan?.name || 'No plan'}</p>
        <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-slate-400">
          <Calendar size={11} />
          {isExpiring
            ? `Ends ${new Date(subscriber.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`
            : `Expired ${new Date(subscriber.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`}
        </p>
      </div>
      {isExpiring && daysLeft != null && daysLeft >= 0 && (
        <span className="shrink-0 rounded-lg border border-rose-200 bg-white px-2 py-1 text-xs font-bold tabular-nums text-rose-700">
          {daysLeft === 0 ? 'Today' : `${daysLeft}d`}
        </span>
      )}
      <button
        type="button"
        onClick={onView}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all ${
          isExpiring
            ? 'border-rose-200 bg-white text-rose-600 hover:bg-rose-600 hover:text-white'
            : 'border-slate-200 bg-white text-slate-500 hover:border-primary/30 hover:bg-[#F0F7F4] hover:text-primary'
        }`}
        title="View subscriber"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

function InsightPanel({ variant, eyebrow, title, count, icon: Icon, children, footer }) {
  const isAlert = variant === 'alert';
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className={`h-1 bg-gradient-to-r ${isAlert ? 'from-rose-500 via-rose-400 to-amber-400' : 'from-slate-400 via-slate-300 to-slate-200'}`} />
      <div className={`flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 ${isAlert ? 'bg-rose-50/50' : 'bg-slate-50/60'}`}>
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${
              isAlert ? 'bg-white text-rose-600 ring-rose-100' : 'bg-white text-slate-600 ring-slate-200'
            }`}
          >
            <Icon size={18} strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{eyebrow}</p>
            <h3 className="truncate text-md font-bold text-slate-900">{title}</h3>
          </div>
        </div>
        <span
          className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums ${
            isAlert ? 'border border-rose-200 bg-white text-rose-700' : 'border border-slate-200 bg-white text-slate-600'
          }`}
        >
          {count}
        </span>
      </div>
      <div className="p-3">{children}</div>
      {footer}
    </div>
  );
}

export default function Subscribers() {
  const dispatch = useDispatch();
  const {
    subscriberList,
    subscriberPagination,
    subscriberCounts,
    expiringSoonList,
    expiringSoonPagination,
    expiredUsersList,
    expiredUsersPagination,
    subscribersLoading,
    statusFilter,
    planFilter,
    searchQuery,
  } = useSelector(state => state.subscriptions);

  const [page, setPage] = useState(1);
  const [expiringPage, setExpiringPage] = useState(1);
  const [expiredPage, setExpiredPage] = useState(1);
  const [searchDraft, setSearchDraft] = useState(searchQuery || '');
  const navigate = useNavigate();

  useEffect(() => {
    setSearchDraft(searchQuery || '');
  }, [searchQuery]);

  useEffect(() => {
    const params = {
      page,
      limit: 10,
      ...(searchQuery ? { search: searchQuery } : {}),
      expiringPage,
      expiringLimit: 10,
      expiredPage,
      expiredLimit: 10,
      ...(statusFilter !== 'All' && { status: statusFilter.toLowerCase() }),
      ...(planFilter !== 'All' && { plan: planFilter }),
    };

    const request = dispatch(fetchSubscribers(params));
    return () => request.abort();
  }, [dispatch, page, expiringPage, expiredPage, statusFilter, planFilter, searchQuery]);

  const applySearch = (value) => {
    setPage(1);
    setExpiringPage(1);
    setExpiredPage(1);
    dispatch(setSearch(value));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchDraft.trim();
      if (trimmed !== (searchQuery || '')) {
        applySearch(trimmed);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchDraft]);

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      applySearch(e.currentTarget.value.trim());
    }
  };

  const handleExport = async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (statusFilter !== 'All') params.append('status', statusFilter.toLowerCase());
      if (planFilter !== 'All') params.append('plan', planFilter);

      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_URL}/subscribers/export?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `subscribers_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Subscribers exported successfully');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export subscribers');
    }
  };

  const filtered = subscriberList || [];
  const pagination = subscriberPagination || {};
  const isInitialLoad = subscribersLoading && filtered.length === 0;
  const isTableRefreshing = subscribersLoading && filtered.length > 0;

  const expiringSoon = expiringSoonList || [];
  const expiredUsers = expiredUsersList || [];

  const handleFilterChange = (type, value) => {
    if (type === 'status') dispatch(setStatusFilter(value));
    if (type === 'plan') dispatch(setPlanFilter(value));
    setPage(1);
    setExpiringPage(1);
    setExpiredPage(1);
  };

  const totalCount = pagination.total || 0;

  const columns = [
    {
      header: 'Subscriber',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-md font-bold uppercase text-primary">
            {row.user?.name?.substring(0, 1) || 'U'}
          </div>
          <div>
            <p className="font-bold text-slate-800 text-md group-hover:text-primary transition-colors leading-none">{row.user?.name || 'Unknown User'}</p>
            <div className="flex items-start flex-col gap-1.5 mt-1">
              <span className="text-md font-bold text-slate-400 tabular-nums uppercase">#SUB-{row._id.slice(-4)}</span>
              {/* <span className="w-1 h-1 rounded-full bg-slate-200" /> */}
              <span className="text-md font-medium text-slate-400">{row.user?.email}</span>
            </div>
          </div>
        </div>
      )
    },
    {
      header: 'Plan Name',
      cell: (row) => (
        <TableBadge variant="plan">{row.plan?.name || 'No Plan'}</TableBadge>
      )
    },
    {
      header: 'Period',
      cell: (row) => (
        <div>
          <p className="text-sm font-bold text-slate-700 tabular-nums">
            {new Date(row.startDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
          </p>
          <p className="text-md text-slate-500 font-medium mt-0.5">
            to {new Date(row.endDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
          </p>
        </div>
      )
    },
    {
      header: 'Amount',
      className: 'tabular-nums',
      cell: (row) => (
        <TablePrice>₹{row.plan?.price?.toLocaleString() || 0}</TablePrice>
      )
    },
    {
      header: 'Status',
      cell: (row) => (
        <TableBadge variant="status">{row.status}</TableBadge>
      )
    },
    {
      header: 'Action',
      className: 'text-center',
      cell: (row) => (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => navigate(`/subscribers/${row.user?._id}`)}
            className="group/btn rounded-xl p-2 shadow-sm btn-action-view transition-all"
            title="View details"
          >
            <Eye size={14} />
          </button>
          {/* <button className="p-2 rounded-md bg-slate-100 hover:bg-primary/10 hover:text-primary text-slate-400 transition-all shadow-sm">
            <RefreshCw size={14} />
          </button> */}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 pb-20 font-sans">
      {/* Hero header */}
      <section className="relative overflow-hidden rounded-2xl border border-[#034432]/30 bg-gradient-to-br from-[#012319] via-[#023526] to-[#034432] text-white shadow-sm">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#C5A880]/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-32 w-32 rounded-full bg-white/5 blur-2xl" />

        <div className="relative px-6 py-7 sm:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#C5A880]/30 bg-[#C5A880]/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#F3EDE2]">
                <Crown size={12} className="text-[#C5A880]" />
                Subscription desk
              </div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-[1.65rem]">Active subscribers</h1>
              <p className="mt-2 text-md font-medium text-white/70">
                Track plan lifecycles, renewals, and churn across your membership base.
                {totalCount > 0 && (
                  <span className="ml-1 font-semibold text-[#F3EDE2]">· {totalCount.toLocaleString()} on file</span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(expiringSoonPagination?.total || 0) > 0 && (
                <span className="inline-flex items-center gap-2 rounded-xl border border-rose-300/30 bg-rose-500/15 px-3.5 py-2 text-md font-bold text-rose-100">
                  <AlertCircle size={15} className="text-rose-300" />
                  <span className="tabular-nums">{expiringSoonPagination.total}</span>
                  expiring soon
                </span>
              )}
              <button
                type="button"
                onClick={handleExport}
                className={`${apBtnAction} shrink-0 rounded-xl !bg-[#C5A880] !text-[#012319] hover:!bg-[#DBC9A7]`}
              >
                <Download size={16} />
                Export CSV
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* KPIs — unchanged */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiTile label="Total subscribers" value={totalCount} themeKey="total" />
        <KpiTile label="Active plans" value={subscriberCounts?.active || 0} themeKey="active" />
        <KpiTile label="Expired" value={subscriberCounts?.expired || 0} themeKey="expired" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main table shell + filters */}
        <div className="lg:col-span-8">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-slate-50/40 px-5 py-4">
              <div className="mb-4 flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0F7F4] text-primary ring-1 ring-primary/10">
                  <CreditCard size={15} strokeWidth={1.75} />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Directory</p>
                  <p className="text-md font-bold text-slate-900">Subscriber records</p>
                </div>
              </div>

              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="min-w-0 flex-1 max-w-lg">
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Search
                  </label>
                  <div className="flex gap-2">
                    <div className="relative min-w-0 flex-1">
                      <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        className={FILTER_INPUT}
                        placeholder="Name, email, or plan…"
                        value={searchDraft}
                        onChange={e => setSearchDraft(e.target.value)}
                        onKeyDown={handleSearchKeyDown}
                      />
                    </div>
                    {(searchDraft || searchQuery) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchDraft('');
                          applySearch('');
                        }}
                        className={apBtnSecondary}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="w-36">
                    <Select
                      label="Status"
                      value={statusFilter}
                      onChange={e => handleFilterChange('status', e.target.value)}
                      options={statuses}
                      placeholder={null}
                      className={selectFieldClass}
                      labelClassName={selectLabelClass}
                    />
                  </div>
                  <div className="w-36">
                    <Select
                      label="Plan"
                      value={planFilter}
                      onChange={e => handleFilterChange('plan', e.target.value)}
                      options={plans}
                      placeholder={null}
                      className={selectFieldClass}
                      labelClassName={selectLabelClass}
                    />
                  </div>
                </div>
              </div>
            </div>

            {isTableRefreshing && (
              <div className="flex items-center gap-2 border-b border-primary/10 bg-[#F0F7F4] px-5 py-2.5 text-md font-semibold text-primary">
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                Refreshing subscribers…
              </div>
            )}

            <DataTable
              columns={columns}
              data={filtered}
              loading={isInitialLoad}
              emptyIcon={ShieldCheck}
              emptyMessage="No matching subscriptions found"
            />

            {totalCount > 0 && (
              <div className={`border-t border-slate-100 bg-slate-50/50 px-5 py-4 ${isTableRefreshing ? 'pointer-events-none opacity-60' : ''}`}>
                <Pagination
                  currentPage={page}
                  totalPages={pagination.pages || 1}
                  totalItems={totalCount}
                  pageSize={pagination.limit || 10}
                  onPageChange={setPage}
                />
              </div>
            )}
          </div>
        </div>

        {/* Sidebar insights */}
        <div className="space-y-5 lg:col-span-4">
          <InsightPanel
            variant="alert"
            eyebrow="Renewal alert"
            title="Expiring soon"
            count={expiringSoonPagination?.total || 0}
            icon={Clock}
            footer={
              (expiringSoonPagination?.pages || 1) > 1 ? (
                <div className="border-t border-slate-100 bg-slate-50/50 px-3 py-2">
                  <Pagination
                    currentPage={expiringPage}
                    totalPages={expiringSoonPagination.pages || 1}
                    totalItems={expiringSoonPagination.total || 0}
                    pageSize={expiringSoonPagination.limit || 10}
                    onPageChange={setExpiringPage}
                  />
                </div>
              ) : null
            }
          >
            {expiringSoon.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-rose-200 bg-rose-50/30 px-4 py-10 text-center">
                <CheckCircle size={22} className="mb-2 text-emerald-500" />
                <p className="text-md font-bold text-slate-700">All clear</p>
                <p className="mt-1 text-md font-medium text-slate-500">No subscriptions expiring in the near term.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {expiringSoon.map(s => (
                  <SubscriberMiniCard
                    key={s._id}
                    subscriber={s}
                    variant="expiring"
                    onView={() => navigate(`/subscribers/${s.user?._id}`)}
                  />
                ))}
              </div>
            )}
          </InsightPanel>

          <InsightPanel
            variant="muted"
            eyebrow="Churn"
            title="Recently expired"
            count={expiredUsersPagination?.total || 0}
            icon={Shield}
            footer={
              (expiredUsersPagination?.pages || 1) > 1 ? (
                <div className="border-t border-slate-100 bg-slate-50/50 px-3 py-2">
                  <Pagination
                    currentPage={expiredPage}
                    totalPages={expiredUsersPagination.pages || 1}
                    totalItems={expiredUsersPagination.total || 0}
                    pageSize={expiredUsersPagination.limit || 10}
                    onPageChange={setExpiredPage}
                  />
                </div>
              ) : null
            }
          >
            {expiredUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-10 text-center">
                <ShieldCheck size={22} className="mb-2 text-slate-300" />
                <p className="text-md font-bold text-slate-700">No churn</p>
                <p className="mt-1 text-md font-medium text-slate-500">No recently expired subscribers.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {expiredUsers.map(s => (
                  <SubscriberMiniCard
                    key={s._id}
                    subscriber={s}
                    variant="expired"
                    onView={() => navigate(`/subscribers/${s.user?._id}`)}
                  />
                ))}
              </div>
            )}
          </InsightPanel>
        </div>
      </div>
    </div>
  );
}

