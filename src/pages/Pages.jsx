import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search, Plus, Edit, Trash2, Eye, FileText, Calendar, User, X,
  Bold, Italic, Underline, List, ListOrdered, Code, Link,
  CheckCircle, Clock, Filter, Globe, Sparkles
} from 'lucide-react';
import {
  fetchPages, deletePage, initializeFixedPages, updatePage,
  createPage, fetchPageStats, setPage, resetPages
} from '../redux/slices/pagesSlice';
import Pagination from '../components/ui/Pagination';
import DataTable from '../components/ui/DataTable';
import TableBadge from '../components/ui/TableBadge';
import Select from '../components/ui/Select';
import { toast } from 'react-hot-toast';

import parse from 'html-react-parser';
import he from 'he';

const statuses = [
  { label: 'All Status', value: 'all' },
  { label: 'Published', value: 'published' },
  { label: 'Draft', value: 'draft' },
  { label: 'Archived', value: 'archived' }
];

const FORM_LABEL = 'text-md font-semibold text-slate-600 block';
const VIEW_LABEL = 'text-md font-semibold text-slate-500';
const FORM_INPUT =
  'w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all text-md font-medium text-slate-800 placeholder:text-slate-400';

export default function Pages() {
  const dispatch = useDispatch();
  const { pages, loading, error, currentPage, totalPages, totalItems, stats } = useSelector(state => state.pages);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedPage, setSelectedPage] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPage, setEditingPage] = useState(null);
  const [editorHtml, setEditorHtml] = useState('');
  const editorRef = useRef(null);
  const [isVisualMode, setIsVisualMode] = useState(true);
  const [activeStyles, setActiveStyles] = useState({
    bold: false,
    italic: false,
    underline: false,
    list: false,
    orderedList: false,
    code: false
  });

  const updateActiveStyles = () => {
    if (!editorRef.current) return;
    try {
      setActiveStyles({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        list: document.queryCommandState('insertUnorderedList'),
        orderedList: document.queryCommandState('insertOrderedList'),
        code: document.queryCommandValue('formatBlock') === 'pre'
      });
    } catch (e) {
      console.warn('Failed to query command state', e);
    }
  };

  useEffect(() => {
    dispatch(fetchPageStats());
    return () => {
      dispatch(resetPages());
    };
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchPages({
      page: currentPage,
      search: searchTerm,
      status: filterStatus
    }));
  }, [dispatch, currentPage, searchTerm, filterStatus]);

  useEffect(() => {
    if (isEditModalOpen && isVisualMode && editorRef.current) {
      editorRef.current.innerHTML = he.decode(editorHtml);
      setTimeout(() => {
        updateActiveStyles();
      }, 50);
    }
  }, [isEditModalOpen, isVisualMode]);

  const handleSearch = (term) => {
    setSearchTerm(term);
    dispatch(setPage(1));
  };

  const handleFilter = (status) => {
    setFilterStatus(status);
    dispatch(setPage(1));
  };

  const handleDelete = async (pageId) => {
    if (window.confirm('Are you sure you want to delete this page?')) {
      try {
        await dispatch(deletePage(pageId)).unwrap();
        toast.success('Page deleted successfully');
        dispatch(fetchPageStats());
      } catch (err) {
        console.error('Failed to delete page:', err);
        toast.error(err || 'Failed to delete page');
      }
    }
  };

  const handleView = (page) => {
    setSelectedPage(page);
    setIsViewModalOpen(true);
  };

  const handleCloseViewModal = () => {
    setSelectedPage(null);
    setIsViewModalOpen(false);
  };

  const handleEdit = (page) => {
    setEditingPage({
      ...page,
      title: page.title || '',
      content: page.content || '',
      status: page.status || 'draft',
      metaTitle: page.metaTitle || '',
      metaDescription: page.metaDescription || '',
      metaKeywords: Array.isArray(page.metaKeywords) ? page.metaKeywords.join(', ') : '',
      isNew: false
    });
    setEditorHtml(page.content || '');
    setIsVisualMode(true);
    setIsEditModalOpen(true);
  };

  const handleAddNewPage = () => {
    setEditingPage({
      title: '',
      content: '',
      status: 'draft',
      metaTitle: '',
      metaDescription: '',
      metaKeywords: '',
      isNew: true
    });
    setEditorHtml('');
    setIsVisualMode(true);
    setIsEditModalOpen(true);
  };

  const slugify = (text) => {
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')         // Replace spaces with -
      .replace(/[^\w\-]+/g, '')     // Remove all non-word chars
      .replace(/\-\-+/g, '-');       // Replace multiple - with single -
  };

  const handleSaveEdit = async () => {
    if (!editingPage.title?.trim()) {
      toast.error('Page title is required');
      return;
    }

    const isCustomOrNew = editingPage.isNew || editingPage.type !== 'fixed';
    const generatedSlug = isCustomOrNew ? slugify(editingPage.title) : editingPage.slug;

    let htmlContent = editorHtml;
    if (isVisualMode && editorRef.current) {
      htmlContent = editorRef.current.innerHTML;
    }

    try {
      const keywordsArray = editingPage.metaKeywords
        ? editingPage.metaKeywords.split(',').map(k => k.trim()).filter(Boolean)
        : [];

      if (editingPage.isNew) {
        await dispatch(createPage({
          title: editingPage.title,
          slug: generatedSlug,
          content: htmlContent,
          status: editingPage.status,
          metaTitle: editingPage.metaTitle || '',
          metaDescription: editingPage.metaDescription || '',
          metaKeywords: keywordsArray
        })).unwrap();
        toast.success('Page created successfully');
      } else {
        await dispatch(updatePage({
          id: editingPage._id,
          title: editingPage.title,
          slug: generatedSlug,
          content: htmlContent,
          status: editingPage.status,
          metaTitle: editingPage.metaTitle || '',
          metaDescription: editingPage.metaDescription || '',
          metaKeywords: keywordsArray
        })).unwrap();
        toast.success('Page updated successfully');
      }
      setIsEditModalOpen(false);
      setEditingPage(null);
      dispatch(fetchPageStats());
    } catch (err) {
      console.error('Failed to save page:', err);
      toast.error(err || 'Failed to save page');
    }
  };

  const insertFormat = (command) => {
    if (!editorRef.current) return;

    editorRef.current.focus();

    if (command === 'bold') {
      document.execCommand('bold', false, null);
    } else if (command === 'italic') {
      document.execCommand('italic', false, null);
    } else if (command === 'underline') {
      document.execCommand('underline', false, null);
    } else if (command === 'list') {
      document.execCommand('insertUnorderedList', false, null);
    } else if (command === 'orderedList') {
      document.execCommand('insertOrderedList', false, null);
    } else if (command === 'link') {
      const url = prompt("Enter URL:", "https://");
      if (url) {
        document.execCommand('createLink', false, url);
      }
    } else if (command === 'code') {
      document.execCommand('formatBlock', false, 'pre');
    }

    setEditorHtml(editorRef.current.innerHTML);
    updateActiveStyles();
  };

  const handleCloseEditModal = () => {
    setEditingPage(null);
    setIsEditModalOpen(false);
  };

  const handleInitializeFixedPages = async () => {
    try {
      toast.loading('Initializing default pages...', { id: 'init-pages' });
      await dispatch(initializeFixedPages()).unwrap();
      toast.success('Fixed pages initialized successfully', { id: 'init-pages' });
      dispatch(fetchPageStats());
    } catch (err) {
      console.error('Failed to initialize fixed pages:', err);
      toast.error(err || 'Failed to initialize fixed pages', { id: 'init-pages' });
    }
  };

  const columns = [
    {
      header: 'Page Title',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm">
            <FileText size={18} className="text-slate-400" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-800 leading-none text-md truncate group-hover:text-primary transition-colors">{row.title}</p>
            <p className="text-md text-slate-400 mt-1.5 font-semibold flex items-center gap-1.5">
              <span className="text-primary font-bold">/{row.slug}</span>
              {row.type === 'fixed' && (
                <>
                  <span className="w-1 h-1 rounded-full bg-slate-200" />
                  <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100/50">Fixed</span>
                </>
              )}
            </p>
          </div>
        </div>
      )
    },
    {
      header: 'Status',
      cell: (row) => (
        <TableBadge variant="status">{row.status}</TableBadge>
      )
    },
    {
      header: 'Author',
      className: 'hidden sm:table-cell',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-slate-50 border border-slate-100 text-slate-500 flex items-center justify-center text-xs font-semibold uppercase">
            {row.author?.name ? row.author.name.split(' ').map(n => n[0]).join('') : 'A'}
          </div>
          <div>
            <p className="text-md font-bold text-slate-700 leading-none">{row.author?.name || 'Admin'}</p>
            <p className="text-md text-slate-400 mt-1 font-semibold">{row.author?.role || 'Administrator'}</p>
          </div>
        </div>
      )
    },
    {
      header: 'Last Modified',
      className: 'hidden md:table-cell',
      cell: (row) => (
        <div className="flex items-center gap-1.5 text-slate-500">
          <Calendar size={12} className="text-slate-300" />
          <span className="text-md font-medium text-slate-500">
            {new Date(row.updatedAt).toLocaleDateString()}
          </span>
        </div>
      )
    },
    // {
    //   header: 'Views',
    //   cell: (row) => (
    //     <div className="flex items-center gap-1.5 font-semibold text-slate-700 text-md">
    //       <Eye size={14} className="text-rose-500" fill={row.views > 0 ? "currentColor" : "none"} />
    //       <span>{row.views?.toLocaleString() || 0}</span>
    //     </div>
    //   )
    // },
    {
      header: 'Operations',
      className: 'text-right',
      cell: (row) => (
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); handleView(row); }}
            className="p-2 rounded-xl text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-150 transition-all shadow-sm"
            title="View Details"
          >
            <Eye size={14} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); handleEdit(row); }}
            className="p-2 rounded-xl text-primary hover:bg-primary-50 border border-transparent hover:border-primary/20 transition-all shadow-sm"
            title="Edit Page"
          >
            <Edit size={14} />
          </button>
          {row.type !== 'fixed' && (
            <button
              onClick={(e) => { e.stopPropagation(); handleDelete(row._id); }}
              className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-150 transition-all shadow-sm"
              title="Delete Page"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <style dangerouslySetInnerHTML={{
        __html: `
        .rich-editor {
          outline: none;
          line-height: 1.7 !important;
        }
        .rich-editor[contenteditable]:empty:before {
          content: attr(placeholder);
          color: #94a3b8;
          pointer-events: none;
          display: block;
        }
        .rich-editor [class*="space-y-"] > * + * {
          margin-top: 0 !important;
        }
        .rich-editor p {
          margin-top: 0 !important;
          margin-bottom: 1.25rem !important;
          line-height: 1.7 !important;
          font-size: 1rem !important;
          color: #475569 !important;
          font-weight: 400 !important;
        }
        .rich-editor p:last-child {
          margin-bottom: 0 !important;
        }
        .rich-editor h1, .rich-editor h2, .rich-editor h3, .rich-editor h4, .rich-editor h5, .rich-editor h6 {
          color: #0f172a !important;
          font-weight: 700 !important;
          margin-top: 1.75rem !important;
          margin-bottom: 0.75rem !important;
        }
        .rich-editor h1 { font-size: 2.25rem !important; }
        .rich-editor h2 { font-size: 1.8rem !important; }
        .rich-editor h3 { font-size: 1.3rem !important; }
        .rich-editor h4 { font-size: 1.15rem !important; }
        .rich-editor ul, .rich-editor ul li {
          list-style-type: disc !important;
        }
        .rich-editor ol, .rich-editor ol li {
          list-style-type: decimal !important;
        }
        .rich-editor ul, .rich-editor ol {
          list-style-position: outside !important;
          padding-left: 1.5rem !important;
          margin-top: 0.5rem !important;
          margin-bottom: 0.5rem !important;
        }
        .rich-editor li {
          display: list-item !important;
          margin-bottom: 0.25rem !important;
        }
        .rich-editor pre, .rich-editor code {
          background-color: #f1f5f9;
          padding: 0.2rem 0.4rem;
          border-radius: 6px;
          font-family: monospace;
          font-size: 0.875em;
          color: #0f172a;
        }
        .rich-editor pre {
          display: block;
          padding: 0.75rem 1rem;
          margin-top: 0.5rem;
          margin-bottom: 0.5rem;
          overflow-x: auto;
        }
        .rich-editor a {
          color: #0284c7;
          text-decoration: underline;
        }
      `}} />
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white px-6 py-4 rounded-lg border border-slate-200 shadow-sm gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 leading-none">Pages Management</h2>
          <p className="text-md text-slate-500 mt-1.5 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-pulse mr-1.5 inline-block" />
            Manage custom pages and standard content sections</p>
        </div>
        <div className="flex items-center gap-3">
          {/* <button
            onClick={handleInitializeFixedPages}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-755 bg-white hover:bg-slate-50 rounded-md text-md font-bold transition-all shadow-sm active:scale-95"
          >
            Initialize Fixed Pages
          </button> */}
          <button
            onClick={handleAddNewPage}
            className="btn-page-action gap-2 font-bold active:scale-95"
          >
            <Plus size={16} className="text-white" />
            Add New Page
          </button>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="flex flex-wrap justify-center gap-6">
        {[
          { label: 'Total Pages', value: stats?.total || 0, icon: FileText, color: 'text-indigo-500', bg: 'bg-indigo-50' },
          { label: 'Published', value: stats?.published || 0, icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { label: 'Draft', value: stats?.draft || 0, icon: Filter, color: 'text-primary', bg: 'bg-primary-50' },
          { label: 'Total Views', value: stats?.totalViews || 0, icon: Eye, color: 'text-rose-500', bg: 'bg-rose-50' },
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
            <label className="text-md font-semibold text-slate-500 mb-2.5 block ml-1">Search Database</label>
            <div className="relative group">
              <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors duration-300" />
              <input
                className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-md font-medium text-slate-700 outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary/20 transition-all duration-300 placeholder:text-slate-400 shadow-sm"
                placeholder="Search by page title or slug..."
                value={searchTerm}
                onChange={e => handleSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-40">
              <Select
                label="Status"
                value={filterStatus}
                onChange={e => handleFilter(e.target.value)}
                options={statuses}
                placeholder={null}
                className="!bg-white !border-slate-200 hover:!border-slate-300 !rounded-xl focus:!ring-4 focus:!ring-primary/5 focus:!border-primary/20 transition-all !py-2.5 !text-md !font-medium !shadow-sm cursor-pointer"
                labelClassName="!font-semibold !text-slate-500 !ml-1"
              />
            </div>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={pages}
          loading={loading}
          emptyIcon={FileText}
          emptyMessage="No matching pages discovered"
        />

        {/* Pagination Area */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={10}
            onPageChange={(p) => dispatch(setPage(p))}
          />
        </div>
      </div>

      {/* View Modal */}
      {isViewModalOpen && selectedPage && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 transition-all">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto m-4 flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Page Details</h2>
                <p className="text-md text-slate-500 mt-1">Review the configurations of this page</p>
              </div>
              <button
                onClick={handleCloseViewModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-655 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1">
                  <h3 className={VIEW_LABEL}>Title</h3>
                  <p className="text-md font-semibold text-slate-800">{selectedPage.title}</p>
                </div>

                <div className="space-y-1">
                  <h3 className={VIEW_LABEL}>Slug path</h3>
                  <p className="text-md font-semibold text-primary">/{selectedPage.slug}</p>
                </div>

                <div className="space-y-1">
                  <h3 className={VIEW_LABEL}>Status</h3>
                  <div>
                    <TableBadge variant="status">{selectedPage.status}</TableBadge>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className={VIEW_LABEL}>Author</h3>
                  <p className="text-md font-semibold text-slate-800">{selectedPage.author?.name || 'Unknown'}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-slate-100">
                <div className="space-y-1">
                  <h3 className={VIEW_LABEL}>Last modified</h3>
                  <p className="text-md font-semibold text-slate-800 flex items-center gap-1.5">
                    <Calendar size={14} className="text-slate-400" />
                    {new Date(selectedPage.updatedAt).toLocaleString()}
                  </p>
                </div>

                <div className="space-y-1">
                  <h3 className={VIEW_LABEL}>Total views</h3>
                  <p className="text-md font-semibold text-slate-800 flex items-center gap-1.5">
                    <Eye size={14} className="text-rose-500" fill={selectedPage.views > 0 ? "currentColor" : "none"} />
                    <span>{selectedPage.views?.toLocaleString() || 0} views</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-slate-100">
                <div className="space-y-1">
                  <h3 className={VIEW_LABEL}>Meta title</h3>
                  <p className="text-md font-semibold text-slate-800">{selectedPage.metaTitle || 'Not Set'}</p>
                </div>

                <div className="space-y-1">
                  <h3 className={VIEW_LABEL}>Meta description</h3>
                  <p className="text-md font-semibold text-slate-800">{selectedPage.metaDescription || 'Not Set'}</p>
                </div>

                <div className="space-y-1">
                  <h3 className={VIEW_LABEL}>Meta keywords</h3>
                  <p className="text-md font-semibold text-slate-800">
                    {Array.isArray(selectedPage.metaKeywords) && selectedPage.metaKeywords.length > 0
                      ? selectedPage.metaKeywords.join(', ')
                      : 'Not Set'}
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t border-slate-100">
                <h3 className={VIEW_LABEL}>Content</h3>
                <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl max-h-60 overflow-y-auto custom-scrollbar">
                  <div className="text-md text-slate-700 whitespace-pre-wrap prose prose-slate max-w-none" dangerouslySetInnerHTML={{ __html: selectedPage.content || '' }} />
                </div>
              </div>
            </div>

            <div className="flex justify-end p-5 border-t border-slate-100 bg-slate-50/50 gap-3">
              <button
                onClick={handleCloseViewModal}
                className="px-4 py-2 border border-slate-200 text-slate-700 bg-white rounded-lg text-md font-semibold hover:bg-slate-50 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && editingPage && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 transition-all">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto m-4 flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{editingPage.isNew ? 'Create New Page' : 'Edit Page'}</h2>
                <p className="text-md text-slate-500 mt-1">Configure your custom page attributes and HTML contents</p>
              </div>
              <button
                onClick={handleCloseEditModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-655 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className={FORM_LABEL}>Page title</label>
                  <input
                    type="text"
                    required
                    value={editingPage.title || ''}
                    onChange={(e) => setEditingPage({ ...editingPage, title: e.target.value })}
                    className={FORM_INPUT}
                    placeholder="e.g. Terms of Service"
                  />
                  {editingPage.title && (
                    <div className="text-md font-medium text-slate-500 mt-1">
                      {editingPage.type === 'fixed' ? (
                        <span>System slug (fixed): <span className="text-slate-600">/{editingPage.slug}</span></span>
                      ) : (
                        <span>Auto-generated slug: <span className="text-primary">/{slugify(editingPage.title)}</span></span>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className={FORM_LABEL}>Status</label>
                  <Select
                    value={editingPage.status || 'draft'}
                    onChange={(e) => setEditingPage({ ...editingPage, status: e.target.value })}
                    options={[
                      { label: 'Draft', value: 'draft' },
                      { label: 'Published', value: 'published' },
                      { label: 'Archived', value: 'archived' }
                    ]}
                    placeholder={null}
                    className="!bg-white !border-slate-200 hover:!border-slate-300 !rounded-lg focus:!border-primary focus:!ring-2 focus:!ring-primary/10 transition-all !py-2.5 !text-md !font-medium !text-slate-800 cursor-pointer"
                    labelClassName="hidden"
                  />
                </div>
              </div>

              {/* SEO Settings Section */}
              <div className="border-t border-slate-100 pt-4 space-y-4">
                <div className="flex items-center gap-1.5">
                  <Sparkles size={14} className="text-gold-600" />
                  <h3 className="text-md font-semibold text-slate-800">SEO & meta</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="space-y-1.5">
                    <label className={FORM_LABEL}>Meta title</label>
                    <input
                      type="text"
                      value={editingPage.metaTitle || ''}
                      onChange={(e) => setEditingPage({ ...editingPage, metaTitle: e.target.value })}
                      className={FORM_INPUT}
                      placeholder="SEO title tag"
                      maxLength={60}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className={FORM_LABEL}>Meta description</label>
                    <input
                      type="text"
                      value={editingPage.metaDescription || ''}
                      onChange={(e) => setEditingPage({ ...editingPage, metaDescription: e.target.value })}
                      className={FORM_INPUT}
                      placeholder="SEO description"
                      maxLength={160}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className={FORM_LABEL}>Meta keywords</label>
                    <input
                      type="text"
                      value={editingPage.metaKeywords || ''}
                      onChange={(e) => setEditingPage({ ...editingPage, metaKeywords: e.target.value })}
                      className={FORM_INPUT}
                      placeholder="Comma separated"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className={FORM_LABEL}>Page content</label>
                <div className="border border-slate-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-primary/10 focus-within:border-primary transition-all">
                  <div className="min-h-[250px] w-full bg-white overflow-y-auto max-h-[400px] flex">
                    {isVisualMode ? (
                      <div
                        ref={editorRef}
                        contentEditable
                        onInput={(e) => {
                          setEditorHtml(e.currentTarget.innerHTML);
                          updateActiveStyles();
                        }}
                        onKeyUp={updateActiveStyles}
                        onMouseUp={updateActiveStyles}
                        onFocus={updateActiveStyles}
                        className="w-full px-4 py-3 min-h-[250px] outline-none text-slate-800 text-md font-medium rich-editor"
                        placeholder="Enter HTML and page contents..."
                      />
                    ) : (
                      <textarea
                        value={editorHtml}
                        onChange={(e) => setEditorHtml(e.target.value)}
                        className="w-full px-4 py-3 min-h-[250px] outline-none text-slate-800 text-md font-mono border-0 focus:ring-0 resize-y bg-slate-50/30"
                        placeholder="Enter raw HTML code here..."
                        style={{ height: '300px' }}
                      />
                    )}
                  </div>

                  {/* Formatting Toolbar */}
                  <div className="border-t border-slate-100 bg-slate-50/50 p-2 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {isVisualMode ? (
                        <>
                          <button
                            type="button"
                            onClick={() => insertFormat('bold')}
                            onMouseDown={(e) => e.preventDefault()}
                            className={`p-1.5 rounded-lg transition-all ${activeStyles.bold ? 'bg-primary/10 text-primary border border-primary/20 shadow-sm' : 'text-slate-500 hover:text-primary hover:bg-slate-150 border border-transparent'}`}
                            title="Bold"
                          >
                            <Bold className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => insertFormat('italic')}
                            onMouseDown={(e) => e.preventDefault()}
                            className={`p-1.5 rounded-lg transition-all ${activeStyles.italic ? 'bg-primary/10 text-primary border border-primary/20 shadow-sm' : 'text-slate-500 hover:text-primary hover:bg-slate-150 border border-transparent'}`}
                            title="Italic"
                          >
                            <Italic className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => insertFormat('underline')}
                            onMouseDown={(e) => e.preventDefault()}
                            className={`p-1.5 rounded-lg transition-all ${activeStyles.underline ? 'bg-primary/10 text-primary border border-primary/20 shadow-sm' : 'text-slate-500 hover:text-primary hover:bg-slate-150 border border-transparent'}`}
                            title="Underline"
                          >
                            <Underline className="w-4 h-4" />
                          </button>
                          <div className="w-[1px] h-4 bg-slate-200 mx-1" />
                          <button
                            type="button"
                            onClick={() => insertFormat('list')}
                            onMouseDown={(e) => e.preventDefault()}
                            className={`p-1.5 rounded-lg transition-all ${activeStyles.list ? 'bg-primary/10 text-primary border border-primary/20 shadow-sm' : 'text-slate-500 hover:text-primary hover:bg-slate-150 border border-transparent'}`}
                            title="Bullet List"
                          >
                            <List className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => insertFormat('orderedList')}
                            onMouseDown={(e) => e.preventDefault()}
                            className={`p-1.5 rounded-lg transition-all ${activeStyles.orderedList ? 'bg-primary/10 text-primary border border-primary/20 shadow-sm' : 'text-slate-500 hover:text-primary hover:bg-slate-150 border border-transparent'}`}
                            title="Numbered List"
                          >
                            <ListOrdered className="w-4 h-4" />
                          </button>
                          <div className="w-[1px] h-4 bg-slate-200 mx-1" />
                          <button
                            type="button"
                            onClick={() => insertFormat('link')}
                            onMouseDown={(e) => e.preventDefault()}
                            className="p-1.5 text-slate-500 hover:text-primary hover:bg-slate-150 rounded-lg transition-all border border-transparent"
                            title="Link"
                          >
                            <Link className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => insertFormat('code')}
                            onMouseDown={(e) => e.preventDefault()}
                            className={`p-1.5 rounded-lg transition-all ${activeStyles.code ? 'bg-primary/10 text-primary border border-primary/20 shadow-sm' : 'text-slate-500 hover:text-primary hover:bg-slate-150 border border-transparent'}`}
                            title="Code Inline"
                          >
                            <Code className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <span className="text-md font-medium text-slate-500 ml-2 select-none">
                          HTML source mode — paste layout code here
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (isVisualMode) {
                          if (editorRef.current) {
                            setEditorHtml(editorRef.current.innerHTML);
                          }
                        }
                        setIsVisualMode(!isVisualMode);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-primary text-md font-semibold transition-all hover:border-primary/30"
                    >
                      {isVisualMode ? (
                        <>
                          <Code size={12} className="text-slate-400" />
                          <span>Source Code</span>
                        </>
                      ) : (
                        <>
                          <Globe size={12} className="text-slate-400" />
                          <span>Visual Editor</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end p-5 border-t border-slate-100 bg-slate-50/50 gap-3">
              <button
                type="button"
                onClick={handleCloseEditModal}
                className="px-4 py-2 border border-slate-200 text-slate-700 bg-white rounded-lg text-md font-semibold hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="btn-page-action font-semibold"
              >
                {editingPage.isNew ? 'Create Page' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
