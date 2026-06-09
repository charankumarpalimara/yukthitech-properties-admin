import { useState, useEffect, useCallback } from 'react';
import SearchableSelect from '../components/ui/SearchableSelect';
import DataTable from '../components/ui/DataTable';
import Pagination from '../components/ui/Pagination';
import { Send, Users, User, BellRing, Smartphone, AlertCircle, History, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_URL } from '../service/api';

const PAGE_SIZE = 10;

const AUDIENCE_LABELS = {
  all: 'All Users',
  buyers: 'Buyers Only',
  sellers: 'Sellers Only',
  specific: 'Specific User',
};

const formatSentAt = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function NotificationCenter() {
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyPage, setHistoryPage] = useState(1);
  const [systemNotifications, setSystemNotifications] = useState([]);
  const [historyPagination, setHistoryPagination] = useState({ total: 0, pages: 1, limit: PAGE_SIZE });
  const [formData, setFormData] = useState({
    targetAudience: 'all', // all, buyers, sellers, specific
    specificUserId: '',
    title: '',
    message: '',
    imageUrl: '',
    link: ''
  });
  const [users, setUsers] = useState([]);

  const fetchSystemNotifications = useCallback(async (pageOverride) => {
    const page = pageOverride ?? historyPage;
    setHistoryLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });
      const res = await fetch(`${API_URL}/notifications/system?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed to load notifications');
      setSystemNotifications(json.data || []);
      setHistoryPagination(json.pagination || { total: 0, pages: 1, limit: PAGE_SIZE });
    } catch (error) {
      console.error('Failed to load system notifications:', error);
      toast.error(error.message || 'Failed to load notification history');
    } finally {
      setHistoryLoading(false);
    }
  }, [historyPage]);

  useEffect(() => {
    fetchSystemNotifications();
  }, [fetchSystemNotifications]);

  // Fetch users for the dropdown
  useEffect(() => {
    if (formData.targetAudience === 'specific' && users.length === 0) {
      const fetchUsers = async () => {
        try {
          const token = localStorage.getItem('adminToken');
          const res = await fetch(`${API_URL}/users?limit=5000`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const json = await res.json();
          if (json.success || json.data) {
            const userList = (json.data || json).map(u => ({
              value: u._id,
              label: `${u.name || 'Unknown'} (${u.mobile || u.email || 'N/A'}) - ${u.type}`
            }));
            setUsers(userList);
          }
        } catch (error) {
          console.error("Failed to load users", error);
        }
      };
      fetchUsers();
    }
  }, [formData.targetAudience, users.length]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.message) {
      toast.error('Title and message are required');
      return;
    }

    if (formData.targetAudience === 'specific' && !formData.specificUserId) {
      toast.error('Please specify a User ID or Mobile number');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');

      const res = await fetch(`${API_URL}/notifications/push`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.message);

      toast.success(json.message || 'Push notification sent successfully!');
      setHistoryPage(1);
      fetchSystemNotifications(1);

      // Reset form optionally
      setFormData({
        targetAudience: 'all',
        specificUserId: '',
        title: '',
        message: '',
        imageUrl: '',
        link: ''
      });

    } catch (error) {
      console.error('Send error:', error);
      toast.error(error.message || 'Failed to send notification');
    } finally {
      setLoading(false);
    }
  };

  const historyColumns = [
    {
      header: 'Sent',
      className: 'whitespace-nowrap',
      cell: (row) => (
        <span className="text-md font-medium text-slate-600">{formatSentAt(row.sentAt)}</span>
      ),
    },
    {
      header: 'Title',
      cell: (row) => (
        <span className="text-md font-bold text-slate-800 line-clamp-1">{row.title}</span>
      ),
    },
    {
      header: 'Message',
      cell: (row) => (
        <span className="text-md text-slate-600 line-clamp-2 max-w-md">{row.message}</span>
      ),
    },
    {
      header: 'Audience',
      cell: (row) => (
        <span className="text-md font-semibold text-slate-700">
          {AUDIENCE_LABELS[row.targetAudience] || row.targetAudience || 'All Users'}
        </span>
      ),
    },
    {
      header: 'Recipients',
      className: 'text-center',
      cell: (row) => (
        <span className="inline-flex min-w-[2.5rem] justify-center px-2 py-0.5 rounded-full bg-primary/10 text-primary text-md font-bold">
          {row.recipientCount ?? 0}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white px-6 py-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
          <BellRing size={24} className="text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Push Notifications</h2>
          <p className="text-md text-slate-500 font-medium mt-1">Broadcast announcements, updates, and alerts to your users.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Form */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSend} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Send size={16} className="text-primary" /> Compose Message
              </h3>
            </div>

            <div className="p-6 space-y-6">
              {/* Target Audience */}
              <div>
                <label className="text-md font-semibold text-slate-500 mb-3 block">Target Audience</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { id: 'all', label: 'All Users', icon: Users },
                    { id: 'buyers', label: 'Buyers Only', icon: User },
                    { id: 'sellers', label: 'Sellers Only', icon: User },
                    { id: 'specific', label: 'Specific User', icon: User },
                  ].map(target => (
                    <label
                      key={target.id}
                      className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${formData.targetAudience === target.id
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200 hover:bg-slate-50'
                        }`}
                    >
                      <input
                        type="radio"
                        name="targetAudience"
                        value={target.id}
                        checked={formData.targetAudience === target.id}
                        onChange={handleChange}
                        className="hidden"
                      />
                      <target.icon size={18} />
                      <span className="text-md font-bold">{target.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Specific User ID Input */}
              {formData.targetAudience === 'specific' && (
                <div className="animate-in fade-in slide-in-from-top-2">
                  <SearchableSelect
                    label="Select Specific User"
                    value={formData.specificUserId}
                    onChange={(e) => setFormData({ ...formData, specificUserId: e.target.value })}
                    options={users}
                    placeholder="Search by name, mobile, or email..."
                  />
                </div>
              )}

              <div className="h-px bg-slate-100 w-full" />

              {/* Content fields */}
              <div className="space-y-4">
                <div>
                  <label className="text-md font-semibold text-slate-500 mb-2 block">Notification Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Special Offer: 50% Off Premium Plan!"
                    className="w-full px-4 py-2.5 text-md font-medium border border-slate-200 rounded-lg outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="text-md font-semibold text-slate-500 mb-2 block">Message Body *</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Type your message here..."
                    rows="4"
                    className="w-full px-4 py-2.5 text-md font-medium border border-slate-200 rounded-lg outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all resize-none"
                    required
                  />
                </div>
              </div>

              {/* Optional Rich Media */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* <div>
                  <label className="text-md font-semibold text-slate-500 mb-2 flex items-center gap-1.5">
                    <ImageIcon size={12} /> Image URL (Optional)
                  </label>
                  <input
                    type="url"
                    name="imageUrl"
                    value={formData.imageUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/image.jpg"
                    className="w-full px-4 py-2 text-md font-medium border border-slate-200 rounded-lg outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all"
                  />
                </div> */}
                {/* <div>
                  <label className="text-md font-semibold text-slate-500 mb-2 flex items-center gap-1.5">
                    <LinkIcon size={12} /> Action Link (Optional)
                  </label>
                  <input
                    type="url"
                    name="link"
                    value={formData.link}
                    onChange={handleChange}
                    placeholder="https://example.com/promo"
                    className="w-full px-4 py-2 text-md font-medium border border-slate-200 rounded-lg outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all"
                  />
                </div> */}
              </div>
            </div>

            {/* Footer / Submit */}
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center">
              <div className="flex items-center gap-2 text-md text-slate-500 font-medium">
                <AlertCircle size={14} className="text-gold-600" />
                This will instantly notify selected users.
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-page-action font-bold gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Send Notification
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Live Preview */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[600px]">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
              <Smartphone size={16} className="text-slate-400" />
              <h3 className="font-bold text-slate-800 text-md">Live Preview</h3>
            </div>

            <div className="flex-1 bg-slate-100 flex items-center justify-center p-6 relative">
              {/* Phone Mockup */}
              <div className="w-[280px] h-[580px] bg-white rounded-[40px] border-[8px] border-slate-800 shadow-xl relative overflow-hidden flex flex-col">
                {/* Notch */}
                <div className="absolute top-0 inset-x-0 h-6 bg-slate-800 rounded-b-xl w-32 mx-auto z-20" />

                {/* Screen Wallpaper */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 opacity-20" />

                <div className="relative z-10 p-4 pt-12 space-y-3">
                  {/* Fake existing notification */}
                  <div className="bg-white/80 backdrop-blur-md rounded-2xl p-3 shadow-sm opacity-50">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-4 h-4 rounded bg-slate-200" />
                      <span className="text-md font-medium text-slate-500">System • 1h</span>
                    </div>
                    <div className="h-2 w-3/4 bg-slate-200 rounded mb-1.5" />
                    <div className="h-2 w-1/2 bg-slate-200 rounded" />
                  </div>

                  {/* Our Push Notification Preview */}
                  <div className="bg-white/90 backdrop-blur-md rounded-2xl p-3 shadow-lg transform transition-all duration-300 translate-y-0 opacity-100 ring-1 ring-black/5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <div className="flex h-5 w-5 items-center justify-center rounded bg-primary text-white">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3" aria-hidden>
                            <path d="M3 9l9-6 9 6" />
                            <path d="M5 9v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9" />
                            <path d="M7 9l5 5 5-5" />
                            <path d="M12 14v7" />
                          </svg>
                        </div>
                        <span className="text-md font-bold text-slate-800">Yukthi Properties</span>
                      </div>
                      <span className="text-md text-slate-400 font-medium">now</span>
                    </div>

                    {formData.imageUrl && (
                      <div className="w-full h-32 bg-slate-100 rounded-xl mb-2 overflow-hidden border border-slate-100">
                        <img
                          src={formData.imageUrl}
                          alt="Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-slate-400 text-md">Invalid Image URL</div>';
                          }}
                        />
                      </div>
                    )}

                    <h4 className="text-md font-bold text-slate-900 leading-tight mb-1 line-clamp-2">
                      {formData.title || 'Notification Title'}
                    </h4>

                    <p className="text-md text-slate-600 leading-snug line-clamp-3">
                      {formData.message || 'The message body will appear here. It can span multiple lines.'}
                    </p>

                    {formData.link && (
                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center text-md font-bold text-primary">
                        View Details <ChevronRight size={12} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sent notifications history */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History size={16} className="text-primary" />
            <h3 className="font-bold text-slate-800">Sent System Notifications</h3>
          </div>
          <span className="text-md font-semibold text-slate-500">
            {historyPagination.total ?? 0} broadcast{historyPagination.total === 1 ? '' : 's'}
          </span>
        </div>

        <DataTable
          columns={historyColumns}
          data={systemNotifications}
          loading={historyLoading}
          emptyMessage="No system notifications sent yet"
          emptyIcon={BellRing}
        />

        {!historyLoading && (historyPagination.total ?? 0) > 0 && (
          <div className="px-6 py-4 border-t border-slate-100">
            <Pagination
              currentPage={historyPage}
              totalPages={historyPagination.pages || 1}
              totalItems={historyPagination.total || 0}
              pageSize={historyPagination.limit || PAGE_SIZE}
              onPageChange={setHistoryPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
