import React, { useEffect, useState, useMemo } from 'react';
import {
  Plus, Search, Edit2, Trash2, Image as ImageIcon, ExternalLink,
  Link2, Building2, Monitor, Smartphone, ListOrdered, Loader2,
  KeyRound,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import Pagination from '../components/ui/Pagination';
import SearchableSelect from '../components/ui/SearchableSelect';
import Select from '../components/ui/Select';
import DeleteModel from '../components/model/DeleteModel';
import { TABLE_BADGE } from '../components/ui/tableBadges';
import { apBtnAction, apBtnSecondary } from '../adminPanelTw';
import {
  fetchBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  setSearchQuery,
  setStatusFilter,
  setCurrentPage,
} from '../redux/slices/bannerSlice';
import { fetchProducts } from '../redux/slices/productsSlice';

const FORM_LABEL = 'block text-md font-semibold text-slate-500';
const FORM_HINT = 'mt-1 text-md font-medium text-slate-400';
const FORM_INPUT =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-sans text-md font-medium text-slate-800 outline-none transition-all placeholder:font-normal placeholder:text-slate-400 focus:border-primary focus:ring-1 focus:ring-primary/20';

const BANNER_POSITIONS = [
  { value: 'hero', label: 'Hero slider' },
  { value: 'home_top', label: 'Home — top strip' },
  { value: 'home_section', label: 'Home — inline section' },
  { value: 'home_bottom', label: 'Home — bottom' },
];

const selectFieldClass =
  '!rounded-xl !border-slate-200 !bg-white hover:!border-slate-300 !py-2.5 !text-md !font-medium !font-sans !shadow-sm focus:!border-primary focus:!ring-1 focus:!ring-primary/20';

const selectLabelClass = '!mb-1.5 !font-semibold !text-slate-500';

const EMPTY_FORM = {
  _id: null,
  name: '',
  key: '',
  position: 'hero',
  linkType: 'property',
  destination: '',
  property: '',
  imageWeb: '',
  imageMobile: '',
  priority: 1,
  isActive: true,
};


const bannerToForm = (banner) => {
  const hasProperty = Boolean(banner?.property);
  const linkType = hasProperty ? 'property' : 'link';
  const isActive = banner.status ? banner.status === 'active' : banner.isActive !== false;
  return {
    _id: banner._id,
    name: banner.name || '',
    key: banner.key || '',
    position: banner.position || 'hero',
    linkType,
    destination: linkType === 'link' ? (banner.destination || '') : '',
    property: hasProperty
      ? (typeof banner.property === 'object' ? banner.property._id : banner.property)
      : '',
    imageWeb: banner.imageWeb || banner.image || '',
    imageMobile: banner.imageMobile || '',
    priority: banner.priority ?? 1,
    isActive,
  };
};

function BannerImageField({ label, hint, value, file, onFileChange, onClear, icon: Icon }) {
  const [filePreview, setFilePreview] = useState('');

  useEffect(() => {
    if (!file) {
      setFilePreview('');
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setFilePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const displaySrc = filePreview || value || '';

  return (
    <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/50 p-4">
      <label className={`${FORM_LABEL} flex items-center gap-2`}>
        {Icon && <Icon size={14} className="text-primary" />}
        {label}
      </label>
      {hint && <p className={FORM_HINT}>{hint}</p>}

      {!displaySrc ? (
        <label className="flex flex-col items-center justify-center py-8 bg-white border-2 border-dashed border-slate-200 rounded-lg cursor-pointer hover:border-primary/40 transition-all">
          <ImageIcon size={24} className="text-slate-300 mb-2" />
          <span className="text-md font-semibold text-slate-500">Upload image</span>
          <span className="text-md text-slate-400 mt-1">PNG, JPG or WEBP</span>
          <input
            type="file"
            className="hidden"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onFileChange(f);
              e.target.value = '';
            }}
          />
        </label>
      ) : (
        <div className="space-y-2">
          <div className="relative aspect-[21/9] rounded-lg overflow-hidden border border-slate-200 bg-white group">
            <img src={displaySrc} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <label className="px-3 py-1.5 bg-white rounded-md text-md font-semibold text-slate-800 cursor-pointer hover:bg-slate-50">
                Change
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onFileChange(f);
                    e.target.value = '';
                  }}
                />
              </label>
              <button
                type="button"
                onClick={onClear}
                className="px-3 py-1.5 bg-white rounded-md text-md font-semibold text-rose-600 hover:bg-rose-50"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Banners() {
  const dispatch = useDispatch();
  const { list: banners, loading, pagination, searchQuery, statusFilter, currentPage } = useSelector(
    (state) => state.banners
  );
  const properties = useSelector((state) => state.products.list);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [webFile, setWebFile] = useState(null);
  const [mobileFile, setMobileFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [bannerToDelete, setBannerToDelete] = useState(null);

  useEffect(() => {
    dispatch(fetchBanners({ page: currentPage, search: searchQuery, status: statusFilter }));
  }, [dispatch, currentPage, searchQuery, statusFilter]);

  useEffect(() => {
    dispatch(fetchProducts({ limit: 1000, status: 'verified' }));
  }, [dispatch]);

  const propertyOptions = useMemo(
    () =>
      (properties || []).map((p) => ({
        value: p._id || p.id,
        label: p.projectName || p.title || 'Untitled property',
      })),
    [properties]
  );

  const sortedBanners = useMemo(() => {
    return [...banners].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  }, [banners]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setWebFile(null);
    setMobileFile(null);
    setIsModalOpen(true);
  };

  const openEdit = (banner) => {
    setForm(bannerToForm(banner));
    setWebFile(null);
    setMobileFile(null);
    setIsModalOpen(true);
  };

  const buildPayload = () => {
    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('key', form.key.trim().toLowerCase().replace(/\s+/g, '_'));
    fd.append('position', form.position);
    fd.append('priority', String(form.priority));
    fd.append('status', form.isActive ? 'active' : 'inactive');

    if (form.linkType === 'link') {
      fd.append('destination', form.destination.trim());
      fd.append('property', '');
    } else {
      fd.append('property', form.property);
      fd.append('destination', '');
    }

    if (webFile) {
      fd.append('imageWeb', webFile);
    } else if (form.imageWeb) {
      fd.append('imageWeb', form.imageWeb);
    }

    if (mobileFile) {
      fd.append('imageMobile', mobileFile);
    } else if (form.imageMobile) {
      fd.append('imageMobile', form.imageMobile);
    }

    return fd;
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) return toast.error('Banner title is required');
    if (!form.key.trim()) return toast.error('Banner key is required');
    if (!form.position) return toast.error('Banner position is required');
    if (!form.imageWeb && !webFile) return toast.error('Website banner image is required');
    if (!form.imageMobile && !mobileFile) return toast.error('Mobile banner image is required');
    if (form.linkType === 'link' && !form.destination.trim()) {
      return toast.error('Destination link is required');
    }
    if (form.linkType === 'property' && !form.property) {
      return toast.error('Please select a property');
    }

    setIsSaving(true);
    const payload = buildPayload();

    try {
      if (form._id) {
        await dispatch(updateBanner({ id: form._id, bannerData: payload })).unwrap();
        toast.success('Banner updated');
      } else {
        await dispatch(createBanner(payload)).unwrap();
        toast.success('Banner created');
      }
      setIsModalOpen(false);
      dispatch(fetchBanners({ page: currentPage, search: searchQuery, status: statusFilter }));
    } catch (err) {
      toast.error(err?.message || 'Failed to save banner');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await dispatch(deleteBanner(id)).unwrap();
      toast.success('Banner deleted');
      setIsDeleteOpen(false);
      setBannerToDelete(null);
    } catch (err) {
      toast.error(err?.message || 'Failed to delete banner');
    }
  };

  const getTargetLabel = (row) => {
    if (row.property) {
      const prop = typeof row.property === 'object' ? row.property : null;
      return prop?.projectName || prop?.title || 'Property';
    }
    if (row.destination) {
      return row.destination.length > 42 ? `${row.destination.slice(0, 42)}…` : row.destination;
    }
    return '—';
  };

  const columns = [
    {
      header: 'Banner',
      cell: (row) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <div className="w-16 h-9 rounded-md overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
            {row.imageWeb || row.image ? (
              <img src={row.imageWeb || row.image} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ImageIcon size={14} className="text-slate-300" />
              </div>
            )}
          </div>
          <div>
            <p className="text-md font-semibold text-slate-900 leading-tight">{row.name}</p>
            <p className="text-md text-slate-500 font-medium mt-0.5">
              {row.property ? 'Property' : 'External link'}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: 'Target',
      className: 'hidden md:table-cell max-w-[220px]',
      cell: (row) => (
        <span className="text-md font-medium text-slate-600 truncate block" title={getTargetLabel(row)}>
          {getTargetLabel(row)}
        </span>
      ),
    },
    {
      header: 'Key',
      className: 'hidden lg:table-cell',
      cell: (row) => (
        <code className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600">
          {row.key || '—'}
        </code>
      ),
    },
    {
      header: 'Position',
      className: 'hidden md:table-cell',
      cell: (row) => (
        <span className="text-md font-medium capitalize text-slate-600">
          {BANNER_POSITIONS.find((p) => p.value === row.position)?.label || row.position || '—'}
        </span>
      ),
    },
    {
      header: 'Priority',
      className: 'hidden sm:table-cell',
      cell: (row) => (
        <span className="text-md font-bold text-slate-700 tabular-nums">
          {row.priority ?? 1}
        </span>
      ),
    },
    {
      header: 'Creatives',
      className: 'hidden lg:table-cell',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <span className={`${TABLE_BADGE} text-slate-600 bg-slate-100/80 gap-1`}>
            <Monitor size={12} /> Web
          </span>
          <span className={`${TABLE_BADGE} text-slate-600 bg-slate-100/80 gap-1`}>
            <Smartphone size={12} /> Mobile
          </span>
        </div>
      ),
    },
    {
      header: 'Status',
      className: 'text-center',
      cell: (row) => (
        <span
          className={`${TABLE_BADGE} ${(row.status === 'active' || (row.status !== 'inactive' && row.isActive !== false)) ? 'text-emerald-700 bg-emerald-50' : 'text-slate-500 bg-slate-100/80'}`}
        >
          {(row.status === 'active' || (row.status !== 'inactive' && row.isActive !== false)) ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      header: 'Actions',
      className: 'text-right',
      cell: (row) => (
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="p-2.5 rounded-xl btn-action-edit transition-all shadow-sm hover:shadow-md"
            title="Edit"
          >
            <Edit2 size={14} />
          </button>
          <button
            type="button"
            onClick={() => {
              setBannerToDelete(row);
              setIsDeleteOpen(true);
            }}
            className="p-2.5 rounded-xl btn-action-reject transition-all shadow-sm hover:shadow-md"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white px-6 py-4 rounded-lg border border-slate-200 shadow-sm gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 leading-none">Admin Banners</h2>
          <p className="text-md text-slate-500 mt-1.5 font-medium">
            Manage homepage promo banners for web and mobile
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn-page-action gap-2 font-bold active:scale-95"
        >
          <Plus size={16} />
          Add Banner
        </button>
      </div>

      <div className="bg-white rounded-md border border-slate-100 shadow-sm overflow-hidden">
        <div className="bg-slate-50/30 px-6 py-5 border-b border-slate-100 flex flex-wrap gap-6 items-end justify-between">
          <div className="flex-1 max-w-[400px]">
            <label className="text-md font-semibold text-slate-500 mb-2 block">Search banners</label>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by title..."
                value={searchQuery}
                onChange={(e) => dispatch(setSearchQuery(e.target.value))}
                className="w-full pl-9 pr-4 py-3 text-md border border-slate-200 rounded-md outline-none focus:border-primary transition-all"
              />
            </div>
          </div>
          <div className="flex items-center bg-slate-100 p-1 rounded-md border border-slate-200">
            {['All', 'Active', 'Inactive'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => dispatch(setStatusFilter(tab))}
                className={`px-4 py-1.5 text-md font-bold uppercase tracking-wider rounded-md transition-all ${
                  statusFilter === tab ? 'bg-white shadow-sm text-primary' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <DataTable
          columns={columns}
          data={sortedBanners}
          loading={loading}
          emptyIcon={ImageIcon}
          emptyMessage="No banners found"
        />

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
          <Pagination
            currentPage={pagination?.page || 1}
            totalPages={pagination?.pages || 1}
            totalItems={pagination?.total || 0}
            pageSize={pagination?.limit || 10}
            onPageChange={(page) => dispatch(setCurrentPage(page))}
          />
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={form._id ? 'Edit banner' : 'Add banner'}
        size="xl"
      >
        <form onSubmit={handleSave} className="space-y-6 font-sans">
          <div className="flex flex-row flex-nowrap items-end gap-4">
            <div className="min-w-0 flex-1 space-y-1.5">
              <label className={FORM_LABEL}>Banner title</label>
              <input
                type="text"
                required
                className={FORM_INPUT}
                placeholder="e.g. Summer property offers"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>

            <div className="w-[140px] shrink-0 space-y-1.5">
              <label className={FORM_LABEL}>Priority</label>
              <div className="relative">
                <ListOrdered size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="number"
                  min={1}
                  max={10}
                  className={`${FORM_INPUT} pl-10`}
                  value={form.priority}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, priority: Math.max(1, parseInt(e.target.value, 10) || 1) }))
                  }
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className={FORM_LABEL}>Banner key</label>
              <div className="relative">
                <KeyRound size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  className={`${FORM_INPUT} pl-10`}
                  placeholder="e.g. hero_promo_1"
                  value={form.key}
                  onChange={(e) => setForm((f) => ({ ...f, key: e.target.value }))}
                />
              </div>
              <p className={FORM_HINT}>Unique identifier used on the website</p>
            </div>

            <Select
              label="Position"
              value={form.position}
              onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
              options={BANNER_POSITIONS}
              className={selectFieldClass}
              labelClassName={selectLabelClass}
              containerClassName="space-y-0"
            />
          </div>

          <div className="flex flex-row flex-nowrap items-end gap-4">
            <div className="shrink-0 space-y-1.5 w-[200px]">
              <label className={FORM_LABEL}>Click action</label>
              <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 h-[46px] items-center">
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, linkType: 'property', destination: '' }))}
                  className={`flex flex-1 h-full items-center justify-center gap-1.5 px-2 rounded-md text-md font-semibold transition-all whitespace-nowrap ${
                    form.linkType === 'property' ? 'bg-white text-primary shadow-sm' : 'text-slate-500'
                  }`}
                >
                  <Building2 size={14} />
                  Property
                </button>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, linkType: 'link', property: '' }))}
                  className={`flex flex-1 h-full items-center justify-center gap-1.5 px-2 rounded-md text-md font-semibold transition-all whitespace-nowrap ${
                    form.linkType === 'link' ? 'bg-white text-primary shadow-sm' : 'text-slate-500'
                  }`}
                >
                  <Link2 size={14} />
                  Link
                </button>
              </div>
            </div>

            <div className="flex-[1.2] min-w-0 space-y-1.5">
              {form.linkType === 'property' ? (
                <SearchableSelect
                  label="Property"
                  value={form.property}
                  onChange={(e) => setForm((f) => ({ ...f, property: e.target.value }))}
                  options={propertyOptions}
                  placeholder="Search property..."
                  labelClassName={FORM_LABEL}
                />
              ) : (
                <>
                  <label className={FORM_LABEL}>Destination URL</label>
                  <div className="relative">
                    <ExternalLink size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="url"
                      className={`${FORM_INPUT} pl-10`}
                      placeholder="https://..."
                      value={form.destination}
                      onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))}
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BannerImageField
              label="Website banner"
              hint="1920×220 recommended"
              icon={Monitor}
              value={form.imageWeb}
              file={webFile}
              onFileChange={(file) => {
                setWebFile(file);
              }}
              onClear={() => {
                setWebFile(null);
                setForm((f) => ({ ...f, imageWeb: '' }));
              }}
            />
            <BannerImageField
              label="Mobile banner"
              hint="750×280 recommended"
              icon={Smartphone}
              value={form.imageMobile}
              file={mobileFile}
              onFileChange={(file) => {
                setMobileFile(file);
              }}
              onClear={() => {
                setMobileFile(null);
                setForm((f) => ({ ...f, imageMobile: '' }));
              }}
            />
          </div>

          {/* <div className="space-y-2">
            <label className={FORM_LABEL}>Status</label>
            <div className="flex bg-slate-100 p-1 rounded-lg w-fit border border-slate-200">
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, isActive: true }))}
                className={`px-5 py-2 rounded-md text-md font-semibold transition-all ${
                  form.isActive ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'
                }`}
              >
                Active
              </button>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, isActive: false }))}
                className={`px-5 py-2 rounded-md text-md font-semibold transition-all ${
                  !form.isActive ? 'bg-white text-slate-700 shadow-sm' : 'text-slate-500'
                }`}
              >
                Inactive
              </button>
            </div>
          </div> */}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className={apBtnSecondary}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className={`${apBtnAction} disabled:opacity-50`}
            >
              {isSaving && <Loader2 size={14} className="animate-spin" />}
              {form._id ? 'Update banner' : 'Create banner'}
            </button>
          </div>
        </form>
      </Modal>

      <DeleteModel
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={() => handleDelete(bannerToDelete?._id)}
        itemType="Banner"
        title="Remove banner"
        itemName={bannerToDelete?.name}
      />
    </div>
  );
}
