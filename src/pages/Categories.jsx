import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { selectFilteredCategories, setStatusFilter, addCategory, updateCategory, deleteCategory, fetchCategories } from '../redux/slices/categorySlice';
import { Plus, Edit2, Trash2, Eye, LayoutGrid, CheckCircle, XCircle } from 'lucide-react';
import Switch from 'react-switch';
import toast from 'react-hot-toast';
import Select from '../components/ui/Select';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import DeleteModel from '../components/model/DeleteModel';
import { apBtnAction, apBtnSecondary } from '../adminPanelTw';

const STATUS_OPTIONS = ['All', 'Active', 'Inactive'];

const selectFieldClass =
  '!bg-white !border-slate-200 hover:!border-slate-300 !rounded-xl focus:!ring-4 focus:!ring-primary/5 focus:!border-primary/20 transition-all !py-2.5 !text-md !font-medium !shadow-sm cursor-pointer';

const selectLabelClass = '!font-semibold !text-slate-500';

const FORM_INPUT =
  'w-full rounded-xl border border-slate-200 px-4 py-2.5 text-md font-medium text-slate-800 outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20';

const KPI_THEME = {
  total: { icon: LayoutGrid, style: 'bg-[#F0F7F4] text-primary ring-primary/15' },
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

export default function Categories() {
  const categories = useSelector(selectFilteredCategories);
  const { statusFilter, counts } = useSelector(state => state.categories);
  const dispatch = useDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [formData, setFormData] = useState({ id: null, name: '', slug: '', description: '', image: '', status: 'Active' });
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [imageUploadMethod, setImageUploadMethod] = useState('url'); // 'url' or 'file'
  const [selectedFile, setSelectedFile] = useState(null);

  const openAddModal = () => {
    setModalMode('add');
    setFormData({ id: null, name: '', slug: '', description: '', image: '', status: 'Active' });
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  const openEditModal = (category, type) => {
    setModalMode(type);
    setFormData({
      ...category,
      status: category.isActive ? 'Active' : 'Inactive'
    });
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  const openDeleteModal = (category) => {
    setSelectedCategory(category);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = (id) => {
    toast.promise(
      dispatch(deleteCategory(id)).unwrap(),
      {
        loading: 'Deleting category...',
        success: 'Category deleted successfully!',
        error: (err) => err || 'Failed to delete category',
      }
    ).then(() => setIsDeleteModalOpen(false));
  };

  const handleSave = (e) => {
    e.preventDefault();

    if (!formData.image && !selectedFile) {
      return toast.error('Category image is mandatory');
    }

    const isActive = formData.status === 'Active';
    const slug = formData.slug || formData.name.toLowerCase().replace(/\s+/g, '-');

    let payload;

    if (imageUploadMethod === 'file' && selectedFile) {
      payload = new FormData();
      if (formData._id || formData.id) payload.append('_id', formData._id || formData.id);
      payload.append('name', formData.name);
      payload.append('slug', slug);
      payload.append('description', formData.description || '');
      payload.append('isActive', isActive);
      payload.append('image', selectedFile);
    } else {
      payload = {
        ...formData,
        slug,
        isActive
      };
    }

    if (modalMode === 'add') {
      toast.promise(
        dispatch(addCategory(payload)).unwrap(),
        {
          loading: 'Adding category...',
          success: 'Category added successfully!',
          error: (err) => err || 'Failed to add category',
        }
      ).then(() => setIsModalOpen(false));
    } else {
      toast.promise(
        dispatch(updateCategory(payload)).unwrap(),
        {
          loading: 'Updating category...',
          success: 'Category updated successfully!',
          error: (err) => err || 'Failed to update category',
        }
      ).then(() => setIsModalOpen(false));
    }
  };

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);


  const toggleStatus = (id) => {
    const category = categories.find(c => (c._id || c.id) === id);
    if (!category) return;
    const newIsActive = !(category.isActive ?? (category.status === 'Active'));

    toast.promise(
      dispatch(updateCategory({ ...category, isActive: newIsActive, status: newIsActive ? 'Active' : 'Inactive' })).unwrap(),
      {
        loading: 'Updating status...',
        success: `Category marked as ${newIsActive ? 'Active' : 'Inactive'}`,
        error: 'Failed to update status',
      }
    );
  };

  const totalCount = counts?.total ?? categories.length;

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="h-1 bg-gradient-to-r from-primary via-[#034432] to-[#C5A880]" />
        <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Property taxonomy</p>
            <h1 className="text-xl font-bold text-slate-900">Categories</h1>
            <p className="mt-1 text-md font-medium text-slate-500">
              Manage property categories and listing types
              {totalCount > 0 && (
                <span className="ml-1 font-semibold text-primary">· {totalCount} total</span>
              )}
            </p>
          </div>
          <button type="button" onClick={openAddModal} className={`${apBtnAction} shrink-0`}>
            <Plus size={16} />
            Add category
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiTile label="Total categories" value={counts?.total ?? 0} themeKey="total" />
        <KpiTile label="Active" value={counts?.active ?? 0} themeKey="active" />
        <KpiTile label="Inactive" value={counts?.inactive ?? 0} themeKey="inactive" />
      </div>

      {/* Filter + grid panel */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-md font-bold text-slate-800">Category library</p>
            <p className="text-md font-medium text-slate-500">
              {categories.length} shown{statusFilter !== 'All' ? ` · ${statusFilter}` : ''}
            </p>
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

        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {categories.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-16 text-center">
            <LayoutGrid size={32} className="mb-3 text-slate-300" />
            <p className="font-semibold text-slate-600">No categories found</p>
            <p className="mt-1 text-md text-slate-500">Try a different status filter or add a new category</p>
            <button type="button" onClick={openAddModal} className={`${apBtnAction} mt-4`}>
              <Plus size={16} />
              Add category
            </button>
          </div>
        ) : (
          categories.map((category) => {
            const catId = category._id || category.id;
            const isActive = category.isActive ?? (category.status === 'Active');
            const displayStatus = isActive ? 'Active' : 'Inactive';
            return (
              <article
                key={catId}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all hover:border-primary/25 hover:shadow-md"
              >
                <div className="relative h-44 overflow-hidden bg-slate-100">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent" />
                  <div className="absolute left-3 right-3 top-3 flex items-center justify-between">
                    <span className={`rounded-lg px-2.5 py-1 text-xs font-bold uppercase tracking-wider ${
                      isActive
                        ? 'bg-emerald-500/90 text-white'
                        : 'bg-slate-600/80 text-slate-200'
                    }`}>
                      {displayStatus}
                    </span>
                    <Switch
                      checked={isActive}
                      onChange={() => toggleStatus(catId)}
                      onColor="#023526"
                      offColor="#64748b"
                      handleDiameter={16}
                      uncheckedIcon={false}
                      checkedIcon={false}
                      height={20}
                      width={38}
                    />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h2 className="text-lg font-bold text-slate-900 group-hover:text-primary">{category.name}</h2>
                  <p className="mt-1 line-clamp-2 flex-1 text-md font-medium text-slate-500">
                    {category.description || 'No description'}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      className="group/btn flex items-center gap-2 transition-all"
                      title="View details"
                      onClick={() => openEditModal(category, 'View')}
                    >
                      <div className="rounded-xl p-2 shadow-sm btn-action-view">
                        <Eye size={14} />
                      </div>
                      <span className="text-md font-semibold text-slate-600">View</span>
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(category, 'Edit')}
                        className="rounded-xl p-2.5 shadow-sm btn-action-edit transition-all"
                        title="Edit category"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => openDeleteModal(category)}
                        className="rounded-xl p-2.5 shadow-sm btn-action-reject transition-all"
                        title="Delete category"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        )}
        </div>
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'add' ? 'Create Category' : modalMode === 'View' ? 'Category Details' : 'Update Category'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-md font-semibold text-slate-500">Category name</label>
              {modalMode === 'View' ? (
                <p className="px-1 text-md font-bold text-slate-900">{formData.name}</p>
              ) : (
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value.replace(/[0-9]/g, '') })}
                  className={FORM_INPUT}
                  placeholder="e.g. Penthouse"
                />
              )}
            </div>

            <div>
              <label className="text-md font-semibold text-slate-500 mb-2 block">Status</label>
              {modalMode === 'View' ? (
                <Badge variant={formData.status === 'Active' ? 'green' : 'slate'} className="mt-1">
                  {formData.status}
                </Badge>
              ) : (
                <Select
                  value={formData.status}
                  onChange={e => setFormData({ ...formData, status: e.target.value })}
                  options={['Active', 'Inactive']}
                  placeholder={null}
                  className={selectFieldClass}
                />
              )}
            </div>
          </div>
          {/* <div>
            <label className="text-md font-semibold text-slate-500 mb-2 block">Description</label>
            {modalMode === 'View' ? (
              <p className="text-md text-slate-600 leading-relaxed px-1">
                {formData.description}
              </p>
            ) : (
              <textarea
                required
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2.5 text-md border border-slate-200 rounded-md focus:border-primary outline-none transition-all resize-none min-h-[100px]"
                placeholder="Brief description of this category..."
              />
            )}
          </div> */}

          {/* Image Upload Selector - Only show for Add/Edit */}
          {modalMode !== 'View' ? (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-md font-semibold text-slate-500 block">Thumbnail Source <span className="text-rose-500">*</span></label>
                <div className="inline-flex gap-1 rounded-xl border border-slate-200 bg-slate-50/80 p-1">
                  <button type="button" onClick={() => setImageUploadMethod('url')} className={`rounded-lg px-3 py-1.5 text-md font-semibold transition-all ${imageUploadMethod === 'url' ? 'bg-white text-primary shadow-sm' : 'text-slate-500'}`}>Link</button>
                  <button type="button" onClick={() => setImageUploadMethod('file')} className={`rounded-lg px-3 py-1.5 text-md font-semibold transition-all ${imageUploadMethod === 'file' ? 'bg-white text-primary shadow-sm' : 'text-slate-500'}`}>Upload</button>
                </div>
              </div>
              {imageUploadMethod === 'url' ? (
                <input
                  type="url"
                  required
                  value={formData.image}
                  onChange={e => setFormData({ ...formData, image: e.target.value })}
                  className={FORM_INPUT}
                  placeholder="https://..."
                />
              ) : (
                <div className="flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-200 border-dashed rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-all">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Plus className="w-8 h-8 text-slate-300 mb-2" />
                      <p className="text-md font-semibold text-slate-500">Click to upload image</p>
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      required={modalMode === 'add'}
                      onChange={e => {
                        if (e.target.files[0]) {
                          setSelectedFile(e.target.files[0]);
                          setFormData({ ...formData, image: URL.createObjectURL(e.target.files[0]) });
                        }
                      }}
                    />
                  </label>
                </div>
              )}
              {/* Image Preview */}
              {formData.image && (
                <div className="mt-4 flex items-center gap-4 p-3 bg-slate-50 border border-slate-100 rounded-lg">
                  <img src={formData.image} alt="Preview" className="h-14 w-20 object-cover rounded-md border border-slate-200 shadow-sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-md font-bold text-slate-700 uppercase tracking-wider truncate">Image Preview</p>
                    <button type="button" onClick={() => { setFormData({ ...formData, image: '' }); setSelectedFile(null); }} className="text-md font-bold text-rose-500 uppercase tracking-wider hover:underline mt-1">Remove</button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-md font-semibold text-slate-500 block">Category Image</label>
              <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 group shadow-sm">
                <img src={formData.image} alt={formData.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-6">
            <button type="button" onClick={() => setIsModalOpen(false)} className={apBtnSecondary}>
              {modalMode === 'View' ? 'Close' : 'Cancel'}
            </button>
            {modalMode !== 'View' && (
              <button type="submit" className={`${apBtnAction} font-semibold`}>
                {modalMode === 'add' ? 'Create category' : 'Save changes'}
              </button>
            )}
          </div>
        </form>
      </Modal>

      <DeleteModel
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => handleDelete(selectedCategory?._id)}
        itemType="Category"
        title="Remove Category"
        itemName={selectedCategory?.name}
      />
    </div>
  );
}

