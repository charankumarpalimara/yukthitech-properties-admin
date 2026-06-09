import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { selectUserById, fetchUserById, changeUserStatus } from '../redux/slices/usersSlice';
import { selectPropertiesByUserId, selectWishlistedProperties } from '../redux/slices/productsSlice';
import Badge from '../components/ui/Badge';
import TableBadge from '../components/ui/TableBadge';
import TablePrice from '../components/ui/TablePrice';
import Avatar from '../components/ui/Avatar';
import Modal from '../components/ui/Modal';
import {
    Building2, MapPin, Eye, CheckCircle, XCircle,
    ArrowLeft, Mail, Phone, Calendar, Activity,
    User, Download, ChevronRight, Star,
    Shield, Clock, TrendingUp, MessageSquare,
    Zap, Ban, Maximize2, Edit2, Heart, CreditCard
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

const statusColor = {
    Active: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
    Suspended: 'bg-rose-50 text-rose-600 border-rose-100',
};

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
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200 mt-10">
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                <h2 className="text-xl font-bold text-slate-800">Loading profile...</h2>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200 mt-10">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                    <User size={32} className="text-slate-400" />
                </div>
                <h2 className="text-xl font-bold text-slate-800">User not found</h2>
                <p className="text-slate-500 mt-1 text-md">The user you're looking for doesn't exist or has been removed.</p>
                <button onClick={() => navigate(-1)} className="mt-6 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 transition text-md font-bold text-slate-600 flex items-center gap-2">
                    <ArrowLeft size={14} /> Back to Users
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-12">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white px-6 py-4 rounded-lg border border-slate-200 shadow-sm gap-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center h-9 w-9 border border-slate-200 rounded-md justify-center hover:bg-slate-50 transition-all text-slate-500 shadow-sm"
                    >
                        <ArrowLeft size={18} />
                    </button>
                    <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block" />
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-semibold text-slate-900 leading-none capitalize">{user.type} Profile</h2>
                            <TableBadge variant="status">{user.status}</TableBadge>
                        </div>
                        <p className="text-md text-slate-500 mt-1.5">ID: #USR-{user._id} • Joined on {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }) : 'N/A'}</p>
                    </div>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                    {/* <button className="flex-1 sm:flex-none px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-md text-md font-bold transition-all flex items-center justify-center gap-2 shadow-sm">
                        <Download size={14} /> Export
                    </button> */}
                    <button
                        onClick={handleStatusToggle}
                        className={`flex-1 sm:flex-none px-4 py-2 border rounded-md text-md font-semibold transition-all flex items-center justify-center gap-2 ${user.status === 'active'
                            ? 'border-red-100 text-red-600 hover:bg-red-50'
                            : 'border-emerald-100 text-emerald-600 hover:bg-emerald-50'
                            }`}
                    >
                        <Ban size={14} />
                        {user.status === 'active' ? 'Suspend User' : 'Activate User'}
                    </button>
                </div>
            </div>

            {/* Profile hero */}
            <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 flex flex-col md:flex-row gap-6 items-start">
                    <div className="relative shrink-0">
                        <div className="h-20 w-20 rounded-xl bg-primary/90 text-white flex items-center justify-center text-2xl font-semibold overflow-hidden">
                            {user?.name?.substring(0, 1) || '—'}
                        </div>
                        <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center ring-2 ring-white ${user?.status === 'active' ? 'bg-emerald-500' : 'bg-rose-500'}`}>
                            {user?.status === 'active' ? <CheckCircle size={12} className="text-white" /> : <XCircle size={12} className="text-white" />}
                        </div>
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-5">
                            <h3 className="text-xl font-semibold text-slate-900 leading-tight">{user.name}</h3>
                            <TableBadge variant="role">{user?.type || user?.role || 'User'}</TableBadge>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div>
                                <p className="text-md font-semibold text-slate-500 mb-1">Email Address</p>
                                <p className="text-md font-semibold text-slate-800">{user?.email || "N/A"}</p>
                            </div>
                            <div>
                                <p className="text-md font-semibold text-slate-500 mb-1">Phone Number</p>
                                <p className="text-md font-semibold text-slate-800">{user?.mobile || user.phone || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-md font-semibold text-slate-500 mb-1">City</p>
                                <p className="text-md font-semibold text-slate-800">{user?.city || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-md font-medium text-slate-500 mb-1">Subscription</p>
                                <span className="inline-flex rounded-full px-2.5 py-0.5 text-md font-medium bg-slate-100 text-slate-700">
                                    {currentPlanDisplay}
                                </span>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-slate-50 flex flex-wrap gap-8">
                            <div className="flex-1 min-w-[200px]">
                                <p className="text-md font-semibold text-slate-500 mb-2 flex items-center gap-2">
                                    <MapPin size={14} /> Registered Address
                                </p>
                                <p className="text-md font-medium text-slate-600 leading-relaxed">
                                    {user?.address1 && user?.address2 ? `${user?.address1}, ${user.address2}` :
                                        user?.address1 || user?.address2 || 'Address not provided'}
                                </p>
                            </div>
                            {isSeller && user?.companyName && (
                                <div className="flex-1 min-w-[200px]">
                                    <p className="text-md font-semibold text-slate-500 mb-2 flex items-center gap-2">
                                        <Building2 size={14} /> Company
                                    </p>
                                    <p className="text-md font-semibold text-slate-800">{user?.companyName}</p>
                                    <p className="text-md text-slate-500 mt-1 line-clamp-2">{user?.aboutCompany}</p>
                                </div>
                            )}
                            {user?.previousProjects && user.previousProjects.length > 0 && (
                                <div className="flex-1 min-w-[200px]">
                                    <p className="text-md font-semibold text-slate-500 mb-2 flex items-center gap-2">
                                        <Building2 size={14} /> Previous Projects
                                    </p>
                                    <div className="space-y-2">
                                        {user.previousProjects.slice(0, 3).map(project => (
                                            <div key={project._id} className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg">
                                                <div className="w-12 h-12 rounded-md overflow-hidden border border-slate-200 shrink-0">
                                                    <img src={project.image} className="w-full h-full object-cover" alt="" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-md font-semibold text-slate-800">{project?.name}</p>
                                                    <p className="text-md text-slate-500">{project?.location} • {project?.type}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className={`grid grid-cols-1 ${hasLeftContent && hasRightContent ? 'lg:grid-cols-3' : 'lg:grid-cols-1'} gap-6`}>
                {/* LEFT: Properties + Transactions */}
                {hasLeftContent && (
                    <div className={`${hasRightContent ? 'lg:col-span-2' : ''} space-y-6`}>
                        {/* Properties */}
                        {properties && properties.length > 0 && (
                            <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                                        <Building2 size={16} className="text-slate-400" />
                                        Property portfolio
                                    </h3>
                                    <span className="inline-flex rounded-full px-2.5 py-0.5 text-md font-medium bg-slate-100 text-slate-600 tabular-nums">
                                        {properties.length} {properties.length === 1 ? 'listing' : 'listings'}
                                    </span>
                                </div>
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
                                                        <button onClick={() => navigate(`/properties/details/${prop._id || prop.id}`)} className="p-2 rounded-md bg-slate-100 hover:bg-primary/10 hover:text-primary text-slate-500 transition-all">
                                                            <Eye size={14} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {properties.length > 5 && (
                                        <div className="px-6 py-3 border-t border-slate-100">
                                            <button
                                                type="button"
                                                onClick={() => setIsPortfolioModalOpen(true)}
                                                className="text-md font-semibold text-primary hover:text-primary/80 transition-colors flex items-center gap-1.5"
                                            >
                                                View all {properties.length} listings
                                                <ChevronRight size={14} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Wishlist - Only for Buyers */}
                        {isBuyer && (
                            <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                                        <Heart size={16} className="text-rose-400" />
                                        Saved properties
                                    </h3>
                                    <span className="inline-flex rounded-full px-2.5 py-0.5 text-md font-medium bg-rose-50 text-rose-700 tabular-nums">
                                        {displayWishlist.length} saved
                                    </span>
                                </div>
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
                                                        <button onClick={() => navigate(`/properties/${prop._id || prop.id}`)} className="p-2 rounded-md bg-slate-100 hover:bg-primary/10 hover:text-primary text-slate-500 transition-all">
                                                            <Eye size={14} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* Current Subscription Summary */}
                        {user?.subscription && (
                            <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <h3 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                                            <CreditCard size={16} className="text-slate-400" /> Subscription
                                        </h3>
                                        <p className="text-md text-slate-500 font-medium mt-0.5">Active plan and validity</p>
                                    </div>
                                    <TableBadge variant="status">{user.subscription.status}</TableBadge>
                                </div>
                                <div className="px-6 py-5">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="space-y-1">
                                            <p className="text-md font-medium text-slate-500">Plan</p>
                                            <p className="text-md font-semibold text-slate-900">{user.subscription.planId?.name || currentPlanDisplay}</p>
                                            {user.subscription.planId?.propertyLimit && (
                                                <p className="text-md text-slate-500 font-medium">{user.subscription.planId.propertyLimit} properties included</p>
                                            )}
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-md font-medium text-slate-500">Validity</p>
                                            <p className="text-md font-medium text-slate-700">
                                                {user.subscription.startDate && user.subscription.endDate ? (
                                                    <span className="flex items-center gap-2">
                                                        {new Date(user.subscription.startDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                        <ChevronRight size={12} className="text-slate-300" />
                                                        {new Date(user.subscription.endDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                    </span>
                                                ) : (
                                                    'Not available'
                                                )}
                                            </p>
                                        </div>
                                        <div className="space-y-1 md:text-right">
                                            <p className="text-md font-medium text-slate-500">Billing cycle</p>
                                            <p className="text-md font-medium text-slate-700 capitalize">
                                                {user.subscription.planId?.duration || 'Recurring'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Subscription history & payments */}
                        {user?.subscriptionHistory && user.subscriptionHistory.length > 0 && (
                            <div className="space-y-6">
                                <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                                    <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <h3 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                                                <Zap size={16} className="text-slate-400" /> Subscription ledger
                                            </h3>
                                            <p className="text-md text-slate-500 font-medium mt-0.5">Past plan activations</p>
                                        </div>
                                        <span className="text-md font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                                            {user.subscriptionHistory.length} records
                                        </span>
                                    </div>
                                    <div className="divide-y divide-slate-100">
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
                                    </div>
                                </div>

                                {user?.transactions?.length > 0 && (
                                    <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                                        <div className="px-6 py-4 border-b border-slate-100">
                                            <h3 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                                                <TrendingUp size={16} className="text-slate-400" /> Payment history
                                            </h3>
                                        </div>
                                        <div className="divide-y divide-slate-100">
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
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* RIGHT: Messages + activity + reports */}
                {hasRightContent && (
                    <div className={`${hasLeftContent ? 'lg:col-span-1' : ''} space-y-6`}>
                        {user.chats?.length > 0 && (
                            <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-slate-100">
                                    <h3 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                                        <MessageSquare size={16} className="text-slate-400" /> Messages
                                    </h3>
                                </div>
                                <div className="divide-y divide-slate-100">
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
                                </div>
                            </div>
                        )}

                        {displayActivity.length > 0 && (
                            <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-slate-100">
                                    <h3 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                                        <Activity size={16} className="text-slate-400" /> Recent activity
                                    </h3>
                                </div>
                                <div className="divide-y divide-slate-100">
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
                                </div>
                            </div>
                        )}

                        {user.reports?.length > 0 && isSeller && (
                            <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                                        <Shield size={16} className="text-slate-400" /> Security reports
                                    </h3>
                                    <span className="text-md font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                                        {user.reports.length} flags
                                    </span>
                                </div>
                                <div className="divide-y divide-slate-100">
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
                                </div>
                            </div>
                        )}
                    </div>
                )}


            </div>

            {/* Confirmation Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Confirm Status Change"
                size="sm"
            >
                <div className="space-y-4">
                    <p className="text-md text-slate-600 leading-relaxed">
                        Are you sure you want to <span className="font-bold">{user?.status === 'Active' ? 'SUSPEND' : 'ACTIVATE'}</span> this user profile?
                        {user?.status === 'Active'
                            ? ' This will restrict their access to the platform and hide their listings.'
                            : ' This will restore their access and make their listings visible again.'}
                    </p>
                    <div className="flex gap-3 justify-end mt-8">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="px-4 py-2 text-md font-bold text-slate-500 hover:bg-slate-100 rounded-md transition-all border border-transparent"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={confirmStatusChange}
                            className={`px-4 py-2 text-md font-bold text-white rounded-md transition-all shadow-sm ${user?.status === 'Active'
                                ? 'bg-rose-500 hover:bg-rose-600'
                                : 'bg-emerald-500 hover:bg-emerald-600'
                                }`}
                        >
                            Confirm {user?.status === 'Active' ? 'Suspension' : 'Activation'}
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
                                        <button onClick={() => { setIsPortfolioModalOpen(false); navigate(`/properties/details/${prop._id || prop.id}`); }} className="p-2 rounded-md bg-slate-100 hover:bg-primary/10 hover:text-primary text-slate-500 transition-all">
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
