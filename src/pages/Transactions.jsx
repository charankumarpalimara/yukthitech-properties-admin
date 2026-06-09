import { useState, useEffect } from 'react';
import { Search, Download, CreditCard, CheckCircle2, XCircle, AlertCircle, IndianRupee } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { API_URL } from '../service/api';
import { exportTransactionsCsv } from '../utils/exportTransactions';
import DataTable from '../components/ui/DataTable';
import TableBadge from '../components/ui/TableBadge';
import TablePrice from '../components/ui/TablePrice';
import Pagination from '../components/ui/Pagination';

const statusConfig = {
    success: { label: 'Completed' },
    pending: { label: 'Pending' },
    failed: { label: 'Failed' },
};

export default function Transactions() {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [periodFilter, setPeriodFilter] = useState('all');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [appliedDateRange, setAppliedDateRange] = useState({ from: '', to: '' });
    const [data, setData] = useState({ transactions: [], stats: {}, pagination: {} });
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);

    const getPaymentStatusParam = () =>
        statusFilter !== 'All' ? statusFilter.toLowerCase() : undefined;

    const getDateParams = () => {
        if (periodFilter !== 'custom') return {};
        const params = {};
        const from = appliedDateRange.from || dateFrom;
        const to = appliedDateRange.to || dateTo;
        if (from) params.startDate = from;
        if (to) params.endDate = to;
        return params;
    };

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page,
                limit: 10,
                search: searchTerm,
            });
            const paymentStatus = getPaymentStatusParam();
            if (paymentStatus) params.append('paymentStatus', paymentStatus);

            if (periodFilter === 'custom') {
                const { startDate, endDate } = getDateParams();
                if (startDate) params.append('startDate', startDate);
                if (endDate) params.append('endDate', endDate);
            } else if (periodFilter && periodFilter !== 'all') {
                params.append('period', periodFilter);
            }

            const token = localStorage.getItem('adminToken');
            const res = await fetch(`${API_URL}/transaction?${params.toString()}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            });
            const json = await res.json();
            setData(json);
        } catch (error) {
            console.error('Failed to fetch transactions:', error);
            toast.error('Failed to load transactions');
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async () => {
        try {
            const dateParams = getDateParams();
            await exportTransactionsCsv({
                search: searchTerm,
                paymentStatus: getPaymentStatusParam(),
                period: periodFilter,
                startDate: dateParams.startDate,
                endDate: dateParams.endDate,
                label: 'transactions',
            });
            toast.success('Transactions exported successfully');
        } catch (error) {
            console.error('Export error:', error);
            toast.error('Failed to export transactions');
        }
    };

    const selectPeriod = (value) => {
        setPeriodFilter(value);
        if (value !== 'custom') {
            setDateFrom('');
            setDateTo('');
            setAppliedDateRange({ from: '', to: '' });
        }
        setPage(1);
    };

    const applyCustomRange = () => {
        if (dateFrom && dateTo && dateFrom > dateTo) {
            toast.error('From date cannot be after To date');
            return;
        }
        if (!dateFrom && !dateTo) {
            toast.error('Select at least one date');
            return;
        }
        setAppliedDateRange({ from: dateFrom, to: dateTo });
        setPeriodFilter('custom');
        setPage(1);
    };

    const clearDateRange = () => {
        setDateFrom('');
        setDateTo('');
        setAppliedDateRange({ from: '', to: '' });
        setPeriodFilter('all');
        setPage(1);
    };

    useEffect(() => {
        if (periodFilter === 'custom' && !appliedDateRange.from && !appliedDateRange.to) return;
        fetchTransactions();
    }, [page, statusFilter, periodFilter, appliedDateRange]);

    // Handle search with a small delay or button
    const handleSearch = (e) => {
        if (e.key === 'Enter') {
            setPage(1);
            fetchTransactions();
        }
    };

    const columns = [
        {
            header: 'Transaction ID',
            width: '180px',
            cell: (row) => <span className="text-md font-bold text-slate-500 tabular-nums uppercase">{row.transactionId}</span>
        },
        {
            header: 'Customer',
            cell: (row) => (
                <div>
                    <p className="font-bold text-slate-800 leading-none text-md group-hover:text-primary transition-colors">{row.userId?.name || 'Unknown User'}</p>
                    <p className="text-md text-slate-400 mt-1 font-medium">{row.userId?.email || 'No Email'}</p>
                </div>
            )
        },
        {
            header: 'Payment Info',
            cell: (row) => (
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors shadow-sm">
                        <CreditCard size={14} />
                    </div>
                    <div>
                        <p className="text-md font-bold text-slate-700 uppercase tracking-wider">{row.paymentMethod}</p>
                        <p className="text-md text-slate-400 font-medium">
                            {new Date(row.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </p>
                    </div>
                </div>
            )
        },
        {
            header: 'Amount',
            cell: (row) => <TablePrice>₹{row.price?.toLocaleString()}</TablePrice>
        },
        {
            header:'Date',
            cell: (row) => <span className="text-md text-slate-400 font-medium">{new Date(row.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
        },
        {
            header: 'Status',
            className: 'text-right',
            cell: (row) => {
                const config = statusConfig[row.paymentStatus] || statusConfig.pending;
                return (
                    <TableBadge variant="status">{config.label}</TableBadge>
                );
            }
        }
    ];

    const stats = data.stats || {};
    const pagination = data.pagination || {};

    return (
        <div className="space-y-6 pb-20">
            {/* Header Area */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white px-6 py-4 rounded-lg border border-slate-200 shadow-sm gap-4">
                <div>
                    <h2 className="text-xl font-semibold text-slate-900 leading-none">Financial Ledger</h2>
                    <p className="text-md text-slate-500 mt-1.5 font-medium">Global transaction tracking and revenue settlement</p>
                </div>
                <button
                    type="button"
                    onClick={handleExport}
                    className="btn-page-action gap-2 font-bold active:scale-95"
                >
                    <Download size={16} className="text-white" />
                    Export Data
                </button>
            </div>

            {/* KPI Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Total Revenue', value: `₹${(stats.totalRevenue || 0).toLocaleString()}`, icon: IndianRupee, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                    { label: 'Successful Payments', value: stats.paymentSuccess || 0, icon: CheckCircle2, color: 'text-primary', bg: 'bg-primary/5' },
                    { label: 'Failed Attempts', value: stats.paymentFailed || 0, icon: XCircle, color: 'text-rose-500', bg: 'bg-rose-50' },
                ].map((s, i) => (
                    <div key={i} className="bg-white rounded-lg p-5 border border-slate-200 shadow-sm hover:border-primary/30 transition-all cursor-pointer">
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl ${s.bg} border border-slate-100 flex items-center justify-center transition-transform group-hover:scale-110`}>
                                <s.icon size={20} className={s.color} />
                            </div>
                            <div>
                                <p className="text-md font-semibold text-slate-500 mb-1">{s.label}</p>
                                <p className="text-2xl font-bold text-slate-900 tabular-nums leading-none">{s.value}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>



            {/* Main Table Area */}
            <div className="bg-white rounded-md border border-slate-200 shadow-sm overflow-hidden">
                {/* Filters Area */}
                <div className="bg-slate-50/30 px-6 py-5 border-b border-slate-100 flex justify-between flex-wrap gap-6 items-end">
                    <div className="flex-1 max-w-[400px]">
                        <label className="text-md font-semibold text-slate-500 mb-2 block">Search Transactions</label>
                        <div className="relative">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search by ID (Press Enter)..."
                                className="w-full pl-9 pr-4 py-3 text-md border border-slate-200 rounded-md outline-none focus:border-primary transition-all"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={handleSearch}
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-end gap-3 w-full lg:w-auto">
                        <div className="flex flex-wrap items-center gap-3 justify-end">
                            <div className="flex items-center bg-slate-100 p-1 rounded-md border border-slate-200">
                                {[
                                    { value: 'all', label: 'All time' },
                                    { value: 'monthly', label: 'Monthly' },
                                    { value: 'yearly', label: 'Yearly' },
                                    { value: 'custom', label: 'Custom' },
                                ].map((option) => (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() => selectPeriod(option.value)}
                                        className={`px-4 py-1.5 text-md font-semibold rounded-md transition-all ${periodFilter === option.value
                                            ? 'bg-white shadow-sm text-primary'
                                            : 'text-slate-400 hover:text-slate-600'
                                            }`}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                            <div className="flex items-center bg-slate-100 p-1 rounded-md border border-slate-200">
                                {['All', 'Success', 'Pending', 'Failed'].map((status) => (
                                    <button
                                        key={status}
                                        type="button"
                                        onClick={() => { setStatusFilter(status); setPage(1); }}
                                        className={`px-4 py-1.5 text-md font-semibold capitalize rounded-md transition-all ${statusFilter === status
                                            ? 'bg-white shadow-sm text-primary'
                                            : 'text-slate-400 hover:text-slate-600'
                                            }`}
                                    >
                                        {status}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {periodFilter === 'custom' && (
                            <div className="flex flex-wrap items-end gap-2 w-full justify-end">
                                <div>
                                    <label className="text-sm font-semibold text-slate-500 mb-1 block">From</label>
                                    <input
                                        type="date"
                                        value={dateFrom}
                                        onChange={(e) => setDateFrom(e.target.value)}
                                        className="px-3 py-2 text-md border border-slate-200 rounded-md outline-none focus:border-primary bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-slate-500 mb-1 block">To</label>
                                    <input
                                        type="date"
                                        value={dateTo}
                                        onChange={(e) => setDateTo(e.target.value)}
                                        className="px-3 py-2 text-md border border-slate-200 rounded-md outline-none focus:border-primary bg-white"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={applyCustomRange}
                                    className="btn-page-action font-semibold"
                                >
                                    Apply
                                </button>
                                {(dateFrom || dateTo) && (
                                    <button
                                        type="button"
                                        onClick={clearDateRange}
                                        className="px-4 py-2 border border-slate-200 text-slate-600 rounded-md text-md font-semibold hover:bg-slate-50 transition-all"
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
                <DataTable
                    columns={columns}
                    data={data.transactions || []}
                    loading={loading}
                    emptyIcon={AlertCircle}
                    emptyMessage="No matching transactions discovered"
                />

                {/* Pagination Footer */}
                <div className="px-6 py-3 bg-slate-50 border-t border-slate-100">
                    <Pagination
                        currentPage={page}
                        totalPages={pagination.pages || 1}
                        totalItems={pagination.total || 0}
                        pageSize={pagination.limit || 10}
                        onPageChange={setPage}
                    />
                </div>
            </div>
        </div>
    );
}
