import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { selectUserById, fetchUserById, changeUserStatus } from '../redux/slices/usersSlice';
import { selectPropertiesByUserId, selectWishlistedProperties } from '../redux/slices/productsSlice';
import TableBadge from '../components/ui/TableBadge';
import TablePrice from '../components/ui/TablePrice';
import Modal from '../components/ui/Modal';
import { DetailPanel, InfoField, StatPill } from '../components/properties/PropertyDetailsUi';
import { apBtnAction, apBtnSecondary } from '../adminPanelTw';
import {
    Building2, MapPin, Eye, CheckCircle, XCircle,
    ArrowLeft, Calendar,
    User, ChevronRight, Star,
    Clock, Ban, Heart, CreditCard,
} from 'lucide-react';

const typeColors = {
    Villas: 'bg-emerald-50 text-emerald-600',
    home: 'bg-blue-50 text-blue-600',
    Plots: 'bg-amber-50 text-amber-600',
    Flats: 'bg-violet-50 text-violet-600',
    Commercial: 'bg-rose-50 text-rose-600',
    'Independent House': 'bg-indigo-50 text-indigo-600',
    Appartments: 'bg-sky-50 text-sky-600',
    Lands: 'bg-orange-50 text-orange-600',
    other: 'bg-slate-50 text-slate-600',
};

const USER_STATUS_BADGE = {
    active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    suspended: 'border-rose-200 bg-rose-50 text-rose-700',
};

