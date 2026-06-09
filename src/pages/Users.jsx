import { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  setSearch, setRoleFilter, setStatusFilter, setPage,
  changeUserStatus, fetchUsers,
} from '../redux/slices/usersSlice';
import { API_URL } from '../service/api';
import Avatar from '../components/ui/Avatar';
import TableBadge from '../components/ui/TableBadge';
import Modal from '../components/ui/Modal';
import Select from '../components/ui/Select';
import { Search, Download, Eye, UserX, UserCheck, MapPin, Phone, Mail, Calendar, Building2, Users as UsersIcon, CheckCircle, AlertTriangle } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Pagination from '../components/ui/Pagination';
import DataTable from '../components/ui/DataTable';
import ISTDate from '../components/ui/ISTDate';
import { apBtnAction, apBtnSecondary } from '../adminPanelTw';

const roles = ['All', 'Owner', 'Agent', 'Builder'];
const statuses = ['All', 'Active', 'Suspended'];

const KPI_THEME = {
  total: { icon: UsersIcon, style: 'bg-[#F0F7F4] text-primary ring-primary/15' },
  active: { icon: CheckCircle, style: 'bg-emerald-50 text-emerald-600 ring-emerald-100' },
  suspended: { icon: UserX, style: 'bg-rose-50 text-rose-600 ring-rose-100' },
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

const selectFieldClass =
  '!bg-white !border-slate-200 hover:!border-slate-300 !rounded-xl focus:!ring-4 focus:!ring-primary/5 focus:!border-primary/20 transition-all !py-2.5 !text-md !font-medium !shadow-sm cursor-pointer';

const selectLabelClass = '!font-semibold !text-slate-500';

export default function Users() {
  const dispatch = useDispatch();
  const users = useSelector((state) => state.users.list);
  const { role } = useParams();
  const { searchQuery, roleFilter, statusFilter, currentPage, pageSize, pagination, loading, stats } = useSelector(s => s.users);
  const [viewUser, setViewUser] = useState(null);
  const [statusConfirm, setStatusConfirm] = useState(null);
  const navigate = useNavigate();

  const handleConfirmStatusChange = () => {
    if (!statusConfirm) return;

    const { user, newStatus } = statusConfirm;
    toast.promise(
      dispatch(changeUserStatus({ id: user._id || user.id, status: newStatus })).unwrap(),
      {
        loading: 'Updating status...',
        success: `User marked as ${newStatus}`,
        error: 'Failed to update user status',
      }
    );
    setStatusConfirm(null);
  };

  const lastUrlRole = useRef(null);

  useEffect(() => {
    const expectedRoleFromUrl = role === 'seller' ? 'All' : (role ? (role.charAt(0).toUpperCase() + role.slice(1)) : 'All');

    if (role !== lastUrlRole.current) {
      dispatch(setRoleFilter(expectedRoleFromUrl));
      lastUrlRole.current = role;
    }

    const apiRole = role === 'seller'
      ? (roleFilter === 'All' ? 'seller,owner,agent,builder' : roleFilter.toLowerCase())
      : role
        ? role.toLowerCase()
        : (roleFilter === 'All' ? undefined : roleFilter.toLowerCase());

    dispatch(fetchUsers({
      role: apiRole,
      status: statusFilter,
      search: searchQuery,
      page: currentPage,
      limit: pageSize,
    }));
  }, [dispatch, role, roleFilter, statusFilter, searchQuery, currentPage, pageSize]);

  const columns = [
    {
      header: 'Name & email',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-slate-50 shadow-sm">
            <Avatar initials={row.avatar} size="md" className="h-full w-full" />
          </div>
          <div>
            <p className="text-md font-semibold capitalize leading-none text-slate-800">{row.name || row.username || 'No Name'}</p>
            <p className="mt-1 text-md font-medium text-slate-400">{row.email || 'No Email'}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Mobile',
      className: 'hidden md:table-cell',
      cell: (row) => (
        <div className="flex items-center gap-2 text-slate-500">
          <Phone size={12} className="text-slate-300" />
          <span className="text-md font-medium tabular-nums text-slate-600">{row.mobile || row.phone || '—'}</span>
        </div>
      ),
    },
    {
      header: 'Location',
      className: 'hidden lg:table-cell',
      cell: (row) => <span className="text-md font-medium text-slate-600">{row.city || 'N/A'}</span>,
    },
    {
      header: 'Designation',
      cell: (row) => <TableBadge variant="role">{row.type || row.role}</TableBadge>,
    },
    {
      header: 'Date joined',
      cell: (row) => (
        <ISTDate
          date={row.createdAt}
          showTime={false}
          className="whitespace-nowrap text-md font-medium text-slate-600"
        />
      ),
    },
    {
      header: 'Status',
      className: 'text-center',
      cell: (row) => <TableBadge variant="status">{row.status}</TableBadge>,
    },
    {
      header: 'Actions',
      className: 'text-right',
      cell: (row) => (
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); navigate(`/customers/details/${row._id || row.id}`); }}
            className="group/btn flex h-9 w-9 items-center transition-all duration-300"
            aria-label="View user"
          >
            <div className="rounded-xl p-2 shadow-sm btn-action-view">
              <Eye size={14} />
            </div>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const isSuspended = row.status?.toLowerCase() === 'suspended';
              setStatusConfirm({
                user: row,
                newStatus: isSuspended ? 'active' : 'suspended',
              });
            }}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all ${
              row.status?.toLowerCase() === 'suspended'
                ? 'border-emerald-100 bg-emerald-50 text-emerald-500 hover:bg-emerald-500 hover:text-white'
                : 'border-rose-100 bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white'
            }`}
            aria-label={row.status?.toLowerCase() === 'suspended' ? 'Activate user' : 'Suspend user'}
          >
            {row.status?.toLowerCase() === 'suspended' ? <UserCheck size={14} /> : <UserX size={14} />}
          </button>
        </div>
      ),
    },
  ];

  const isBuyerView = role === 'buyer';
  const roleLabel = role ? role.toLowerCase() : 'all';
  const pageTitle = isBuyerView ? 'Buyers' : role === 'seller' ? 'Sellers' : role ? `${role.charAt(0).toUpperCase()}${role.slice(1)}s` : 'All users';

  const kpiCards = isBuyerView
    ? [
        { label: 'Total buyers', value: stats?.totalBuyers ?? 0, key: 'total' },
        { label: 'Active buyers', value: stats?.activeBuyers ?? 0, key: 'active' },
        { label: 'Suspended buyers', value: stats?.suspendedBuyers ?? 0, key: 'suspended' },
      ]
    : [
        { label: 'Total sellers', value: stats?.totalSellers ?? 0, key: 'total' },
        { label: 'Active sellers', value: stats?.activeSellers ?? 0, key: 'active' },
        { label: 'Suspended sellers', value: stats?.suspendedSellers ?? 0, key: 'suspended' },
      ];

  const handleExport = async () => {
    try {
      const url = new URL(`${API_URL}/users/export`);
      const exportRole =
        role === 'seller'
          ? (roleFilter === 'All' ? 'seller,owner,agent,builder' : roleFilter.toLowerCase())
          : role
            ? role.toLowerCase()
            : (roleFilter === 'All' ? '' : roleFilter.toLowerCase());

      if (exportRole && exportRole !== 'all') {
        url.searchParams.append('type', exportRole);
      }

      if (statusFilter && statusFilter !== 'All') url.searchParams.append('status', statusFilter.toLowerCase());
      if (searchQuery) url.searchParams.append('search', searchQuery);

      const response = await fetch(url.toString());
      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', `users_export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Data exported successfully');
    } catch (error) {
      toast.error('Failed to export data');
      console.error(error);
    }
  };

  const totalCount = pagination?.total ?? 0;

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="h-1 bg-gradient-to-r from-primary via-[#034432] to-[#C5A880]" />
        <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">User directory</p>
            <h1 className="text-xl font-bold text-slate-900">{pageTitle}</h1>
            <p className="mt-1 text-md font-medium text-slate-500">
              Manage and monitor platform {roleLabel}
              {totalCount > 0 && (
                <span className="ml-1 font-semibold text-primary">· {totalCount.toLocaleString()} total</span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={handleExport}
            className={`${apBtnAction} shrink-0`}
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {kpiCards.map(s => (
          <KpiTile key={s.label} label={s.label} value={s.value} themeKey={s.key} />
        ))}
      </div>

      {/* Table panel */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-4 border-b border-slate-100 px-5 py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex-1 max-w-md">
              <label className="mb-2 block text-md font-semibold text-slate-500">
                Search {roleLabel}
              </label>
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-md outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                  placeholder="Name, email or location…"
                  value={searchQuery}
                  onChange={e => dispatch(setSearch(e.target.value))}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="w-40">
                <Select
                  label="Status"
                  value={statusFilter}
                  onChange={e => dispatch(setStatusFilter(e.target.value))}
                  options={statuses}
                  placeholder={null}
                  className={selectFieldClass}
                  labelClassName={selectLabelClass}
                />
              </div>
              {role === 'seller' && (
                <div className="w-40">
                  <Select
                    label="Role"
                    value={roleFilter}
                    onChange={e => dispatch(setRoleFilter(e.target.value))}
                    options={roles}
                    placeholder={null}
                    className={selectFieldClass}
                    labelClassName={selectLabelClass}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={users}
          loading={loading}
          emptyIcon={UsersIcon}
          emptyMessage="No matching users found"
        />

        {totalCount > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4">
            <Pagination
              currentPage={pagination?.page ?? currentPage}
              totalPages={pagination?.totalPages ?? 1}
              totalItems={totalCount}
              pageSize={pagination?.limit ?? pageSize}
              onPageChange={(p) => dispatch(setPage(p))}
            />
          </div>
        )}
      </div>

      {/* Status confirm modal */}
      <Modal
        isOpen={!!statusConfirm}
        onClose={() => setStatusConfirm(null)}
        title={statusConfirm?.newStatus === 'suspended' ? 'Suspend user' : 'Activate user'}
        size="sm"
      >
        {statusConfirm && (
          <div className="space-y-6">
            <div className="flex flex-col items-center text-center">
              <div className={`mb-4 flex h-16 w-16 items-center justify-center rounded-full ${
                statusConfirm.newStatus === 'suspended' ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'
              }`}>
                {statusConfirm.newStatus === 'suspended' ? <AlertTriangle size={32} /> : <UserCheck size={32} />}
              </div>
              <h3 className="mb-2 text-lg font-semibold text-slate-900">
                {statusConfirm.newStatus === 'suspended' ? 'Suspend this user?' : 'Activate this user?'}
              </h3>
              <p className="max-w-sm text-md font-medium text-slate-500">
                {statusConfirm.newStatus === 'suspended'
                  ? 'This user will lose access until reactivated. Continue?'
                  : 'This user will regain platform access. Continue?'}
              </p>
            </div>

            <div className={`break-words rounded-xl border p-3 text-md font-medium ${
              statusConfirm.newStatus === 'suspended'
                ? 'border-rose-100 bg-rose-50 text-rose-700'
                : 'border-emerald-100 bg-emerald-50 text-emerald-700'
            }`}>
              {statusConfirm.user.name || statusConfirm.user.username || 'Unnamed user'}
              {statusConfirm.user.email ? ` · ${statusConfirm.user.email}` : ''}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStatusConfirm(null)}
                disabled={loading}
                className={apBtnSecondary}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmStatusChange}
                disabled={loading}
                className={`rounded-lg px-5 py-2.5 text-md font-semibold text-white transition-all active:scale-95 disabled:opacity-50 ${
                  statusConfirm.newStatus === 'suspended' ? 'bg-rose-500 hover:bg-rose-600' : 'bg-emerald-500 hover:bg-emerald-600'
                }`}
              >
                {statusConfirm.newStatus === 'suspended' ? 'Yes, suspend' : 'Yes, activate'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* User detail modal */}
      <Modal isOpen={!!viewUser} onClose={() => setViewUser(null)} title="User profile" size="md">
        {viewUser && (
          <div className="space-y-6">
            <div className="flex items-start gap-5 border-b border-slate-100 pb-6">
              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-slate-50 shadow-md">
                <Avatar initials={viewUser.avatar} size="xl" className="h-full w-full" />
              </div>
              <div className="mt-1 flex-1">
                <p className="text-lg font-bold leading-tight text-slate-900">{viewUser.name}</p>
                <div className="mt-1.5 flex items-center gap-1.5 text-slate-400">
                  <Mail size={12} className="text-primary/60" />
                  <p className="text-md font-medium text-slate-500">{viewUser.email}</p>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <TableBadge variant="status">{viewUser.status}</TableBadge>
                  <TableBadge variant="role">{viewUser.role}</TableBadge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-100 bg-white text-slate-400 shadow-sm">
                  <Calendar size={16} />
                </div>
                <div>
                  <p className="text-md font-medium text-slate-500">Joined</p>
                  <p className="mt-0.5 text-md font-semibold text-slate-700">{viewUser.joined}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-100 bg-white text-slate-400 shadow-sm">
                  <Building2 size={16} />
                </div>
                <div>
                  <p className="text-md font-medium text-slate-500">Properties</p>
                  <p className="mt-0.5 text-md font-semibold text-slate-700">{viewUser.properties} units</p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="mb-4 flex items-center gap-2 text-md font-semibold text-slate-900">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Contact
              </h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-100 bg-slate-50/30 p-3">
                  <p className="mb-1.5 text-md font-medium text-slate-500">Phone</p>
                  <p className="text-md font-semibold tabular-nums text-slate-700">{viewUser.phone}</p>
                </div>
                {viewUser.altPhone && (
                  <div className="rounded-xl border border-slate-100 bg-slate-50/30 p-3">
                    <p className="mb-1.5 text-md font-medium text-slate-500">Alt. phone</p>
                    <p className="text-md font-semibold tabular-nums text-slate-700">{viewUser.altPhone}</p>
                  </div>
                )}
              </div>
            </div>

            {viewUser.address && (
              <div>
                <h4 className="mb-4 flex items-center gap-2 text-md font-semibold text-slate-900">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  Location
                </h4>
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-white text-primary/60 shadow-sm">
                      <MapPin size={16} />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex gap-2 text-md font-medium text-slate-700">
                        <span>{viewUser.address.city}</span>
                        <span className="text-slate-200">/</span>
                        <span>{viewUser.address.location}</span>
                      </div>
                      <p className="text-md font-medium leading-relaxed text-slate-500">{viewUser.address.fullAddress}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-6">
              <button type="button" onClick={() => setViewUser(null)} className={apBtnSecondary}>
                Close
              </button>
              <button type="button" className={`${apBtnAction} font-medium`}>
                View profile
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
