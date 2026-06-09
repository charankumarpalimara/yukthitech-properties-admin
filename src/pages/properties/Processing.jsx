import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Download, Eye, MapPin, Building2, Heart, Share2 } from 'lucide-react';
import {
  setSearch, setTypeFilter, setStatusFilter, setCityFilter,
  setPage, setSelectedProperty, selectFilteredProperties,
  fetchProducts
} from '../../redux/slices/productsSlice';
import { fetchCategories } from '../../redux/slices/categorySlice';
import Pagination from '../../components/ui/Pagination';
import DataTable from '../../components/ui/DataTable';
import TableBadge from '../../components/ui/TableBadge';
import TablePrice from '../../components/ui/TablePrice';
import PropertyListShell from '../../components/properties/PropertyListShell';
import { exportPropertiesCsv } from '../../utils/exportProperties';
import { toast } from 'react-hot-toast';


const statuses = [
  { label: 'All', value: '' },
  // { label: 'New', value: 'new' },
  { label: 'Processing', value: 'pending' },
  { label: 'Rejected', value: 'rejected' },
  { label: 'Verified', value: 'verified' },
  { label: 'Draft', value: 'draft' },
];
const cities = [
  { label: 'All', value: '' },
  { label: 'Mumbai', value: 'Mumbai' },
  { label: 'Bangalore', value: 'Bangalore' },
  { label: 'Delhi NCR', value: 'Delhi NCR' },
  { label: 'Hyderabad', value: 'Hyderabad' },
  { label: 'Chennai', value: 'Chennai' },
];

export default function Processing() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { searchQuery, typeFilter, statusFilter, cityFilter, currentPage, pageSize, loading, totalItems, totalPages, list, counts } = useSelector(s => s.products);
  const { categories } = useSelector(state => state.categories);
  const filtered = useSelector(selectFilteredProperties);

  // Dynamic types from database
  const dynamicTypes = [
    { label: 'All', value: '' },
    ...(categories || []).map(cat => ({ label: cat.name, value: cat._id }))
  ];

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchProducts({
      page: currentPage,
      limit: pageSize,
      search: searchQuery,
      status: 'pending', // Only show processing properties
      propertyType: typeFilter,
      city: cityFilter
    }));
  }, [dispatch, currentPage, searchQuery, typeFilter, cityFilter, pageSize]);

  const handleExport = async () => {
    try {
      await exportPropertiesCsv({
        status: 'pending',
        search: searchQuery,
        propertyType: typeFilter,
        city: cityFilter,
        label: 'processing_properties',
      });
      toast.success('Processing properties exported successfully');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export properties');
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
        <TableBadge variant="neutral">{row.propertyType?.name || 'N/A'}</TableBadge>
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
      header: 'Vendor',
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
          <Heart size={14} className="text-rose-500" fill={prop.wishlistCount > 0 ? 'currentColor' : 'none'} />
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
          <Eye size={14} className="text-slate-400" />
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
      header: 'Video',
      className: 'text-center',
      cell: (row) => (
        <div className="flex items-center justify-center gap-2">
          {/* <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-md font-bold uppercase tracking-wider border shadow-sm bg-slate-50 text-slate-500 border-slate-100">
            {row.media?.videoConsent ? 'Yes' : 'No'}
          </span> */}
          {row.media?.video ? (
            <button
              onClick={async () => {
                const button = event.target;
                const originalHTML = button.innerHTML;
                button.innerHTML = '<span class="animate-spin">⏳</span>';
                button.disabled = true;
                
                try {
                  console.log('Attempting download from:', row.media?.video);
                  
                  // Handle Cloudinary URLs by adding download transformation
                  let downloadUrl = row.media?.video;
                  if (downloadUrl.includes('cloudinary.com')) {
                    // Use Cloudinary's fl_attachment transformation
                    downloadUrl = downloadUrl.replace('/upload/', '/upload/fl_attachment/');
                  }
                  
                  const response = await fetch(downloadUrl);
                  
                  if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                  }
                  
                  const blob = await response.blob();
                  console.log('Blob created, size:', blob.size);
                  
                  const url = window.URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `property-video-${row._id}.mp4`;
                  link.style.display = 'none';
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  window.URL.revokeObjectURL(url);
                  
                  console.log('Download triggered successfully');
                } catch (error) {
                  console.error('Download failed:', error);
                  // For Cloudinary, just open the transformed URL directly
                  if (row.media?.video.includes('cloudinary.com')) {
                    const cloudinaryUrl = row.media?.video.replace('/upload/', '/upload/fl_attachment/');
                    const link = document.createElement('a');
                    link.href = cloudinaryUrl;
                    link.download = `property-video-${row._id}.mp4`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }
                } finally {
                  button.innerHTML = originalHTML;
                  button.disabled = false;
                }
              }}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-500 hover:text-primary"
            >
              <Download size={14} />
            </button>
          ) : (
            <span className="text-slate-300">
              <Download size={14} />
            </span>
          )}
        </div>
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

  return (
    <PropertyListShell
      eyebrow="Processing queue"
      title="Processing Properties"
      subtitle="Properties currently under review"
      totalCount={totalItems}
      onExport={handleExport}
      kpis={[{ label: 'Under review', value: counts?.processingCount || 0, themeKey: 'processing' }]}
      searchValue={searchQuery}
      onSearchChange={v => dispatch(setSearch(v))}
      categoryOptions={dynamicTypes}
      categoryValue={typeFilter}
      onCategoryChange={v => dispatch(setTypeFilter(v))}
    >
      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        emptyIcon={Building2}
        emptyMessage="No processing properties found"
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