function MetaTile({ icon: Icon, label, value, theme = 'green' }) {
    const themes = {
        green: 'bg-[#F0F7F4] text-primary ring-primary/10',
        gold: 'bg-[#F3EDE2] text-[#604B30] ring-[#E7DBC5]',
        blue: 'bg-blue-50 text-blue-600 ring-blue-100',
        rose: 'bg-rose-50 text-rose-600 ring-rose-100',
    };
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ring-1 ${themes[theme]}`}>
                <Icon size={15} strokeWidth={1.75} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
            <p className="mt-0.5 truncate text-md font-bold text-slate-800">{value}</p>
        </div>
    );
}

function PanelCount({ children }) {
    return (
        <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold tabular-nums text-slate-600">
            {children}
        </span>
    );
}

export default function UserDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    useEffect(() => {
        if (id) {
            dispatch(fetchUserById(id));
        }
    }, [id, dispatch]);

    const user = useSelector((state) => selectUserById(state, id));
    const globalProperties = useSelector((state) => selectPropertiesByUserId(state, id));
    const globalWishlist = useSelector((state) => selectWishlistedProperties(state, user?.wishlist));
    const properties = user?.properties || globalProperties || [];
    const wishlistItems = user?.wishlistItems || globalWishlist || [];
    const { loading } = useSelector((state) => state.users);
    const isSeller = ['Seller', 'Agent', 'builder', 'Builder'].includes(user?.role) || ['Seller', 'Agent', 'builder', 'Builder'].includes(user?.type);
    const isBuyer = ['Buyer', 'buyer', 'User', 'user'].includes(user?.role) || ['Buyer', 'buyer', 'User', 'user'].includes(user?.type);

    const displayActivity = [...(user?.userLogs || []), ...(user?.activity || [])].slice(0, 5);

    const displayWishlist = wishlistItems;

    const activeSub = user?.subscriptionHistory?.find(sub => sub.status === 'active');
    const lastSub = user?.subscriptionHistory?.slice(-1)[0];
    const currentPlanDisplay = activeSub ? activeSub.plan?.name || activeSub.planType : (lastSub ? `${lastSub.plan?.name || lastSub.planType} (${lastSub.status})` : 'Free');

    // Layout Adjustment Logic
    const hasLeftContent = (properties.length > 0) || (isBuyer && wishlistItems.length > 0) || (user?.subscription) || (user?.subscriptionHistory?.length > 0) || (user?.transactions?.length > 0);
    const hasRightContent = (user?.chats?.length > 0) || (displayActivity.length > 0) || (user?.reports?.length > 0 && isSeller);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPortfolioModalOpen, setIsPortfolioModalOpen] = useState(false);

    const handleStatusToggle = () => {
        setIsModalOpen(true);
    };

    const confirmStatusChange = () => {
        const isCurrentlyActive = user.status === 'active';
        const newStatus = isCurrentlyActive ? 'suspended' : 'active';
        dispatch(changeUserStatus({ id: user._id, status: newStatus }));
        setIsModalOpen(false);
        if (id) {
            dispatch(fetchUserById(id));
        }
    };


    if (loading && !user) {
        return (
            <div className="flex h-[60vh] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary/15 border-t-primary" />
                <p className="text-md font-semibold text-slate-500">Loading user profile…</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="flex h-[60vh] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 text-center shadow-sm">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <User size={28} />
                </div>
                <h2 className="text-xl font-bold text-slate-900">User not found</h2>
                <p className="mt-2 max-w-sm text-md font-medium text-slate-500">
                    This account may have been removed or the link is invalid.
                </p>
                <button type="button" onClick={() => navigate(-1)} className={`${apBtnSecondary} mt-6 gap-2`}>
                    <ArrowLeft size={15} />
                    Back to users
                </button>
            </div>
        );
    }

    const statusKey = String(user.status || '').toLowerCase();
    const statusBadgeClass = USER_STATUS_BADGE[statusKey] || 'border-slate-200 bg-slate-100 text-slate-600';
    const joinedLabel = user.createdAt
        ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
        : '—';

    return (
        <div className="space-y-6 pb-20">
            {/* Header */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="h-1 bg-gradient-to-r from-primary via-[#034432] to-[#C5A880]" />
                <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-start gap-4">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition-all hover:border-primary/30 hover:bg-[#F0F7F4] hover:text-primary"
                        >
                            <ArrowLeft size={18} strokeWidth={1.75} />
                        </button>
                        <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Customer profile</p>
                            <h1 className="text-xl font-bold capitalize text-slate-900">{user.type || user.role} account</h1>
                            <p className="mt-1 text-md font-medium text-slate-500">
                                ID #USR-{String(user._id).slice(-8).toUpperCase()}
                                <span className="mx-1 text-slate-300">·</span>
                                Joined {joinedLabel}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleStatusToggle}
                        className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-md font-bold transition-all sm:w-auto ${
                            statusKey === 'active'
                                ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                    >
                        <Ban size={15} />
                        {statusKey === 'active' ? 'Suspend user' : 'Activate user'}
                    </button>
                </div>
            </div>

            {/* Profile hero */}
            <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-4">
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                        <div className="bg-gradient-to-br from-primary via-[#034432] to-[#012319] px-5 pb-5 pt-6 text-center">
                            <div className="relative mx-auto mb-4 w-fit">
                                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-[#C5A880]/50 bg-white/10 text-2xl font-bold text-white shadow-lg">
                                    {user?.name?.substring(0, 1) || '—'}
                                </div>
                                <div className={`absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full ring-2 ring-white ${
                                    statusKey === 'active' ? 'bg-emerald-500' : 'bg-rose-500'
                                }`}>
                                    {statusKey === 'active' ? (
                                        <CheckCircle size={12} className="text-white" />
                                    ) : (
                                        <XCircle size={12} className="text-white" />
                                    )}
                                </div>
                            </div>
                            <h2 className="text-md font-bold text-white">{user.name}</h2>
                            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                                <span className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-xs font-bold uppercase tracking-wide text-[#F3EDE2]">
                                    {user?.type || user?.role || 'User'}
                                </span>
                                <span className={`inline-flex items-center rounded-lg border px-2 py-1 text-xs font-bold capitalize ${statusBadgeClass}`}>
                                    {user.status}
                                </span>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 p-3">
                            <MetaTile icon={Calendar} label="Joined" value={joinedLabel} theme="gold" />
                            <MetaTile icon={Building2} label="Listings" value={properties.length} theme="green" />
                            {isBuyer && (
                                <MetaTile icon={Heart} label="Saved" value={displayWishlist.length} theme="rose" />
                            )}
                            <MetaTile icon={CreditCard} label="Plan" value={currentPlanDisplay} theme="blue" />
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-8">
                    <DetailPanel eyebrow="Contact" title="Account details" bodyClass="p-5 space-y-5">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <InfoField label="Email" value={user?.email} />
                            <InfoField label="Phone" value={user?.mobile || user.phone} />
                            <InfoField label="City" value={user?.city} />
                            <InfoField label="Subscription" value={currentPlanDisplay} />
                        </div>

                        <div className="border-t border-slate-100 pt-5">
                            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Registered address</p>
                            <div className="flex gap-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                                <MapPin size={15} className="mt-0.5 shrink-0 text-primary" strokeWidth={1.75} />
                                <p className="text-md font-medium leading-relaxed text-slate-700">
                                    {user?.address1 && user?.address2
                                        ? `${user.address1}, ${user.address2}`
                                        : user?.address1 || user?.address2 || 'Address not provided'}
                                </p>
                            </div>
                        </div>

                        {isSeller && user?.companyName && (
                            <div className="border-t border-slate-100 pt-5">
                                <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                                    <Building2 size={14} />
                                    Company
                                </p>
                                <p className="text-md font-bold text-slate-900">{user.companyName}</p>
                                {user?.aboutCompany && (
                                    <p className="mt-1 text-md font-medium text-slate-500">{user.aboutCompany}</p>
                                )}
                            </div>
                        )}

                        {user?.previousProjects?.length > 0 && (
                            <div className="border-t border-slate-100 pt-5">
                                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Previous projects</p>
                                <div className="space-y-2">
                                    {user.previousProjects.slice(0, 3).map(project => (
                                        <div key={project._id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-2">
                                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200">
                                                <img src={project.image} className="h-full w-full object-cover" alt="" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-md font-bold text-slate-800">{project?.name}</p>
                                                <p className="text-md text-slate-500">{project?.location} · {project?.type}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </DetailPanel>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className={`grid grid-cols-1 ${hasLeftContent && hasRightContent ? 'lg:grid-cols-3' : 'lg:grid-cols-1'} gap-6`}>
                {/* LEFT: Properties + Transactions */}
                {hasLeftContent && (
                    <div className={`${hasRightContent ? 'lg:col-span-2' : ''} space-y-6`}>
                        {/* Properties */}
                        {properties && properties.length > 0 && (
                            <DetailPanel
                                eyebrow="Portfolio"
                                title="Property listings"
                                action={<PanelCount>{properties.length} {properties.length === 1 ? 'listing' : 'listings'}</PanelCount>}
                                bodyClass="p-0"
                            >
                                <div className="overflow-x-auto">
                                    <table className="data-table w-full text-left">
                                        <thead>
                                            <tr className="border-b border-slate-100">
                                                <th className="px-6 py-3 text-md font-semibold text-slate-500">Property</th>
                                                <th className="px-6 py-3 text-md font-semibold text-slate-500">Type</th>
                                                <th className="px-6 py-3 text-md font-semibold text-slate-500">Price</th>
                                                <th className="px-6 py-3 text-md font-semibold text-slate-500 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {properties.length === 0 ? (
                                                <tr>
                                                    <td colSpan={4} className="px-6 py-10 text-center text-md font-medium text-slate-400">No properties listed</td>
                                                </tr>
                                            ) : properties.slice(0, 5).map(prop => (
                                                <tr key={prop._id || prop.id} className="hover:bg-slate-50 transition-all group">
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-md overflow-hidden border border-slate-200 shrink-0 bg-slate-50 flex items-center justify-center">
                                                                {prop.media?.poster ? (
                                                                    <img src={prop.media.poster} className="w-full h-full object-cover" alt="" />
                                                                ) : (
                                                                    <Building2 size={16} className="text-slate-300" />
                                                                )}
                                                            </div>
                                                            <div>
                                                                <p className="text-md font-semibold text-slate-800 group-hover:text-primary transition-colors mb-0.5">{prop.projectName || prop.title}</p>
                                                                <p className="text-md font-medium text-slate-400 flex items-center gap-1"><MapPin size={10} />{prop.address?.addressLine1 || prop.city || 'Location Pending'}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <TableBadge variant="neutral" tone={typeColors[prop.propertyType?.name] || 'text-slate-600 bg-slate-100/80'}>{prop.propertyType?.name}</TableBadge>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <TablePrice>
                                                            {prop.financials?.totalPrice ? `₹${prop.financials.totalPrice.toLocaleString()}` : (prop.price || 'N/A')}
                                                        </TablePrice>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <button
                                                            type="button"
                                                            onClick={() => navigate(`/properties/details/${prop._id || prop.id}`)}
                                                            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 transition-all hover:border-primary/30 hover:bg-[#F0F7F4] hover:text-primary"
                                                        >
                                                            <Eye size={14} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {properties.length > 5 && (
                                        <div className="border-t border-slate-100 px-5 py-3">
                                            <button
                                                type="button"
                                                onClick={() => setIsPortfolioModalOpen(true)}
                                                className="flex items-center gap-1.5 text-md font-bold text-primary transition-colors hover:text-primary/80"
                                            >
                                                View all {properties.length} listings
                                                <ChevronRight size={14} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </DetailPanel>
                        )}

                        {/* Wishlist - Only for Buyers */}
                        {isBuyer && (
                            <DetailPanel
                                eyebrow="Wishlist"
                                title="Saved properties"
                                action={<PanelCount>{displayWishlist.length} saved</PanelCount>}
                                bodyClass="p-0"
                            >
                                <div className="overflow-x-auto">
                                    <table className="data-table w-full text-left">
                                        <thead>
                                            <tr className="border-b border-slate-100">
                                                <th className="px-6 py-3 text-md font-semibold text-slate-500">Property</th>
                                                <th className="px-6 py-3 text-md font-semibold text-slate-500">Type</th>
                                                <th className="px-6 py-3 text-md font-semibold text-slate-500">Price</th>
                                                <th className="px-6 py-3 text-md font-semibold text-slate-500 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {displayWishlist.length === 0 ? (
                                                <tr>
                                                    <td colSpan={4} className="px-6 py-10 text-center text-md font-medium text-slate-400">Wishlist is empty</td>
                                                </tr>
                                            ) : displayWishlist.slice(0, 5).map(prop => (
                                                <tr key={prop._id || prop.id} className="hover:bg-slate-50 transition-all group">
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-md overflow-hidden border border-slate-200 shrink-0">
                                                                <img src={prop.coverPhoto || prop.media?.poster || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=150'} className="w-full h-full object-cover" alt="" />
                                                            </div>
                                                            <div>
                                                                <p className="text-md font-semibold text-slate-800 group-hover:text-primary transition-colors mb-0.5">{prop.title || prop.projectName}</p>
                                                                <p className="text-md font-medium text-slate-400 flex items-center gap-1"><MapPin size={10} />{prop.city || prop.address?.addressLine1}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <TableBadge variant="neutral" tone={typeColors[prop.propertyType] || 'text-slate-600 bg-slate-100/80'}>{prop.propertyType}</TableBadge>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <TablePrice>
                                                            {prop.price || (prop.financials?.totalPrice ? `₹${prop.financials.totalPrice.toLocaleString()}` : 'N/A')}
                                                        </TablePrice>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <button
                                                            type="button"
                                                            onClick={() => navigate(`/properties/${prop._id || prop.id}`)}
                                                            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 transition-all hover:border-primary/30 hover:bg-[#F0F7F4] hover:text-primary"
                                                        >
                                                            <Eye size={14} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </DetailPanel>
                        )}

                        {/* Current Subscription Summary */}
                        {user?.subscription && (
                            <DetailPanel
                                eyebrow="Billing"
                                title="Active subscription"
                                action={<TableBadge variant="status">{user.subscription.status}</TableBadge>}
                                bodyClass="p-5"
                            >
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                        <StatPill label="Plan" value={user.subscription.planId?.name || currentPlanDisplay} />
                                        <StatPill
                                            label="Validity"
                                            value={
                                                user.subscription.startDate && user.subscription.endDate
                                                    ? `${new Date(user.subscription.startDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} – ${new Date(user.subscription.endDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`
                                                    : 'Not available'
                                            }
                                        />
                                        <StatPill
                                            label="Billing cycle"
                                            value={user.subscription.planId?.duration || 'Recurring'}
                                        />
                                    </div>
                                    {user.subscription.planId?.propertyLimit && (
                                        <p className="mt-4 text-md font-medium text-slate-500">
                                            {user.subscription.planId.propertyLimit} properties included in this plan
                                        </p>
                                    )}
                            </DetailPanel>
                        )}

                        {/* Subscription history & payments */}
                        {user?.subscriptionHistory && user.subscriptionHistory.length > 0 && (
                            <div className="space-y-6">
                                <DetailPanel
                                    eyebrow="History"
                                    title="Subscription ledger"
                                    action={<PanelCount>{user.subscriptionHistory.length} records</PanelCount>}
                                    bodyClass="divide-y divide-slate-100 p-0"
                                >
                                        {user.subscriptionHistory.filter(sub => sub.plan?.planType === 'regular').slice(0, 5).map((sub, i) => (
                                            <div key={i} className="px-6 py-4 hover:bg-slate-50/50 transition-colors">
                                                <div className="flex items-center justify-between gap-3 mb-2">
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${sub.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                                                            <Star size={14} fill={sub.status === 'active' ? 'currentColor' : 'none'} />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-md font-semibold text-slate-800 truncate">
                                                                {sub.plan?.name || (sub.planType ? sub.planType.charAt(0).toUpperCase() + sub.planType.slice(1) : 'Standard plan')}
                                                            </p>
                                                            <p className="text-md text-slate-500 font-medium">
                                                                Txn #{sub.transactionId?.slice(-8).toUpperCase() || 'direct'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="text-right shrink-0">
                                                        <TablePrice>₹{sub.plan?.price?.toLocaleString() || '0'}</TablePrice>
                                                        <TableBadge variant="status">{sub.status}</TableBadge>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4 text-md font-medium text-slate-500 pl-11">
                                                    <span className="flex items-center gap-1.5">
                                                        <Calendar size={12} className="text-slate-300" />
                                                        {new Date(sub.startDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                    </span>
                                                    <ChevronRight size={10} className="text-slate-200" />
                                                    <span className="flex items-center gap-1.5">
                                                        <Clock size={12} className="text-slate-300" />
                                                        {new Date(sub.endDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                </DetailPanel>

                                {user?.transactions?.length > 0 && (
                                    <DetailPanel
                                        eyebrow="Payments"
                                        title="Payment history"
                                        bodyClass="divide-y divide-slate-100 p-0"
                                    >
                                            {user.transactions.map((txn, i) => (
                                                <div key={i} className="flex items-center justify-between gap-3 px-6 py-4 hover:bg-slate-50/50 transition-colors">
                                                    <div className="min-w-0">
                                                        <p className="text-md font-semibold text-slate-800 capitalize">{txn.type}</p>
                                                        <p className="text-md text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                                                            <Clock size={12} className="text-slate-300" /> {txn.date}
                                                        </p>
                                                    </div>
                                                    <div className="text-right shrink-0">
                                                        <TablePrice>{txn.amount}</TablePrice>
                                                        <TableBadge variant="status" className="mt-1">{txn.status}</TableBadge>
                                                    </div>
                                                </div>
                                            ))}
                                    </DetailPanel>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* RIGHT: Messages + activity + reports */}
                {hasRightContent && (
                    <div className={`${hasLeftContent ? 'lg:col-span-1' : ''} space-y-6`}>
                        {user.chats?.length > 0 && (
                            <DetailPanel eyebrow="Inbox" title="Messages" bodyClass="divide-y divide-slate-100 p-0">
                                    {user.chats.map((chat, i) => (
                                        <div key={i} className="flex items-start gap-3 px-6 py-4 hover:bg-slate-50/50 transition-colors cursor-pointer">
                                            <div className="relative shrink-0">
                                                <div className="w-9 h-9 rounded-full bg-slate-200 text-slate-700 text-md font-semibold flex items-center justify-center">
                                                    {chat.name.split(' ').map(n => n[0]).join('')}
                                                </div>
                                                {chat.unread && <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-primary rounded-full border-2 border-white" />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-2 mb-0.5">
                                                    <p className="text-md font-semibold text-slate-800 truncate">{chat.name}</p>
                                                    <p className="text-md text-slate-400 font-medium shrink-0">{chat.time}</p>
                                                </div>
                                                <p className="text-md text-slate-500 font-medium truncate">{chat.msg}</p>
                                            </div>
                                        </div>
                                    ))}
                            </DetailPanel>
                        )}

                        {displayActivity.length > 0 && (
                            <DetailPanel eyebrow="Audit" title="Recent activity" bodyClass="divide-y divide-slate-100 p-0">
                                    {displayActivity.map((act, i) => (
                                        <div key={i} className="flex items-center gap-3 px-6 py-4 hover:bg-slate-50/50 transition-colors">
                                            <div className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
                                            <p className="text-md font-medium text-slate-700 flex-1 min-w-0">
                                                {act.action || act.message || 'System operation recorded'}
                                            </p>
                                            <p className="text-md text-slate-400 font-medium shrink-0">
                                                {act.time || (act.createdAt ? new Date(act.createdAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }) : 'Recently')}
                                            </p>
                                        </div>
                                    ))}
                            </DetailPanel>
                        )}

                        {user.reports?.length > 0 && isSeller && (
                            <DetailPanel
                                eyebrow="Moderation"
                                title="Security reports"
                                action={<PanelCount>{user.reports.length} flags</PanelCount>}
                                bodyClass="divide-y divide-slate-100 p-0"
                            >
                                    {user.reports.map(report => (
                                        <div key={report.id} className="flex items-start justify-between gap-3 px-6 py-4 hover:bg-slate-50/50 transition-colors">
                                            <div className="min-w-0">
                                                <p className="text-md font-semibold text-slate-800">{report.reason}</p>
                                                <p className="text-md text-slate-500 font-medium mt-0.5">{report.date}</p>
                                            </div>
                                            <TableBadge variant="status" className="shrink-0">
                                                {report.status}
                                            </TableBadge>
                                        </div>
                                    ))}
                            </DetailPanel>
                        )}
                    </div>
                )}


            </div>

            {/* Confirmation Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Confirm status change"
                size="sm"
            >
                <div className="space-y-4">
                    <p className="text-md font-medium leading-relaxed text-slate-600">
                        Are you sure you want to{' '}
                        <span className="font-bold text-slate-900">
                            {statusKey === 'active' ? 'suspend' : 'activate'}
                        </span>{' '}
                        this user?
                        {statusKey === 'active'
                            ? ' This will restrict their access and hide their listings.'
                            : ' This will restore their access and make listings visible again.'}
                    </p>
                    <div className="mt-8 flex justify-end gap-3">
                        <button type="button" onClick={() => setIsModalOpen(false)} className={apBtnSecondary}>
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={confirmStatusChange}
                            className={`${apBtnAction} ${
                                statusKey === 'active'
                                    ? '!bg-rose-600 hover:!bg-rose-700'
                                    : '!bg-emerald-600 hover:!bg-emerald-700'
                            }`}
                        >
                            Confirm {statusKey === 'active' ? 'suspension' : 'activation'}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Portfolio Modal */}
            <Modal
                isOpen={isPortfolioModalOpen}
                onClose={() => setIsPortfolioModalOpen(false)}
                title="Full Property Portfolio"
                size="5xl"
            >
                <div className="overflow-x-auto max-h-[70vh]">
                    <table className="w-full text-left">
                        <thead className="sticky top-0 bg-white z-10 shadow-sm">
                            <tr className="border-b border-slate-100">
                                <th className="px-6 py-3 text-md font-semibold text-slate-500">Property</th>
                                <th className="px-6 py-3 text-md font-semibold text-slate-500">Type</th>
                                <th className="px-6 py-3 text-md font-semibold text-slate-500">Price</th>
                                <th className="px-6 py-3 text-md font-semibold text-slate-500 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {properties.map(prop => (
                                <tr key={prop._id || prop.id} className="hover:bg-slate-50 transition-all group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-md overflow-hidden border border-slate-200 shrink-0 bg-slate-50 flex items-center justify-center">
                                                {prop.media?.poster ? (
                                                    <img src={prop.media.poster} className="w-full h-full object-cover" alt="" />
                                                ) : (
                                                    <Building2 size={16} className="text-slate-300" />
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-md font-semibold text-slate-800 group-hover:text-primary transition-colors mb-0.5">{prop.projectName || prop.title}</p>
                                                <p className="text-md font-medium text-slate-400 flex items-center gap-1"><MapPin size={10} />{prop.address?.addressLine1 || prop.city || 'Location Pending'}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <TableBadge variant="neutral" tone={typeColors[prop.propertyType?.name] || 'text-slate-600 bg-slate-100/80'}>{prop.propertyType?.name}</TableBadge>
                                    </td>
                                    <td className="px-6 py-4">
                                        <TablePrice>
                                            {prop.financials?.totalPrice ? `₹${prop.financials.totalPrice.toLocaleString()}` : (prop.price || 'N/A')}
                                        </TablePrice>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            type="button"
                                            onClick={() => { setIsPortfolioModalOpen(false); navigate(`/properties/details/${prop._id || prop.id}`); }}
                                            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 transition-all hover:border-primary/30 hover:bg-[#F0F7F4] hover:text-primary"
                                        >
                                            <Eye size={14} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Modal>
        </div>
    );
}
