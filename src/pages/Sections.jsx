import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
    selectFilteredSections,
    setStatusFilter,
    fetchSections,
    createSection,
    updateSection,
    deleteSection,
} from '../redux/slices/sectionSlice';
import { fetchProducts } from '../redux/slices/productsSlice';
import {
    Plus, Edit2, Trash2, Search, LayoutList,
    CheckCircle, XCircle, Building2, MapPin, X, ChevronDown, Loader2, ListOrdered, Monitor
} from 'lucide-react';
import Modal from '../components/ui/Modal';
import DeleteModel from '../components/model/DeleteModel';
import Pagination from '../components/ui/Pagination';
import DataTable from '../components/ui/DataTable';
import Select from '../components/ui/Select';
import { TABLE_BADGE } from '../components/ui/tableBadges';
import { apBtnAction, apBtnSecondary } from '../adminPanelTw';

const STATUS_OPTIONS = ['All', 'Active', 'Inactive'];

const selectFieldClass =
    '!bg-white !border-slate-200 hover:!border-slate-300 !rounded-xl focus:!ring-4 focus:!ring-primary/5 focus:!border-primary/20 transition-all !py-2.5 !text-md !font-medium !shadow-sm cursor-pointer';

const selectLabelClass = '!font-semibold !text-slate-500';

const KPI_THEME = {
    total: { icon: LayoutList, style: 'bg-[#F0F7F4] text-primary ring-primary/15' },
    active: { icon: CheckCircle, style: 'bg-emerald-50 text-emerald-600 ring-emerald-100' },
    inactive: { icon: XCircle, style: 'bg-slate-100 text-slate-500 ring-slate-200' },
};

