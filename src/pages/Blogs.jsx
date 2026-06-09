import { useState, useCallback, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import he from 'he';
import {
  BookOpen,
  Plus,
  Search,
  Pencil,
  Trash2,
  Sparkles,
  FileText,
  Clock,
  User,
  Image as ImageIcon,
  Link2,
  Tag,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Link,
  Code,
  Heading2,
  Heading3,
  Heading4,
  Baseline,
  Quote,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  IndentIncrease,
  IndentDecrease,
  Undo2,
  Redo2,
  RemoveFormatting,
  Minus,
  ImagePlus,
  Subscript,
  Superscript,
  Unlink,
  Globe,
  Upload,
} from 'lucide-react';
import Modal from '../components/ui/Modal';
import Select from '../components/ui/Select';
import DataTable from '../components/ui/DataTable';
import TableBadge from '../components/ui/TableBadge';
import Pagination from '../components/ui/Pagination';
import DeleteModel from '../components/model/DeleteModel';
import {
  fetchBlogs,
  fetchBlogStats,
  createBlog,
  updateBlog,
  deleteBlog,
  resetBlogs,
  setBlogPage,
} from '../redux/slices/blogsSlice';
import { SAMPLE_BLOG_ARTICLES } from '../data/sampleBlogPost';

const FORM_LABEL = 'text-md font-semibold text-slate-600 block mb-1.5';
const FORM_INPUT =
  'w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all text-md font-medium text-slate-800 placeholder:text-slate-400';
const FORM_TEXTAREA = `${FORM_INPUT} resize-y min-h-[88px]`;

/** Aligns Status `<Select>` with text inputs (white field, slate border) */
const SELECT_FORM =
  '!bg-white !border-slate-200 !text-slate-800 !py-2.5 !px-4 !rounded-lg !tracking-normal !font-medium !shadow-none hover:!border-slate-300 focus:!border-primary focus:!ring-2 focus:!ring-primary/10';

const RICH_EDITOR_CSS = `
  /* Explicit LTR: avoids RTL / bidi quirks in contentEditable on Indian locales and mixed scripts */
  .rich-editor-wrap { direction: ltr; unicode-bidi: isolate; }
  .rich-editor {
    outline: none;
    line-height: 1.7 !important;
    direction: ltr !important;
    unicode-bidi: isolate !important;
    text-align: left !important;
  }
  .rich-editor p,
  .rich-editor div,
  .rich-editor li,
  .rich-editor h1,
  .rich-editor h2,
  .rich-editor h3,
  .rich-editor h4,
  .rich-editor blockquote,
  .rich-editor pre {
    direction: ltr !important;
    unicode-bidi: isolate !important;
  }
  .rich-editor[contenteditable]:empty:before {
    content: attr(placeholder);
    color: #94a3b8;
    pointer-events: none;
    display: block;
  }
  .rich-editor p {
    margin-top: 0 !important;
    margin-bottom: 1.25rem !important;
    line-height: 1.7 !important;
    font-size: 1rem !important;
    color: #475569 !important;
  }
  .rich-editor p:last-child { margin-bottom: 0 !important; }
  .rich-editor h1, .rich-editor h2, .rich-editor h3, .rich-editor h4 {
    color: #0f172a !important;
    font-weight: 700 !important;
    margin-top: 1.25rem !important;
    margin-bottom: 0.5rem !important;
  }
  .rich-editor h2 { font-size: 1.5rem !important; }
  .rich-editor h3 { font-size: 1.2rem !important; }
  .rich-editor h4 { font-size: 1.05rem !important; }
  .rich-editor ul, .rich-editor ol {
    list-style-position: outside !important;
    padding-left: 1.5rem !important;
    margin: 0.5rem 0 !important;
  }
  .rich-editor ul li { list-style-type: disc !important; }
  .rich-editor ol li { list-style-type: decimal !important; }
  .rich-editor li { display: list-item !important; margin-bottom: 0.25rem !important; }
  .rich-editor blockquote {
    margin: 1rem 0 !important;
    padding: 0.75rem 1rem !important;
    border-left: 4px solid #023526 !important;
    background: #fffbeb !important;
    color: #44403c !important;
  }
  .rich-editor pre, .rich-editor code {
    background-color: #f1f5f9;
    padding: 0.2rem 0.4rem;
    border-radius: 6px;
    font-family: monospace;
    font-size: 0.875em;
    color: #0f172a;
  }
  .rich-editor pre { display: block; padding: 0.75rem 1rem; overflow-x: auto; }
  .rich-editor a { color: #0284c7; text-decoration: underline; }
`;

/** Default category when the form does not expose category (preserved on existing posts). */
const DEFAULT_BLOG_CATEGORY = 'General';

/** Legacy list — kept so any stray `options={CATEGORY_OPTIONS}` in the bundle does not throw */
const CATEGORY_OPTIONS = ['Buying', 'Localities', 'Tips', 'Finance', 'Investment', 'Other'];

const STATUS_OPTIONS = [
  { value: 'published', label: 'Published' },
  // { value: 'draft', label: 'Draft' },
  { value: 'archived', label: 'Archived' },
];

const FONT_OPTIONS = [
  { value: '', label: 'Default font' },
  { value: 'Arial', label: 'Arial' },
  { value: 'Georgia', label: 'Georgia' },
  { value: 'Times New Roman', label: 'Times New Roman' },
  { value: 'Verdana', label: 'Verdana' },
  { value: 'Courier New', label: 'Courier New' },
];

function emptyGalleryRow() {
  return { source: 'url', url: '', file: null };
}

function normalizeGalleryRows(gallery) {
  const urls = (gallery || []).map((u) => (typeof u === 'string' ? u.trim() : '')).filter(Boolean);
  const rows = urls.map((url) => ({ source: 'url', url, file: null }));
  return rows.length ? [...rows, emptyGalleryRow()] : [emptyGalleryRow(), emptyGalleryRow()];
}

function blogDocId(post) {
  if (!post) return null;
  if (post._id != null) return String(post._id);
  if (post.id != null) return String(post.id);
  return null;
}

function buildBlogFormData(form, htmlContent, meta) {
  const fd = new FormData();
  if (form.id) fd.append('id', String(form.id));
  fd.append('title', form.title.trim());
  fd.append('slug', meta.slug);
  fd.append('excerpt', meta.excerpt);
  fd.append('category', meta.category);
  fd.append('priority', String(meta.priority ?? form.priority ?? 100));
  fd.append('author', form.author.trim());
  fd.append('content', htmlContent);
  fd.append('status', form.status);
  fd.append('isFeatured', form.isFeatured ? 'true' : 'false');
  fd.append('metaTitle', form.metaTitle.trim());
  fd.append('metaDescription', form.metaDescription.trim());
  fd.append('tags', JSON.stringify(meta.tags || []));

  if (form.heroSource === 'file' && form.heroFile) {
    fd.append('heroImage', form.heroFile);
  } else {
    const heroUrl = (form.imageBase || '').trim();
    if (heroUrl) fd.append('imageBase', heroUrl);
  }

  const galleryUrls = [];
  for (const row of form.galleryRows || []) {
    if (row.source === 'file' && row.file) {
      fd.append('galleryImages', row.file);
    } else if (row.source === 'url' && row.url?.trim()) {
      galleryUrls.push(row.url.trim());
    }
  }
  fd.append('gallery', JSON.stringify(galleryUrls));

  return fd;
}

const emptyForm = () => ({
  id: null,
  title: '',
  priority: 100,
  author: 'Sherla Editorial',
  heroSource: 'url',
  heroFile: null,
  imageBase: '',
  galleryRows: [emptyGalleryRow(), emptyGalleryRow()],
  content: '',
  status: 'draft',
  isFeatured: false,
  metaTitle: '',
  metaDescription: '',
  tagsText: '',
});

function slugFromTitle(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function uniqueSlugFromTitle(title, existingPosts, excludeId) {
  const base = slugFromTitle(title) || 'post';
  let candidate = base;
  let n = 0;
  const ex = excludeId != null ? String(excludeId) : null;
  const taken = (s) => existingPosts.some((p) => p.slug === s && blogDocId(p) !== ex);
  while (taken(candidate)) {
    n += 1;
    candidate = `${base}-${n}`;
  }
  return candidate;
}

function plainTextFromHtml(html) {
  if (!html || typeof html !== 'string') return '';
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function excerptFromHtml(html, title, max = 280) {
  const body = plainTextFromHtml(html);
  if (body.length > 0) {
    return body.length <= max ? body : `${body.slice(0, max - 1)}…`;
  }
  const t = (title || '').trim();
  if (!t) return '';
  return t.length <= max ? t : `${t.slice(0, max - 1)}…`;
}

/** Invisible Unicode marks that flip line direction in contentEditable (common in pasted text) */
const BIDI_CTRL_RE = /[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;

function stripBidiControlCharsFromRoot(root) {
  if (!root || typeof document === 'undefined' || !document.createTreeWalker) return;
  try {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    let n = walker.nextNode();
    while (n) {
      if (n.nodeValue && BIDI_CTRL_RE.test(n.nodeValue)) nodes.push(n);
      n = walker.nextNode();
    }
    nodes.forEach((node) => {
      node.nodeValue = node.nodeValue.replace(BIDI_CTRL_RE, '');
    });
  } catch {
    /* ignore */
  }
}

function parseTags(text) {
  return text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function rowToForm(post) {
  return {
    id: blogDocId(post),
    title: post.title,
    priority: post.priority ?? 100,
    author: post.author,
    heroSource: 'url',
    heroFile: null,
    imageBase: post.imageBase || '',
    galleryRows: normalizeGalleryRows(post.gallery),
    content: post.content || '',
    status: post.status || 'draft',
    isFeatured: !!post.isFeatured,
    metaTitle: post.metaTitle || '',
    metaDescription: post.metaDescription || '',
    tagsText: (post.tags || []).join(', '),
  };
}

function formToPost(form, existingId, media = {}) {
  const id =
    existingId ||
    (typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `blog-${Date.now()}`);
  const imageBase = typeof media.imageBase === 'string' ? media.imageBase.trim() : '';
  const gallery = Array.isArray(media.gallery) ? media.gallery.map((s) => String(s).trim()).filter(Boolean) : [];
  const slug = typeof media.slug === 'string' && media.slug.trim() ? media.slug.trim() : slugFromTitle(form.title.trim()) || `post-${id}`;
  const excerpt = typeof media.excerpt === 'string' ? media.excerpt : '';
  const category =
    typeof media.category === 'string' && media.category.trim() ? media.category.trim() : DEFAULT_BLOG_CATEGORY;
  return {
    id,
    slug,
    title: form.title.trim(),
    excerpt,
    category,
    priority: Math.max(0, Math.min(99999, Number(form.priority) || 0)),
    author: form.author.trim(),
    imageBase,
    gallery,
    content: form.content || '',
    status: form.status,
    isFeatured: form.isFeatured,
    metaTitle: form.metaTitle.trim(),
    metaDescription: form.metaDescription.trim(),
    tags: parseTags(form.tagsText),
  };
}

function tbBtn(active) {
  return `p-1.5 rounded-md transition-all border shrink-0 ${
    active
      ? 'bg-primary/10 text-primary border-primary/20 shadow-sm'
      : 'text-slate-500 hover:text-primary hover:bg-slate-100 border-transparent'
  }`;
}

export default function Blogs() {
  const dispatch = useDispatch();
  const { posts, loading, stats, currentPage, totalPages, totalItems, pageSize } = useSelector((s) => s.blogs);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const editorRef = useRef(null);
  const [editorHtml, setEditorHtml] = useState('');
  const [isVisualMode, setIsVisualMode] = useState(true);
  const [activeStyles, setActiveStyles] = useState({
    bold: false,
    italic: false,
    underline: false,
    strikeThrough: false,
    list: false,
    orderedList: false,
    code: false,
    subscript: false,
    superscript: false,
  });

  const updateActiveStyles = useCallback(() => {
    if (!editorRef.current) return;
    try {
      setActiveStyles({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        strikeThrough: document.queryCommandState('strikeThrough'),
        list: document.queryCommandState('insertUnorderedList'),
        orderedList: document.queryCommandState('insertOrderedList'),
        code: document.queryCommandValue('formatBlock') === 'pre',
        subscript: document.queryCommandState('subscript'),
        superscript: document.queryCommandState('superscript'),
      });
    } catch {
      /* ignore */
    }
  }, []);

  const normalizeEditorDirection = useCallback(() => {
    if (!editorRef.current) return;
    const root = editorRef.current;
    root.setAttribute('dir', 'ltr');
    stripBidiControlCharsFromRoot(root);
    root.querySelectorAll('[dir="rtl"]').forEach((el) => {
      el.setAttribute('dir', 'ltr');
    });
  }, []);

  /**
   * Hydrate the visual editor from React state only when the editing context changes.
   * Do NOT depend on `editorHtml` here — updating innerHTML every keystroke resets the caret
   * and breaks typing direction for contentEditable (feels like RTL / reversed lines).
   */
  useEffect(() => {
    if (!modalOpen || !isVisualMode || !editorRef.current) return;
    editorRef.current.innerHTML = he.decode(editorHtml || '');
    stripBidiControlCharsFromRoot(editorRef.current);
    normalizeEditorDirection();
    const t = setTimeout(updateActiveStyles, 50);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: avoid re-hydrate on each keystroke
  }, [modalOpen, isVisualMode, form.id, updateActiveStyles, normalizeEditorDirection]);

  useEffect(() => {
    dispatch(fetchBlogStats());
    return () => {
      dispatch(resetBlogs());
    };
  }, [dispatch]);

  useEffect(() => {
    dispatch(
      fetchBlogs({
        page: currentPage,
        limit: pageSize,
        search: searchTerm,
        status: statusFilter,
      })
    );
  }, [dispatch, currentPage, pageSize, searchTerm, statusFilter]);

  const insertFormat = useCallback(
    (command, value) => {
      if (!editorRef.current) return;
      editorRef.current.focus();

      const run = () => {
        switch (command) {
          case 'bold':
            document.execCommand('bold', false, null);
            break;
          case 'italic':
            document.execCommand('italic', false, null);
            break;
          case 'underline':
            document.execCommand('underline', false, null);
            break;
          case 'strikeThrough':
            document.execCommand('strikeThrough', false, null);
            break;
          case 'subscript':
            document.execCommand('subscript', false, null);
            break;
          case 'superscript':
            document.execCommand('superscript', false, null);
            break;
          case 'list':
            document.execCommand('insertUnorderedList', false, null);
            break;
          case 'orderedList':
            document.execCommand('insertOrderedList', false, null);
            break;
          case 'link': {
            const url = window.prompt('Enter URL:', 'https://');
            if (url) document.execCommand('createLink', false, url);
            break;
          }
          case 'unlink':
            document.execCommand('unlink', false, null);
            break;
          case 'code':
            document.execCommand('formatBlock', false, 'pre');
            break;
          case 'p':
            document.execCommand('formatBlock', false, 'p');
            break;
          case 'h2':
            document.execCommand('formatBlock', false, 'h2');
            break;
          case 'h3':
            document.execCommand('formatBlock', false, 'h3');
            break;
          case 'h4':
            document.execCommand('formatBlock', false, 'h4');
            break;
          case 'blockquote':
            document.execCommand('formatBlock', false, 'blockquote');
            break;
          case 'justifyLeft':
            document.execCommand('justifyLeft', false, null);
            break;
          case 'justifyCenter':
            document.execCommand('justifyCenter', false, null);
            break;
          case 'justifyRight':
            document.execCommand('justifyRight', false, null);
            break;
          case 'justifyFull':
            document.execCommand('justifyFull', false, null);
            break;
          case 'outdent':
            document.execCommand('outdent', false, null);
            break;
          case 'indent':
            document.execCommand('indent', false, null);
            break;
          case 'undo':
            document.execCommand('undo', false, null);
            break;
          case 'redo':
            document.execCommand('redo', false, null);
            break;
          case 'removeFormat':
            document.execCommand('removeFormat', false, null);
            break;
          case 'insertHorizontalRule':
            document.execCommand('insertHorizontalRule', false, null);
            break;
          case 'insertImage': {
            const img = window.prompt('Image URL:', 'https://');
            if (img) document.execCommand('insertImage', false, img);
            break;
          }
          case 'foreColor':
            if (value) document.execCommand('foreColor', false, value);
            break;
          case 'hiliteColor':
            if (value) document.execCommand('hiliteColor', false, value);
            break;
          case 'fontName':
            if (value) document.execCommand('fontName', false, value);
            break;
          default:
            break;
        }
      };

      run();
      stripBidiControlCharsFromRoot(editorRef.current);
      normalizeEditorDirection();
      setEditorHtml(editorRef.current.innerHTML);
      updateActiveStyles();
    },
    [updateActiveStyles, normalizeEditorDirection]
  );

  const pagedRows = posts;

  const applySampleContent = useCallback((sampleId) => {
    const sample = SAMPLE_BLOG_ARTICLES.find((s) => s.id === sampleId) || SAMPLE_BLOG_ARTICLES[0];
    const { post } = sample;
    setForm((f) => ({
      ...f,
      title: post.title,
      heroSource: 'url',
      heroFile: null,
      imageBase: post.imageBase,
    }));
    setEditorHtml(post.content);
    setIsVisualMode(true);
    toast.success(`Loaded: ${sample.label}`);
  }, []);

  const openCreate = () => {
    setForm(emptyForm());
    setEditorHtml('');
    setIsVisualMode(true);
    setModalOpen(true);
  };

  const openEdit = (post) => {
    setForm(rowToForm(post));
    setEditorHtml(post.content || '');
    setIsVisualMode(true);
    setModalOpen(true);
  };

  const updateGalleryRow = (index, patch) => {
    setForm((f) => {
      const rows = [...(f.galleryRows || [])];
      rows[index] = { ...rows[index], ...patch };
      return { ...f, galleryRows: rows };
    });
  };

  const setGalleryRowSource = (index, source) => {
    setForm((f) => {
      const rows = [...(f.galleryRows || [])];
      rows[index] =
        source === 'url'
          ? { source: 'url', url: rows[index]?.url || '', file: null }
          : { source: 'file', url: '', file: rows[index]?.file || null };
      return { ...f, galleryRows: rows };
    });
  };

  const addGalleryRow = () => {
    setForm((f) => ({ ...f, galleryRows: [...(f.galleryRows || []), emptyGalleryRow()] }));
  };

  const removeGalleryRow = (index) => {
    setForm((f) => {
      const g = (f.galleryRows || []).filter((_, j) => j !== index);
      return { ...f, galleryRows: g.length ? g : [emptyGalleryRow()] };
    });
  };

  const handleSave = useCallback(
    async (e) => {
      e.preventDefault();
      if (!form.title.trim()) {
        toast.error('Title is required');
        return;
      }
      const htmlContent =
        isVisualMode && editorRef.current ? editorRef.current.innerHTML : editorHtml;

      const generatedSlug = uniqueSlugFromTitle(form.title, posts, form.id);
      const generatedExcerpt = excerptFromHtml(htmlContent, form.title);

      const existing = form.id ? posts.find((p) => blogDocId(p) === String(form.id)) : null;
      const categoryToSave =
        (existing && existing.category && String(existing.category).trim()) || DEFAULT_BLOG_CATEGORY;

      const next = formToPost(
        { ...form, content: htmlContent },
        form.id,
        {
          imageBase: (form.imageBase || '').trim(),
          gallery: [],
          slug: generatedSlug,
          excerpt: generatedExcerpt,
          category: categoryToSave,
        }
      );

      const formData = buildBlogFormData(form, htmlContent, {
        slug: next.slug,
        excerpt: next.excerpt,
        category: next.category,
        priority: next.priority,
        tags: next.tags,
      });

      try {
        if (form.id) {
          await dispatch(updateBlog(formData)).unwrap();
        } else {
          await dispatch(createBlog(formData)).unwrap();
        }
        await dispatch(fetchBlogStats()).unwrap();
        await dispatch(
          fetchBlogs({
            page: currentPage,
            limit: pageSize,
            search: searchTerm,
            status: statusFilter,
          })
        ).unwrap();
        setModalOpen(false);
        toast.success(form.id ? 'Post updated' : 'Post created');
      } catch (err) {
        toast.error(typeof err === 'string' ? err : err?.message || 'Save failed');
      }
    },
    [form, posts, isVisualMode, editorHtml, dispatch, currentPage, pageSize, searchTerm, statusFilter]
  );

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const id = blogDocId(deleteTarget);
    if (!id) return;
    try {
      await dispatch(deleteBlog(id)).unwrap();
      await dispatch(fetchBlogStats()).unwrap();
      await dispatch(
        fetchBlogs({
          page: currentPage,
          limit: pageSize,
          search: searchTerm,
          status: statusFilter,
        })
      ).unwrap();
      setDeleteOpen(false);
      setDeleteTarget(null);
      toast.success('Post deleted');
    } catch (err) {
      toast.error(typeof err === 'string' ? err : err?.message || 'Delete failed');
    }
  };

  const columns = [
    {
      header: 'Post',
      className: 'min-w-[220px]',
      cell: (row) => (
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-lg border border-slate-200 overflow-hidden shrink-0 bg-slate-100">
            {row.imageBase ? (
              <img src={row.imageBase} alt="" className="w-full h-full object-cover" loading="lazy" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300">
                <ImageIcon size={18} />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-md font-bold text-slate-900 leading-snug line-clamp-2">{row.title}</p>
            <p className="text-md font-medium text-slate-400 mt-0.5 truncate">/{row.slug}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Author',
      cell: (row) => (
        <span className="text-md font-medium text-slate-600 flex items-center gap-1.5">
          <User size={14} className="text-slate-400 shrink-0" />
          {row.author}
        </span>
      ),
    },
    {
      header: 'Priority',
      cell: (row) => (
        <span className="text-md font-bold text-slate-700 tabular-nums" title="Lower number = higher priority in lists">
          {row.priority ?? '—'}
        </span>
      ),
    },
    {
      header: 'Status',
      cell: (row) => <TableBadge>{row.status || 'draft'}</TableBadge>,
    },
    {
      header: '',
      className: 'w-[100px]',
      cell: (row) => (
        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-primary/5 hover:text-primary hover:border-primary/20 transition-all"
            title="Edit"
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleteTarget(row);
              setDeleteOpen(true);
            }}
            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 transition-all"
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  const toolbarBtn = (cmd, title, Icon, activeKey) => (
    <button
      key={cmd}
      type="button"
      title={title}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => insertFormat(cmd)}
      className={tbBtn(activeKey ? activeStyles[activeKey] : false)}
    >
      <Icon className="w-3.5 h-3.5" />
    </button>
  );

  return (
    <div className="space-y-6 pb-20">
      <style dangerouslySetInnerHTML={{ __html: RICH_EDITOR_CSS }} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white px-6 py-4 rounded-lg border border-slate-200 shadow-sm gap-4">
        <div className="flex gap-3 sm:gap-4">
          <span className="p-2.5 rounded-xl bg-primary/10 text-primary border border-primary/15 h-fit shrink-0 self-start">
            <BookOpen className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-slate-900 leading-tight">Blogs</h2>
            <p className="text-md text-slate-500 mt-1.5 font-medium">
              Create and organize articles for the public website. Posts are stored in the database and served from the API.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn-page-action gap-2 font-bold active:scale-[0.98] shrink-0"
        >
          <Plus size={18} />
          New post
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total posts', value: stats.total, icon: FileText, accent: 'text-blue-600 bg-blue-50 border-blue-100' },
          { label: 'Published', value: stats.published, icon: Sparkles, accent: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
          { label: 'Drafts', value: stats.draft, icon: Clock, accent: 'text-primary bg-primary-50 border-primary/20' },
          { label: 'Archived', value: stats.archived, icon: BookOpen, accent: 'text-slate-600 bg-slate-50 border-slate-200' },
        ].map((s) => (
          <div
            key={s.label}
            className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center gap-4 hover:border-primary/25 transition-colors"
          >
            <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${s.accent}`}>
              <s.icon size={20} />
            </div>
            <div>
              <p className="text-md font-semibold text-slate-500">{s.label}</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums leading-tight mt-0.5">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white px-5 py-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {['all', 'published', 'draft', 'archived'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                dispatch(setBlogPage(1));
                setStatusFilter(key);
              }}
              className={`px-4 py-2 rounded-lg text-md font-bold capitalize transition-all border ${
                statusFilter === key
                  ? 'bg-primary text-white border-primary shadow-sm'
                  : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {key === 'all' ? 'All' : key}
            </button>
          ))}
        </div>
        <div className="relative w-full lg:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => {
              dispatch(setBlogPage(1));
              setSearchTerm(e.target.value);
            }}
            placeholder="Search title, slug, author, tags…"
            className={`${FORM_INPUT} pl-10`}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
          <h3 className="text-md font-bold text-slate-800">All posts</h3>
          <span className="text-md font-medium text-slate-400 tabular-nums">
            {totalItems} {totalItems === 1 ? 'post' : 'posts'} · sorted by priority
          </span>
        </div>
        <DataTable columns={columns} data={pagedRows} loading={loading} emptyMessage="No posts match your filters" emptyIcon={BookOpen} />
        <div className="px-5 py-3 border-t border-slate-100">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={(p) => dispatch(setBlogPage(p))}
          />
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={form.id ? 'Edit post' : 'New post'} size="4xl">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">
            <div className="md:col-span-1">
              <label className={FORM_LABEL}>
                Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className={FORM_INPUT}
                placeholder="e.g. First-Time Home Buyer Checklist"
                maxLength={200}
              />
              <p className="text-sm text-slate-500 font-medium mt-1">
                Slug for <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">/blog/…</code> is generated from the title when you save (unique if the same title exists).
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {SAMPLE_BLOG_ARTICLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => applySampleContent(sample.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition-colors"
                  >
                    <Sparkles size={14} />
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>
         
            <div>
              <label className={FORM_LABEL}>Status</label>
              <Select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                options={STATUS_OPTIONS}
                labelClassName="hidden"
                containerClassName="!gap-1.5"
                className={SELECT_FORM}
              />
            </div>

            <div>
              <label className={FORM_LABEL}>Author</label>
              <input
                type="text"
                value={form.author}
                onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                className={FORM_INPUT}
                placeholder="Display name"
              />
            </div>

            <div>
              <label className={FORM_LABEL}>Priority</label>
              <input
                type="number"
                min={0}
                max={99999}
                value={form.priority}
                onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                className={FORM_INPUT}
              />
              <p className="text-xs text-slate-400 mt-1 font-medium leading-snug">Lower number = earlier in lists when sorted by priority.</p>
            </div>

            {/* Featured on homepage: restore react-switch + isFeatured when needed */}

            <div className="md:col-span-2 space-y-2 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <label className={`${FORM_LABEL} mb-0`}>Hero image</label>
                <div className="flex bg-slate-100 rounded-md p-0.5 gap-0.5 border border-slate-200 shrink-0">
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, heroSource: 'url', heroFile: null }))}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5 ${
                      form.heroSource === 'url' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <Link2 size={12} strokeWidth={2.25} />
                    Image URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, heroSource: 'file', heroFile: null, imageBase: '' }))}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5 ${
                      form.heroSource === 'file' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <Upload size={12} strokeWidth={2.25} />
                    Upload file
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Use a public <span className="font-semibold text-slate-700">https:// image URL</span> or upload a file (JPG, PNG, WebP). Base64 is not stored — files go to Cloudinary on save.
              </p>
              {form.heroSource === 'url' && form.imageBase?.trim() && (
                <div className="rounded-lg border border-slate-200 overflow-hidden bg-white max-w-[280px]">
                  <img
                    src={form.imageBase.trim()}
                    alt="Hero preview"
                    className="w-full h-32 object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}
              {form.heroSource === 'url' ? (
                <input
                  type="url"
                  value={form.imageBase}
                  onChange={(e) => setForm((f) => ({ ...f, imageBase: e.target.value }))}
                  className={FORM_INPUT}
                  placeholder="https://…"
                />
              ) : (
                <div className="space-y-2">
                  <input
                    key={`hero-file-${form.id || 'new'}`}
                    type="file"
                    accept="image/*"
                    className={`${FORM_INPUT} cursor-pointer file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-md file:font-semibold file:bg-primary/10 file:text-primary`}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, heroFile: e.target.files?.[0] || null }))
                    }
                  />
                  {form.heroFile && (
                    <p className="text-md font-medium text-slate-600">
                      Selected: <span className="text-slate-900">{form.heroFile.name}</span>
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* <div className="md:col-span-2 space-y-2 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label className={`${FORM_LABEL} mb-0`}>Gallery images</label>
                <button
                  type="button"
                  onClick={addGalleryRow}
                  className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                >
                  <Plus size={14} />
                  Add row
                </button>
              </div>
              <p className="text-xs text-slate-500 font-medium -mt-0.5">
                Each row: URL or file. Empty rows are skipped on save.
              </p>
              <div className="space-y-2">
                {(form.galleryRows || []).map((row, i) => (
                  <div key={i} className="rounded-md border border-slate-200 bg-white p-2 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex bg-slate-100 rounded-md p-0.5 gap-0.5 border border-slate-200">
                        <button
                          type="button"
                          onClick={() => setGalleryRowSource(i, 'url')}
                          className={`px-2 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1 ${
                            row.source === 'url' ? 'bg-white text-primary shadow-sm' : 'text-slate-500'
                          }`}
                        >
                          <Link2 size={12} />
                          URL
                        </button>
                        <button
                          type="button"
                          onClick={() => setGalleryRowSource(i, 'file')}
                          className={`px-2 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1 ${
                            row.source === 'file' ? 'bg-white text-primary shadow-sm' : 'text-slate-500'
                          }`}
                        >
                          <Upload size={12} />
                          File
                        </button>
                      </div>
                      {(form.galleryRows || []).length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeGalleryRow(i)}
                          className="p-1.5 rounded-md border border-slate-200 text-rose-500 hover:bg-rose-50 shrink-0"
                          title="Remove row"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    {row.source === 'url' ? (
                      <input
                        type="url"
                        value={row.url || ''}
                        onChange={(e) => updateGalleryRow(i, { url: e.target.value })}
                        className={`${FORM_INPUT} text-sm py-2`}
                        placeholder="https://…"
                      />
                    ) : (
                      <div className="space-y-1">
                        <input
                          key={`gal-${form.id || 'new'}-${i}-${row.source}`}
                          type="file"
                          accept="image/*"
                          className={`${FORM_INPUT} text-sm py-2 cursor-pointer file:mr-2 file:py-0.5 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary`}
                          onChange={(e) =>
                            updateGalleryRow(i, { file: e.target.files?.[0] || null })
                          }
                        />
                        {row.file && (
                          <p className="text-xs font-medium text-slate-600 truncate">{row.file.name}</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div> */}

            <div className="md:col-span-2 space-y-2">
              <div className="rounded-lg border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-primary/10 focus-within:border-primary transition-shadow bg-white">
                <div
                  className="rich-editor-wrap min-h-[180px] w-full overflow-y-auto max-h-[min(42vh,280px)] block"
                  dir="ltr"
                >
                  {isVisualMode ? (
                    <div
                      ref={editorRef}
                      contentEditable
                      dir="ltr"
                      suppressContentEditableWarning
                      onPaste={(e) => {
                        e.preventDefault();
                        if (!editorRef.current) return;
                        editorRef.current.focus();
                        const html = e.clipboardData.getData('text/html');
                        const plain = e.clipboardData.getData('text/plain') || '';
                        if (html) {
                          const cleaned = html.replace(BIDI_CTRL_RE, '');
                          try {
                            document.execCommand('insertHTML', false, cleaned);
                          } catch {
                            document.execCommand('insertText', false, plain.replace(BIDI_CTRL_RE, ''));
                          }
                        } else {
                          document.execCommand('insertText', false, plain.replace(BIDI_CTRL_RE, ''));
                        }
                        stripBidiControlCharsFromRoot(editorRef.current);
                        normalizeEditorDirection();
                        setEditorHtml(editorRef.current.innerHTML);
                        updateActiveStyles();
                      }}
                      onInput={(e) => {
                        normalizeEditorDirection();
                        setEditorHtml(e.currentTarget.innerHTML);
                        updateActiveStyles();
                      }}
                      onKeyUp={() => {
                        normalizeEditorDirection();
                        updateActiveStyles();
                      }}
                      onMouseUp={() => {
                        normalizeEditorDirection();
                        updateActiveStyles();
                      }}
                      onFocus={() => {
                        normalizeEditorDirection();
                        updateActiveStyles();
                      }}
                      className="w-full px-3 py-2.5 min-h-[180px] outline-none text-slate-800 text-sm leading-relaxed rich-editor"
                      placeholder="Write your article. Use the toolbar for formatting…"
                    />
                  ) : (
                    <textarea
                      dir="ltr"
                      value={editorHtml}
                      onChange={(e) => setEditorHtml(e.target.value)}
                      className="w-full px-3 py-2.5 min-h-[180px] outline-none text-slate-800 text-sm font-mono border-0 focus:ring-0 resize-y bg-slate-50/50"
                      placeholder="Raw HTML source"
                      style={{ minHeight: '180px' }}
                    />
                  )}
                </div>

                <div className="border-t border-slate-200 bg-slate-50 px-2 py-2">
                  {isVisualMode ? (
                    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2 sm:gap-y-1.5">
                      <div className="w-full sm:w-auto sm:max-w-[200px] shrink-0">
                        <label className="sr-only">Font family</label>
                        <select
                          aria-label="Font family"
                          defaultValue=""
                          onChange={(e) => {
                            const v = e.target.value;
                            if (v) insertFormat('fontName', v);
                            e.target.value = '';
                          }}
                          className={`${FORM_INPUT} py-2 text-sm cursor-pointer`}
                        >
                          {FONT_OPTIONS.map((o) => (
                            <option key={o.value || 'default'} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex flex-wrap items-center gap-0.5 sm:flex-1">
                        {toolbarBtn('undo', 'Undo', Undo2)}
                        {toolbarBtn('redo', 'Redo', Redo2)}
                        <span className="w-px h-5 bg-slate-200 mx-0.5" />
                        {toolbarBtn('bold', 'Bold', Bold, 'bold')}
                        {toolbarBtn('italic', 'Italic', Italic, 'italic')}
                        {toolbarBtn('underline', 'Underline', Underline, 'underline')}
                        {toolbarBtn('strikeThrough', 'Strikethrough', Strikethrough, 'strikeThrough')}
                        {toolbarBtn('subscript', 'Subscript', Subscript, 'subscript')}
                        {toolbarBtn('superscript', 'Superscript', Superscript, 'superscript')}
                        <span className="w-px h-5 bg-slate-200 mx-0.5" />
                        {toolbarBtn('h2', 'Heading 2', Heading2)}
                        {toolbarBtn('h3', 'Heading 3', Heading3)}
                        {toolbarBtn('h4', 'Heading 4', Heading4)}
                        {toolbarBtn('p', 'Paragraph', Baseline)}
                        {toolbarBtn('blockquote', 'Quote', Quote)}
                        {toolbarBtn('code', 'Preformatted / code block', Code, 'code')}
                        <span className="w-px h-5 bg-slate-200 mx-0.5" />
                        {toolbarBtn('list', 'Bullet list', List, 'list')}
                        {toolbarBtn('orderedList', 'Numbered list', ListOrdered, 'orderedList')}
                        {toolbarBtn('outdent', 'Outdent', IndentDecrease)}
                        {toolbarBtn('indent', 'Indent', IndentIncrease)}
                        <span className="w-px h-5 bg-slate-200 mx-0.5" />
                        {toolbarBtn('justifyLeft', 'Align left', AlignLeft)}
                        {toolbarBtn('justifyCenter', 'Align center', AlignCenter)}
                        {toolbarBtn('justifyRight', 'Align right', AlignRight)}
                        {toolbarBtn('justifyFull', 'Justify', AlignJustify)}
                        <span className="w-px h-5 bg-slate-200 mx-0.5" />
                        {toolbarBtn('link', 'Insert link', Link)}
                        {toolbarBtn('unlink', 'Remove link', Unlink)}
                        {toolbarBtn('insertImage', 'Insert image', ImagePlus)}
                        {toolbarBtn('insertHorizontalRule', 'Horizontal rule', Minus)}
                        {toolbarBtn('removeFormat', 'Clear formatting', RemoveFormatting)}
                        <span className="w-px h-5 bg-slate-200 mx-0.5" />
                        <div className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-0.5" title="Text color">
                          <span className="text-xs font-bold text-slate-500">A</span>
                          <input
                            type="color"
                            className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                            defaultValue="#0f172a"
                            onMouseDown={(e) => e.preventDefault()}
                            onChange={(e) => insertFormat('foreColor', e.target.value)}
                          />
                        </div>
                        <div className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-0.5" title="Highlight color">
                          <span className="text-xs font-bold text-amber-600">H</span>
                          <input
                            type="color"
                            className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                            defaultValue="#fef08a"
                            onMouseDown={(e) => e.preventDefault()}
                            onChange={(e) => insertFormat('hiliteColor', e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="flex justify-end sm:ml-auto w-full sm:w-auto pt-1 sm:pt-0 border-t border-slate-200/80 sm:border-0 mt-1 sm:mt-0">
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            if (isVisualMode && editorRef.current) {
                              setEditorHtml(editorRef.current.innerHTML);
                            }
                            setIsVisualMode(!isVisualMode);
                          }}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-primary text-xs font-semibold transition-colors"
                        >
                          {isVisualMode ? (
                            <>
                              <Code className="w-3.5 h-3.5 text-slate-400" />
                              Source HTML
                            </>
                          ) : (
                            <>
                              <Globe className="w-3.5 h-3.5 text-slate-400" />
                              Visual editor
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm font-medium text-slate-500 px-1 py-0.5">HTML source — switch back to visual to use the toolbar.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="md:col-span-2 border-t border-slate-100 pt-3">
              <p className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                <Tag size={14} className="text-primary" />
                SEO & discovery
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={FORM_LABEL}>Meta title</label>
                  <input
                    type="text"
                    value={form.metaTitle}
                    onChange={(e) => setForm((f) => ({ ...f, metaTitle: e.target.value }))}
                    className={FORM_INPUT}
                    placeholder="Override the browser tab title when set"
                    maxLength={70}
                  />
                </div>
                <div>
                  <label className={FORM_LABEL}>Tags</label>
                  <input
                    type="text"
                    value={form.tagsText}
                    onChange={(e) => setForm((f) => ({ ...f, tagsText: e.target.value }))}
                    className={FORM_INPUT}
                    placeholder="Comma-separated: hyderabad, rera, buyers"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={FORM_LABEL}>Meta description</label>
                  <textarea
                    value={form.metaDescription}
                    onChange={(e) => setForm((f) => ({ ...f, metaDescription: e.target.value }))}
                    className={`${FORM_TEXTAREA} min-h-[72px]`}
                    rows={2}
                    placeholder="Search result description"
                    maxLength={160}
                  />
                </div>

              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-5 py-2.5 rounded-lg border border-slate-200 bg-white text-md font-bold text-slate-600 hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-page-action font-bold"
            >
              {form.id ? 'Update post' : 'Create post'}
            </button>
          </div>
        </form>
      </Modal>

      <DeleteModel
        isOpen={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        itemType="blog post"
        title="Delete post"
        itemName={deleteTarget?.title}
      />
    </div>
  );
}
