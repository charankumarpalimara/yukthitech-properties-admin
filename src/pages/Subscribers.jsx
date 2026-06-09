import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Search, Download, AlertCircle, Users, ShieldCheck, CheckCircle, Shield, Eye, Clock } from 'lucide-react';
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

function SidebarPanel({ eyebrow, title, count, countTone = 'slate', icon: Icon, iconTone, children, footer }) {
  const countStyles = {
    rose: 'bg-rose-100 text-rose-700',
    slate: 'bg-slate-200 text-slate-700',
  };
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className={`flex items-center justify-between border-b border-slate-100 px-5 py-4 ${countTone === 'rose' ? 'bg-rose-50/40' : 'bg-slate-50/60'}`}>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{eyebrow}</p>
          <h3 className="flex items-center gap-2 text-md font-bold text-slate-800">
            {Icon && <Icon size={16} className={iconTone} />}
            {title}
          </h3>
        </div>
        <span className={`min-w-[1.5rem] rounded-full px-2 py-0.5 text-center text-md font-semibold tabular-nums ${countStyles[countTone]}`}>
          {count}
        </span>
      </div>
      {children}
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
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="h-1 bg-gradient-to-r from-primary via-[#034432] to-[#C5A880]" />
        <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Subscriptions</p>
            <h1 className="text-xl font-bold text-slate-900">Active subscribers</h1>
            <p className="mt-1 text-md font-medium text-slate-500">
              Monitor subscription lifecycles and revenue
              {totalCount > 0 && (
                <span className="ml-1 font-semibold text-primary">· {totalCount.toLocaleString()} total</span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(expiringSoonPagination?.total || 0) > 0 && (
              <span className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-md font-semibold text-rose-800">
                <AlertCircle size={15} className="shrink-0 text-rose-600" />
                <span className="tabular-nums">{expiringSoonPagination.total}</span> expiring soon
              </span>
            )}
            <button type="button" onClick={handleExport} className={`${apBtnAction} shrink-0`}>
              <Download size={16} />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiTile label="Total subscribers" value={totalCount} themeKey="total" />
        <KpiTile label="Active plans" value={subscriberCounts?.active || 0} themeKey="active" />
        <KpiTile label="Expired" value={subscriberCounts?.expired || 0} themeKey="expired" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main table */}
        <div className="lg:col-span-8">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="min-w-0 flex-1 max-w-lg">
                  <label className="mb-2 block text-md font-semibold text-slate-500">Search subscribers</label>
                  <div className="flex gap-2">
                    <div className="relative min-w-0 flex-1">
                      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-md outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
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
              <div className="border-b border-slate-100 bg-primary/5 px-5 py-2 text-md font-semibold text-primary">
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

        {/* Sidebar */}
        <div className="space-y-6 lg:col-span-4">
          <SidebarPanel
            eyebrow="Renewal alert"
            title="Expiring soon"
            count={expiringSoonPagination?.total || 0}
            countTone="rose"
            icon={Clock}
            iconTone="text-rose-600"
            footer={
              (expiringSoonPagination?.pages || 1) > 1 ? (
                <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-2">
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
            <div className="divide-y divide-slate-100">
              {expiringSoon.length === 0 ? (
                <p className="p-8 text-center text-md font-medium text-slate-400">No expiring subscriptions</p>
              ) : (
                expiringSoon.map(s => (
                  <div key={s._id} className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-rose-50/50">
                    <div className="min-w-0">
                      <p className="truncate text-md font-semibold text-slate-800">{s.user?.name}</p>
                      <p className="mt-0.5 text-md font-medium text-slate-500">
                        {s.plan?.name} · {new Date(s.endDate).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/subscribers/${s.user?._id}`)}
                      className="shrink-0 rounded-lg bg-rose-600 px-3 py-1.5 text-md font-semibold text-white transition-colors hover:bg-rose-700"
                    >
                      View
                    </button>
                  </div>
                ))
              )}
            </div>
          </SidebarPanel>

          <SidebarPanel
            eyebrow="Churn"
            title="Recently expired"
            count={expiredUsersPagination?.total || 0}
            countTone="slate"
            icon={Shield}
            iconTone="text-slate-600"
            footer={
              (expiredUsersPagination?.pages || 1) > 1 ? (
                <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-2">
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
            <div className="divide-y divide-slate-100">
              {expiredUsers.length === 0 ? (
                <p className="p-8 text-center text-md font-medium text-slate-400">No expired subscribers</p>
              ) : (
                expiredUsers.map(s => (
                  <div key={s._id} className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-slate-50/60">
                    <div className="min-w-0">
                      <p className="truncate text-md font-semibold text-slate-800">{s.user?.name}</p>
                      <p className="mt-0.5 text-md font-medium text-slate-500">
                        {s.plan?.name} · Expired {new Date(s.endDate).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/subscribers/${s.user?._id}`)}
                      className={`${apBtnAction} shrink-0 font-semibold`}
                    >
                      View
                    </button>
                  </div>
                ))
              )}
            </div>
          </SidebarPanel>
        </div>
      </div>
    </div>
  );
}

