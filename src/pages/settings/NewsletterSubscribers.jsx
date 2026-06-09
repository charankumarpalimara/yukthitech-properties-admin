import { useEffect, useState } from 'react';
import { Mail, Search, Trash2, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_URL } from '../../service/api';
import DataTable from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import ISTDate from '../../components/ui/ISTDate';
import DeleteModel from '../../components/model/DeleteModel';

export default function NewsletterSubscribers() {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, pageSize: 20 });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams({ page: String(page), limit: '20', search });
      const res = await fetch(`${API_URL}/footer/newsletter?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed to load');
      setRows(json.data || []);
      setPagination(json.pagination || { total: 0, pages: 1, pageSize: 20 });
    } catch (err) {
      toast.error(err.message || 'Failed to load newsletter subscribers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page, search]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/footer/newsletter/${deleteTarget._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      toast.success('Subscriber removed');
      setDeleteOpen(false);
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to remove subscriber');
    }
  };

  const columns = [
    {
      header: 'Email',
      cell: (row) => (
        <span className="text-md font-semibold text-slate-800">{row.email}</span>
      ),
    },
    {
      header: 'Source',
      cell: (row) => (
        <span className="text-md font-medium text-slate-500 capitalize">{row.source || 'footer'}</span>
      ),
    },
    {
      header: 'Subscribed',
      cell: (row) => (
        <ISTDate date={row.createdAt} className="text-md font-medium text-slate-600" />
      ),
    },
    {
      header: 'Actions',
      className: 'text-right',
      cell: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setDeleteTarget(row);
            setDeleteOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-md font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <Trash2 size={15} />
          Remove
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white px-6 py-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Mail size={24} className="text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Newsletter Subscribers</h2>
          <p className="text-md text-slate-500 font-medium mt-1">
            Emails collected from the website footer subscribe form.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
            <Users size={20} className="text-blue-500" />
          </div>
          <div>
            <p className="text-md font-semibold text-slate-500 m-0">Total subscribers</p>
            <p className="text-xl font-bold text-slate-900 m-0 mt-0.5">{pagination.total || 0}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <label className="text-md font-semibold text-slate-500 mb-2 block">Search by email</label>
        <div className="relative max-w-md">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subscribers…"
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-md font-medium outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <DataTable
          columns={columns}
          data={rows}
          loading={loading}
          emptyMessage="No newsletter subscribers yet."
        />
        {!loading && pagination.total > 0 && (
          <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/50">
            <Pagination
              currentPage={page}
              totalPages={pagination.pages}
              totalItems={pagination.total}
              pageSize={pagination.pageSize}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      <DeleteModel
        isOpen={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        title="Remove subscriber"
        itemType="newsletter email"
        itemName={deleteTarget?.email}
      />
    </div>
  );
}
