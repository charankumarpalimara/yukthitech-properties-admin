import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import {
  Plus, Search, Edit2, Trash2, MapPin,
  Image as ImageIcon, Loader2, X, Globe, Eye, CheckCircle, XCircle
} from 'lucide-react';
import Switch from "react-switch";
import Modal from '../components/ui/Modal';
import DeleteModel from '../components/model/DeleteModel';
import DataTable from '../components/ui/DataTable';
import TableBadge from '../components/ui/TableBadge';
import Pagination from '../components/ui/Pagination';
import {
  fetchCities,
  addCity,
  updateCity,
  deleteCity,
  toggleCityStatus,
  setStatusFilter,
  setSearchQuery,
  setPage
} from '../redux/slices/citySlice';

const Cities = () => {
  const dispatch = useDispatch();
  const {
    cities,
    statusFilter,
    searchQuery,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    counts,
    loading,
    error
  } = useSelector((state) => state.cities);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add', 'edit', 'view'
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState(null);

  const [formData, setFormData] = useState({
    id: null,
    name: '',
    image: '',
    description: '',
    isActive: true
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [imageUploadMethod, setImageUploadMethod] = useState('url');

  // Unified fetch effect for pagination, search, and status
  useEffect(() => {
    dispatch(fetchCities({
      page: currentPage,
      limit: pageSize,
      search: searchQuery,
      status: statusFilter === 'All' ? '' : statusFilter
    }));
  }, [dispatch, currentPage, searchQuery, statusFilter, pageSize]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
    setFormData(prev => ({ ...prev, image: '' }));
  };

  const openAddModal = () => {
    setModalMode('add');
    setFormData({ id: null, name: '', image: '', description: '', isActive: true });
    setSelectedFile(null);
    setImageUploadMethod('url');
    setIsModalOpen(true);
  };

  const openEditModal = (city, mode = 'edit') => {
    setModalMode(mode);
    setFormData({
      id: city._id,
      name: city.name,
      image: city.image || '',
      description: city.description || '',
      isActive: city.isActive
    });
    setSelectedFile(null);
    setImageUploadMethod('url');
    setIsModalOpen(true);
  };

  const openDeleteModal = (city) => {
    setSelectedCity(city);
    setIsDeleteModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (modalMode === 'view') return;

    const data = new FormData();
    data.append('name', formData.name);
    data.append('description', formData.description);
    data.append('isActive', formData.isActive);

    if (selectedFile) {
      data.append('image', selectedFile);
    } else if (formData.image) {
      data.append('image', formData.image);
    }

    try {
      if (modalMode === 'edit') {
        await dispatch(updateCity({ id: formData.id, formData: data })).unwrap();
        toast.success('City updated successfully');
      } else {
        await dispatch(addCity(data)).unwrap();
        toast.success('City added successfully');
      }
      fetchCities();
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err || 'Failed to save city');
    }
  };

  const confirmDelete = async () => {
    try {
      await dispatch(deleteCity(selectedCity._id)).unwrap();
      toast.success('City deleted successfully');
      setIsDeleteModalOpen(false);
    } catch (err) {
      toast.error(err || 'Failed to delete city');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await dispatch(toggleCityStatus(id)).unwrap();
      toast.success('Status updated');
    } catch (err) {
      toast.error(err || 'Failed to update status');
    }
  };

  const columns = [
    {
      header: 'City',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm">
            {row.image ? (
              <img src={row.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="City" />
            ) : (
              <MapPin size={18} className="text-slate-300" />
            )}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-800 leading-none text-md truncate group-hover:text-primary transition-colors">{row.name}</p>
            {/* <p className="text-md text-slate-400 mt-1.5 font-bold tracking-widest uppercase flex items-center gap-1.5">
              <span className="text-primary font-bold">#{row._id.slice(-4).toUpperCase()}</span>
            </p> */}
          </div>
        </div>
      )
    },
    {
      header: 'Status',
      className: 'text-center',
      cell: (row) => (
        <TableBadge variant="status">{row.isActive ? 'Active' : 'Inactive'}</TableBadge>
      )
    },
    {
      header: 'Switch',
      className: 'text-center',
      cell: (row) => (
        <div className="flex justify-center">
          <Switch
            checked={row.isActive}
            onChange={() => handleToggleStatus(row._id)}
            onColor="#023526"
            offColor="#64748b"
            handleDiameter={16}
            uncheckedIcon={false}
            checkedIcon={false}
            height={20}
            width={38}
          />
        </div>
      )
    },
    {
      header: 'Operations',
      className: 'text-right',
      cell: (row) => (
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => openEditModal(row, 'view')}
            className="p-2 rounded-xl btn-action-view shadow-sm transition-all"
            title="View Details"
          >
            <Eye size={14} />
          </button>
          <button
            onClick={() => openEditModal(row, 'edit')}
            className="p-2 rounded-xl btn-action-edit shadow-sm transition-all"
            title="Edit City"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={() => openDeleteModal(row)}
            className="p-2 rounded-xl btn-action-reject shadow-sm transition-all"
            title="Delete City"
          >
            <Trash2 size={14} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 font-['Inter',sans-serif]">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white px-6 py-4 rounded-lg border border-slate-200 shadow-sm gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 leading-none">City Management</h2>
          <p className="text-md text-slate-500 mt-1.5 font-medium">Global city listings management for property distribution</p>
        </div>
        <button
          onClick={openAddModal}
          className="btn-page-action gap-2 font-bold active:scale-95"
        >
          <Plus size={16} className="text-white" />
          Add New City
        </button>
      </div>

      {/* KPI Metrics */}
      <div className="flex flex-wrap justify-center gap-6">
        {[
          { label: 'Total Cities', value: counts?.total || 0, icon: Globe, color: 'text-blue-500', bg: 'bg-blue-50' },
          { label: 'Active Cities', value: counts?.active || 0, icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { label: 'Inactive Cities', value: counts?.inactive || 0, icon: XCircle, color: 'text-rose-500', bg: 'bg-rose-50' },
        ].map(s => (
          <div key={s.label} className="flex-1 min-w-[240px] bg-white rounded-lg p-5 border border-slate-200 shadow-sm hover:border-primary/30 transition-all cursor-pointer flex items-center gap-4 group">
            <div className={`w-12 h-12 rounded-xl ${s.bg} border border-slate-100 flex items-center justify-center transition-transform group-hover:scale-110 shrink-0`}>
              <s.icon size={20} className={s.color} />
            </div>
            <div>
              <p className="text-md font-semibold text-slate-500 mb-1">{s.label}</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums leading-none">{s.value.toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Table Area */}
      <div className="bg-white rounded-md border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-slate-50/30 px-6 py-5 border-b border-slate-100 flex justify-between flex-wrap gap-6 items-end">
          <div className="flex-1 max-w-[400px]">
            <label className="text-md font-semibold text-slate-500 mb-2.5 block ml-1">Search Cities</label>
            <div className="relative group">
              <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors duration-300" />
              <input
                className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-md font-medium text-slate-700 outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary/20 transition-all duration-300 placeholder:text-slate-400 shadow-sm"
                placeholder="Search by city name..."
                value={searchQuery}
                onChange={e => dispatch(setSearchQuery(e.target.value))}
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
              {['All', 'Active', 'Inactive'].map(status => (
                <button
                  key={status}
                  onClick={() => dispatch(setStatusFilter(status))}
                  className={`px-6 py-2 text-md font-bold uppercase tracking-wider rounded-lg transition-all ${statusFilter === status
                    ? 'bg-primary text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-600'
                    }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={cities}
          loading={loading}
          emptyIcon={MapPin}
          emptyMessage="No matching cities discovered"
        />

        {/* Pagination Area */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={(p) => dispatch(setPage(p))}
          />
        </div>
      </div>

      {/* Modals */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'add' ? 'Create City' : modalMode === 'view' ? 'City Details' : 'Update City'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-md font-bold text-slate-400 uppercase tracking-widest ml-1">City Name</label>
            <input
              readOnly={modalMode === 'view'}
              required
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter city name..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-primary text-md font-bold transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-md font-bold text-slate-400 uppercase tracking-widest ml-1">City Image</label>
            {modalMode !== 'view' && (
              <div className="flex items-center gap-4 mb-3">
                {['url', 'file'].map(method => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setImageUploadMethod(method)}
                    className={`px-4 py-1.5 text-md font-bold uppercase tracking-wider rounded-md transition-all ${imageUploadMethod === method ? 'bg-primary text-white shadow-md' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                  >
                    {method === 'url' ? 'Image URL' : 'Upload File'}
                  </button>
                ))}
              </div>
            )}

            {imageUploadMethod === 'url' ? (
              <div className="space-y-3">
                <input
                  readOnly={modalMode === 'view'}
                  type="text"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  placeholder="Paste image URL here..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-primary text-md font-medium transition-all"
                />
                {formData.image && (
                  <div className="relative w-full h-32 rounded-xl overflow-hidden border border-slate-100 shadow-inner bg-slate-50">
                    <img src={formData.image} alt="Preview" className="w-full h-full object-cover" onError={(e) => e.target.style.display = 'none'} />
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="relative">
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    accept="image/*"
                  />
                  <div className={`w-full py-6 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-2 transition-all ${selectedFile ? 'border-primary bg-primary/5' : 'border-slate-200 bg-slate-50'}`}>
                    <ImageIcon className={selectedFile ? 'text-primary' : 'text-slate-400'} size={24} />
                    <span className="text-md font-bold text-slate-500 uppercase tracking-wider">
                      {selectedFile ? selectedFile.name : 'Click to upload image'}
                    </span>
                  </div>
                </div>
                {selectedFile && (
                  <div className="relative w-full h-32 rounded-xl overflow-hidden border border-slate-100 shadow-inner bg-slate-50">
                    <img src={URL.createObjectURL(selectedFile)} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
                {!selectedFile && modalMode === 'edit' && formData.image && (
                  <div className="relative w-full h-32 rounded-xl overflow-hidden border border-slate-100 shadow-inner bg-slate-50">
                    <img src={formData.image} alt="Current" className="w-full h-full object-cover" />
                    <div className="absolute top-2 right-2 bg-black/50 text-white text-md px-2 py-1 rounded-md font-bold uppercase tracking-widest">Current Image</div>
                  </div>
                )}
              </div>
            )}
          </div>

          {modalMode !== 'view' && (
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex-1 py-3.5 rounded-xl text-md font-bold uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-page-action flex-1 font-bold uppercase tracking-widest disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>{modalMode === 'add' ? 'Creating...' : 'Saving...'}</span>
                  </>
                ) : (
                  modalMode === 'add' ? 'Create City' : 'Save Changes'
                )}
              </button>
            </div>
          )}
        </form>
      </Modal>

      <DeleteModel
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        loading={loading}
        title="Delete City"
        itemName={selectedCity?.name}
      />
    </div>
  );
};

export default Cities;
