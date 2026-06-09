import { useState } from 'react';
import { ShieldCheck, CheckCircle, XCircle, Eye, Clock, AlertTriangle, Search, Filter, User, Image as ImageIcon, ExternalLink } from 'lucide-react';
import { pendingBannerApprovals, bannerApprovalHistory } from '../data/mockData';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';

export default function BannerApprovals() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedApproval, setSelectedApproval] = useState(null);
  const [activeTab, setActiveTab] = useState('pending');

  const filteredApprovals = pendingBannerApprovals.filter(item => {
    const matchesSearch = item.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.bannerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved': return <Badge variant="green">{status}</Badge>;
      case 'Pending Review': return <Badge variant="amber">{status}</Badge>;
      case 'Flagged': return <Badge variant="rose">{status}</Badge>;
      case 'Rejected': return <Badge variant="red">{status}</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Highest': return 'text-rose-600 bg-rose-50';
      case 'High': return 'text-orange-600 bg-orange-50';
      case 'Medium': return 'text-blue-600 bg-blue-50';
      case 'Low': return 'text-slate-600 bg-slate-100';
      default: return 'text-slate-600 bg-slate-100';
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white px-6 py-4 rounded-lg border border-slate-200 shadow-sm gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 leading-none">Banner Approvals</h2>
          <p className="text-md text-slate-500 mt-1.5 font-medium">Review and approve banner submissions</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="amber" className="px-3 py-1">
            {pendingBannerApprovals.filter(a => a.status === 'Pending Review').length} Pending
          </Badge>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm px-4">
        <div className="flex items-center gap-8">
          {[
            { key: 'pending', label: 'Pending Review', count: pendingBannerApprovals.filter(a => a.status === 'Pending Review').length },
            { key: 'all', label: 'All Requests', count: pendingBannerApprovals.length },
            { key: 'history', label: 'History', count: bannerApprovalHistory.length },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 py-4 text-md font-bold uppercase tracking-wider transition-all whitespace-nowrap relative ${
                activeTab === tab.key ? 'text-primary' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {tab.label}
              <span className={`px-1.5 py-0.5 rounded text-md ${
                activeTab === tab.key ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-500'
              }`}>
                {tab.count}
              </span>
              {activeTab === tab.key && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />}
            </button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-4 flex flex-wrap gap-4 items-end">
        <div className="flex-1 max-w-[400px]">
          <label className="text-md font-semibold text-slate-500 mb-2 block">Search</label>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by user or banner name..."
              className="w-full pl-9 pr-4 py-2.5 text-md border border-slate-200 rounded-md outline-none focus:border-primary transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-slate-400" />
          <select
            className="px-3 py-2.5 text-md border border-slate-200 rounded-md outline-none focus:border-primary bg-white"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending Review">Pending Review</option>
            <option value="Flagged">Flagged</option>
            <option value="Approved">Approved</option>
          </select>
        </div>
      </div>

      {/* Approvals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredApprovals.map((item) => (
          <div key={item.id} className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-all">
            {/* Banner Preview */}
            <div className="relative aspect-[16/9] bg-slate-100 overflow-hidden group">
              <img src={item.bannerUrl} alt={item.bannerName} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button 
                  onClick={() => setSelectedApproval(item)}
                  className="p-2 bg-white rounded-full text-slate-900 shadow-lg hover:scale-110 transition-transform"
                >
                  <Eye size={20} />
                </button>
              </div>
              <div className="absolute top-3 left-3">
                <span className={`px-2 py-1 rounded text-md font-bold uppercase ${getPriorityColor(item.priority)}`}>
                  {item.priority} Priority
                </span>
              </div>
            </div>

            {/* Info */}
            <div className="p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-md font-bold text-slate-900 line-clamp-1">{item.bannerName}</h3>
                  <p className="text-md text-slate-500">{item.planName}</p>
                </div>
                {getStatusBadge(item.status)}
              </div>

              <div className="flex items-center gap-2 text-md text-slate-600">
                <User size={14} className="text-slate-400" />
                <span>{item.userName}</span>
              </div>

              {item.contentFlags.length > 0 && (
                <div className="bg-rose-50 border border-rose-100 rounded-md p-2">
                  <div className="flex items-center gap-1 text-rose-600 mb-1">
                    <AlertTriangle size={12} />
                    <span className="text-md font-bold uppercase">Content Flags</span>
                  </div>
                  <ul className="space-y-0.5">
                    {item.contentFlags.map((flag, idx) => (
                      <li key={idx} className="text-md text-rose-600">• {flag}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex items-center gap-1 text-md text-slate-400">
                <Clock size={12} />
                <span>Submitted {new Date(item.submittedAt).toLocaleDateString()}</span>
              </div>

              {item.status === 'Pending Review' && (
                <div className="flex gap-2 pt-2">
                  <button className="flex-1 py-2 bg-emerald-600 text-white rounded-md text-md font-bold uppercase tracking-wider hover:bg-emerald-700 transition-all flex items-center justify-center gap-1">
                    <CheckCircle size={14} /> Approve
                  </button>
                  <button className="flex-1 py-2 bg-rose-600 text-white rounded-md text-md font-bold uppercase tracking-wider hover:bg-rose-700 transition-all flex items-center justify-center gap-1">
                    <XCircle size={14} /> Reject
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredApprovals.length === 0 && (
        <div className="py-16 text-center text-slate-400 bg-white rounded-lg border border-slate-200">
          <ShieldCheck size={40} className="mx-auto mb-3 opacity-20" />
          <p className="text-md font-bold uppercase tracking-wider">No approvals found</p>
        </div>
      )}

      {/* Preview Modal */}
      <Modal
        isOpen={!!selectedApproval}
        onClose={() => setSelectedApproval(null)}
        title="Banner Preview"
        size="lg"
      >
        {selectedApproval && (
          <div className="space-y-4">
            <div className="aspect-[16/9] rounded-lg overflow-hidden bg-slate-100">
              <img src={selectedApproval.bannerUrl} alt={selectedApproval.bannerName} className="w-full h-full object-cover" />
            </div>
            <div className="grid grid-cols-2 gap-4 text-md">
              <div>
                <p className="text-md text-slate-400 uppercase font-bold">Submitted By</p>
                <p className="font-medium text-slate-900">{selectedApproval.userName}</p>
                <p className="text-md text-slate-500">{selectedApproval.userEmail}</p>
              </div>
              <div>
                <p className="text-md text-slate-400 uppercase font-bold">Plan</p>
                <p className="font-medium text-slate-900">{selectedApproval.planName}</p>
              </div>
              <div>
                <p className="text-md text-slate-400 uppercase font-bold">Target URL</p>
                <a href={selectedApproval.targetUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                  {selectedApproval.targetUrl} <ExternalLink size={12} />
                </a>
              </div>
              <div>
                <p className="text-md text-slate-400 uppercase font-bold">Status</p>
                <div className="mt-1">{getStatusBadge(selectedApproval.status)}</div>
              </div>
            </div>
            {selectedApproval.notes && (
              <div className="bg-slate-50 p-3 rounded-md">
                <p className="text-md text-slate-400 uppercase font-bold mb-1">Notes</p>
                <p className="text-md text-slate-600">{selectedApproval.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
