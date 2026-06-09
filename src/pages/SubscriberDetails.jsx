import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft, Mail, Calendar, Shield, CreditCard,
  Clock, CheckCircle, AlertCircle, History,
  ExternalLink, Download, User as UserIcon, Zap,
  Package, LayoutGrid, DollarSign
} from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import TableBadge from '../components/ui/TableBadge';
import TablePrice from '../components/ui/TablePrice';
import { TABLE_PRICE_EMPHASIS } from '../components/ui/tableBadges';
import Pagination from '../components/ui/Pagination';
import { fetchSubscriberById, clearSubscriberDetails } from '../redux/slices/subscriptionsSlice';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { toast } from 'react-hot-toast';
import { API_URL } from '../service/api';

export default function SubscriberDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { subscriberDetails: data, subscriberDetailsLoading } = useSelector(state => state.subscriptions);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  useEffect(() => {
    setPage(1);
  }, [id]);

  useEffect(() => {
    if (!id) return undefined;

    const request = dispatch(fetchSubscriberById({ id, page, limit }));
    return () => request.abort();
  }, [id, page, limit, dispatch]);

  useEffect(() => {
    return () => {
      dispatch(clearSubscriberDetails());
    };
  }, [dispatch]);

  const isInitialLoad = subscriberDetailsLoading && !data;
  const isTableRefreshing = subscriberDetailsLoading && !!data;

  if (isInitialLoad) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-lg border border-slate-200">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <h2 className="text-md font-bold text-slate-800 uppercase tracking-widest">Loading Journey...</h2>
      </div>
    );
  }

  if (!data) return null;

  const { user, data: history, pagination } = data;

  const columns = [
    {
      header: 'Subscription Plan',
      cell: (row) => (
        <div className="flex flex-col">
          <p className="font-bold text-slate-800 text-md flex items-center gap-2">
            {row.plan?.name || 'Manual Plan'}
            {row.plan?.planType === 'topup' && (
              <span className="px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-600 border border-amber-100 text-md font-black uppercase tracking-tighter">Topup</span>
            )}
          </p>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {row.plan?.features?.slice(0, 2).map((f, i) => (
              <span key={i} className="text-sm font-semibold text-slate-700 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100 uppercase">
                {f.name}
              </span>
            ))}
            {row.plan?.features?.length > 2 && (
              <span className="text-md font-bold text-primary bg-primary/5 px-1.5 py-0.5 rounded border border-primary/10">
                +{row.plan.features.length - 2} more
              </span>
            )}
          </div>
        </div>
      )
    },
    {
      header: 'Duration',
      cell: (row) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Calendar size={12} className="text-slate-300" />
            <p className="text-md font-bold text-slate-700 tabular-nums">
              {new Date(row.startDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            -<Clock size={12} className="text-slate-300" />
            <p className="text-md font-bold text-slate-700 tabular-nums">
              Expires {new Date(row.endDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </p>
          </div>
        </div>
      )
    },
    {
      header: 'Payment Info',
      cell: (row) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <DollarSign size={12} className="text-emerald-500" />
            <TablePrice>₹{row.plan?.price?.toLocaleString('en-IN') || 0}</TablePrice>
          </div>
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-widest bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded inline-block">
            {row.transaction?.paymentMethod || 'Online'}
          </p>
        </div>
      )
    },
    {
      header: 'Transaction ID',
      cell: (row) => (
        <div className="group flex items-center gap-2 cursor-pointer">
          <span className="text-md font-bold text-slate-500 font-mono group-hover:text-primary transition-colors">
            {row.transaction?.transactionId || 'N/A'}
          </span>
          <ExternalLink size={10} className="text-slate-300 group-hover:text-primary opacity-0 group-hover:opacity-100 transition-all" />
        </div>
      )
    },
    {
      header: 'Status',
      cell: (row) => (
        <TableBadge variant="status">{row.status}</TableBadge>
      )
    }
  ];

  const calculateAge = (dateString) => {
    if (!dateString) return '—';
    const start = new Date(dateString);
    const now = new Date();
    const diffTime = now - start;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
      if (diffHours === 0) return 'Just Joined';
      return `${diffHours} Hour${diffHours !== 1 ? 's' : ''}`;
    }

    if (diffDays < 30) return `${diffDays} Day${diffDays !== 1 ? 's' : ''}`;
    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths < 12) return `${diffMonths} Month${diffMonths !== 1 ? 's' : ''}`;
    const diffYears = Math.floor(diffMonths / 12);
    return `${diffYears} Year${diffYears !== 1 ? 's' : ''}`;
  };

  const handleExportPDF = async () => {
    try {
      toast.loading('Preparing full history report...', { id: 'pdf-export' });

      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_URL}/subscribers/${id}/export-history`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Failed to fetch full history');
      const json = await response.json();
      const allHistory = json.data?.data || [];
      const userData = json.data?.user || user;
      const totalInv = allHistory.reduce((sum, item) => sum + (item.plan?.price || 0), 0) || 0;

      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;

      // Header
      doc.setFontSize(22);
      doc.setTextColor(30, 41, 59);
      doc.text('Membership Report', 14, 22);

      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`Generated on: ${new Date().toLocaleDateString('en-IN')}`, 14, 28);

      doc.setDrawColor(226, 232, 240);
      doc.line(14, 35, pageWidth - 14, 35);

      doc.setFontSize(12);
      doc.setTextColor(30, 41, 59);
      doc.setFont(undefined, 'bold');
      doc.text('Subscriber Profile', 14, 45);

      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      doc.text(`Name: ${userData?.name || 'N/A'}`, 14, 52);
      doc.text(`Email: ${userData?.email || 'N/A'}`, 14, 57);
      // doc.text(`Subscriber ID: #SUB-${userData?._id?.slice(-6).toUpperCase()}`, 14, 62);
      doc.text(`Joined: ${userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }) : '—'}`, 14, 67);

      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text('Investment Summary', 120, 45);

      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      doc.text(`Total Revenue: INR ${totalInv.toLocaleString('en-IN')}`, 120, 52);
      doc.text(`Total Cycles: ${allHistory.length}`, 120, 57);
      doc.text(`Current Plan: ${allHistory.find(h => h.status === 'active')?.plan?.name || 'None'}`, 120, 62);

      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text('Full Transaction History', 14, 80);

      const tableData = allHistory.map(row => [
        row.plan?.name || 'Manual Plan',
        `${new Date(row.startDate).toLocaleDateString('en-IN')} to ${new Date(row.endDate).toLocaleDateString('en-IN')}`,
        row.plan?.planType || 'N/A',
        `INR ${row.plan?.price?.toLocaleString('en-IN') || 0}`,

        row.status?.toUpperCase()
      ]);

      autoTable(doc, {
        startY: 85,
        head: [['Plan Name', 'Period', 'Plan Type', 'Amount', 'Status']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 9, fontStyle: 'bold' },
        bodyStyles: { fontSize: 8, textColor: [51, 65, 85] },
        columnStyles: {
          2: { halign: 'left' }
        }
      });

      doc.save(`subscriber_report_${userData?.name?.replace(/\s+/g, '_').toLowerCase()}_${Date.now()}.pdf`);
      toast.success('Report generated successfully', { id: 'pdf-export' });
    } catch (error) {
      console.error('PDF Export error:', error);
      toast.error('Failed to generate report', { id: 'pdf-export' });
    }
  };

  const totalSpent = history?.reduce((sum, item) => sum + (item.plan?.price || 0), 0) || 0;

  return (
    <div className="space-y-6 pb-20">
      {/* Back Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white px-6 py-4 rounded-lg border border-slate-200 shadow-sm gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-all text-slate-400 print:hidden"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="text-lg font-bold text-slate-900 leading-none">Subscription Journey</h2>
            <p className="text-md text-slate-500 mt-1.5 font-medium">Historical audit of memberships and payments</p>
          </div>
        </div>
        <div className="flex gap-2 print:hidden">
          <button
            onClick={handleExportPDF}
            className="btn-page-action font-semibold uppercase tracking-widest"
          >
            <Download size={14} className="text-white" /> Export PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* User Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
            <div className="h-20 bg-slate-900 flex items-center justify-center">
              <div className="w-16 h-16 rounded-xl bg-white shadow-xl border-4 border-slate-800 flex items-center justify-center mt-10">
                <UserIcon size={24} className="text-slate-900" />
              </div>
            </div>
            <div className="pt-12 pb-6 px-6 text-center border-b border-slate-50">
              <h3 className="text-lg font-bold text-slate-900">{user?.name}</h3>
              <p className="text-md text-slate-400 font-medium flex items-center justify-center gap-1.5 mt-1">
                <Mail size={12} /> {user?.email}
              </p>
              <div className="mt-4 flex items-center justify-center gap-2">
                <span className="px-3 py-1 bg-primary/10 text-primary text-md font-bold rounded-full uppercase tracking-widest border border-primary/20">
                  {user?.role || 'Member'}
                </span>
                {/* <span className="px-3 py-1 bg-slate-100 text-slate-500 text-md font-bold rounded-full uppercase tracking-widest border border-slate-200">
                   #{user?._id?.slice(-6).toUpperCase()}
                </span> */}
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-md font-semibold text-slate-500">Joined On</span>
                <span className="text-md font-bold text-slate-700">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }) : '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-md font-semibold text-slate-500">Total Orders</span>
                <span className="text-md font-bold text-slate-700">{pagination?.total || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-md font-semibold text-slate-500">Total Revenue</span>
                <span className={`${TABLE_PRICE_EMPHASIS} text-emerald-700`}>₹{totalSpent.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="bg-emerald-50 rounded-lg border border-emerald-100 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-200">
                <Zap size={18} />
              </div>
              <div>
                <p className="text-md font-bold text-emerald-600 uppercase tracking-widest leading-none">Status</p>
                <p className="text-md font-bold text-emerald-900 mt-1 uppercase italic tracking-tighter">Elite Member</p>
              </div>
            </div>
            <p className="text-md text-emerald-700/70 font-medium leading-relaxed">
              This user has maintained an active subscription for {history?.length || 0} cycles. High value retention.
            </p>
          </div>
        </div>

        {/* Detail Table Area */}
        <div className="lg:col-span-3 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: 'Active Plan', val: history?.find(h => h.status === 'active')?.plan?.name || 'None', icon: Package, col: 'primary' },
              { label: 'Total Invested', val: `₹${totalSpent.toLocaleString('en-IN')}`, icon: DollarSign, col: 'emerald' },
              { label: 'Account Age', val: calculateAge(user?.createdAt), icon: History, col: 'indigo' },
            ].map((s, i) => (
              <div key={i} className="bg-white rounded-lg p-5 border border-slate-200 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 bg-slate-50 rounded-full transition-transform group-hover:scale-110" />
                <div className="relative">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-md bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400">
                      <s.icon size={16} />
                    </div>
                    <span className="text-md font-semibold text-slate-500">{s.label}</span>
                  </div>
                  <p className="text-xl font-bold text-slate-900 tracking-tight">{s.val}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden relative">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
              <h3 className="text-md font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <History size={16} className="text-primary" /> Full History
              </h3>
              <div className="flex items-center gap-2">
                {isTableRefreshing && (
                  <span className="text-sm font-semibold text-primary animate-pulse">Refreshing...</span>
                )}
                <div className="px-2 py-1 bg-white border border-slate-200 rounded text-sm font-semibold text-slate-700 uppercase">
                  {pagination?.total || 0} Records Found
                </div>
              </div>
            </div>
            <DataTable
              columns={columns}
              data={history || []}
              loading={false}
              emptyMessage="No subscription records found for this user."
              emptyIcon={AlertCircle}
            />
            <div className={`px-6 py-3 border-t border-slate-100 bg-slate-50/50 ${isTableRefreshing ? 'opacity-60 pointer-events-none' : ''}`}>
              <Pagination
                currentPage={page}
                totalPages={pagination?.pages || 1}
                totalItems={pagination?.total || 0}
                pageSize={pagination?.limit || limit}
                onPageChange={setPage}
              />
            </div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          @page {
            size: A4;
            margin: 20mm;
          }
          body {
            background: white !important;
            color: black !important;
            font-size: 10pt;
          }
          .pb-20 { padding-bottom: 0 !important; }
          .bg-slate-900 { background: #1e293b !important; color: white !important; -webkit-print-color-adjust: exact; }
          .bg-emerald-50 { background: #ecfdf5 !important; -webkit-print-color-adjust: exact; }
          .bg-white { background: white !important; -webkit-print-color-adjust: exact; }
          .border { border-color: #e2e8f0 !important; }
          .shadow-sm, .shadow-md, .shadow-xl { shadow: none !important; box-shadow: none !important; }
          
          /* Layout adjustments for print */
          .grid-cols-4 { display: block !important; }
          .lg\\:col-span-1 { width: 100% !important; margin-bottom: 20px; }
          .lg\\:col-span-3 { width: 100% !important; }
          .grid-cols-3 { display: grid !important; grid-template-columns: repeat(3, 1fr) !important; gap: 10px !important; }
          
          .print\\:hidden { display: none !important; }
          
          /* Table formatting */
          table { width: 100% !important; border-collapse: collapse !important; }
          th, td { padding: 8px !important; border-bottom: 1px solid #f1f5f9 !important; }
          
          /* Header area fix */
          .bg-white.px-6.py-4 { margin-bottom: 20px; border: 1px solid #e2e8f0 !important; }
        }
      `}} />
    </div>
  );
}
