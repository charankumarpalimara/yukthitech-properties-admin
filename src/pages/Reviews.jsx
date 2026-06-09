import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Star, Search, Globe, Smartphone, Plus, AlertCircle, CheckCircle, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../components/ui/Modal';
import DeleteModel from '../components/model/DeleteModel';
import Pagination from '../components/ui/Pagination';
import {
  fetchTestimonials,
  addTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from '../redux/slices/testimonialSlice';
import ISTDate from '../components/ui/ISTDate'
import DataTable from '../components/ui/DataTable';
import TableBadge from '../components/ui/TableBadge';

const SOURCE_OPTIONS = ['All', 'website', 'mobile'];

const EMPTY_FORM = {
  reviewerName: '',
  rating: 5,
  reviewText: '',
  source: 'website',
};

export default function Reviews() {
  const dispatch = useDispatch();
  const { reviews, counts, pagination, loading, error } = useSelector((state) => state.testimonial);

  const [searchTerm, setSearchTerm] = useState('');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [formData, setFormData] = useState(EMPTY_FORM);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);

  useEffect(() => {
    dispatch(fetchTestimonials({ sourceFilter, searchTerm, page: currentPage }))
      .unwrap()
      .catch(() => toast.error('Failed to load testimonials'));
  }, [dispatch, sourceFilter, searchTerm, currentPage]);

  // Reset to page 1 when filter/search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [sourceFilter, searchTerm]);

  // const filteredReviews = reviews.filter(review => {
  //   const name = review.reviewerName || review.user || '';
  //   const text = review.reviewText || review.comment || '';
  //   const src = review.source || review.target || '';
  //   const matchesSearch =
  //     name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     text.toLowerCase().includes(searchTerm.toLowerCase());
  //   const matchesSource = sourceFilter === 'All' || src.toLowerCase() === sourceFilter.toLowerCase();
  //   return matchesSearch && matchesSource;
  // });

  const openAddModal = () => {
    setModalMode('add');
    setFormData(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (review) => {
    setModalMode('edit');
    setFormData({
      _id: review._id || review.id,
      reviewerName: review.reviewerName || review.user || '',
      rating: review.rating || 5,
      reviewText: review.reviewText || review.comment || '',
      source: review.source || review.target || 'website',
    });
    setIsModalOpen(true);
  };

  const openDeleteModal = (review) => {
    setSelectedReview(review);
    setIsDeleteModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (modalMode === 'add') {
      toast.promise(
        dispatch(addTestimonial(formData)).unwrap(),
        {
          loading: 'Adding testimonial...',
          success: 'Testimonial added successfully!',
          error: (err) => err || 'Failed to add testimonial',
        }
      );
    } else {
      toast.promise(
        dispatch(updateTestimonial(formData)).unwrap(),
        {
          loading: 'Updating review...',
          success: 'Review updated successfully!',
          error: (err) => err || 'Failed to update review',
        }
      );
    }
    setIsModalOpen(false);
  };

  const handleDelete = () => {
    if (!selectedReview) return;
    toast.promise(
      dispatch(deleteTestimonial(selectedReview._id || selectedReview.id)).unwrap(),
      {
        loading: 'Deleting review...',
        success: 'Review deleted successfully!',
        error: (err) => err || 'Failed to delete review',
      }
    );
    setIsDeleteModalOpen(false);
  };

  const avgRating = reviews.length
    ? (reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0) / reviews.length).toFixed(1)
    : '0.0';

  // const stats = [
  //   { id: 1, label: 'Total Reviews', value: pagination?.total ?? reviews.length, icon: Star, color: 'text-amber-500' },
  //   { id: 2, label: 'Website Reviews', value: counts?.totalWebsiteReviews ?? 0, icon: Globe, color: 'text-blue-500' },
  //   { id: 3, label: 'App Reviews', value: counts?.totalMobileReviews ?? 0, icon: Smartphone, color: 'text-purple-500' },
  //   { id: 4, label: 'Avg. Rating', value: avgRating, icon: CheckCircle, color: 'text-emerald-500' },
  // ];

  const columns = [
    {
      header: 'Reviewer',
      cell: (row) => {
        const name = row.reviewerName || row.user || 'Unknown';
        const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
        return (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary border border-primary/20 text-md">
              {initials}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-md font-bold text-slate-900 capitalize truncate">{name}</span>
              <span className="text-md font-bold text-slate-400 tabular-nums uppercase">#{(row._id || row.id)?.toString().slice(-6)}</span>
            </div>
          </div>
        );
      }
    },
    {
      header: 'Rating',
      cell: (row) => (
        <div className="flex items-center gap-0.5">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={10} className={i < Number(row.rating) ? 'text-gold-500 fill-gold-500' : 'text-slate-200'} />
          ))}
          <span className="ml-1.5 text-md font-bold text-slate-400">{row.rating}/5</span>
        </div>
      )
    },
    {
      header: 'Review Content',
      cell: (row) => (
        <p className="text-md text-slate-600 leading-relaxed font-medium line-clamp-2 italic max-w-md">
          "{row.reviewText || row.comment || ''}"
        </p>
      )
    },
    {
      header: 'Source',
      cell: (row) => {
        const src = row.source || row.target || 'website';
        const isMobile = src.toLowerCase() === 'mobile' || src.toLowerCase() === 'mobile app';
        return (
          <TableBadge
            variant="neutral"
            dot={false}
            tone={isMobile ? 'text-indigo-700 bg-indigo-50/80' : 'text-blue-700 bg-blue-50/80'}
          >
            <span className="inline-flex items-center gap-1">
              {isMobile ? <Smartphone size={10} /> : <Globe size={10} />}
              {src}
            </span>
          </TableBadge>
        );
      }
    },
    {
      header: 'Date',
      cell: (row) => (
        <span className="text-md font-bold text-slate-400 tabular-nums">
          <ISTDate date={row.date || row.createdAt} className="whitespace-nowrap" />
        </span>
      )
    },
    {
      header: 'Actions',
      className: 'text-right',
      cell: (row) => (
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); openEditModal(row); }}
            className="p-2 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/5 transition-all"
            title="Edit"
          >
            <Pencil size={13} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); openDeleteModal(row); }}
            className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all"
            title="Delete"
          >
            <Trash2 size={13} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 pb-20">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white px-6 py-4 rounded-lg border border-slate-200 shadow-sm gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 leading-none">Testimonials & Reviews</h2>
          <p className="text-md text-slate-500 mt-1.5 font-medium">Manage and monitor customer feedback across platforms</p>
        </div>
        <button
          onClick={openAddModal}
          className="btn-page-action gap-2 font-bold active:scale-95"
        >
          <Plus size={16} /> Create Review
        </button>
      </div>

      {/* Filter Stats Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Feedback', count: pagination?.total || 0, icon: Globe, color: 'blue' },
          { label: 'Mobile Reviews', count: counts?.totalMobileReviews || 0, icon: Smartphone, color: 'indigo' },
          { label: 'Web Reviews', count: counts?.totalWebsiteReviews || 0, icon: Globe, color: 'emerald' },
          { label: 'Both Reviews', count: counts?.totalBothReviews || 0, icon: Globe, color: 'amber' },
        ].map((stat, i) => (
          <div key={i} className="flex-1 min-w-[200px] bg-white rounded-lg p-5 border border-slate-200 shadow-sm hover:border-primary/30 transition-all cursor-pointer">
            <div className="flex items-center justify-between mb-2">
              <div className={`p-2 rounded-lg bg-${stat.color}-50 text-${stat.color}-600 border border-${stat.color}-100`}>
                <stat.icon size={16} />
              </div>
              <span className="text-xl font-bold text-slate-900">{stat.count}</span>
            </div>
            <p className="text-md font-semibold text-slate-500 mb-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col gap-4">


        {/* Table Card */}
        <div className="bg-white rounded-md border border-slate-200/60 shadow-sm overflow-hidden">
          <div className="bg-slate-50/30 px-6 py-5 border-b border-slate-100 flex justify-between flex-wrap gap-6 items-end">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search reviewer or comment..."
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-md outline-none focus:border-primary transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center bg-slate-100 p-1 rounded-md border border-slate-200">
                {SOURCE_OPTIONS.map(opt => (
                  <button
                    key={opt}
                    onClick={() => setSourceFilter(opt)}
                    className={`px-4 py-1.5 text-md font-bold uppercase tracking-wider rounded-md transition-all ${sourceFilter === opt
                      ? 'bg-white shadow-sm text-primary'
                      : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DataTable
            columns={columns}
            data={reviews}
            loading={loading}
            emptyMessage="No testimonials found"
            emptyIcon={AlertCircle}
          />
        </div>

        {/* Pagination Area */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
          <Pagination
            currentPage={currentPage}
            totalPages={pagination?.pages ?? 1}
            totalItems={pagination?.total}
            pageSize={pagination?.limit ?? 10}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'add' ? 'Create Testimonial' : 'Update Review'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="text-md font-semibold text-slate-500 mb-2 block">Customer Name</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2.5 text-md border border-slate-200 rounded-md focus:border-primary outline-none transition-all"
              placeholder="e.g. John Doe"
              value={formData.reviewerName}
              onChange={(e) => setFormData({ ...formData, reviewerName: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-md font-semibold text-slate-500 mb-2 block">Rating Score</label>
              <select
                className="w-full px-3 py-2.5 text-md font-bold border border-slate-200 rounded-md outline-none bg-white transition-all cursor-pointer"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
              >
                {[5, 4, 3, 2, 1].map(num => (
                  <option key={num} value={num}>{num} Stars</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-md font-semibold text-slate-500 mb-2 block">Source Channel</label>
              <select
                className="w-full px-3 py-2.5 text-md font-bold border border-slate-200 rounded-md outline-none bg-white transition-all cursor-pointer"
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              >
                <option value="website">Website</option>
                <option value="mobile">Mobile App</option>
                <option value="both">Both</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-md font-semibold text-slate-500 mb-2 block">Review Content</label>
            <textarea
              required
              className="w-full px-4 py-2.5 text-md border border-slate-200 rounded-md focus:border-primary outline-none transition-all min-h-[120px] resize-none"
              placeholder="Enter the testimonial text..."
              value={formData.reviewText}
              onChange={(e) => setFormData({ ...formData, reviewText: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-slate-200 bg-white rounded-md text-md font-bold text-slate-500 hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-page-action font-bold uppercase tracking-wider active:scale-95"
            >
              {modalMode === 'add' ? 'Create Review' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      <DeleteModel
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Remove Testimonial"
        itemName={selectedReview?.reviewerName || selectedReview?.user}
        itemType="review"
      />
    </div>
  );
}
