import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Eye, MapPin, Building2, Heart, Share2 } from 'lucide-react';
import {
  setSearch, setTypeFilter, setStatusFilter, setCityFilter,
  setPage, setSelectedProperty, resetFilters, selectFilteredProperties,
  fetchProducts
} from '../redux/slices/productsSlice';
import { fetchCategories } from '../redux/slices/categorySlice';
import Pagination from '../components/ui/Pagination';
import DataTable from '../components/ui/DataTable';
import TableBadge from '../components/ui/TableBadge';
import TablePrice from '../components/ui/TablePrice';
import PropertyListShell from '../components/properties/PropertyListShell';
import { toast } from 'react-hot-toast';
import { API_URL } from '../service/api';


const statuses = [
  { label: 'All', value: '' },
  // { label: 'New', value: 'new' },
  { label: 'Processing', value: 'pending' },
  { label: 'Rejected', value: 'rejected' },
  { label: 'Verified', value: 'verified' },
  { label: 'Draft', value: 'draft' },
  { label: 'Inactive', value: 'inactive' },
];
// const cities = [
//   { label: 'All', value: '' },
//   { label: 'Mumbai', value: 'Mumbai' },
//   { label: 'Bangalore', value: 'Bangalore' },
//   { label: 'Delhi NCR', value: 'Delhi NCR' },
//   { label: 'Hyderabad', value: 'Hyderabad' },
//   { label: 'Chennai', value: 'Chennai' },
// ];

