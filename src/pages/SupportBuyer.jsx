import { useNavigate } from 'react-router-dom';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import { Search, Filter, MessageCircle, Clock, CheckCircle2, AlertCircle, Eye, Activity, Timer, ShoppingCart } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import Select from '../components/ui/Select';
import { selectFilteredTickets, setStatusFilter, setCategoryFilter, setPriorityFilter, fetchSupportTickets, selectSupportStats, selectSupportLoading, selectSupportError, setTicketTypeFilter } from '../redux/slices/supportSlice';
import { useEffect, useState } from 'react';

import DataTable from '../components/ui/DataTable';
import TableBadge from '../components/ui/TableBadge';
import { ticketStatusTone } from '../components/ui/tableBadges';

export default function SupportBuyer() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const tickets = useSelector(selectFilteredTickets);
  const stats = useSelector(selectSupportStats);
  const loading = useSelector(selectSupportLoading);
  const error = useSelector(selectSupportError);
  const { statusFilter, priorityFilter, ticketTypeFilter } = useSelector((state) => state.tickets);
  
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    dispatch(fetchSupportTickets({ 
      status: statusFilter, 
      priority: priorityFilter, 
      ticketType: 'buyer',
      search: searchTerm 
    }));
  }, [dispatch, statusFilter, priorityFilter, searchTerm]);

  useEffect(() => {
    dispatch(setTicketTypeFilter('buyer'));
  }, [dispatch]);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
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
      cell: (row) => (
        <span className="text-md font-medium text-slate-900">
          #{row._id?.slice(-6) || row.id?.slice(-6)}
        </span>
      )
    },
    {
      header: 'Subject',
      cell: (row) => (
        <div className="max-w-[200px]">
          <p className="text-md font-medium text-slate-900 truncate">{row.subject}</p>
        </div>
      )
    },
    {
      header: 'User',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
            <span className="text-md font-medium text-slate-600">
              {row.userId?.name?.charAt(0) || 'U'}
            </span>
          </div>
          <div>
            <p className="text-md font-medium text-slate-900">{row.userId?.name || 'Unknown User'}</p>
            <p className="text-md text-slate-500">{row.userId?.email || 'N/A'}</p>
          </div>
        </div>
      )
    },
    {
      header: 'Category',
      cell: (row) => (
        <span className="text-md text-slate-700">{row.category}</span>
      )
    },
    {
      header: 'Priority',
      cell: (row) => {
        return <TableBadge variant="priority">{row.priority}</TableBadge>;
      }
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
      header: 'Created',
      cell: (row) => (
        <span className="text-md text-slate-700">
          {new Date(row.createdAt).toLocaleDateString()}
        </span>
      )
    },
    {
      header: 'Actions',
      cell: (row) => (
        <button
          onClick={() => navigate(`/support/tickets/${row._id || row.id}`)}
          className="p-2 hover:bg-slate-50 rounded-lg transition-colors"
        >
          <Eye size={16} className="text-slate-600" />
        </button>
      )
    }
  ];

  if (loading && tickets.length === 0) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Buyer Support Tickets</h1>
          <p className="text-slate-600 mt-1">Manage and resolve buyer support requests</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search tickets..."
              value={searchTerm}
              onChange={handleSearch}
              className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent w-64"
            />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsData.map((stat) => (
          <StatCard key={stat.id} {...stat} />
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-slate-600" />
            <span className="text-md font-medium text-slate-900">Filters:</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-32">
              <Select
                label="Status"
                value={statusFilter}
                onChange={(e) => handleStatusFilterChange(e.target.value)}
                options={[
                  { value: 'All', label: 'All Status' },
                  { value: 'open', label: 'Open' },
                  { value: 'in-progress', label: 'In Progress' },
                  { value: 'resolved', label: 'Resolved' },
                  { value: 'closed', label: 'Closed' }
                ]}
              />
            </div>
            <div className="w-32">
              <Select
                label="Priority"
                value={priorityFilter}
                onChange={(e) => handlePriorityFilterChange(e.target.value)}
                options={[
                  { value: 'All', label: 'All Priority' },
                  { value: 'Low', label: 'Low' },
                  { value: 'Medium', label: 'Medium' },
                  { value: 'High', label: 'High' },
                  { value: 'Urgent', label: 'Urgent' }
                ]}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-xl border border-slate-200">
        <DataTable 
          columns={columns} 
          data={tickets} 
          loading={loading}
          emptyMessage="No buyer tickets found"
        />
      </div>
    </div>
  );
}
