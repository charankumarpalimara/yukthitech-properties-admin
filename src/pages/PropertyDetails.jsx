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
import {
    DetailPanel,
    SectionTitle,
    AlertBanner,
    SpecRow,
    InfoField,
    StatPill,
    STATUS_BADGE,
} from '../components/properties/PropertyDetailsUi';
import { apBtnAction, apBtnSecondary } from '../adminPanelTw';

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
        <div className="flex h-[60vh] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary/15 border-t-primary" />
            <p className="text-md font-semibold text-slate-500">Loading property details…</p>
        </div>
    );

    if (!product) return (
        <div className="flex h-[60vh] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 text-center shadow-sm">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Building size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Property not found</h3>
            <p className="mt-2 max-w-sm text-md font-medium text-slate-500">
                This listing may have been removed or the link is invalid.
            </p>
            <button type="button" onClick={onBack} className={`${apBtnSecondary} mt-6 gap-2`}>
                <ArrowLeft size={15} />
                Back to listings
            </button>
        </div>
    );

    const statusBadgeClass = STATUS_BADGE[product.status] || STATUS_BADGE.pending;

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
        <div className="space-y-6 pb-20">
            {/* Page header */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="h-1 bg-gradient-to-r from-primary via-[#034432] to-[#C5A880]" />
                <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-start gap-4">
                        <button
                            type="button"
                            onClick={onBack}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition-all hover:border-primary/30 hover:bg-[#F0F7F4] hover:text-primary"
                        >
                            <ArrowLeft size={18} strokeWidth={1.75} />
                        </button>
                        <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Property details</p>
                            <h1 className="truncate text-xl font-bold text-slate-900">
                                {product.projectName || product.location?.projectName}
                            </h1>
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                                <span className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-bold capitalize ${statusBadgeClass}`}>
                                    {product.status}
                                </span>
                                {product.completionPercentage != null && (
                                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                                        {product.completionPercentage}% complete
                                    </span>
                                )}
                                {propertyTypeName && (
                                    <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600">
                                        {propertyTypeName}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {!isEditing && (product.status === 'pending' || product.status === 'inactive') && (
                        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                            <button
                                type="button"
                                onClick={() => {
                                    setScheduleOption('immediate');
                                    setScheduledDate(toDatetimeLocalValue(new Date()));
                                    setApproveModal({ type: 'verified', reason: '' });
                                }}
                                className={`${apBtnAction} flex-1 bg-emerald-600 hover:bg-emerald-700 sm:flex-none`}
                            >
                                <CheckCircle size={15} />
                                Approve
                            </button>
                            <button
                                type="button"
                                onClick={() => setStatusConfirm({ type: 'rejected', reason: '' })}
                                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-md font-bold text-rose-700 transition-all hover:bg-rose-100 sm:flex-none"
                            >
                                <XCircle size={15} />
                                Reject
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {isEditing ? (
                <DetailPanel
                    accent
                    eyebrow="Edit mode"
                    title="Refine listing"
                    action={
                        <button type="button" onClick={() => setIsEditing(false)} className={apBtnSecondary}>
                            Cancel
                        </button>
                    }
                    bodyClass="p-0"
                >
                    <PropertyForm initialData={product} />
                </DetailPanel>
            ) : (
                <>
                    <div className="flex flex-col gap-6">
                        {/* Status alerts */}
                        <div className="space-y-3">
                            {product.status === 'rejected' && (
                                <AlertBanner variant="error" icon={AlertOctagon} title="Rejection reason">
                                    {product.rejectionReason || 'No specific reason provided.'}
                                </AlertBanner>
                            )}

                            {product.status === 'pending' &&
                                (product.hasBeenReviewed ||
                                    product.isResubmitted ||
                                    product.rejectionReason ||
                                    product.previousRejectionReason) &&
                                product.updatedFields?.length > 0 && (
                                <AlertBanner
                                    variant="warning"
                                    icon={Edit3}
                                    title="Vendor resubmitted after review"
                                    badge={
                                        <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                                            Resubmitted
                                        </span>
                                    }
                                >
                                    <p className="mb-2">These fields changed since the last review:</p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {product.updatedFields.map((field, idx) => (
                                            <span
                                                key={idx}
                                                className="inline-flex rounded-lg border border-amber-100 bg-white/90 px-2.5 py-0.5 text-md font-semibold text-amber-800"
                                            >
                                                {field}
                                            </span>
                                        ))}
                                    </div>
                                </AlertBanner>
                            )}

                            {product.scheduleOption === 'schedule' && product.scheduledDate && (
                                <AlertBanner
                                    variant="info"
                                    icon={Calendar}
                                    title="Scheduled publication"
                                    badge={
                                        new Date(product.scheduledDate) > new Date() && (
                                            <span className="inline-flex rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-800">
                                                Upcoming
                                            </span>
                                        )
                                    }
                                >
                                    Publishes on{' '}
                                    <span className="font-bold">{formatScheduledDisplay(product.scheduledDate)}</span>
                                    {new Date(product.scheduledDate) > new Date() && (
                                        <span className="mt-1 block text-indigo-600/90">
                                            Hidden from the site until that time.
                                        </span>
                                    )}
                                </AlertBanner>
                            )}
                        </div>

                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                            <div className="lg:col-span-8">
                                <DetailPanel eyebrow="Media" title="Gallery & documents" bodyClass="p-3">
                                    <div className="group">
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
                                </DetailPanel>
                            </div>

                            <div className="lg:col-span-4">
                                <DetailPanel eyebrow="Overview" title="Key details" bodyClass="p-5 space-y-5">
                                        <InfoField label="Project / society" value={product.projectName} />

                                        <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-[#F0F7F4] to-white p-4">
                                            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Pricing</p>
                                            <h2 className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                                                {product.financials?.totalPrice ? `₹${product.financials.totalPrice.toLocaleString()}` : 'N/A'}
                                            </h2>
                                            <p className="mt-1 text-md font-semibold text-slate-500">
                                                {product.financials?.pricePerSft ? `₹${product.financials.pricePerSft.toLocaleString()} / Sft` :
                                                    product.financials?.pricePerSqYard ? `₹${product.financials.pricePerSqYard.toLocaleString()} / SqYd` :
                                                        product.financials?.pricePerAcre ? `₹${product.financials.pricePerAcre.toLocaleString()} / Acre` :
                                                            product.financials?.pricePerGunta ? `₹${product.financials.pricePerGunta.toLocaleString()} / Gunta` : 'Price on request'}
                                            </p>
                                            <div className="mt-3 grid grid-cols-3 gap-2">
                                                <StatPill label="GST" value={product.financials?.gstStatus} />
                                                <StatPill label="Stamp duty" value={product.financials?.stampDuty} />
                                                {product.userId?.type === 'agent' && (
                                                    <StatPill label="Brokerage" value={product.financials?.agentFee} />
                                                )}
                                            </div>
                                        </div>

                                        {developmentShare && (
                                            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                                                <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Development share</p>
                                                <div className="mt-2 grid grid-cols-2 gap-2">
                                                    <StatPill label="Builder" value={formatDevelopmentRatio(developmentShare.builder)} />
                                                    <StatPill label="Owner" value={formatDevelopmentRatio(developmentShare.owner)} />
                                                </div>
                                                <p className="mt-2 text-center text-md font-bold text-emerald-700">
                                                    Total: {developmentShare.total}%
                                                </p>
                                            </div>
                                        )}

                                        <div className="grid grid-cols-2 gap-4">
                                            <InfoField label="Posted as" value={product.postingAs || 'Owner'} className="capitalize" />
                                            <InfoField label="Property type" value={product.propertyType?.name} className="capitalize" />
                                            <InfoField label="Locality" value={product.address?.city} />
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Full address</p>
                                            <div className="mt-1.5 flex gap-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                                                <MapPin size={15} className="mt-0.5 shrink-0 text-primary" strokeWidth={1.75} />
                                                <p className="text-md font-semibold leading-relaxed text-slate-700">
                                                    {product.address?.addressLine1 || '—'}
                                                </p>
                                            </div>
                                        </div>
                                </DetailPanel>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <DetailPanel eyebrow="Dossier" title="Property information" bodyClass="p-6">
                                <SectionTitle icon={Info}>Description</SectionTitle>
                                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-md font-medium italic leading-relaxed text-slate-600">
                                    &quot;This stunning {product.propertyType?.name} is listed as a {product.status} asset. Located in {product.address?.addressLine1 || 'the city'}, it offers a blend of luxury and convenience with modern architecture and premium finishes.&quot;
                                </div>

                                {developmentShare && (
                                    <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50/50 p-5">
                                        <SectionTitle icon={Layout}>Development share</SectionTitle>
                                        <p className="mb-4 text-md font-medium text-slate-500">
                                            Revenue-sharing arrangement for this land-for-development listing.
                                        </p>
                                        <div className="grid max-w-md grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                                                <span className="text-md font-semibold text-slate-500">Builder ratio</span>
                                                <strong className="mt-1 block text-2xl font-bold tabular-nums text-slate-900">
                                                    {formatDevelopmentRatio(developmentShare.builder) ?? '—'}
                                                </strong>
                                            </div>
                                            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                                                <span className="text-md font-semibold text-slate-500">Owner ratio</span>
                                                <strong className="mt-1 block text-2xl font-bold tabular-nums text-slate-900">
                                                    {formatDevelopmentRatio(developmentShare.owner) ?? '—'}
                                                </strong>
                                            </div>
                                        </div>
                                        <p className="mt-3 inline-flex rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-1 text-md font-bold text-emerald-700">
                                            Total: {developmentShare.total}%
                                        </p>
                                    </div>
                                )}

                                <div className="mt-8 border-t border-slate-100 pt-8">
                                    <SectionTitle icon={Layout}>Technical specifications</SectionTitle>
                                    <div className="grid grid-cols-1 gap-x-8 md:grid-cols-2">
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
                                            <SpecRow key={idx} label={attr.label} value={attr.value} />
                                        ))}
                                    </div>
                                </div>

                                {product.amenities?.length > 0 && (
                                    <div className="mt-8 border-t border-slate-100 pt-8">
                                        <SectionTitle icon={CheckCircle}>Amenities</SectionTitle>
                                        <div className="flex flex-wrap gap-2">
                                            {(product.amenities || []).map(a => (
                                                <span key={a} className="rounded-lg border border-slate-200 bg-[#F0F7F4] px-3 py-1.5 text-md font-semibold capitalize text-primary">
                                                    {a}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="mt-8 border-t border-slate-100 pt-8">
                                    <SectionTitle icon={Activity}>Department contacts</SectionTitle>
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                                            <p className="text-xs font-bold uppercase tracking-wide text-primary">Sales department</p>
                                            <p className="mt-2 text-md font-bold text-slate-900">{product.salesDept?.fullName || 'N/A'}</p>
                                            <p className="text-md font-medium text-slate-500">{product.salesDept?.contactNumber}</p>
                                            <p className="text-md font-medium text-slate-500">{product.salesDept?.email}</p>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                                            <p className="text-xs font-bold uppercase tracking-wide text-amber-600">Loan department</p>
                                            <p className="mt-2 text-md font-bold text-slate-900">{product.loanDept?.fullName || 'N/A'}</p>
                                            <p className="text-md font-medium text-slate-500">{product.loanDept?.contactNumber}</p>
                                            <p className="text-md font-medium text-slate-500">{product.loanDept?.email}</p>
                                        </div>
                                    </div>
                                </div>
                        </DetailPanel>



                        <DetailPanel
                            eyebrow="Compliance"
                            title="Legal verification documents"
                            action={
                                <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                                    <CheckCircle size={12} />
                                    On file
                                </span>
                            }
                            bodyClass="p-6 space-y-6"
                        >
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
                        </DetailPanel>

                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                            <DetailPanel
                                eyebrow="Seller"
                                title="Property owner"
                                action={
                                    <span className="rounded-lg border border-primary/20 bg-[#F0F7F4] px-2.5 py-1 text-xs font-bold text-primary">
                                        Verified seller
                                    </span>
                                }
                                bodyClass="p-6"
                            >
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
                                        className={`${apBtnAction} w-full sm:ml-auto sm:w-auto`}
                                        onClick={() => navigate(`/customers/details/${product.userId?._id}`)}
                                    >
                                        <MessageSquare size={14} />
                                        View profile
                                    </button>
                            </DetailPanel>

                            <DetailPanel eyebrow="Listing" title="Overview" bodyClass="p-6">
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
                                                            <div className="h-full rounded-full bg-gradient-to-r from-primary to-[#C5A880] transition-all duration-500"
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
                            </DetailPanel>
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
                        <button type="button" onClick={() => setStatusConfirm(null)} className={apBtnSecondary}>
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                toast.promise(
                                    dispatch(updateProperty({
                                        id: product._id || product.id,
                                        status: statusConfirm.type,
                                        rejectionReason: statusConfirm.reason
                                    })).unwrap(),
                                    {
                                        loading: 'Updating listing…',
                                        success: `Property ${statusConfirm.type} successfully`,
                                        error: 'Failed to update status'
                                    }
                                );
                                setStatusConfirm(null);
                            }}
                            disabled={statusConfirm?.type === 'rejected' && !statusConfirm.reason?.trim()}
                            className={`${apBtnAction} disabled:opacity-50 ${
                                statusConfirm?.type === 'verified'
                                    ? 'bg-emerald-600 hover:bg-emerald-700'
                                    : 'bg-rose-600 hover:bg-rose-700'
                            }`}
                        >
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
                        <button type="button" onClick={() => setApproveModal(null)} className={apBtnSecondary}>
                            Cancel
                        </button>
                        <button
                            type="button"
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
                            className={`${apBtnAction} bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50`}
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