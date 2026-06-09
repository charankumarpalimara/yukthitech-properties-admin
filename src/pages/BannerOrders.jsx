import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  fetchBannerOrders,
  fetchPendingStats,
  verifyBanner,
  rejectBanner,
  toggleBannerStatus,
  deleteBannerOrder,
  clearError,
  clearSuccessMessage
} from '../redux/slices/bannerOrderSlice';
import {
  ShoppingCart, Search, Eye, Calendar, CheckCircle, Clock, XCircle,
  Filter, Check, X, AlertCircle, Trash2, Image, Pause, Play, Building2, ExternalLink, Download
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import TablePrice from '../components/ui/TablePrice';
import Pagination from '../components/ui/Pagination';
import toast from 'react-hot-toast';
import Modal from '../components/ui/Modal';
import { API_URL } from '../service/api';

const statusConfig = {
  pending_upload: {
    badge: 'amber',
    label: 'Upload pending',
    icon: Clock,
    surface: 'bg-amber-50 border-amber-200 text-amber-950',
    iconColor: 'text-amber-600',
  },
  pending_payment: {
    badge: 'blue',
    label: 'Payment pending',
    icon: Clock,
    surface: 'bg-blue-50 border-blue-200 text-blue-950',
    iconColor: 'text-blue-600',
  },
  pending_verification: {
    badge: 'violet',
    label: 'Pending verification',
    icon: AlertCircle,
    surface: 'bg-violet-50 border-violet-200 text-violet-950',
    iconColor: 'text-violet-600',
  },
  approved: {
    badge: 'green',
    label: 'Approved',
    icon: CheckCircle,
    surface: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    iconColor: 'text-emerald-600',
  },
  active: {
    badge: 'green',
    label: 'Active',
    icon: CheckCircle,
    surface: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    iconColor: 'text-emerald-600',
  },
  rejected: {
    badge: 'red',
    label: 'Rejected',
    icon: XCircle,
    surface: 'bg-rose-50 border-rose-200 text-rose-950',
    iconColor: 'text-rose-600',
  },
  expired: {
    badge: 'slate',
    label: 'Expired',
    icon: XCircle,
    surface: 'bg-slate-100 border-slate-200 text-slate-800',
    iconColor: 'text-slate-500',
  },
};

const VIEW_LABEL = 'text-md font-semibold text-slate-500';
const FIELD_LABEL = 'text-md font-medium text-slate-500';
const EDITED_BADGE =
  'bg-amber-100 text-amber-800 text-xs font-semibold px-1.5 py-0.5 rounded border border-amber-200 shrink-0';
const TH_CLASS = 'px-6 py-3 text-left text-md font-semibold text-slate-500';

/** Modal typography — aligned with DetailCard headers and table body (`text-md`). */
const MODAL_CARD_TITLE = 'text-md font-semibold text-slate-700';
const MODAL_VALUE = 'text-md font-semibold text-slate-900';
const MODAL_TEXT = 'text-md font-medium text-slate-700';
const MODAL_MUTED = 'text-md font-medium text-slate-500';
const MODAL_META_LABEL = 'text-md font-medium text-slate-500';
const MODAL_LINK = 'text-md font-semibold text-primary hover:text-slate-900 transition-colors';

/** Canonical promo banner dimensions (matches vendor upload requirements). */
const BANNER_SIZE_HINTS = {
  web: '1920 × 220',
  mobile: '750 × 280',
};

const isApprovedBannerStatus = (status) => status === 'approved' || status === 'active';

const apiStatusParam = (statusFilter) =>
  statusFilter === 'All' ? '' : String(statusFilter).trim().toLowerCase();

function formatUpdatedField(field) {
  const labels = {
    propertyId: 'Property',
    targetPage: 'Target page',
    title: 'Title',
    description: 'Description',
  };
  return labels[field] || field;
}

function DetailCard({ title, children, className = '' }) {
  return (
    <section className={`rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden ${className}`}>
      {title ? (
        <header className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/80">
          <h4 className={MODAL_CARD_TITLE}>{title}</h4>
        </header>
      ) : null}
      <div className="p-4">{children}</div>
    </section>
  );
}

function formatMetaValue(value) {
  if (value == null || value === '') return null;
  if (typeof value !== 'string') return value;
  return value.replace(/_/g, ' ');
}

function MetaItem({ label, value, highlight = false, capitalize = false }) {
  const display = formatMetaValue(value) ?? '—';
  return (
    <div className="min-w-0">
      <p className={MODAL_META_LABEL}>{label}</p>
      <p
        className={`${MODAL_VALUE} mt-0.5 truncate ${highlight ? 'text-primary' : 'text-slate-800'} ${capitalize ? 'capitalize' : ''}`}
      >
        {display}
      </p>
    </div>
  );
}

function EditedTag({ show }) {
  if (!show) return null;
  return <span className={EDITED_BADGE}>Edited</span>;
}

function getPropertyPoster(property) {
  if (!property || typeof property !== 'object') return null;
  return property.media?.poster || property.media?.photos?.[0] || property.coverPhoto || null;
}

function bannerVariantLabel(variant, idx) {
  if (variant === 'web') return 'Web / desktop';
  if (variant === 'mobile') return 'Mobile';
  return `Banner ${idx + 1}`;
}

/** Fixed height so banner / property / seller cards stay equal and compact in the modal grid. */
const MODAL_EQUAL_CARD =
  'flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden h-[172px]';
const MODAL_CARD_HEADER = 'px-3 py-2 border-b border-slate-100 bg-slate-50/80 shrink-0';
const MODAL_CARD_FOOTER = 'px-3 py-1.5 border-t border-slate-100 bg-white shrink-0';
const BANNER_PREVIEW_FRAME =
  'h-[76px] shrink-0 flex items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100/80 px-2';

function BannerCreativePreview({ image, idx }) {
  const label = bannerVariantLabel(image.variant, idx);
  const sizeHint = BANNER_SIZE_HINTS[image.variant];

  return (
    <figure className={`min-w-0 ${MODAL_EQUAL_CARD}`}>
      <figcaption className={`flex items-center justify-between gap-2 ${MODAL_CARD_HEADER}`}>
        <span className={MODAL_CARD_TITLE}>{label}</span>
        {sizeHint && (
          <span className={`${MODAL_MUTED} tabular-nums shrink-0 text-xs`}>{sizeHint} px</span>
        )}
      </figcaption>
      <div className={BANNER_PREVIEW_FRAME}>
        <img
          src={image.url}
          alt={label}
          className="max-w-full max-h-[72px] w-auto object-contain drop-shadow-sm"
        />
      </div>
      <div className={`flex items-center justify-end ${MODAL_CARD_FOOTER}`}>
        <a
          href={image.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1 ${MODAL_LINK}`}
        >
          View full size <ExternalLink size={12} />
        </a>
      </div>
    </figure>
  );
}

function LinkedPropertyCard({ property, showEdited, onViewProperty }) {
  if (!property) return null;

  const propertyObj = typeof property === 'object' ? property : null;
  const propertyId = propertyObj?._id || (typeof property === 'string' ? property : null);
  const projectName = propertyObj?.projectName || 'Linked property';
  const poster = getPropertyPoster(propertyObj);
  const photoCount = propertyObj?.media?.photos?.length ?? 0;

  return (
    <article className={`min-w-0 ${MODAL_EQUAL_CARD}`}>
      <header className={MODAL_CARD_HEADER}>
        <h4 className={MODAL_CARD_TITLE}>Linked property</h4>
      </header>
      <div className="flex-1 flex gap-2.5 p-2.5 min-h-0 overflow-hidden">
        <div className="relative w-[72px] h-[54px] shrink-0 rounded-md overflow-hidden border border-slate-200/80 bg-slate-100">
          {poster ? (
            <img
              src={poster}
              alt={projectName}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
              <Building2 size={16} strokeWidth={1.5} />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 flex flex-col justify-center">
          <h5 className={`${MODAL_VALUE} leading-snug line-clamp-2 flex items-start gap-1`}>
            <span className="min-w-0">{projectName}</span>
            <EditedTag show={showEdited} />
          </h5>
          {photoCount > 0 && (
            <p className={`${MODAL_MUTED} mt-0.5 text-sm`}>
              {photoCount} photo{photoCount === 1 ? '' : 's'}
            </p>
          )}
        </div>
      </div>
      {propertyId && onViewProperty && (
        <footer className={MODAL_CARD_FOOTER}>
          <button
            type="button"
            onClick={() => onViewProperty(propertyId)}
            className="btn-page-action w-full font-semibold"
          >
            View property <ExternalLink size={11} className="shrink-0" />
          </button>
        </footer>
      )}
    </article>
  );
}

function SellerCard({ vendor, payment }) {
  if (!vendor) return null;

  return (
    <article className={`min-w-0 ${MODAL_EQUAL_CARD}`}>
      <header className={MODAL_CARD_HEADER}>
        <h4 className={MODAL_CARD_TITLE}>Seller</h4>
      </header>
      <div className="flex-1 flex items-center gap-2.5 px-2.5 min-h-0 overflow-hidden">
        <div className={`w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center ${MODAL_VALUE} shrink-0`}>
          {vendor.name?.charAt(0) || 'V'}
        </div>
        <div className="min-w-0 flex-1">
          <p className={`${MODAL_VALUE} line-clamp-1`}>
            {vendor.name || 'Unknown seller'}
          </p>
          <p className={`${MODAL_MUTED} line-clamp-1 mt-0.5 text-sm`}>{vendor.email || '—'}</p>
        </div>
      </div>
      <footer className="px-2.5 py-2 border-t border-slate-100 bg-slate-50/50 shrink-0">
        <div className="grid grid-cols-2 gap-2">
          <MetaItem label="Phone" value={vendor.phone || vendor.mobile} />
          <MetaItem label="Payment" value={payment?.status} capitalize />
        </div>
      </footer>
    </article>
  );
}

function OrderVisualsSection({
  bannerImages,
  property,
  vendor,
  payment,
  showPropertyEdited,
  onViewProperty,
}) {
  const webBanner = bannerImages?.find((img) => img.variant === 'web');
  const mobileBanner = bannerImages?.find((img) => img.variant === 'mobile');
  const extraBanners = (bannerImages || []).filter(
    (img) => img !== webBanner && img !== mobileBanner
  );
  const hasBanners = !!(webBanner || mobileBanner || extraBanners.length);
  const hasProperty = !!property;
  const hasSeller = !!vendor;

  if (!hasBanners && !hasProperty && !hasSeller) return null;

  const twoColGrid = 'grid grid-cols-1 sm:grid-cols-2 gap-4';

  return (
    <DetailCard title="Creatives & parties">
      <div className="space-y-4">
        {(webBanner || mobileBanner) && (
          <div className={twoColGrid}>
            {webBanner && (
              <div className={!mobileBanner ? 'sm:col-span-2' : undefined}>
                <BannerCreativePreview image={webBanner} idx={0} />
              </div>
            )}
            {mobileBanner && (
              <div className={!webBanner ? 'sm:col-span-2' : undefined}>
                <BannerCreativePreview image={mobileBanner} idx={1} />
              </div>
            )}
          </div>
        )}

        {(hasProperty || hasSeller) && (
          <div className={`${twoColGrid} ${hasBanners ? 'pt-4 border-t border-slate-100' : ''}`}>
            {hasProperty && (
              <div className={!hasSeller ? 'sm:col-span-2' : undefined}>
                <LinkedPropertyCard
                  property={property}
                  showEdited={showPropertyEdited}
                  onViewProperty={onViewProperty}
                />
              </div>
            )}
            {hasSeller && (
              <div className={!hasProperty ? 'sm:col-span-2' : undefined}>
                <SellerCard vendor={vendor} payment={payment} />
              </div>
            )}
          </div>
        )}

        {extraBanners.length > 0 && (
          <div className={`${twoColGrid} pt-4 border-t border-slate-100`}>
            {extraBanners.map((image, idx) => (
              <BannerCreativePreview
                key={image.url || `extra-${idx}`}
                image={image}
                idx={idx + 2}
              />
            ))}
          </div>
        )}
      </div>
    </DetailCard>
  );
}

export default function BannerOrders() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { orders, stats, isLoading, error, successMessage, pagination } = useSelector((state) => state.bannerOrders);

  const PAGE_SIZE = 10;
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    dispatch(fetchBannerOrders({ status: apiStatusParam(statusFilter), page: currentPage, limit: PAGE_SIZE }));
    dispatch(fetchPendingStats());
  }, [dispatch, statusFilter, currentPage]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
    if (successMessage) {
      toast.success(successMessage);
      dispatch(clearSuccessMessage());
    }
  }, [error, successMessage, dispatch]);

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const handleVerify = async (id) => {
    await dispatch(verifyBanner({ id, remarks: '' }));
    dispatch(fetchBannerOrders({ status: apiStatusParam(statusFilter), page: currentPage, limit: PAGE_SIZE }));
    setIsModalOpen(false);
    setSelectedOrder(null);
  };

  const handleReject = async (id) => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }
    await dispatch(rejectBanner({ id, rejectionReason }));
    dispatch(fetchBannerOrders({ status: apiStatusParam(statusFilter), page: currentPage, limit: PAGE_SIZE }));
    setRejectionReason('');
    setIsModalOpen(false);
    setSelectedOrder(null);
  };

  const handleToggle = async (id) => {
    await dispatch(toggleBannerStatus(id));
    dispatch(fetchBannerOrders({ status: apiStatusParam(statusFilter), page: currentPage, limit: PAGE_SIZE }));
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      await dispatch(deleteBannerOrder(id));
      dispatch(fetchBannerOrders({ status: apiStatusParam(statusFilter), page: currentPage, limit: PAGE_SIZE }));
    }
  };

  const handleExport = async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.append('status', apiStatusParam(statusFilter));

      const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
      const response = await fetch(`${API_URL}/banner-orders/export?${params.toString()}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `banner_orders_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Banner orders exported successfully');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export banner orders');
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch =
      order.vendorId?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.vendorId?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.planDetails?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order._id?.toLowerCase().includes(searchQuery.toLowerCase());
    const tabStatus = activeTab === 'all' ? 'all' : String(activeTab).toLowerCase();
    const matchesTab =
      tabStatus === 'all' ||
      order.status === tabStatus ||
      (tabStatus === 'approved' && isApprovedBannerStatus(order.status)) ||
      (tabStatus === 'active' && isApprovedBannerStatus(order.status));
    return matchesSearch && matchesTab;
  });

  const getStatusBadge = (status) => {
    const config = statusConfig[status] || { badge: 'slate', label: status };
    return <Badge variant={config.badge}>{config.label}</Badge>;
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white px-6 py-4 rounded-lg border border-slate-200 shadow-sm gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 leading-none">Banner Orders</h2>
          <p className="text-md text-slate-500 mt-1.5 font-medium">Verify and manage vendor banner submissions</p>
        </div>
        <div className="flex items-center gap-2">
          {stats.pendingVerification > 0 && (
            <Badge variant="amber" className="px-3 py-1">{stats.pendingVerification} Pending</Badge>
          )}
          <Badge variant="blue" className="px-3 py-1">{pagination.total || filteredOrders.length} Total</Badge>
          <button
            onClick={handleExport}
            className="btn-page-action gap-2 font-bold active:scale-95"
          >
            <Download size={16} className="text-white" />
            Export Data
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-md text-slate-500">Pending Verification</p>
              <p className="text-2xl font-bold text-amber-600">{stats.pendingVerification}</p>
            </div>
            <div className="p-2 bg-amber-50 rounded-lg">
              <AlertCircle size={20} className="text-amber-600" />
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-md text-slate-500">Approved Banners</p>
              <p className="text-2xl font-bold text-emerald-600">{stats.active}</p>
            </div>
            <div className="p-2 bg-emerald-50 rounded-lg">
              <CheckCircle size={20} className="text-emerald-600" />
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-md text-slate-500">Rejected</p>
              <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
            </div>
            <div className="p-2 bg-red-50 rounded-lg">
              <XCircle size={20} className="text-red-600" />
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-md text-slate-500">Total Orders</p>
              <p className="text-2xl font-bold text-slate-600">{pagination.total}</p>
            </div>
            <div className="p-2 bg-slate-100 rounded-lg">
              <ShoppingCart size={20} className="text-slate-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {['all', 'pending_verification', 'pending_payment', 'approved', 'rejected'].map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setStatusFilter(tab === 'all' ? 'All' : tab);
              setCurrentPage(1);
            }}
            className={`px-4 py-2 rounded-lg text-md font-medium whitespace-nowrap transition-all ${activeTab === tab
              ? 'bg-primary text-white shadow-sm shadow-primary/20'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
          >
            {tab === 'all' ? 'All Orders' : statusConfig[tab]?.label || tab}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-4 flex flex-wrap gap-4 items-end">
        <div className="flex-1 max-w-[400px]">
          <label className={`${VIEW_LABEL} mb-2 block`}>Search orders</label>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by vendor, plan, or order ID..."
              className="w-full pl-9 pr-4 py-2.5 text-md border border-slate-200 rounded-md outline-none focus:border-primary transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        {/* <div className="flex items-center gap-2">
          <Filter size={14} className="text-slate-400" />
          <select
            className="px-3 py-2.5 text-md border border-slate-200 rounded-md outline-none focus:border-primary bg-white"
            value={statusFilter}
            onChange={(e) => {
              const value = e.target.value;
              setStatusFilter(value);
              setActiveTab(value === 'All' ? 'all' : value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All Status</option>
            <option value="pending_upload">Upload Pending</option>
             <option value="pending_payment">Payment Pending</option> 
            <option value="pending_verification">Verification Pending</option>
            <option value="approved">Approved</option>
            <option value="active">Active</option>
            <option value="rejected">Rejected</option>
            <option value="expired">Expired</option>
          </select>
        </div> */}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className={TH_CLASS}>Order ID</th>
                <th className={TH_CLASS}>Seller</th>
                <th className={TH_CLASS}>Plan</th>
                <th className={TH_CLASS}>Start Date</th>
                <th className={TH_CLASS}>End Date</th>
                <th className={TH_CLASS}>Amount</th>
                <th className={TH_CLASS}>Images</th>
                <th className={TH_CLASS}>Status</th>
                <th className={TH_CLASS}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.map((order) => (
                <tr key={order._id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="text-md font-mono font-medium text-slate-600">#{order._id?.slice(-8).toUpperCase()}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-md font-bold text-slate-600">
                        {order.vendorId?.name?.charAt(0) || 'V'}
                      </div>
                      <div>
                        <p className="text-md font-bold text-slate-900">{order.vendorId?.name || 'Unknown'}</p>
                        <p className="text-md text-slate-400">{order.vendorId?.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="blue">{order.planDetails?.name}</Badge>
                    <p className="text-md text-slate-400 mt-1">{order.planDetails?.pageType}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-md font-medium text-slate-700 tabular-nums">
                      {order.schedule?.startDate
                        ? new Date(order.schedule.startDate).toLocaleDateString('en-IN')
                        : order.bookedSlots?.[0]?.weekStart
                          ? new Date(order.bookedSlots[0].weekStart).toLocaleDateString('en-IN')
                          : '—'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-md font-medium text-slate-700 tabular-nums">
                      {order.schedule?.endDate
                        ? new Date(order.schedule.endDate).toLocaleDateString('en-IN')
                        : order.bookedSlots?.[0]?.weekEnd
                          ? new Date(order.bookedSlots[0].weekEnd).toLocaleDateString('en-IN')
                          : '—'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <TablePrice>₹{order.payment?.amount?.toLocaleString()}</TablePrice>
                    <p className="text-md text-slate-400 capitalize">{order.payment?.status}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Image size={14} className="text-slate-400" />
                      <span className="text-md text-slate-600">{order.bannerImages?.length || 0} images</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(order.status)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleViewOrder(order)}
                        className="p-2 rounded-md hover:bg-slate-100 transition-colors"
                        title="View Details"
                      >
                        <Eye size={16} className="text-slate-400" />
                      </button>
                      {isApprovedBannerStatus(order.status) && (
                        <button
                          onClick={() => handleToggle(order._id)}
                          className="p-2 rounded-md hover:bg-slate-100 transition-colors"
                          title={order.isActive ? 'Pause' : 'Activate'}
                        >
                          {order.isActive ? <Pause size={16} className="text-amber-500" /> : <Play size={16} className="text-emerald-500" />}
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(order._id)}
                        className="p-2 rounded-md hover:bg-red-50 transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={16} className="text-red-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredOrders.length === 0 && (
          <div className="py-16 text-center text-slate-400">
            <ShoppingCart size={40} className="mx-auto mb-3 opacity-20" />
            <p className="text-md font-medium text-slate-500">No orders found</p>
          </div>
        )}

        {pagination?.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/70">
            <Pagination
              currentPage={pagination.page || currentPage}
              totalPages={pagination.totalPages || 1}
              totalItems={pagination.total || filteredOrders.length}
              pageSize={PAGE_SIZE}
              onPageChange={(page) => {
                if (isLoading) return;
                const safePage = Math.max(1, Math.min(page, pagination.totalPages || 1));
                setCurrentPage(safePage);
              }}
            />
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setSelectedOrder(null); setRejectionReason(''); }}
        title={
          selectedOrder
            ? `Banner order #${selectedOrder._id?.slice(-8).toUpperCase()}`
            : 'Banner order details'
        }
        size="5xl"
      >
        {selectedOrder && (() => {
          const status = statusConfig[selectedOrder.status] || statusConfig.expired;
          const StatusIcon = status.icon || Clock;
          const isPendingReview = selectedOrder.status === 'pending_verification';
          const updatedFields = selectedOrder.updatedFileds || [];
          const property = selectedOrder.bannerContent?.propertyId;

          const openPropertyDetails = (propertyId) => {
            setIsModalOpen(false);
            setSelectedOrder(null);
            setRejectionReason('');
            navigate(`/properties/details/${propertyId}`);
          };

          return (
            <div className="space-y-5">
              {/* Summary strip */}
              <div
                className={`rounded-xl border px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${status.surface}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-white/80 border border-white/60 flex items-center justify-center shrink-0">
                    <StatusIcon size={20} className={status.iconColor} />
                  </div>
                  <div className="min-w-0">
                    <p className={MODAL_VALUE}>{status.label}</p>
                    <p className={`${MODAL_MUTED} truncate opacity-90`}>
                      {selectedOrder.planDetails?.name}
                      {selectedOrder.planDetails?.pageType && (
                        <> · <span className="capitalize">{selectedOrder.planDetails.pageType}</span></>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <span className="text-md font-semibold tabular-nums px-2.5 py-1 rounded-lg bg-white/70 border border-white/50">
                    ₹{selectedOrder.payment?.amount?.toLocaleString('en-IN') ?? '0'}
                  </span>
                  {getStatusBadge(selectedOrder.status)}
                </div>
              </div>

              {updatedFields.length > 0 && isPendingReview && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex items-start gap-2 min-w-0">
                    <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-md font-semibold text-amber-900">Vendor resubmitted changes</p>
                      <p className={`${MODAL_TEXT} text-amber-800 mt-0.5`}>Check creatives and fields marked “Edited”.</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 sm:ml-auto">
                    {updatedFields.map((field) => (
                      <span
                        key={field}
                        className="bg-white/80 text-amber-900 text-md font-semibold px-2 py-0.5 rounded-md border border-amber-200"
                      >
                        {formatUpdatedField(field)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <OrderVisualsSection
                bannerImages={selectedOrder.bannerImages}
                property={property}
                vendor={selectedOrder.vendorId}
                payment={selectedOrder.payment}
                showPropertyEdited={isPendingReview && updatedFields.includes('propertyId')}
                onViewProperty={openPropertyDetails}
              />

              {isPendingReview && (
                <DetailCard title="Review actions" className="ring-2 ring-violet-100 border-violet-200">
                  <p className={`${MODAL_TEXT} text-slate-600 mb-3`}>
                    Review the creatives above, then approve to publish or reject with feedback.
                  </p>
                  <label className={`${FIELD_LABEL} block mb-1.5`} htmlFor="rejection-reason">
                    Rejection reason <span className={`${MODAL_MUTED} font-normal`}>(required only if rejecting)</span>
                  </label>
                  <textarea
                    id="rejection-reason"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Explain what needs to be fixed…"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-md font-medium text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-rose-100 focus:border-rose-300 outline-none resize-none"
                    rows={2}
                  />
                  <div className="flex flex-col sm:flex-row gap-2 mt-4">
                    <button
                      type="button"
                      onClick={() => handleVerify(selectedOrder._id)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg text-md font-semibold hover:bg-emerald-700 transition-colors"
                    >
                      <Check size={16} /> Approve banner
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReject(selectedOrder._id)}
                      disabled={!rejectionReason.trim()}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-rose-200 text-rose-700 rounded-lg text-md font-semibold hover:bg-rose-50 transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      <X size={16} /> Reject
                    </button>
                  </div>
                </DetailCard>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedOrder.bannerContent && (
                  <DetailCard title="Copy & targeting">
                    <div className="space-y-4">
                      <div>
                        <p className={FIELD_LABEL}>Title</p>
                        <p className={`${MODAL_VALUE} flex items-center gap-2 flex-wrap mt-0.5`}>
                          {selectedOrder.bannerContent.title || '—'}
                          <EditedTag show={isPendingReview && updatedFields.includes('title')} />
                        </p>
                      </div>
                      {selectedOrder.bannerContent.description && (
                        <div>
                          <p className={FIELD_LABEL}>Description</p>
                          <p className={`${MODAL_TEXT} mt-0.5 leading-relaxed flex items-start gap-2 flex-wrap`}>
                            <span>{selectedOrder.bannerContent.description}</span>
                            <EditedTag show={isPendingReview && updatedFields.includes('description')} />
                          </p>
                        </div>
                      )}
                      {selectedOrder.bannerContent.targetPage && (
                        <div>
                          <p className={FIELD_LABEL}>Target page</p>
                          <p className={`${MODAL_VALUE} capitalize mt-0.5 flex items-center gap-2`}>
                            {selectedOrder.bannerContent.targetPage}
                            <EditedTag show={isPendingReview && updatedFields.includes('targetPage')} />
                          </p>
                        </div>
                      )}
                    </div>
                  </DetailCard>
                )}

                {selectedOrder.bookedSlots?.length > 0 && (
                  <DetailCard title={`Schedule · ${selectedOrder.bookedSlots.length} week(s)`}>
                    <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
                      {selectedOrder.bookedSlots.map((slot, idx) => (
                        <div
                          key={slot._id || idx}
                          className="shrink-0 min-w-[140px] px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-center"
                        >
                          <p className={MODAL_META_LABEL}>Week {slot.weekNumber ?? idx + 1}</p>
                          <p className={`${MODAL_VALUE} text-slate-800 mt-1 tabular-nums`}>
                            {new Date(slot.weekStart).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                            })}
                          </p>
                          <p className={`${MODAL_MUTED} mt-0.5`}>to</p>
                          <p className={`${MODAL_VALUE} text-slate-800 tabular-nums`}>
                            {new Date(slot.weekEnd).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </p>
                        </div>
                      ))}
                    </div>
                  </DetailCard>
                )}
              </div>

              <DetailCard title="Plan & placement">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3">
                  <MetaItem label="Plan" value={selectedOrder.planDetails?.name} highlight />
                  <MetaItem label="Duration" value={selectedOrder.planDetails?.duration} />
                  <MetaItem label="Page" value={selectedOrder.planDetails?.pageType} capitalize />
                  <MetaItem label="Position" value={selectedOrder.planDetails?.position} capitalize />
                  <MetaItem label="Priority" value={selectedOrder.planDetails?.priority} capitalize />
                  <MetaItem label="Slot type" value={selectedOrder.slotType} capitalize />
                </div>
              </DetailCard>


              {selectedOrder.verification?.verifiedBy && (
                <DetailCard title="Verification history">
                  <dl className="space-y-2.5">
                    <div className="flex justify-between gap-4">
                      <dt className={MODAL_META_LABEL}>Reviewed by</dt>
                      <dd className={`${MODAL_VALUE} text-slate-800 text-right`}>
                        {selectedOrder.verification.verifiedBy?.name}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className={MODAL_META_LABEL}>Reviewed at</dt>
                      <dd className={`${MODAL_VALUE} text-slate-800 text-right tabular-nums`}>
                        {new Date(selectedOrder.verification.verifiedAt).toLocaleString()}
                      </dd>
                    </div>
                    {selectedOrder.verification.remarks && (
                      <div className="pt-2 border-t border-slate-100">
                        <p className={FIELD_LABEL}>Remarks</p>
                        <p className={`${MODAL_TEXT} mt-0.5`}>
                          {selectedOrder.verification.remarks}
                        </p>
                      </div>
                    )}
                    {selectedOrder.verification.rejectionReason && (
                      <div className="pt-2 border-t border-rose-100 rounded-lg bg-rose-50/50 px-3 py-2">
                        <p className={`${FIELD_LABEL} text-rose-700`}>Rejection reason</p>
                        <p className="text-md font-medium text-rose-800 mt-0.5">
                          {selectedOrder.verification.rejectionReason}
                        </p>
                      </div>
                    )}
                  </dl>
                </DetailCard>
              )}
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