function KpiTile({ label, value, themeKey }) {
    const { icon: Icon, style } = KPI_THEME[themeKey];
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ring-1 ${style}`}>
                <Icon size={18} />
            </div>
            <p className="text-2xl font-bold tabular-nums leading-none text-slate-900">{value}</p>
            <p className="mt-1.5 text-md font-medium text-slate-500">{label}</p>
        </div>
    );
}

const EMPTY_FORM = {
    _id: null,
    name: '',
    subtitle: '',
    properties: [], // array of property ids
    isActive: true,
    priority: 0,
    VisibleScreen: 'home'
};

const FORM_LABEL = 'text-md font-semibold text-slate-600 block';
const FORM_HINT = 'text-md font-medium text-slate-500';
const FORM_INPUT =
    'w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all text-md font-medium text-slate-800 placeholder:text-slate-400';

/* ── Property Multi-Select Dropdown ── */
function PropertyMultiSelect({ allProperties, selected, onChange }) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const dispatch = useDispatch();
    const ref = useRef(null);
    const currentSearchRef = useRef('');

    // Close on outside click
    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    // Server-side search with debouncing
    useEffect(() => {
        if (!open) {
            setSearchResults([]);
            currentSearchRef.current = '';
            return;
        }

        const trimmedSearch = search.trim();

        if (trimmedSearch === '') {
            setSearchResults(allProperties);
            setIsSearching(false);
            currentSearchRef.current = '';
            return;
        }

        // Prevent duplicate API calls for the same search term
        if (currentSearchRef.current === trimmedSearch) {
            return;
        }

        const timer = setTimeout(() => {
            currentSearchRef.current = trimmedSearch;
            setIsSearching(true);
            dispatch(fetchProducts({
                search: trimmedSearch,
                limit: 100,
                status: 'verified'
            }))
                .unwrap()
                .then((result) => {
                    setSearchResults(result.data || []);
                })
                .catch((error) => {
                    console.error('Search failed:', error);
                    setSearchResults([]);
                })
                .finally(() => {
                    setIsSearching(false);
                });
        }, 300); // 300ms debounce

        return () => clearTimeout(timer);
    }, [search, open, dispatch, allProperties]);

    // Use search results when searching, otherwise use all properties
    // If search returns empty, fall back to filtered allProperties
    const filtered = open && search.trim() !== ''
        ? (searchResults.length > 0 ? searchResults : allProperties.filter(p =>
            (p.projectName || p.title || '').toLowerCase().includes(search.toLowerCase()) ||
            (p.propertyType?.name || '').toLowerCase().includes(search.toLowerCase()) ||
            (p.address?.addressLine2 || p.city || '').toLowerCase().includes(search.toLowerCase())
        ))
        : allProperties;

    const toggle = (id) => {
        onChange(selected.includes(id) ? selected.filter(s => s !== id) : [...selected, id]);
    };

    const selectedProps = allProperties.filter(p => selected.includes(p._id || p.id));

    return (
        <div ref={ref} className="relative">
            {/* Trigger */}
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                className="w-full flex items-center justify-between px-4 py-3 bg-white border border-slate-200 rounded-xl cursor-pointer min-h-[52px] hover:border-primary/40 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-sm"
            >
                {selectedProps.length === 0 ? (
                    <span className="text-slate-400 text-md font-medium ml-1">Select properties…</span>
                ) : (
                    <div className="flex flex-wrap gap-2 flex-1 text-left py-1">
                        {selectedProps.map(p => (
                            <span
                                key={p._id || p.id}
                                className="inline-flex items-center gap-2 pl-1 pr-2 py-1 bg-slate-50 border border-slate-100 rounded-lg text-md font-medium text-slate-700 shadow-sm leading-none group transition-all hover:bg-white hover:border-primary/20"
                            >
                                <div className="w-5 h-5 rounded-md overflow-hidden bg-white border border-slate-100 flex-shrink-0">
                                    {p.media?.poster || p.coverPhoto ? (
                                        <img src={p.media?.poster || p.coverPhoto} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <Building2 size={10} className="m-auto mt-1 text-slate-200" />
                                    )}
                                </div>
                                <span className="max-w-[120px] truncate">{p.projectName || p.title}</span>
                                <span
                                    role="button"
                                    onClick={e => { e.stopPropagation(); toggle(p._id || p.id); }}
                                    className="text-slate-300 hover:text-rose-500 cursor-pointer ml-0.5 flex-shrink-0 transition-colors"
                                >
                                    <X size={10} strokeWidth={3} />
                                </span>
                            </span>
                        ))}
                    </div>
                )}
                <ChevronDown size={16} className={`text-slate-400 flex-shrink-0 ml-3 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Panel */}
            {open && (
                <div className="absolute z-50 w-full mt-2 bg-white border border-slate-100 rounded-2xl shadow-2xl overflow-hidden ring-1 ring-black/5 animate-in fade-in slide-in-from-top-2 duration-200">
                    {/* Search inside dropdown */}
                    <div className="p-4 border-b border-slate-50 bg-slate-50/30">
                        <div className="relative group">
                            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" />
                            <input
                                type="text"
                                autoFocus
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search by Project, Type, Locality…"
                                className="w-full pl-10 pr-10 py-2.5 text-md font-medium bg-white border border-slate-200 rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all text-slate-700"
                            />
                            {isSearching && (
                                <Loader2 size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-primary animate-spin" />
                            )}
                        </div>
                    </div>

                    {/* Property List */}
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-50 custom-scrollbar">
                        {filtered.length === 0 ? (
                            <div className="py-12 text-center text-md text-slate-500 font-medium">
                                <Building2 size={32} className="mx-auto mb-3 opacity-10" />
                                {isSearching ? 'Searching...' : (search.trim() !== '' ? 'No assets match query' : 'No verified assets available')}
                            </div>
                        ) : (
                            filtered.map(prop => {
                                const propId = prop._id || prop.id;
                                const isSelected = selected.includes(propId);
                                return (
                                    <button
                                        type="button"
                                        key={propId}
                                        onClick={() => toggle(propId)}
                                        className={`w-full flex items-center gap-4 px-5 py-4 text-left transition-all hover:bg-slate-50 group ${isSelected ? 'bg-primary/5' : ''}`}
                                    >
                                        <div className={`w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all ${isSelected ? 'bg-primary border-primary shadow-lg shadow-primary/20' : 'border-slate-200 bg-white group-hover:border-primary/30'}`}>
                                            {isSelected && <CheckCircle size={12} className="text-white" />}
                                        </div>

                                        <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-50 flex-shrink-0 border border-slate-100 shadow-sm">
                                            {(prop.media?.poster || prop.coverPhoto) ? (
                                                <img src={prop.media?.poster || prop.coverPhoto} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <Building2 size={20} className="m-auto mt-2.5 text-slate-200" />
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <p className="text-md font-semibold text-slate-800 truncate leading-snug">{prop.projectName || prop.title}</p>
                                            <div className="flex items-center gap-3 mt-1.5">
                                                <span className="text-xs font-medium text-primary bg-primary/5 px-2 py-0.5 rounded-md border border-primary/10">
                                                    {prop.propertyType?.name || (typeof prop.propertyType === 'string' ? prop.propertyType : 'Asset')}
                                                </span>
                                                <span className="text-md font-medium text-slate-500 flex items-center gap-1 truncate">
                                                    <MapPin size={10} className="opacity-50" />
                                                    {prop.address?.addressLine2 || prop.city || 'Standard Asset'}
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>

                    <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/40 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                            <p className="text-md font-medium text-slate-600">
                                {selected.length} selected
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="btn-page-action font-semibold"
                        >
                            Done
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function Sections() {
    const dispatch = useDispatch();
    const sections = useSelector(selectFilteredSections);
    const { statusFilter, sections: allSections, loading, pagination } = useSelector(state => state.sections);
    const allProperties = useSelector(state => state.products.list);

    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('add');
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [selectedSection, setSelectedSection] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        dispatch(fetchProducts({ limit: 1000, status: 'verified' }));
    }, [dispatch]);

    // Reset page when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter]);

    // Dynamic Fetching based on filters and pagination
    useEffect(() => {
        const timer = setTimeout(() => {
            const params = {
                search: search,
                isActive: statusFilter === 'All' ? undefined : (statusFilter === 'Active'),
                page: currentPage,
                limit: 10
            };
            dispatch(fetchSections(params));
        }, 500); // Debounce search for 500ms

        return () => clearTimeout(timer);
    }, [dispatch, search, statusFilter, currentPage]);

    const counts = {
        all: allSections.length,
        active: allSections.filter(s => s.isActive).length,
        inactive: allSections.filter(s => !s.isActive).length,
    };

    const filtered = sections;

    const openAdd = () => {
        setModalMode('add');
        setFormData(EMPTY_FORM);
        setIsModalOpen(true);
    };

    const handleEdit = (section) => {
        setModalMode('edit');
        setFormData({
            id: section._id,
            name: section.name,
            subtitle: section.subtitle || '',
            priority: section.priority || 0,
            VisibleScreen: section.VisibleScreen || 'home',
            isActive: section.isActive,
            properties: Array.isArray(section.properties)
                ? section.properties.map(p => typeof p === 'object' ? (p._id || p.id) : p)
                : []
        });
        setIsModalOpen(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            if (modalMode === 'add') {
                await dispatch(createSection(formData)).unwrap();
            } else {
                await dispatch(updateSection({ id: formData.id, sectionData: formData })).unwrap();
            }
            const params = {
                search: search,
                isActive: statusFilter === 'All' ? undefined : (statusFilter === 'Active'),
                page: currentPage,
                limit: 10
            };
            dispatch(fetchSections(params));
            setIsModalOpen(false);
        } catch (err) {
            console.error('Failed to save section:', err);
        } finally {
            setIsSaving(false);
        }
    };

    const openDelete = (section) => {
        setSelectedSection(section);
        setIsDeleteOpen(true);
    };

    const handleDelete = async () => {
        try {
            await dispatch(deleteSection(selectedSection?._id)).unwrap();
            setIsDeleteOpen(false);
        } catch (err) {
            console.error('Failed to delete section:', err);
        }
    };

    const handleToggleStatus = async (section) => {
        try {
            await dispatch(updateSection({
                id: section._id,
                sectionData: { isActive: !section.isActive }
            })).unwrap();
        } catch (err) {
            console.error('Failed to toggle status:', err);
        }
    };

    const columns = [
        {
            header: 'Section Details',
            cell: (row) => (
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-md bg-primary/5 flex items-center justify-center flex-shrink-0">
                        <LayoutList size={14} className="text-primary" />
                    </div>
                    <div>
                        <span className="font-bold text-slate-900 text-md leading-tight block">{row.name}</span>
                        <span className="text-md text-slate-400 font-medium truncate max-w-[200px] block mt-0.5">{row.subtitle}</span>
                    </div>
                </div>
            )
        },
        {
            header: 'Priority',
            className: 'hidden md:table-cell',
            cell: (row) => <span className="text-md font-bold text-slate-600">Level {row.priority}</span>
        },
        {
            header: 'Items',
            className: 'hidden lg:table-cell',
            cell: (section) => (
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                        <div className="flex -space-x-2">
                            {section.properties?.slice(0, 3).map((p, i) => (
                                <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center overflow-hidden">
                                    {p.media?.poster ? <img src={p.media.poster} className="w-full h-full object-cover" /> : <Building2 size={10} className="text-slate-300" />}
                                </div>
                            ))}
                            {section.properties?.length > 3 && (
                                <div className="w-6 h-6 rounded-full border-2 border-white bg-primary text-white text-md font-bold flex items-center justify-center">
                                    +{section.properties.length - 3}
                                </div>
                            )}
                        </div>
                        <span className="text-md font-semibold text-slate-500 uppercase tracking-widest">
                            {section.properties?.length || 0} Assets
                        </span>
                    </div>
                    <p className="text-md font-medium text-slate-500 truncate max-w-[180px]">
                        {section.properties?.map(p => p.projectName || p.title).filter(Boolean).join(', ') || 'No properties selected'}
                    </p>
                </div>
            )
        },
        // {
        //     header: 'Target Screen',
        //     className: 'hidden sm:table-cell',
        //     cell: (row) => <span className="text-md font-bold text-slate-400 uppercase tracking-widest">{row.VisibleScreen}</span>
        // },
        {
            header: 'Status',
            className: 'text-center',
            cell: (row) => (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        handleToggleStatus(row);
                    }}
                    className={`${TABLE_BADGE} transition-all ${row.isActive
                        ? 'text-emerald-700 bg-emerald-50'
                        : 'text-slate-500 bg-slate-100/80'
                        }`}
                >
                    {row.isActive ? 'Active' : 'Inactive'}
                </button>
            )
        },
        {
            header: 'Actions',
            className: 'text-right',
            cell: (row) => (
                <div className="flex items-center justify-end gap-2">
                    <button
                        onClick={(e) => { e.stopPropagation(); handleEdit(row); }}
                        className="p-2.5 rounded-xl btn-action-edit transition-all duration-300 shadow-sm hover:shadow-md"
                    >
                        <Edit2 size={14} />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); openDelete(row); }}
                        className="p-2.5 rounded-xl btn-action-reject transition-all duration-300 shadow-sm hover:shadow-md"
                    >
                        <Trash2 size={14} />
                    </button>
                </div>
            )
        }
    ];

    const totalCount = pagination?.total ?? 0;

    return (
        <div className="space-y-6 pb-20">
            {/* Header */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="h-1 bg-gradient-to-r from-primary via-[#034432] to-[#C5A880]" />
                <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Content management</p>
                        <h1 className="text-xl font-bold text-slate-900">Content sections</h1>
                        <p className="mt-1 text-md font-medium text-slate-500">
                            Manage home screen sections and featured property collections
                            {totalCount > 0 && (
                                <span className="ml-1 font-semibold text-primary">· {totalCount.toLocaleString()} total</span>
                            )}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openAdd}
                        className={`${apBtnAction} shrink-0`}
                    >
                        <Plus size={16} />
                        Create section
                    </button>
                </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <KpiTile label="Total sections" value={counts.all} themeKey="total" />
                <KpiTile label="Active" value={counts.active} themeKey="active" />
                <KpiTile label="Inactive" value={counts.inactive} themeKey="inactive" />
            </div>

            {/* Table panel */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-5 py-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-md flex-1">
                            <label className="mb-2 block text-md font-semibold text-slate-500">Search sections</label>
                            <div className="relative">
                                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search by section name…"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-md outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                                />
                            </div>
                        </div>

                        <div className="w-40">
                            <Select
                                label="Status"
                                value={statusFilter}
                                onChange={e => dispatch(setStatusFilter(e.target.value))}
                                options={STATUS_OPTIONS}
                                placeholder={null}
                                className={selectFieldClass}
                                labelClassName={selectLabelClass}
                            />
                        </div>
                    </div>
                </div>

                <DataTable
                    columns={columns}
                    data={filtered}
                    loading={loading}
                    emptyIcon={LayoutList}
                    emptyMessage="No sections found"
                />

                {totalCount > 0 && (
                    <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4">
                        <Pagination
                            currentPage={pagination.page}
                            totalPages={pagination.pages}
                            totalItems={totalCount}
                            pageSize={pagination.limit}
                            onPageChange={(p) => setCurrentPage(p)}
                        />
                    </div>
                )}
            </div>

            {/* Add / Edit Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalMode === 'add' ? 'Create New Section' : 'Edit Section'} size="lg">
                <form onSubmit={handleSave} className="space-y-6">
                    <div className="space-y-5">
                        {/* Row 1: Name & Subtitle */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-1.5">
                                <label className={FORM_LABEL}>Section name</label>
                                <input
                                    type="text"
                                    required
                                    className={FORM_INPUT}
                                    placeholder="e.g. Featured Properties"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className={FORM_LABEL}>Subtitle / description</label>
                                <input
                                    type="text"
                                    className={FORM_INPUT}
                                    placeholder="Brief description for this section"
                                    value={formData.subtitle}
                                    onChange={e => setFormData({ ...formData, subtitle: e.target.value })}
                                />
                            </div>
                        </div>

                        {/* Row 2: Priority & Screen */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-1.5">
                                <label className={FORM_LABEL}>Display priority</label>
                                <div className="relative group">
                                    <ListOrdered className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={16} />
                                    <input
                                        type="number"
                                        className={`${FORM_INPUT} pl-10`}
                                        value={formData.priority}
                                        onChange={e => setFormData({ ...formData, priority: parseInt(e.target.value) || 0 })}
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className={FORM_LABEL}>Visible screen</label>
                                <div className="relative group">
                                    <Monitor className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={16} />
                                    <select
                                        className={`${FORM_INPUT} pl-10 pr-10 appearance-none`}
                                        value={formData.VisibleScreen}
                                        onChange={e => setFormData({ ...formData, VisibleScreen: e.target.value })}
                                    >
                                        <option value="home">Home page feed</option>
                                        {/* <option value="products">Property listings page</option> */}
                                    </select>
                                    <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                                </div>
                            </div>
                        </div>

                        {/* Row 3: Status */}
                        <div className="space-y-2">
                            <label className={FORM_LABEL}>Publication status</label>
                            <div className="flex bg-slate-100 p-1 rounded-lg w-fit border border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, isActive: true })}
                                    className={`px-5 py-2 rounded-md text-md font-semibold transition-all ${formData.isActive ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    Active
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, isActive: false })}
                                    className={`px-5 py-2 rounded-md text-md font-semibold transition-all ${!formData.isActive ? 'bg-white text-slate-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    Inactive
                                </button>
                            </div>
                        </div>

                        {/* Row 4: Property Selection */}
                        <div className="pt-5 border-t border-slate-100">
                            <div className="flex items-start justify-between gap-3 mb-4">
                                <div>
                                    <label className={FORM_LABEL}>Properties in this section</label>
                                    <p className={`${FORM_HINT} mt-1`}>Choose verified listings to show in this section</p>
                                </div>
                                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-primary/5 rounded-full border border-primary/10 shrink-0">
                                    <Building2 size={12} className="text-primary" />
                                    <span className="text-md font-semibold text-primary tabular-nums">
                                        {formData.properties.length}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <PropertyMultiSelect
                                    allProperties={allProperties}
                                    selected={formData.properties}
                                    onChange={(ids) => setFormData({ ...formData, properties: ids })}
                                />

                                {formData.properties.length > 0 && (
                                    <div className="bg-slate-50 rounded-lg border border-slate-100 p-3">
                                        <div className="flex items-center justify-between px-1 mb-3">
                                            <span className="text-md font-semibold text-slate-600">
                                                Selected ({formData.properties.length})
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setFormData({ ...formData, properties: [] })}
                                                className="text-md font-semibold text-rose-600 hover:text-rose-700 transition-colors"
                                            >
                                                Clear all
                                            </button>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[280px] overflow-y-auto custom-scrollbar pr-1">
                                            {allProperties.filter(p => formData.properties.includes(p._id || p.id)).map(p => (
                                                <div key={p._id || p.id} className="flex items-center gap-3 p-2 bg-white border border-slate-100 rounded-lg group hover:border-primary/30 transition-all">
                                                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-50 flex-shrink-0 border border-slate-100">
                                                        {p.media?.poster || p.coverPhoto ? <img src={p.media?.poster || p.coverPhoto} alt="" className="w-full h-full object-cover" /> : <Building2 size={16} className="m-auto text-slate-200" />}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-md font-semibold text-slate-800 truncate">{p.projectName || p.title}</p>
                                                        <p className="text-md font-medium text-slate-500 truncate mt-0.5">{p.address?.addressLine2 || p.city || '—'}</p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => setFormData(prev => ({ ...prev, properties: prev.properties.filter(id => id !== (p._id || p.id)) }))}
                                                        className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-500 transition-all"
                                                        aria-label="Remove property"
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className={apBtnSecondary}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving || !formData.name}
                            className={`${apBtnAction} min-w-[140px] font-semibold disabled:opacity-50`}
                        >
                            {isSaving ? <Loader2 size={14} className="animate-spin" /> : (modalMode === 'add' ? 'Create section' : 'Save changes')}
                        </button>
                    </div>
                </form>
            </Modal>


            <DeleteModel
                isOpen={isDeleteOpen}
                onClose={() => setIsDeleteOpen(false)}
                onConfirm={handleDelete}
                itemType="Section"
                title="Remove Section"
                itemName={selectedSection?.name}
            />
        </div>
    );
}