export default function Products() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { searchQuery, typeFilter, statusFilter, cityFilter, currentPage, pageSize, loading, totalItems, totalPages, list, counts } = useSelector(s => s.products);
  const { categories } = useSelector(state => state.categories);
  const filtered = useSelector(selectFilteredProperties);

  // Dynamic types from database
  const dynamicTypes = [
    { label: 'All', value: '' },
    ...categories.map(cat => ({ label: cat.name, value: cat._id }))
  ];

  useEffect(() => {
    dispatch(fetchCategories());

    // Reset filters when leaving the page to ensure fresh start next time
    return () => {
      dispatch(resetFilters());
    };
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchProducts({
      page: currentPage,
      limit: pageSize,
      search: searchQuery,
      status: statusFilter,
      propertyType: typeFilter,
      city: cityFilter
    }));
  }, [dispatch, currentPage, searchQuery, statusFilter, typeFilter, cityFilter, pageSize]);

  const handleExport = async () => {
    try {
      toast.loading('Preparing property data...', { id: 'prop-export' });

      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (statusFilter) params.append('status', statusFilter);
      if (typeFilter) params.append('propertyType', typeFilter);
      if (cityFilter) params.append('city', cityFilter);

      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_URL}/properties/export?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `properties_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Properties exported successfully', { id: 'prop-export' });
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export properties', { id: 'prop-export' });
    }
  };



  const columns = [
    {
      header: 'Property',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm">
            {row.media?.poster ? (
              <img src={row.media.poster} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="Prop" />
            ) : (
              <Building2 size={18} className="text-slate-300" />
            )}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-800 leading-none text-md truncate group-hover:text-primary transition-colors">{row.projectName}</p>
            <p className="text-md text-slate-400 mt-1.5 font-medium flex items-center gap-1.5">
              <span className="text-primary font-bold">#{row._id.toString().slice(-4).toUpperCase()}</span>
              {row.specifications?.bhkConfig && <><span className="w-1 h-1 rounded-full bg-slate-200" /> {row.specifications.bhkConfig}</>}
            </p>
          </div>
        </div>
      )
    },
    {
      header: 'Type',
      className: 'hidden md:table-cell',
      cell: (row) => (
        <TableBadge variant="neutral">{row.propertyType?.name}</TableBadge>
      )
    },
    {
      header: 'Location',
      className: 'hidden lg:table-cell',
      cell: (row) => (
        <div className="flex items-center gap-1.5 text-slate-500">
          <MapPin size={12} className="text-slate-300" />
          <span className="text-md font-medium text-slate-600">{row?.address?.city || row?.address?.addressLine1 || 'N/A'}</span>
        </div>
      )
    },
    {
      header: 'Price',
      cell: (row) => <TablePrice>₹{row.financials?.totalPrice?.toLocaleString() || 'N/A'}</TablePrice>
    },
    {
      header: 'Seller',
      className: 'hidden sm:table-cell',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-slate-50 border border-slate-100 text-slate-400 flex items-center justify-center text-md font-black uppercase shadow-sm overflow-hidden">
            {row.userId?.avatar ? (
              <img src={row.userId.avatar} className="w-full h-full object-cover" alt="User" />
            ) : (
              row.userId?.name ? row.userId.name.split(' ').map(n => n[0]).join('') : 'U'
            )}
          </div>
          <div>
            <p className="text-md font-bold text-slate-700 leading-none">{row.userId?.name || 'Unknown'}</p>
            <p className="text-md text-slate-400 mt-1 font-bold truncate max-w-[100px]">{row.userId?.email}</p>
          </div>
        </div>
      )
    },
    {
      header: 'Wishlist',
      cell: (prop) => (
        <div className="flex items-center gap-1.5 font-semibold text-slate-700 text-md">
          <Heart size={14} className="text-rose-500" fill={prop.wishlistCount > 0 ? "currentColor" : "none"} />
          <span>{prop.wishlistCount || 0}</span>
        </div>
      )
    },
    {
      header: 'Shares',
      cell: (prop) => (
        <div className="flex items-center gap-1.5 font-semibold text-slate-700 text-md">
          <Share2 size={14} className="text-gold-600" />
          <span>{prop.shareCount ?? 0}</span>
        </div>
      )
    },
    {
      header: 'Total Views',
      cell: (prop) => (
        <div className="flex items-center gap-1.5 font-semibold text-slate-700 text-md">
          <Eye size={14} className="text-rose-500" fill={prop.views > 0 ? "currentColor" : "none"} />
          <span>{prop.views || 0}</span>
        </div>
      )
    },
    {
      header: 'Status',
      className: 'text-center',
      cell: (row) => (
        <TableBadge variant="status">{row.status}</TableBadge>
      )
    },
    {
      header: 'Operations',
      className: 'text-right',
      cell: (row) => (

        <button
          onClick={(e) => { e.stopPropagation(); navigate(`/properties/details/${row._id}`); }}
          className="group/btn flex items-center gap-2 text-indigo-600 transition-all duration-300"
        >
          <div className="p-2 rounded-xl btn-action-view shadow-sm">
            <Eye size={14} />
          </div>
        </button>
      )
    }
  ];

  const propertyKpis = [
    { label: 'Processing', value: counts?.processingCount || 0, themeKey: 'processing' },
    { label: 'Verified', value: counts?.verifiedCount || 0, themeKey: 'verified' },
    { label: 'Rejected', value: counts?.rejectedCount || 0, themeKey: 'rejected' },
    { label: 'Draft', value: counts?.draftCount || 0, themeKey: 'draft' },
    { label: 'Inactive', value: counts?.inactiveCount || 0, themeKey: 'inactive' },
  ];

  return (
    <PropertyListShell
      eyebrow="Property listings"
      title="Property Management"
      subtitle="Global listings management and approval repository"
      totalCount={totalItems}
      onExport={handleExport}
      kpis={propertyKpis}
      searchValue={searchQuery}
      onSearchChange={v => dispatch(setSearch(v))}
      categoryOptions={dynamicTypes}
      categoryValue={typeFilter}
      onCategoryChange={v => dispatch(setTypeFilter(v))}
      statusOptions={statuses}
      statusValue={statusFilter}
      onStatusChange={v => dispatch(setStatusFilter(v))}
    >
      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        emptyIcon={Building2}
        emptyMessage="No matching properties discovered"
      />

      {totalItems > 0 && (
        <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={p => dispatch(setPage(p))}
          />
        </div>
      )}
    </PropertyListShell>
  );
}

