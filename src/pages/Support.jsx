import { useNavigate, useParams } from 'react-router-dom';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import Pagination from '../components/ui/Pagination'
import { Search, Filter, MessageCircle, Clock, CheckCircle2, AlertCircle, Eye, Activity, Timer } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import Select from '../components/ui/Select';
import { setStatusFilter, setPriorityFilter, setPage, fetchSupportTickets, selectSupportStats, selectSupportLoading, selectSupportError } from '../redux/slices/supportSlice';
import { useEffect, useState } from 'react';

import DataTable from '../components/ui/DataTable';
import TableBadge from '../components/ui/TableBadge';
import { ticketStatusTone } from '../components/ui/tableBadges';

export default function Support() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const dispatch = useDispatch();
  
  const tickets = useSelector((state) => state.tickets.tickets);
  const stats = useSelector(selectSupportStats);
  const loading = useSelector(selectSupportLoading);
  const error = useSelector(selectSupportError);
  const { statusFilter, priorityFilter, currentPage, pageSize, totalItems, totalPages } = useSelector((state) => state.tickets);
  
  const [searchTerm, setSearchTerm] = useState('');

  // Determine ticket type based on slug
  const getTicketType = (slug) => {
    if (slug === 'seller') return 'seller';
    if (slug === 'buyer') return 'buyer';
    return 'All';
  };

  const ticketType = getTicketType(slug);

  useEffect(() => {
    dispatch(fetchSupportTickets({
      status: statusFilter,
      priority: priorityFilter,
      ticketType: ticketType,
      search: searchTerm,
      page: currentPage,
      limit: pageSize,
    }));
  }, [dispatch, statusFilter, priorityFilter, ticketType, searchTerm, currentPage, pageSize]);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (currentPage !== 1) dispatch(setPage(1));
  };

  const handleStatusFilterChange = (value) => {
    dispatch(setStatusFilter(value));
  };

  const handlePriorityFilterChange = (value) => {
    dispatch(setPriorityFilter(value));
  };

  const statsData = [
    { id: 1, label: 'Open Tickets', value: stats.open.toString(), change: '+2', trend: 'up', Icon: AlertCircle, color: 'text-primary', bg: 'bg-primary-50' },
    { id: 2, label: 'In Progress', value: stats.inProgress.toString(), change: '-1', trend: 'down', Icon: Activity, color: 'text-blue-500', bg: 'bg-blue-50' },
    { id: 3, label: 'Resolved Today', value: stats.resolvedToday.toString(), change: '+4', trend: 'up', Icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50' },
    { id: 4, label: 'Avg Response Time', value: stats.avgResponseTime, change: '-15%', trend: 'down', Icon: Timer, color: 'text-violet-500', bg: 'bg-violet-50' },
  ];

  const columns = [
    {
      header: 'Ticket ID',
      cell: (row) => <span className="text-md font-bold text-slate-400 tracking-tight">#{row._id?.slice(-6) || row.id}</span>
    },
    {
      header: 'Subject',
      cell: (row) => (
        <div className="max-w-[250px] text-md font-bold text-slate-800 truncate group-hover:text-primary transition-colors" title={row.subject}>
          {row.subject}
        </div>
      )
    },
    {
      header: 'User Identity',
      className: 'hidden md:table-cell',
      cell: (row) => {
        const user = row.userId || {};
        return <span className="text-md font-medium text-slate-600">{user.name || 'Unknown User'}</span>;
      }
    },
    {
      header: 'Category',
      className: 'hidden lg:table-cell',
      cell: (row) => <span className="text-md font-medium text-slate-600">{row.category}</span>
    },
    {
      header: 'Priority',
      cell: (row) => (
        <TableBadge variant="priority">{row.priority}</TableBadge>
      )
    },
    {
      header: 'Status',
      cell: (row) => {
        const status = row.status || 'open';
        const displayStatus = status === 'open' ? 'Open' :
          status === 'in-progress' ? 'In Progress' : 'Resolved';
        return (
          <TableBadge variant="ticket" tone={ticketStatusTone(status)}>{displayStatus}</TableBadge>
        );
      }
    },
    {
      header: 'Timeline',
      className: 'hidden sm:table-cell',
      cell: (row) => {
        const date = new Date(row.createdAt);
        return <span className="text-md font-bold text-slate-400 tabular-nums">{date.toLocaleDateString()}</span>;
      }
    },
    {
      header: 'Operations',
      className: 'text-right',
      cell: (row) => (
        <button
          onClick={(e) => { e.stopPropagation(); navigate(`/support/details/${row._id || row.id}`); }}
          className="p-2 rounded-xl text-slate-400 hover:bg-primary/10 hover:text-primary transition-all shadow-sm"
        >
          <Eye size={14} />
        </button>
      )
    }
  ];

  return (
    <div className=" space-y-6">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white px-6 py-4 rounded-lg border border-slate-200 shadow-sm gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 leading-none">
            {ticketType === 'seller' ? 'Seller Support Tickets' : ticketType === 'buyer' ? 'Buyer Support Tickets' : 'Support Overview'}
          </h2>
          <p className="text-md text-slate-500 mt-1.5 font-medium">
            Manage {ticketType === 'seller' ? 'seller' : ticketType === 'buyer' ? 'buyer' : 'customer'} inquiries and assistance requests
          </p>
        </div>
        {/* <button className="btn-page-action gap-2 font-bold active:scale-95">
          <MessageCircle size={16} className='text-white' />
          New Ticket
        </button> */}
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map(stat => (
          <div key={stat.id} className="bg-white rounded-lg p-5 border border-slate-200 shadow-sm group hover:border-primary/30 transition-all cursor-pointer flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl ${stat.bg} border border-slate-100 flex items-center justify-center transition-transform group-hover:scale-110 shrink-0`}>
              <stat.Icon size={20} className={stat.color} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-md font-semibold text-slate-500 mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums leading-none">{stat.value}</p>
            </div>
            <div className={`text-md font-bold px-2 py-0.5 rounded-full border shadow-sm shrink-0 ${stat.trend === 'up' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : 'text-rose-500 bg-rose-50 border-rose-100'}`}>
              {stat.change}
            </div>
          </div>
        ))}
      </div>

      {/* Filters Area */}


      {/* Main Table Area */}
      <div className="bg-white rounded-md border border-slate-100 shadow-sm overflow-hidden">
        <div className="bg-slate-50/30 px-6 py-5 border-b border-slate-100 flex justify-between flex-wrap gap-6 items-end">
          <div className="flex-1 max-w-[400px]">
            <label className="text-md font-semibold text-slate-500 mb-2 block">Search Tickets</label>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search support tickets..."
                value={searchTerm}
                onChange={handleSearch}
                className="w-full pl-9 pr-4 py-3 text-md border border-slate-200 rounded-md outline-none focus:border-primary transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-32">
              <Select
                label="Priority"
                value={priorityFilter}
                onChange={(e) => handlePriorityFilterChange(e.target.value)}
                options={['All', 'High', 'Medium', 'Low']}
                placeholder={null}
                className="!bg-white !border-slate-200 hover:!border-slate-300 !rounded-xl focus:!ring-4 focus:!ring-primary/5 focus:!border-primary/20 transition-all !py-2.5 !text-md !font-medium !shadow-sm cursor-pointer"
                labelClassName="!font-semibold !text-slate-500 !ml-1"
              />
            </div>
            <div className="w-32">
              <Select
                label="Status"
                value={statusFilter}
                onChange={(e) => handleStatusFilterChange(e.target.value)}
                options={['All', 'Open', 'In Progress', 'Resolved']}
                placeholder={null}
                className="!bg-white !border-slate-200 hover:!border-slate-300 !rounded-xl focus:!ring-4 focus:!ring-primary/5 focus:!border-primary/20 transition-all !py-2.5 !text-md !font-medium !shadow-sm cursor-pointer"
                labelClassName="!font-semibold !text-slate-500 !ml-1"
              />
            </div>
          </div>
        </div>
        <DataTable
          columns={columns}
          data={tickets}
          loading={loading}
          emptyIcon={AlertCircle}
          emptyMessage={error || "No support tickets discovered"}
        />

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={(p) => dispatch(setPage(p))}
          />
        </div>
      </div>
    </div>
  );
}

