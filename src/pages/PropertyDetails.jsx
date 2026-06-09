import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
    ArrowLeft, MapPin, Building, Info, Layout,
    CheckCircle, Play, Image as ImageIcon, Users,
    Shield, Smartphone, MessageSquare, Activity, Check,
    AlertOctagon, XCircle, Edit3, Trash2, FileText, Calendar
} from 'lucide-react';
import { fetchPropertyById, updateProperty } from '../redux/slices/productsSlice';
import Modal from '../components/ui/Modal';
import PropertyForm from '../components/ui/PropertyForm2';
import toast from 'react-hot-toast';
import {
    toDatetimeLocalValue,
    datetimeLocalToISO,
    formatScheduledDisplay,
} from '../utils/scheduleDateTime';
import {
    formatDevelopmentRatio,
    getDevelopmentShare,
    isLandForDevelopmentType,
} from '../utils/developmentShare';

const isPdfUrl = (url) => /\.pdf(\?|#|$)/i.test(url || '') || /\/raw\/upload\//i.test(url || '');

const formatAreaWithUnit = (area, unit) => {
    if (area == null || area === '' || area === 'N/A') return null;
    return `${area}${unit ? ` ${unit}` : ''}`.trim();
};

const PropertyDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { selectedProperty: product, loading } = useSelector(state => state.products);
    const [isEditing, setIsEditing] = useState(false);
    const [activeMedia, setActiveMedia] = useState(null);
    const [lightboxMedia, setLightboxMedia] = useState(null);

    const openDocumentPreview = (url, title = 'Document Preview') => {
        if (!url) return;
        setLightboxMedia({
            type: isPdfUrl(url) ? 'pdf' : 'image',
            url,
            title,
        });
    };
    const [statusConfirm, setStatusConfirm] = useState(null);
    const [videoEdit, setVideoEdit] = useState(null);
    const [approveModal, setApproveModal] = useState(null);
    const [scheduleOption, setScheduleOption] = useState('immediate');
    const [scheduledDate, setScheduledDate] = useState(() => toDatetimeLocalValue(new Date()));

    React.useEffect(() => {
        if (id) {
            dispatch(fetchPropertyById(id));
        }
    }, [id, dispatch]);

    const getYouTubeID = (url) => {
        if (!url) return null;
        // Supports: watch?v=, embed/, youtu.be/, shorts/, v/, u/w/
        const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
        const match = url.match(regex);
        return match ? match[1] : null;
    };

    const displayMedia = activeMedia || { type: 'image', url: product?.media?.poster || product?.media?.photos?.[0] };

    const onBack = () => navigate(-1);

    if (loading) return (
        <div className="flex flex-col items-center justify-center h-[60vh] bg-slate-50 rounded-xl border border-slate-200">
            <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />
            <p className="text-md text-slate-500 font-bold uppercase tracking-widest">Infiltrating Asset Data...</p>
        </div>
    );

    if (!product) return (
        <div className="flex flex-col items-center justify-center h-[60vh] bg-slate-50 rounded-xl border border-slate-200">
            <Building size={48} className="text-slate-300 mb-4" />
            <h3 className="text-xl font-bold text-slate-800 tracking-tight">Asset Not Found</h3>
            <p className="text-md text-slate-500 font-medium mt-2 mb-6">The requested property does not exist or has been removed.</p>
            <button onClick={onBack} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 shadow-sm rounded-lg text-md font-bold uppercase tracking-wider text-slate-700 hover:bg-slate-50 transition-all">
                <ArrowLeft size={14} /> Return to Directory
            </button>
        </div>
    );

    const statusColors = {
        verified: 'bg-emerald-50 text-emerald-600 border-emerald-100',
        rejected: 'bg-rose-50 text-rose-600 border-rose-100',
        processing: 'bg-primary-50 text-primary border-primary/20',
        pending: 'bg-primary-50 text-primary border-primary/20'
    };

    const propertyTypeName = product.propertyType?.name;
    const isLandForDevelopment = isLandForDevelopmentType(propertyTypeName);
    const developmentShare = isLandForDevelopment ? getDevelopmentShare(product) : null;
    const heroAreaLabel = (() => {
        const specs = product.specifications || {};
        const area = specs.totalArea || specs.builtUpArea || specs.plotArea;
        const unit = specs.totalAreaUnit || specs.plotAreaUnit || 'Sft';
        return area ? `${area} ${unit}` : null;
    })();
    const heroPurpose = product.propertyPurpose || product.purpose;

    return (
        <div className="space-y-2">
            {/* Navigation Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white px-6 py-4 rounded-lg border border-slate-200 shadow-sm gap-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="flex items-center h-9 w-9 border border-slate-200 rounded-md justify-center hover:bg-slate-50 transition-all text-slate-500 shadow-sm"
                    >
                        <ArrowLeft size={18} />
                    </button>
                    <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block" />
                    <div className="min-w-0">
                        <h2 className="text-xl font-semibold text-slate-900 tracking-tight truncate">
                            {product.projectName || product.location?.projectName}
                        </h2>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                            <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${
                                    statusColors[product.status] || statusColors.pending
                                }`}
                            >
                                {product.status}
                            </span>
                            {product.completionPercentage !== undefined && product.completionPercentage !== null && (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" aria-hidden />
                                    {product.completionPercentage}% complete
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {!isEditing && (product.status === 'pending' || product.status === 'inactive') && (
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        {/* <button
                            onClick={() => setIsEditing(true)}
                            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-md font-bold uppercase tracking-wider text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
                        >
                            <Edit3 size={14} /> Edit Listing
                        </button> */}
                        <div className="h-8 w-px bg-slate-200 mx-1 hidden sm:block" />
                        <button
                            onClick={() => {
                                setScheduleOption('immediate');
                                setScheduledDate(toDatetimeLocalValue(new Date()));
                                setApproveModal({ type: 'verified', reason: '' });
                            }}
                            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-md font-bold uppercase tracking-wider hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                        >
                            <CheckCircle size={14} /> Approve
                        </button>
                        {/* <button
                            onClick={() => setStatusConfirm({ type: 'verified', reason: '' })}
                            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-md font-bold uppercase tracking-wider hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                        >
                            <CheckCircle size={14} /> Approve
                        </button> */}
                        <button
                            onClick={() => setStatusConfirm({ type: 'rejected', reason: '' })}
                            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-rose-600 text-white rounded-lg text-md font-bold uppercase tracking-wider hover:bg-rose-700 transition-all shadow-lg shadow-rose-100"
                        >
                            <XCircle size={14} /> Reject
                        </button>
                    </div>
                )}
            </div>

            {isEditing ? (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-200 flex justify-between items-center">
                            <h3 className="text-md font-bold uppercase tracking-widest text-slate-900 flex items-center gap-2">
                                <Edit3 size={14} className="text-primary" /> Asset Refinement Mode
                            </h3>
                            <button onClick={() => setIsEditing(false)} className="text-md font-bold uppercase tracking-wider text-slate-400 hover:text-slate-900 transition-all">
                                Cancel & Exit
                            </button>
                        </div>
                        <PropertyForm initialData={product} />
                    </div>
                </div>
            ) : (
                <>
                    <div className="flex flex-col gap-6 animate-in fade-in duration-500">
                        {/* Status Banners (Full Width) */}
                        <div className="space-y-4">
                            {product.status === 'rejected' && (
                                <div className="rounded-lg border border-rose-100 bg-rose-50/80 p-4 flex gap-3">
                                    <div className="w-9 h-9 rounded-lg bg-white/80 flex items-center justify-center text-rose-600 shrink-0">
                                        <AlertOctagon size={18} />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-md font-semibold text-rose-800 mb-1">Rejection reason</h4>
                                        <p className="text-md font-medium text-rose-700/90 leading-relaxed">
                                            {product.rejectionReason || 'No specific reason provided.'}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {product.status === 'pending' &&
                                (product.hasBeenReviewed ||
                                    product.isResubmitted ||
                                    product.rejectionReason ||
                                    product.previousRejectionReason) &&
                                product.updatedFields?.length > 0 && (
                                <div className="rounded-lg border border-amber-100 bg-amber-50/80 p-4 flex gap-3">
                                    <div className="w-9 h-9 rounded-lg bg-white/80 flex items-center justify-center text-amber-600 shrink-0">
                                        <Edit3 size={18} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <h4 className="text-md font-semibold text-amber-900">Vendor resubmitted after review</h4>
                                            <span className="inline-flex rounded-full px-2 py-0.5 text-md font-medium bg-amber-100 text-amber-800">
                                                Resubmitted
                                            </span>
                                        </div>
                                        <p className="text-md font-medium text-amber-800/90 leading-relaxed">
                                            These fields were changed since the last approval or rejection:
                                        </p>
                                        <div className="flex flex-wrap gap-1.5 mt-2.5">
                                            {product.updatedFields.map((field, idx) => (
                                                <span
                                                    key={idx}
                                                    className="inline-flex rounded-full px-2.5 py-0.5 text-md font-medium bg-white/90 text-amber-800 border border-amber-100"
                                                >
                                                    {field}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {product.scheduleOption === 'schedule' && product.scheduledDate && (
                                <div className="rounded-lg border border-indigo-100 bg-indigo-50/80 p-4 flex gap-3">
                                    <div className="w-9 h-9 rounded-lg bg-white/80 flex items-center justify-center text-indigo-600 shrink-0">
                                        <Calendar size={18} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <h4 className="text-md font-semibold text-indigo-900">Scheduled publication</h4>
                                            {new Date(product.scheduledDate) > new Date() && (
                                                <span className="inline-flex rounded-full px-2 py-0.5 text-md font-medium bg-indigo-100 text-indigo-800">
                                                    Upcoming
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-md font-medium text-indigo-800/90 leading-relaxed">
                                            Publishes on{' '}
                                            <span className="font-semibold text-indigo-900">
                                                {formatScheduledDisplay(product.scheduledDate)}
                                            </span>
                                        </p>
                                        {new Date(product.scheduledDate) > new Date() && (
                                            <p className="text-md font-medium text-indigo-600/80 mt-1">
                                                Hidden from the site until that time.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Top Row Grid (Media & Identity) */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            {/* Media Gallery (8/12) */}
                            <div className="lg:col-span-8">
                                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-2 group">
                                    {/* Main Display Area */}
                                    <div className="relative h-[380px] rounded-xl overflow-hidden bg-slate-900 mb-3">
                                        {displayMedia.type === 'video' ? (
                                            getYouTubeID(displayMedia.url) ? (
                                                <div className="relative w-full h-full">
                                                    <iframe
                                                        width="100%"
                                                        height="100%"
                                                        src={`https://www.youtube.com/embed/${getYouTubeID(displayMedia.url)}?autoplay=1&mute=1`}
                                                        title="YouTube video player"
                                                        frameBorder="0"
                                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                                        allowFullScreen
                                                    ></iframe>
                                                    {/* Watch on YouTube Badge */}
                                                    <div className="absolute top-4 right-4 z-20">
                                                        <a
                                                            href={displayMedia.url}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="px-3 py-1.5 bg-rose-600/90 backdrop-blur-xl border border-rose-500/30 rounded-lg text-white text-md font-bold uppercase tracking-widest hover:bg-rose-700 transition-all flex items-center gap-2 shadow-xl"
                                                        >
                                                            <Play size={10} fill="white" /> Watch on YouTube
                                                        </a>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="relative w-full h-full">
                                                    <video src={displayMedia.url} controls autoPlay className="w-full h-full object-contain" />
                                                </div>
                                            )
                                        ) : (
                                            <>
                                                <img src={displayMedia.url} alt={product.projectName} className="w-full h-full object-cover transition-transform duration-700" />
                                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent pointer-events-none" />
                                            </>
                                        )}

                                        {/* Hero badges */}
                                        <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10 pointer-events-none max-w-[85%]">
                                            {propertyTypeName && (
                                                <span className="px-3 py-1 bg-black/40 backdrop-blur-md text-white text-md font-bold rounded-full uppercase tracking-wider border border-white/20">
                                                    {propertyTypeName}
                                                </span>
                                            )}
                                            {heroPurpose && (
                                                <span className="px-3 py-1 bg-primary text-white text-md font-bold rounded-full uppercase tracking-wider shadow-lg">
                                                    {heroPurpose}
                                                </span>
                                            )}
                                            {heroAreaLabel && (
                                                <span className="px-3 py-1 bg-slate-700/80 backdrop-blur-md text-white text-md font-bold rounded-full shadow-lg border border-white/20">
                                                    {heroAreaLabel}
                                                </span>
                                            )}
                                            {developmentShare?.builder != null && (
                                                <span className="px-3 py-1 bg-amber-500/90 backdrop-blur-md text-white text-md font-bold rounded-full shadow-lg border border-amber-300/40">
                                                    Builder {formatDevelopmentRatio(developmentShare.builder)}
                                                </span>
                                            )}
                                            {developmentShare?.owner != null && (
                                                <span className="px-3 py-1 bg-emerald-600/90 backdrop-blur-md text-white text-md font-bold rounded-full shadow-lg border border-emerald-400/40">
                                                    Owner {formatDevelopmentRatio(developmentShare.owner)}
                                                </span>
                                            )}
                                        </div>

                                        {/* Fullscreen Inspection Button */}
                                        <div
                                            onClick={() => setLightboxMedia(displayMedia)}
                                            className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center text-white cursor-pointer hover:bg-black/60 transition-all z-10 opacity-0 group-hover:opacity-100"
                                            title="Fullscreen Inspection"
                                        >
                                            <Layout size={14} />
                                        </div>
                                    </div>

                                    {/* Thumbnail Row */}
                                    <div className="grid grid-cols-6 gap-3 h-20">
                                        {product.media?.youtubevideo ? (
                                            <div
                                                onClick={() => setActiveMedia({ type: 'video', url: product.media.youtubevideo })}
                                                className={`relative rounded-lg overflow-hidden border-2 cursor-pointer transition-all shadow-sm bg-slate-900 ${displayMedia.type === 'video' ? 'border-primary scale-[1.02]' : 'border-transparent hover:border-primary/50'}`}
                                            >
                                                <img src={getYouTubeID(product.media.youtubevideo) ? `https://img.youtube.com/vi/${getYouTubeID(product.media.youtubevideo)}/mqdefault.jpg` : (product.media.poster || product.media.photos?.[0])} className="w-full h-full object-cover opacity-60" alt="Video thumbnail" />
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <Play size={16} fill="white" />
                                                </div>
                                            </div>
                                        ) : product.media?.video ? (
                                            <div
                                                onClick={() => setActiveMedia({ type: 'video', url: product.media.video })}
                                                className={`relative rounded-lg overflow-hidden border-2 cursor-pointer transition-all shadow-sm bg-slate-900 ${displayMedia.type === 'video' ? 'border-primary scale-[1.02]' : 'border-transparent hover:border-primary/50'}`}
                                            >
                                                <img src={getYouTubeID(product.media.video) ? `https://img.youtube.com/vi/${getYouTubeID(product.media.video)}/mqdefault.jpg` : (product.media.poster || product.media.photos?.[0])} className="w-full h-full object-cover opacity-60" alt="Video thumbnail" />
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <Play size={16} fill="white" />
                                                </div>
                                            </div>
                                        ) : ""}
                                        {(product.media?.photos || []).slice(0, product.media?.video ? 5 : 6).map((img, idx) => (
                                            <div
                                                key={idx}
                                                onClick={() => setActiveMedia({ type: 'image', url: img })}
                                                className={`relative rounded-lg overflow-hidden border-2 cursor-pointer transition-all shadow-sm ${displayMedia.url === img && displayMedia.type === 'image' ? 'border-primary scale-[1.02]' : 'border-transparent hover:border-primary/50'}`}
                                            >
                                                <img src={img} className="w-full h-full object-cover transition-transform duration-500" alt={`Property thumbnail ${idx + 1}`} />
                                            </div>
                                        ))}
                                        {Array.from({ length: Math.max(0, (product.media?.video ? 5 : 6) - (product.media?.photos?.length || 0)) }).map((_, i) => (
                                            <div key={`empty-${i}`} className="rounded-lg border border-slate-100 bg-slate-50/50 flex items-center justify-center text-slate-200">
                                                <ImageIcon size={16} />
                                            </div>
                                        ))}
                                    </div>

                                    {product.media?.brochure && (
                                        <div
                                            onClick={() => openDocumentPreview(product.media.brochure, 'Project Brochure')}
                                            className="mt-3 flex items-center justify-between gap-4 p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 cursor-pointer hover:bg-emerald-50 transition-colors group/brochure"
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="w-10 h-10 rounded-lg bg-white border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                                                    <FileText size={20} />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-md font-semibold text-slate-900">Project Brochure</p>
                                                    <p className="text-md font-medium text-slate-500 truncate">PDF · Click to preview</p>
                                                </div>
                                            </div>
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-md font-semibold text-emerald-700 group-hover/brochure:border-emerald-300 shrink-0">
                                                <FileText size={14} />
                                                View PDF
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Property Details Card (4/12) */}
                            <div className="lg:col-span-4">
                                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden h-full">
                                    <div className="bg-slate-50/50 px-5 py-4 border-b border-slate-100 flex justify-between items-center">
                                        <h3 className="text-md font-bold uppercase tracking-widest text-slate-400">Property Details</h3>
                                        {/* <div className="px-2 py-0.5 bg-emerald-500/10 text-emerald-600 rounded text-md font-bold uppercase tracking-wider">Live</div> */}
                                    </div>

                                    <div className="p-5 space-y-6">
                                        {/* Project Identity Section */}
                                        <div className="space-y-1">
                                            <p className="text-md font-semibold text-slate-500">Name of the Project / Society</p>
                                            <h3 className="text-xl font-bold text-slate-900 leading-tight">{product.projectName || 'N/A'}</h3>
                                        </div>

                                        {/* Valuation Section */}
                                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100/60 shadow-sm">
                                            <p className="text-md font-bold text-primary uppercase tracking-widest mb-1.5">Status & Pricing</p>
                                            <h2 className="text-2xl font-bold text-slate-900 leading-none mb-2">
                                                {product.financials?.totalPrice ? `₹${product.financials.totalPrice.toLocaleString()}` : 'N/A'}
                                            </h2>
                                            <p className="text-md font-bold text-slate-400 mb-4">
                                                {product.financials?.pricePerSft ? `₹${product.financials.pricePerSft.toLocaleString()} / Sft` :
                                                    product.financials?.pricePerSqYard ? `₹${product.financials.pricePerSqYard.toLocaleString()} / SqYd` :
                                                        product.financials?.pricePerAcre ? `₹${product.financials.pricePerAcre.toLocaleString()} / Acre` :
                                                            product.financials?.pricePerGunta ? `₹${product.financials.pricePerGunta.toLocaleString()} / Gunta` : 'Price On Request'}
                                            </p>

                                            <div className="grid grid-cols-3 gap-2">
                                                {[
                                                    { label: 'GST', value: product.financials?.gstStatus, visible: true },
                                                    { label: 'Stamp Duty & Registration', value: product.financials?.stampDuty, visible: true },
                                                    { label: 'Agent Brokerage', value: product.financials?.agentFee, visible: product.userId?.type === 'agent' },
                                                ].map((fin, idx) => (
                                                    <div
                                                        key={idx}
                                                        className={`${fin.visible ? 'block' : 'hidden'} text-center p-2 rounded-lg bg-white border border-slate-100 shadow-sm`}
                                                    >
                                                        <p className="text-[10px] font-semibold text-slate-500 leading-tight mb-1">
                                                            {fin.label}
                                                        </p>
                                                        <p className="text-sm font-bold text-slate-800 truncate">
                                                            {fin.value || 'N/A'}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {developmentShare && (
                                            <div className="p-4 bg-amber-50/80 rounded-xl border border-amber-200/80 shadow-sm">
                                                <p className="text-md font-bold text-amber-700 uppercase tracking-widest mb-1">Development share</p>
                                                <p className="text-md font-medium text-slate-500 mb-3">Builder &amp; owner revenue split</p>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <div className="text-center p-2.5 rounded-lg bg-white border border-amber-100 shadow-sm">
                                                        <p className="text-[10px] font-semibold text-slate-500 mb-1">Builder ratio</p>
                                                        <p className="text-sm font-bold text-slate-900 tabular-nums">
                                                            {formatDevelopmentRatio(developmentShare.builder) ?? '—'}
                                                        </p>
                                                    </div>
                                                    <div className="text-center p-2.5 rounded-lg bg-white border border-amber-100 shadow-sm">
                                                        <p className="text-[10px] font-semibold text-slate-500 mb-1">Owner ratio</p>
                                                        <p className="text-sm font-bold text-slate-900 tabular-nums">
                                                            {formatDevelopmentRatio(developmentShare.owner) ?? '—'}
                                                        </p>
                                                    </div>
                                                </div>
                                                <p className="mt-2.5 text-md font-semibold text-emerald-700 text-center">
                                                    Total: {developmentShare.total}%
                                                </p>
                                            </div>
                                        )}

                                        {/* Identity & Location */}
                                        <div className="pt-2 grid grid-cols-2 gap-y-4 gap-x-4">
                                            <div className="space-y-1 pr-2">
                                                <p className="text-md font-semibold text-slate-500">Posted As</p>
                                                <p className="text-md font-bold text-slate-900 leading-relaxed capitalize">{product.postingAs || 'Owner'}</p>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-md font-semibold text-slate-500">Property Type</p>
                                                <p className="text-md font-bold text-slate-900 leading-relaxed capitalize">{product.propertyType?.name}</p>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-md font-semibold text-slate-500">Locality</p>
                                                <p className="text-md font-bold text-slate-900 truncate">{product.address?.city || 'N/A'}</p>
                                            </div>
                                            <div className="col-span-2 space-y-1">
                                                <p className="text-md font-semibold text-slate-500">Full Address</p>
                                                <div className="flex gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100 mt-1">
                                                    <MapPin size={14} className="text-slate-400 shrink-0 mt-0.5" />
                                                    <p className="text-md font-bold text-slate-700 leading-relaxed">{product.address?.addressLine1}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Linear Layout Below */}
                    <div className="space-y-6 pb-20">

                        {/* Property Dossier */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-6">
                                {/* Description Section */}
                                <div className="mb-8">
                                    <h4 className="text-md font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                                        <Info size={14} className="text-primary" /> Property Description
                                    </h4>
                                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-slate-600 text-md leading-relaxed font-medium italic">
                                        &quot;This stunning {product.propertyType?.name} is listed as a {product.status} asset. Located in {product.address?.addressLine1 || 'the city'}, it offers a perfect blend of luxury and convenience. The property features modern architecture with premium finishes throughout.&quot;
                                    </div>
                                </div>

                                {developmentShare && (
                                    <div className="mt-8 p-5 rounded-xl border border-amber-200 bg-amber-50/50">
                                        <p className="text-md font-bold text-amber-700 uppercase tracking-widest mb-1">Development share</p>
                                        <h4 className="text-md font-bold text-slate-900 mb-2">Builder &amp; owner revenue split</h4>
                                        <p className="text-md font-medium text-slate-500 mb-4">
                                            Revenue-sharing arrangement for this Land for Development listing.
                                        </p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
                                            <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                                                <span className="text-md font-semibold text-slate-500 block mb-1">Builder ratio</span>
                                                <strong className="text-2xl font-bold text-slate-900 tabular-nums">
                                                    {formatDevelopmentRatio(developmentShare.builder) ?? '—'}
                                                </strong>
                                            </div>
                                            <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                                                <span className="text-md font-semibold text-slate-500 block mb-1">Owner ratio</span>
                                                <strong className="text-2xl font-bold text-slate-900 tabular-nums">
                                                    {formatDevelopmentRatio(developmentShare.owner) ?? '—'}
                                                </strong>
                                            </div>
                                        </div>
                                        <p className="mt-3 text-md font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 inline-flex px-3 py-1 rounded-full">
                                            Total: {developmentShare.total}%
                                        </p>
                                    </div>
                                )}

                                {/* Technical Grid */}
                                <div className="pt-8 border-t border-slate-100">
                                    <h4 className="text-md font-bold text-slate-900 uppercase tracking-wider mb-5 flex items-center gap-2">
                                        <Layout size={14} className="text-primary" /> Technical Specifications
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                                        {(() => {
                                            const specs = product.specifications || {};
                                            const areaUnit = specs.totalAreaUnit || specs.plotAreaUnit || 'Sft';
                                            return [
                                            { label: 'Name of the Project / Society', value: product.projectName },
                                            { label: 'Property Type', value: product.propertyType?.name },
                                            { label: 'BHK Configurations', value: specs.bhkConfig },
                                            { label: 'Total Area', value: formatAreaWithUnit(specs.totalArea, areaUnit) },
                                            { label: 'Built-up Area', value: formatAreaWithUnit(specs.builtUpArea, areaUnit) },
                                            { label: 'Plot Area', value: formatAreaWithUnit(specs.plotArea, areaUnit) },
                                            { label: 'Dimensions (L x W) in Feet', value: (product.specifications?.dimensions?.length && product.specifications?.dimensions?.width) ? `${product.specifications.dimensions.length} x ${product.specifications.dimensions.width}` : null },
                                            { label: 'Facing', value: product.specifications?.facing },
                                            { label: 'Total Floors', value: product.specifications?.numberOfFloors },
                                            { label: 'Floor Number', value: product.specifications?.floorNumber },
                                            { label: 'Vastu Compliant', value: product.specifications?.vastuCompliant },
                                            { label: 'Boundary Wall', value: product.specifications?.boundaryWall },
                                            { label: 'Road Width (FT)', value: product.specifications?.roadWidth ? `${product.specifications.roadWidth} Ft` : null },
                                            ...(developmentShare
                                                ? [
                                                    { label: 'Builder ratio', value: formatDevelopmentRatio(developmentShare.builder) },
                                                    { label: 'Owner ratio', value: formatDevelopmentRatio(developmentShare.owner) },
                                                ]
                                                : []),
                                            { label: 'Commercial Type', value: product.specifications?.commercialType },
                                            { label: 'Washrooms', value: product.specifications?.washrooms },
                                            { label: 'RERA Number', value: product.documents?.rera?.number || product.propertyDocument?.rera?.number },
                                            { label: 'RERA Expiry Date', value: (product.documents?.rera?.expiry || product.propertyDocument?.rera?.expiry) ? new Date(product.documents?.rera?.expiry || product.propertyDocument?.rera?.expiry).toLocaleDateString() : null },
                                            { label: 'Video Editing Consent', value: product.media?.videoConsent ? 'Granted' : 'Not Granted' },
                                            { label: 'Project Approved by', value: product.projectApprovedBy },
                                            { label: 'Listed On', value: new Date(product.createdAt).toLocaleDateString() },
                                        ];
                                        })().filter(attr => attr.value && attr.value !== 'N/A').map((attr, idx) => (
                                            <div key={idx} className="flex justify-between items-center py-2.5 border-b border-slate-50 group hover:border-primary/20 transition-all">
                                                <span className="text-md font-semibold text-slate-500">{attr.label}</span>
                                                <span className="text-md font-bold text-slate-900 group-hover:text-primary transition-all capitalize">{attr.value}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Amenities */}
                                {product.amenities?.length > 0 && (
                                    <div className="mt-8 pt-8 border-t border-slate-100">
                                        <h4 className="text-md font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                                            <CheckCircle size={14} className="text-primary" /> Premium Amenities
                                        </h4>
                                        <div className="flex flex-wrap gap-2">
                                            {(product.amenities || []).map(a => (
                                                <span key={a} className="px-3 py-1.5 rounded-lg text-md font-bold text-slate-600 bg-slate-50 border border-slate-200 capitalize">
                                                    {a}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Departments / Contacts */}
                                <div className="pt-6 ">
                                    <h4 className="flex items-center gap-2 text-md font-bold text-slate-400 uppercase tracking-widest mb-4">
                                        <Activity size={14} className="text-primary" />
                                        Department Contacts
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="p-4 rounded-xl bg-slate-50/50 border border-slate-100">
                                            <p className="text-md font-bold text-primary uppercase tracking-wider mb-2">Sales Department</p>
                                            <p className="text-md font-bold text-slate-900 mb-1">{product.salesDept?.fullName || 'N/A'}</p>
                                            <p className="text-md font-medium text-slate-500 mb-1">{product.salesDept?.contactNumber}</p>
                                            <p className="text-md font-medium text-slate-500">{product.salesDept?.email}</p>
                                        </div>
                                        <div className="p-4 rounded-xl bg-slate-50/50 border border-slate-100">
                                            <p className="text-md font-bold text-amber-600 uppercase tracking-wider mb-2">Loan Department</p>
                                            <p className="text-md font-bold text-slate-900 mb-1">{product.loanDept?.fullName || 'N/A'}</p>
                                            <p className="text-md font-medium text-slate-500 mb-1">{product.loanDept?.contactNumber}</p>
                                            <p className="text-md font-medium text-slate-500">{product.loanDept?.email}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>



                        {/* Legal & Verification Card */}
                        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap justify-between items-center gap-3">
                                <h3 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                                    <Shield size={16} className="text-slate-400" />
                                    Legal verification documents
                                </h3>
                                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-md font-medium bg-emerald-50 text-emerald-700">
                                    <CheckCircle size={12} />
                                    Documents on file
                                </span>
                            </div>

                            <div className="p-6 space-y-6">
                                <div>
                                    <p className="text-md font-medium text-slate-500 mb-4">Legal counsel</p>

                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                                        <div className="lg:col-span-2 rounded-lg border border-slate-100 bg-slate-50/80 p-4">
                                            <div className="flex items-start gap-4">
                                                <div className="w-11 h-11 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 shrink-0">
                                                    <Shield size={20} className="text-primary/50" />
                                                </div>
                                                <div className="space-y-2 flex-1 min-w-0">
                                                    <h4 className="text-md font-semibold text-slate-900 leading-snug">
                                                        {product.documents?.legalAdvisor?.fullName || 'Pending verification'}
                                                    </h4>
                                                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-md font-medium text-slate-600">
                                                        <span className="inline-flex items-center gap-1.5">
                                                            <Smartphone size={12} className="text-slate-400" />
                                                            {product.documents?.legalAdvisor?.contactNumber || '—'}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1.5 text-emerald-700">
                                                            <CheckCircle size={12} />
                                                            Certified adviser
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                                                <div className="rounded-lg border border-slate-100 bg-white p-3">
                                                    <p className="text-md font-medium text-slate-500 mb-0.5">Enrollment number</p>
                                                    <p className="text-md font-semibold text-slate-800 truncate">
                                                        {product.documents?.legalAdvisor?.rollNumber || product.propertyDocument?.legalAdvisor?.rollNumber || '—'}
                                                    </p>
                                                </div>
                                                <div className="rounded-lg border border-slate-100 bg-white p-3">
                                                    <p className="text-md font-medium text-slate-500 mb-0.5">Bar council</p>
                                                    <p className="text-md font-semibold text-slate-800 truncate">
                                                        {product.documents?.legalAdvisor?.memberOf || product.propertyDocument?.legalAdvisor?.memberOf || '—'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <p className="text-md font-medium text-slate-500">Identity documents</p>
                                            <div className="grid grid-cols-1 gap-2">
                                                {[
                                                    { id: 'legal-front', label: 'ID (front)', doc: product.documents?.legalAdvisor?.idCardFront || product.propertyDocument?.legalAdvisor?.idCardFront },
                                                    { id: 'legal-back', label: 'ID (back)', doc: product.documents?.legalAdvisor?.idCardBack || product.propertyDocument?.legalAdvisor?.idCardBack },
                                                ].filter(d => d.doc).map(doc => (
                                                    <div
                                                        key={doc.id}
                                                        onClick={() => openDocumentPreview(doc.doc, doc.label)}
                                                        className="group relative h-[4.5rem] rounded-lg overflow-hidden border border-slate-200 cursor-pointer bg-slate-100 hover:border-slate-300 transition-colors"
                                                    >
                                                        {isPdfUrl(doc.doc) ? (
                                                            <div className="flex h-full flex-col items-center justify-center gap-1 bg-slate-50">
                                                                <FileText size={22} className="text-slate-500" />
                                                                <span className="text-xs font-semibold text-slate-500">PDF</span>
                                                            </div>
                                                        ) : (
                                                            <img src={doc.doc} className="w-full h-full object-cover group-hover:opacity-95 transition-opacity" alt="" />
                                                        )}
                                                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/70 to-transparent px-2.5 py-2">
                                                            <span className="text-md font-medium text-white">{doc.label}</span>
                                                        </div>
                                                    </div>
                                                ))}
                                                {![product.documents?.legalAdvisor?.idCardFront, product.documents?.legalAdvisor?.idCardBack].some(Boolean) && (
                                                    <div className="h-[4.5rem] rounded-lg border border-dashed border-slate-200 flex items-center justify-center gap-2 text-slate-400 bg-slate-50/50">
                                                        <Shield size={14} />
                                                        <span className="text-md font-medium">No ID uploaded</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-md font-medium text-slate-500 mb-3">Statutory clearances</p>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {[
                                            ...(Array.isArray(product.documents?.rera?.certificate || product.propertyDocument?.rera?.certificate)
                                                ? (product.documents?.rera?.certificate || product.propertyDocument?.rera?.certificate).map((cert, i) => ({
                                                    id: `rera-${i}`,
                                                    label: `RERA Cert. ${i + 1}`,
                                                    doc: cert,
                                                    number: product.documents?.rera?.number || product.propertyDocument?.rera?.number
                                                }))
                                                : [{ id: 'rera', label: 'RERA Cert.', doc: product.documents?.rera?.certificate || product.propertyDocument?.rera?.certificate, number: product.documents?.rera?.number || product.propertyDocument?.rera?.number }]
                                            ),
                                            { id: 'layout', label: 'Layout Permission', doc: product.documents?.layoutPermission?.doc || product.propertyDocument?.layoutPermission?.doc, number: product.documents?.layoutPermission?.number || product.propertyDocument?.layoutPermission?.number },
                                            { id: 'building', label: 'Building Permission', doc: product.documents?.buildingPermission?.doc || product.propertyDocument?.buildingPermission?.doc, number: product.documents?.buildingPermission?.number || product.propertyDocument?.buildingPermission?.number },
                                            { id: 'hmda', label: 'HMDA Approval', doc: product.documents?.hmdaApproval?.doc || product.propertyDocument?.hmdaApproval?.doc, number: product.documents?.hmdaApproval?.number || product.propertyDocument?.hmdaApproval?.number },
                                            ...(product.documents?.additionalApprovals || product.propertyDocument?.additionalApprovals || []).map(app => ({
                                                id: app._id,
                                                label: app.title,
                                                doc: app.doc,
                                                number: app.number
                                            }))
                                        ].map(doc => {
                                            const isPdf = isPdfUrl(doc.doc);
                                            return (
                                                <div
                                                    key={doc.id}
                                                    onClick={() => doc.doc && openDocumentPreview(doc.doc, doc.label)}
                                                    className={`flex items-center gap-3 p-3 rounded-lg border transition-colors group ${doc.doc
                                                        ? 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 cursor-pointer'
                                                        : 'bg-slate-50/80 border-slate-100 text-slate-400 cursor-default'
                                                        }`}
                                                >
                                                    <div className="h-9 w-9 rounded-md bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
                                                        {doc.doc ? (
                                                            isPdf ? (
                                                                <FileText size={16} className="text-slate-500" />
                                                            ) : (
                                                                <img src={doc.doc} className="w-full h-full object-cover" alt="" />
                                                            )
                                                        ) : (
                                                            <XCircle size={14} className="text-slate-300" />
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-md font-medium text-slate-500 mb-0.5">{doc.label}</p>
                                                        <p className="text-md font-semibold text-slate-800 truncate tabular-nums">
                                                            {doc.number ? `#${doc.number}` : 'Not provided'}
                                                        </p>
                                                    </div>
                                                    {doc.doc && (
                                                        <Layout size={14} className="text-slate-300 group-hover:text-primary shrink-0 transition-colors" />
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col lg:flex-row gap-4">
                            <div className="flex-1 bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                                <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap justify-between items-center gap-2">
                                    <h3 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                                        <Users size={16} className="text-slate-400" />
                                        Property owner
                                    </h3>
                                    <span className="inline-flex rounded-full px-2.5 py-0.5 text-md font-medium bg-primary/10 text-primary">
                                        Verified seller
                                    </span>
                                </div>

                                <div className="p-6 flex flex-col gap-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                        <div className="relative shrink-0">
                                            <div className="h-16 w-16 rounded-xl bg-primary/90 text-white flex items-center justify-center text-lg font-semibold overflow-hidden ring-2 ring-slate-100">
                                                {product.userId?.avatar ? (
                                                    <img src={product.userId.avatar} className="w-full h-full object-cover" alt="" />
                                                ) : (
                                                    (product.userId?.name || 'U').substring(0, 1)
                                                )}
                                            </div>
                                            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-white ring-2 ring-white">
                                                <Check size={10} strokeWidth={3} />
                                            </div>
                                        </div>

                                        <div className="flex-1 min-w-0 space-y-3">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <div>
                                                    <p className="text-md font-medium text-slate-500 mb-0.5">Name</p>
                                                    <p className="text-md font-semibold text-slate-900 capitalize">
                                                        {product.userId?.name || '—'}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-md font-medium text-slate-500 mb-0.5">Phone</p>
                                                    <p className="text-md font-semibold text-slate-800 inline-flex items-center gap-1.5">
                                                        <Smartphone size={12} className="text-slate-400" />
                                                        {product.userId?.mobile || '—'}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="inline-flex rounded-full px-2.5 py-0.5 text-md font-medium bg-slate-100 text-slate-600">
                                                {product.userId?.type || 'Seller'}
                                            </span>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        className="btn-page-action w-full sm:w-auto sm:ml-auto font-semibold gap-2"
                                        onClick={() => navigate(`/customers/details/${product.userId?._id}`)}
                                    >
                                        <MessageSquare size={14} />
                                        View profile
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                                <div className="px-6 py-4 border-b border-slate-100">
                                    <h3 className="text-md font-semibold text-slate-900 flex items-center gap-2">
                                        <Activity size={16} className="text-slate-400" />
                                        Listing overview
                                    </h3>
                                </div>
                                <div className="p-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        <div className="space-y-5">
                                            <div className="flex gap-3">
                                                <div className="h-8 w-8 rounded-full bg-emerald-50 text-emerald-600 flex shrink-0 items-center justify-center">
                                                    <Check size={12} strokeWidth={2.5} />
                                                </div>
                                                <div>
                                                    <p className="text-md font-medium text-slate-500 mb-1">Status</p>
                                                    <span className="inline-flex capitalize rounded-full px-2.5 py-0.5 text-md font-medium bg-slate-100 text-slate-700">
                                                        {product.status}
                                                    </span>
                                                    <p className="text-md font-medium text-slate-400 mt-2">Synced with the public directory.</p>
                                                </div>
                                            </div>

                                            <div className="flex gap-3">
                                                <div className="h-8 w-8 rounded-full bg-amber-50 text-amber-600 flex shrink-0 items-center justify-center">
                                                    <Activity size={12} strokeWidth={2.5} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-md font-medium text-slate-500 mb-1.5">Profile completion</p>
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex-1 h-1.5 max-w-[8rem] bg-slate-100 rounded-full overflow-hidden">
                                                            <div
                                                                className="h-full bg-amber-500/80 rounded-full transition-all duration-500"
                                                                style={{ width: `${product.completionPercentage || 0}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-md font-semibold text-slate-700 tabular-nums">
                                                            {product.completionPercentage || 0}%
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex gap-3 sm:col-span-1">
                                            <div className="h-8 w-8 rounded-full bg-slate-100 text-slate-500 flex shrink-0 items-center justify-center">
                                                <ImageIcon size={12} strokeWidth={2.5} />
                                            </div>
                                            <div>
                                                <p className="text-md font-medium text-slate-500 mb-1">Media</p>
                                                <p className="text-md font-semibold text-slate-800">
                                                    {product.media?.photos?.length || 0} photos
                                                    {product.media?.video || product.media?.youtubevideo ? ' · 1 video' : ''}
                                                    {product.media?.brochure ? ' · 1 brochure' : ''}
                                                </p>
                                                <p className="text-md font-medium text-slate-400 mt-1">Uploaded by the seller.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* Lightbox Modal */}
            <Modal
                isOpen={!!lightboxMedia}
                onClose={() => setLightboxMedia(null)}
                title={
                    lightboxMedia?.title
                    || (lightboxMedia?.type === 'video'
                        ? 'Property Video Tour'
                        : lightboxMedia?.type === 'pdf'
                            ? 'PDF Document'
                            : 'Document Preview')
                }
                size="xl"
            >
                <div
                    className={`relative group rounded-xl overflow-hidden border shadow-2xl flex flex-col ${
                        lightboxMedia?.type === 'pdf'
                            ? 'bg-slate-100 border-slate-200 min-h-[480px]'
                            : 'bg-slate-950 border-slate-800 min-h-[400px] items-center justify-center'
                    }`}
                >
                    {lightboxMedia?.type === 'video' ? (
                        <video
                            src={lightboxMedia.url}
                            controls
                            autoPlay
                            className="w-full h-auto max-h-[85vh] object-contain shadow-2xl mx-auto"
                        >
                            Your browser does not support the video tag.
                        </video>
                    ) : lightboxMedia?.type === 'pdf' ? (
                        <>
                            <iframe
                                title={lightboxMedia.title || 'PDF preview'}
                                src={lightboxMedia.url}
                                className="w-full flex-1 min-h-[min(72vh,680px)] rounded-xl border-0 bg-white"
                            />
                            <div className="flex justify-end gap-2 px-4 py-3 bg-white border-t border-slate-200">
                                <a
                                    href={lightboxMedia.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-md font-semibold text-primary hover:underline"
                                >
                                    Open in new tab
                                </a>
                            </div>
                        </>
                    ) : (
                        <img
                            src={lightboxMedia?.url}
                            className="w-full h-auto max-h-[85vh] object-contain mx-auto transition-transform duration-700"
                            alt="Document preview"
                        />
                    )}
                    {lightboxMedia?.type !== 'pdf' && (
                        <div className="absolute top-6 right-6 bg-slate-900/80 backdrop-blur-xl px-4 py-2 rounded-full border border-white/10 text-md font-bold text-white uppercase tracking-wider shadow-2xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none">
                            {lightboxMedia?.type === 'video' ? 'Video preview' : 'Image preview'}
                        </div>
                    )}
                </div>
            </Modal>

            {/* Status Update Confirmation Modal */}
            <Modal isOpen={!!statusConfirm} onClose={() => setStatusConfirm(null)}
                title={statusConfirm?.type === 'verified' ? 'Confirm Verification' : 'Listing Rejection'} size="md">
                <div className="p-2">
                    <div className="flex flex-col items-center text-center mb-6">
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${statusConfirm?.type === 'verified' ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-50 text-rose-500'}`}>
                            {statusConfirm?.type === 'verified' ? <CheckCircle size={32} /> : <AlertOctagon size={32} />}
                        </div>
                        <h3 className="text-xl font-semibold text-slate-900 tracking-tight mb-2">
                            {statusConfirm?.type === 'verified' ? 'Verify Property Listing?' : 'Reason for Rejection'}
                        </h3>
                        <p className="text-md font-medium text-slate-500 max-w-[280px]">
                            {statusConfirm?.type === 'verified' ?
                                'This listing will be marked as verified and published to all users. Are you sure you want to proceed?' :
                                'Please provide a clear reason to the uploader why this property listing is being rejected.'}
                        </p>
                    </div>

                    {statusConfirm?.type === 'rejected' && (
                        <div className="space-y-4 mb-6">
                            <div className="relative">
                                <MessageSquare size={14} className="absolute left-4 top-4 text-slate-400" />
                                <textarea
                                    value={statusConfirm.reason}
                                    onChange={(e) => setStatusConfirm({ ...statusConfirm, reason: e.target.value })}
                                    placeholder="e.g. Incomplete documentation, low quality images..."
                                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-md font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-semibold focus:outline-none focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all h-28 resize-none"
                                />
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => setStatusConfirm(null)}
                            className="px-6 py-3.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all">
                            Cancel
                        </button>
                        <button
                            onClick={() => {
                                toast.promise(
                                    dispatch(updateProperty({
                                        id: product._id || product.id,
                                        status: statusConfirm.type,
                                        rejectionReason: statusConfirm.reason
                                    })).unwrap(),
                                    {
                                        loading: 'Updating asset registry...',
                                        success: `Asset ${statusConfirm.type.charAt(0).toUpperCase() + statusConfirm.type.slice(1)} Successfully`,
                                        error: 'Failed to update asset status'
                                    }
                                );
                                setStatusConfirm(null);
                            }}
                            disabled={statusConfirm?.type === 'rejected' && !statusConfirm.reason?.trim()}
                            className={`px-6 py-3.5 rounded-xl text-sm font-semibold text-white shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 ${statusConfirm?.type === 'verified' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' : 'bg-rose-600 hover:bg-rose-700 shadow-rose-200'}`}>
                            {statusConfirm?.type === 'verified' ? 'Yes, verify listing' : 'Confirm rejection'}
                        </button>
                    </div>
                </div>
            </Modal>


            {/* Approve Modal */}
            <Modal isOpen={approveModal !== null} onClose={() => setApproveModal(null)} title="Property Approval" size="md">
                <div className="p-6">
                    <div className="space-y-1 mb-6">
                        <label className="text-md font-semibold text-slate-500 block">YouTube Video URL</label>
                        <div className="relative group">
                            <Activity size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors duration-300" />
                            <input
                                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-md font-bold text-slate-900 outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary/20 transition-all duration-300 placeholder:text-slate-400 placeholder:font-semibold"
                                placeholder="Enter YouTube video URL..."
                                value={approveModal?.youtubeUrl || ''}
                                onChange={e => setApproveModal({ ...approveModal, youtubeUrl: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2 mb-6">
                        <p className="text-md font-semibold text-slate-500">Scheduling Options</p>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setScheduleOption('immediate')}
                                type="button"
                                className={`px-4 py-3.5 rounded-xl border-2 transition-all ${scheduleOption === 'immediate'
                                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-200/50'
                                    : 'bg-white text-slate-900 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                                    }`}
                            >
                                <div className="flex flex-col items-center gap-1">
                                    <CheckCircle size={16} strokeWidth={2.25} />
                                    <span className="text-md font-bold leading-tight">Immediate Approval</span>
                                    <span className={`text-md font-semibold leading-tight ${scheduleOption === 'immediate' ? 'text-emerald-50' : 'text-slate-500'}`}>
                                        Publish now
                                    </span>
                                </div>
                            </button>
                            <button
                                onClick={() => setScheduleOption('schedule')}
                                type="button"
                                className={`px-4 py-3.5 rounded-xl border-2 transition-all ${scheduleOption === 'schedule'
                                    ? 'bg-primary text-white border-primary shadow-sm shadow-primary/20'
                                    : 'bg-white text-slate-900 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                                    }`}
                            >
                                <div className="flex flex-col items-center gap-1">
                                    <Calendar size={16} strokeWidth={2.25} />
                                    <span className="text-md font-bold leading-tight">Schedule Approval</span>
                                    <span className={`text-md font-semibold leading-tight ${scheduleOption === 'schedule' ? 'text-blue-50' : 'text-slate-500'}`}>
                                        Publish later
                                    </span>
                                </div>
                            </button>
                        </div>
                    </div>

                    {scheduleOption === 'schedule' && (
                        <div className="space-y-1 mb-6">
                            <label className="text-md font-semibold text-slate-500 block">Scheduled Date & Time</label>
                            <input
                                type="datetime-local"
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-md font-bold text-slate-900 outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary/20 transition-all duration-300"
                                value={scheduledDate}
                                onChange={e => setScheduledDate(e.target.value)}
                                min={toDatetimeLocalValue(new Date())}
                            />
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => setApproveModal(null)}
                            className="px-6 py-3.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => {
                                // if (!approveModal?.youtubeUrl?.trim()) {
                                //     toast.error('YouTube URL is required for approval');
                                //     return;
                                // }
                                const isValidYouTubeUrl = (url) => {
                                    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/i;
                                    return youtubeRegex.test(url);
                                };

                                // if (!isValidYouTubeUrl(approveModal?.youtubeUrl?.trim())) {
                                //     toast.error('Please enter a valid YouTube URL (youtube.com or youtu.be)');
                                //     return;
                                // }
                                if (scheduleOption === 'schedule') {
                                    const scheduledISO = datetimeLocalToISO(scheduledDate);
                                    if (!scheduledISO) {
                                        toast.error('Please choose a valid date and time');
                                        return;
                                    }
                                    if (new Date(scheduledISO) <= new Date()) {
                                        toast.error('Scheduled time must be in the future');
                                        return;
                                    }
                                }
                                toast.promise(
                                    dispatch(updateProperty({
                                        id: product._id || product.id,
                                        status: approveModal.type,
                                        media: { ...product.media, youtubevideo: approveModal?.youtubeUrl || null },
                                        scheduleOption: scheduleOption,
                                        scheduledDate:
                                            scheduleOption === 'schedule'
                                                ? datetimeLocalToISO(scheduledDate)
                                                : null,
                                    })).unwrap(),
                                    {
                                        loading: 'Processing approval...',
                                        success: `Property ${approveModal.type} successfully!`,
                                        error: 'Failed to process approval'
                                    }
                                );
                                dispatch(fetchPropertyById(id));
                                setApproveModal(null);
                            }}
                            // disabled={!approveModal?.youtubeUrl?.trim()}
                            className="px-6 py-3.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 disabled:opacity-50 disabled:active:scale-100"
                        >
                            Confirm approval
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default PropertyDetails;