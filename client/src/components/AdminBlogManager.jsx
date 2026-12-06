import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Bold,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Code2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Heading2,
  Heading3,
  HelpCircle,
  Image as ImageIcon,
  Link2,
  List,
  Loader2,
  PenSquare,
  Plus,
  Quote,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../utils/api';
import {
  BLOG_CATEGORIES,
  CATEGORY_STYLES,
  formatBlogDate,
  parseArticleBlocks,
  slugifyText,
} from '../utils/blogService';
import { useApp } from '../context/AppContext';
import BlogArticleRenderer from './BlogArticleRenderer';
import ImageUploadField from './ImageUploadField';

const EMPTY_FORM = {
  title: '',
  slug: '',
  category: 'Web & Apps',
  tags: '',
  focusKeyword: '',
  metaTitle: '',
  metaDescription: '',
  coverImage: '',
  coverImageAlt: '',
  faqs: [],
  excerpt: '',
  content: '',
  featured: false,
  published: true,
};

export default function AdminBlogManager({
  posts: controlledPosts,
  loading: controlledLoading,
  error: controlledError,
  onPostsChange,
}) {
  const { isAdmin, showToast } = useApp();
  const isControlled = Array.isArray(controlledPosts) && typeof onPostsChange === 'function';

  const [internalPosts, setInternalPosts] = useState([]);
  const [internalLoading, setInternalLoading] = useState(!isControlled);
  const [internalError, setInternalError] = useState('');

  const posts = isControlled ? controlledPosts : internalPosts;
  const loading = isControlled ? Boolean(controlledLoading) : internalLoading;
  const apiError = isControlled ? controlledError || '' : internalError;
  const updatePosts = isControlled ? onPostsChange : setInternalPosts;

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [editorMode, setEditorMode] = useState('write'); // 'write' | 'preview'
  const [showSeoOptions, setShowSeoOptions] = useState(false);
  const [showFaqs, setShowFaqs] = useState(false);
  const [listSearch, setListSearch] = useState('');
  const [listStatusFilter, setListStatusFilter] = useState('all'); // 'all' | 'published' | 'draft'
  const contentRef = useRef(null);

  useEffect(() => {
    if (!isAdmin || isControlled) return;
    let active = true;
    setInternalLoading(true);
    setInternalError('');
    api
      .getBlogs({ includeDrafts: 'true' })
      .then((res) => {
        if (active) setInternalPosts(res.posts || []);
      })
      .catch((err) => {
        if (active) setInternalError(err.message || 'Could not reach the blog API. Make sure the backend server is running.');
      })
      .finally(() => {
        if (active) setInternalLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAdmin, isControlled]);

  const filteredPosts = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    return posts.filter((post) => {
      const isPub = post.published !== false;
      if (listStatusFilter === 'published' && !isPub) return false;
      if (listStatusFilter === 'draft' && isPub) return false;
      if (!q) return true;
      return [post.title, post.slug, post.category, post.excerpt, ...(post.tags || [])].some((v) =>
        v?.toLowerCase().includes(q)
      );
    });
  }, [posts, listSearch, listStatusFilter]);

  const effectiveSlug = slugifyText(form.slug || form.title) || 'your-article-slug';
  const effectiveMetaTitle = (form.metaTitle || form.title || 'Your SEO Article Title | Kolab Engineer').trim();
  const effectiveMetaDesc = (
    form.metaDescription ||
    form.excerpt ||
    'Write a clear summary so readers and search engines immediately understand what this article solves.'
  ).trim();

  const wordCount = form.content.trim() ? form.content.trim().split(/\s+/).length : 0;
  const estMinutes = Math.max(1, Math.round(wordCount / 180));

  const previewData = useMemo(() => parseArticleBlocks(form.content), [form.content]);

  const seoChecks = useMemo(() => {
    const titleLen = (form.metaTitle || form.title).trim().length;
    const descLen = (form.metaDescription || form.excerpt).trim().length;
    const kw = form.focusKeyword.trim().toLowerCase();
    const hasSubheadings = /^##\s+/m.test(form.content);
    const hasTags = form.tags.split(',').some((t) => t.trim().length > 0);
    const hasLink = /\[[^\]]+\]\((\/|https?:\/\/)/.test(form.content);
    const hasValidFaqs = (form.faqs || []).some((f) => f.question?.trim() && f.answer?.trim());

    const checks = [
      {
        label: 'SEO title is 35–65 characters',
        ok: titleLen >= 35 && titleLen <= 65,
      },
      {
        label: 'Meta description is 110–160 characters',
        ok: descLen >= 110 && descLen <= 160,
      },
      {
        label: 'Includes ## subheadings (builds TOC)',
        ok: hasSubheadings,
      },
      {
        label: 'Focus keyword in title & body',
        ok: Boolean(
          kw &&
            (form.title + ' ' + form.metaTitle).toLowerCase().includes(kw) &&
            form.content.toLowerCase().includes(kw)
        ),
      },
      {
        label: 'Has SEO topic tags',
        ok: hasTags,
      },
      {
        label: 'Includes an internal link or FAQ',
        ok: hasLink || hasValidFaqs,
      },
    ];

    const passed = checks.filter((c) => c.ok).length;
    const score = Math.round((passed / checks.length) * 100);
    return { checks, score };
  }, [form]);

  if (!isAdmin) return null;

  function insertSnippet(before, after = '', placeholder = '') {
    const el = contentRef.current;
    if (!el) {
      setForm((prev) => ({ ...prev, content: `${prev.content}${before}${placeholder}${after}` }));
      return;
    }
    const start = el.selectionStart ?? form.content.length;
    const end = el.selectionEnd ?? form.content.length;
    const selected = form.content.slice(start, end) || placeholder;
    const updated = form.content.slice(0, start) + before + selected + after + form.content.slice(end);
    setForm((prev) => ({ ...prev, content: updated }));
    setEditorMode('write');

    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      el.setSelectionRange(cursorStart, cursorStart + selected.length);
    });
  }

  function addFaqRow() {
    setForm((prev) => ({
      ...prev,
      faqs: [...(prev.faqs || []), { question: '', answer: '' }],
    }));
    setShowFaqs(true);
  }

  function updateFaqRow(index, key, value) {
    setForm((prev) => ({
      ...prev,
      faqs: (prev.faqs || []).map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    }));
  }

  function removeFaqRow(index) {
    setForm((prev) => ({
      ...prev,
      faqs: (prev.faqs || []).filter((_, i) => i !== index),
    }));
  }

  function startEdit(post) {
    setEditingId(post._id);
    setEditorMode('write');
    setForm({
      title: post.title || '',
      slug: post.slug || '',
      category: post.category || 'Web & Apps',
      tags: (post.tags || []).join(', '),
      focusKeyword: post.focusKeyword || '',
      metaTitle: post.metaTitle || '',
      metaDescription: post.metaDescription || '',
      coverImage: post.coverImage || '',
      coverImageAlt: post.coverImageAlt || '',
      faqs: Array.isArray(post.faqs) ? post.faqs.map((f) => ({ question: f.question || '', answer: f.answer || '' })) : [],
      excerpt: post.excerpt || '',
      content: post.content || '',
      featured: Boolean(post.featured),
      published: post.published !== false,
    });
    if (post.faqs?.length) setShowFaqs(true);
    document.getElementById('blog-studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function resetForm() {
    setEditingId(null);
    setEditorMode('write');
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    if (!form.title.trim() || !form.excerpt.trim() || !form.content.trim()) {
      showToast('Title, excerpt, and article content are required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const cleanFaqs = (form.faqs || [])
        .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }))
        .filter((f) => f.question && f.answer);

      const payload = {
        ...form,
        slug: form.slug.trim() ? slugifyText(form.slug) : '',
        coverImage: form.coverImage.trim(),
        coverImageAlt: form.coverImageAlt.trim(),
        faqs: cleanFaqs,
        tags: form.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };

      if (editingId) {
        const res = await api.updateBlog(editingId, payload);
        updatePosts((prev) => prev.map((p) => (p._id === editingId ? res.post : p)));
        showToast('Blog post updated successfully');
      } else {
        const res = await api.createBlog(payload);
        updatePosts((prev) => [res.post, ...prev]);
        showToast(payload.published ? 'Blog post published live!' : 'Saved as admin draft');
      }
      resetForm();
    } catch (err) {
      showToast(err.message || 'Could not save blog post', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(post) {
    try {
      const nextPublished = !post.published;
      const res = await api.updateBlog(post._id, { published: nextPublished });
      updatePosts((prev) => prev.map((p) => (p._id === post._id ? res.post : p)));
      showToast(nextPublished ? 'Article is now public on /blogs' : 'Moved article to Drafts', 'info');
    } catch (err) {
      showToast(err.message || 'Could not update publish status', 'error');
    }
  }

  async function handleDelete(id) {
    try {
      await api.deleteBlog(id);
      updatePosts((prev) => prev.filter((p) => p._id !== id));
      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      showToast('Blog post deleted', 'info');
    } catch (err) {
      showToast(err.message || 'Could not delete blog post', 'error');
    }
  }

  const publishedCount = posts.filter((p) => p.published !== false).length;
  const draftCount = posts.length - publishedCount;
  const activeFaqCount = (form.faqs || []).filter((f) => f.question?.trim() && f.answer?.trim()).length;

  return (
    <section
      id="blog-studio"
      aria-labelledby="admin-blog-studio-heading"
      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-soft backdrop-blur-sm"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-white via-orange-50/40 to-white px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <h2 id="admin-blog-studio-heading" className="text-base font-bold text-slate-900">
            Blog &amp; SEO studio
            <span className="ml-2 rounded-full bg-orange-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-orange-700">
              {publishedCount} live · {draftCount} drafts
            </span>
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Write with formatting tools, live preview, optional FAQs, and automatic XML sitemap updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/blogs/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-sky-300 hover:bg-sky-50/50 hover:text-sky-800"
          >
            <Globe className="h-3.5 w-3.5 text-sky-500" />
            Sitemap
          </a>
          <Link
            to="/blogs"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-sky-300 hover:bg-sky-50/50 hover:text-sky-800"
          >
            Public blogs <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </Link>
        </div>
      </div>

      <div className="p-5 sm:p-6">

      {apiError && (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
          {apiError}
        </div>
      )}

      <div className="mt-6 grid gap-7 lg:grid-cols-12">
        {/* LEFT: CREATE / EDIT FORM + FORMATTING TOOLBAR + LIVE PREVIEW */}
        <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
              {editingId ? 'Edit Article' : 'Write New Article'}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-3.5 w-3.5" />
                Cancel edit
              </button>
            )}
          </div>

          <div>
            <label htmlFor="blog-title" className="mb-1 block text-xs font-bold text-slate-700">
              Article Title (H1) *
            </label>
            <input
              id="blog-title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., 5 Ways to Cut ESP32 Deep-Sleep Power Draw Below 20 µA"
              className="auth-field"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="blog-category" className="mb-1 block text-xs font-bold text-slate-700">
                Category
              </label>
              <select
                id="blog-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="auth-field bg-slate-50 font-semibold"
              >
                {BLOG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="blog-tags" className="mb-1 block text-xs font-bold text-slate-700">
                Topic Tags (comma separated)
              </label>
              <input
                id="blog-tags"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                placeholder="ESP32, PCB Design, Technical SEO"
                className="auth-field font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <label htmlFor="blog-excerpt" className="mb-1 block text-xs font-bold text-slate-700">
              Article Excerpt (Shown on Blog Cards) *
            </label>
            <textarea
              id="blog-excerpt"
              required
              rows={2}
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              placeholder="1–2 crisp sentences summarizing what readers will learn..."
              className="auth-field resize-none"
            />
          </div>

          {/* CONTENT EDITOR WITH FORMATTING TOOLBAR & WRITE / PREVIEW TOGGLE */}
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="blog-content" className="text-xs font-bold text-slate-700">
                Full Article Content *
              </label>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-slate-400">
                  {wordCount} words • ~{estMinutes} min read
                </span>
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setEditorMode('write')}
                    className={`rounded-md px-2.5 py-1 transition ${
                      editorMode === 'write' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    Write
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode('preview')}
                    className={`rounded-md px-2.5 py-1 transition ${
                      editorMode === 'preview' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    Preview
                  </button>
                </div>
              </div>
            </div>

            {editorMode === 'write' ? (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-100">
                {/* 1-Row Easy Formatting Toolbar */}
                <div className="flex flex-wrap items-center gap-1 border-b border-slate-200/80 bg-white px-2.5 py-1.5">
                  {[
                    { icon: Heading2, title: 'Insert Section Heading (H2)', action: () => insertSnippet('\n\n## ', '\n', 'Section Heading') },
                    { icon: Heading3, title: 'Insert Subheading (H3)', action: () => insertSnippet('\n\n### ', '\n', 'Subheading') },
                    { icon: Bold, title: 'Bold text', action: () => insertSnippet('**', '**', 'important term') },
                    { icon: List, title: 'Bullet list', action: () => insertSnippet('\n- ', '\n- Second point', 'First key point') },
                    { icon: Quote, title: 'Tip / Callout quote', action: () => insertSnippet('\n\n> ', '\n', 'Pro tip or key engineering takeaway.') },
                    { icon: Link2, title: 'Insert link', action: () => insertSnippet('[', '](/projects)', 'Explore our projects') },
                    { icon: Code2, title: 'Insert code block', action: () => insertSnippet('\n\n```js\n', '\n```\n', '// Your code snippet') },
                  ].map(({ icon: Icon, title, action }) => (
                    <button
                      key={title}
                      type="button"
                      title={title}
                      aria-label={title}
                      onClick={action}
                      className="grid h-8 w-8 place-items-center rounded-lg text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  ))}
                </div>

                <textarea
                  ref={contentRef}
                  id="blog-content"
                  required
                  rows={8}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder={`Start with a clear intro paragraph...\n\n## First Key Section\nExplain the practical details clearly with **bold highlights** and [internal links](/projects)...\n\n> Tip: Use callout quotes for quick engineering takeaways.`}
                  className="w-full resize-y bg-transparent px-3.5 py-3 text-sm leading-relaxed text-slate-900 outline-none"
                />
              </div>
            ) : (
              <div className="min-h-[220px] rounded-xl border border-slate-200 bg-white p-5">
                {previewData.blocks.length > 0 ? (
                  <BlogArticleRenderer blocks={previewData.blocks} />
                ) : (
                  <p className="py-10 text-center text-xs text-slate-400">
                    Nothing to preview yet. Switch to Write and add your article content.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* COLLAPSIBLE SEO OPTIONS, COVER IMAGE & LIVE GOOGLE SERP PREVIEW */}
          <div className="overflow-hidden rounded-2xl border border-indigo-100 bg-indigo-50/40">
            <button
              type="button"
              aria-expanded={showSeoOptions}
              onClick={() => setShowSeoOptions((open) => !open)}
              className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition hover:bg-indigo-50/70"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-800">
                <Search className="h-3.5 w-3.5" />
                SEO, Cover Image &amp; Google Preview <span className="font-normal normal-case text-slate-500">(optional)</span>
              </span>
              <span className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                    seoChecks.score >= 80
                      ? 'bg-emerald-100 text-emerald-800'
                      : seoChecks.score >= 40
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  SEO {seoChecks.score}%
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-indigo-600 transition-transform duration-200 ${showSeoOptions ? 'rotate-180' : ''}`}
                />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {showSeoOptions && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="space-y-3 border-t border-indigo-100 p-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <ImageUploadField
                        id="blog-cover"
                        label="Cover Image"
                        value={form.coverImage}
                        onChange={(url) => setForm((prev) => ({ ...prev, coverImage: url }))}
                        placeholder="https://... or upload"
                      />
                      <div>
                        <label htmlFor="blog-cover-alt" className="mb-1 block text-[11px] font-bold text-slate-700">
                          Cover Image Alt Text <span className="font-normal text-slate-400">(for Google Images)</span>
                        </label>
                        <input
                          id="blog-cover-alt"
                          value={form.coverImageAlt}
                          onChange={(e) => setForm({ ...form, coverImageAlt: e.target.value })}
                          placeholder="e.g., 4-layer ESP32 PCB layout showing ground plane"
                          className="auth-field bg-white py-2 text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="blog-slug" className="mb-1 block text-[11px] font-bold text-slate-700">
                          Custom URL Slug <span className="font-normal text-slate-400">(optional)</span>
                        </label>
                        <input
                          id="blog-slug"
                          value={form.slug}
                          onChange={(e) => setForm({ ...form, slug: e.target.value })}
                          placeholder={effectiveSlug}
                          className="auth-field bg-white py-2 font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label htmlFor="blog-keyword" className="mb-1 block text-[11px] font-bold text-slate-700">
                          Focus Keyword
                        </label>
                        <input
                          id="blog-keyword"
                          value={form.focusKeyword}
                          onChange={(e) => setForm({ ...form, focusKeyword: e.target.value })}
                          placeholder="e.g., ESP32 PCB design"
                          className="auth-field bg-white py-2 text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <label htmlFor="blog-meta-title" className="font-bold text-slate-700">
                          SEO Meta Title <span className="font-normal text-slate-400">(defaults to Title)</span>
                        </label>
                        <span className="font-mono text-slate-500">{(form.metaTitle || form.title).trim().length}/60</span>
                      </div>
                      <input
                        id="blog-meta-title"
                        value={form.metaTitle}
                        onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
                        placeholder="Compelling search title (50–60 chars optimal)"
                        className="auth-field bg-white py-2 text-xs"
                      />
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <label htmlFor="blog-meta-desc" className="font-bold text-slate-700">
                          SEO Meta Description <span className="font-normal text-slate-400">(defaults to Excerpt)</span>
                        </label>
                        <span className="font-mono text-slate-500">
                          {(form.metaDescription || form.excerpt).trim().length}/160
                        </span>
                      </div>
                      <textarea
                        id="blog-meta-desc"
                        rows={2}
                        value={form.metaDescription}
                        onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                        placeholder="Search snippet shown on Google (120–160 chars optimal)"
                        className="auth-field resize-none bg-white py-2 text-xs"
                      />
                    </div>

                    {/* Live Google SERP Preview */}
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Google Search Result Preview
                      </p>
                      <p className="mt-1 truncate text-xs text-emerald-700">
                        kolabengineer.com › blogs › {effectiveSlug}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-base font-semibold text-[#1a0dab]">
                        {effectiveMetaTitle}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {effectiveMetaDesc}
                      </p>
                    </div>

                    {/* Live SEO Checklist */}
                    <div className="grid gap-1.5 sm:grid-cols-2">
                      {seoChecks.checks.map((item) => (
                        <div key={item.label} className="flex items-center gap-1.5 text-[11px] font-medium text-slate-700">
                          {item.ok ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          ) : (
                            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          )}
                          <span className={item.ok ? 'text-slate-800' : 'text-slate-500'}>{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* COLLAPSIBLE ARTICLE FAQS (GENERATES FAQPage JSON-LD FOR GOOGLE RICH SNIPPETS) */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50/70">
            <button
              type="button"
              aria-expanded={showFaqs}
              onClick={() => setShowFaqs((open) => !open)}
              className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition hover:bg-slate-100/70"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-700">
                <HelpCircle className="h-3.5 w-3.5 text-orange-600" />
                Article FAQs &amp; Rich Schema <span className="font-normal normal-case text-slate-500">(optional)</span>
              </span>
              <span className="flex items-center gap-2">
                {activeFaqCount > 0 && (
                  <span className="rounded-full bg-orange-100 px-2 py-0.5 font-mono text-[11px] font-bold text-orange-800">
                    {activeFaqCount} Q&amp;A
                  </span>
                )}
                <ChevronDown
                  className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${showFaqs ? 'rotate-180' : ''}`}
                />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {showFaqs && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="space-y-3 border-t border-slate-200/80 p-4">
                    {(form.faqs || []).length === 0 ? (
                      <p className="text-xs text-slate-500">
                        Add 2–3 quick Q&amp;As to show an accordion at the end of your article and generate <code className="font-mono">FAQPage</code> structured data.
                      </p>
                    ) : (
                      (form.faqs || []).map((faq, idx) => (
                        <div key={idx} className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] font-bold uppercase text-slate-400">
                              FAQ #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeFaqRow(idx)}
                              aria-label={`Remove FAQ ${idx + 1}`}
                              className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <input
                            value={faq.question}
                            onChange={(e) => updateFaqRow(idx, 'question', e.target.value)}
                            placeholder="Question readers commonly search on Google..."
                            className="auth-field bg-slate-50 py-2 text-xs font-semibold"
                          />
                          <textarea
                            rows={2}
                            value={faq.answer}
                            onChange={(e) => updateFaqRow(idx, 'answer', e.target.value)}
                            placeholder="Clear, concise 1–2 sentence answer..."
                            className="auth-field resize-none bg-slate-50 py-2 text-xs"
                          />
                        </div>
                      ))
                    )}

                    <button
                      type="button"
                      onClick={addFaqRow}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Question &amp; Answer
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="h-4 w-4 rounded accent-indigo-600"
              />
              Publish publicly on /blogs
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="h-4 w-4 rounded accent-orange-500"
              />
              Mark as Featured spotlight
            </label>
          </div>

          <motion.button
            type="submit"
            disabled={saving}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.99 }}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving…
              </>
            ) : editingId ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Update Blog Post
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                {form.published ? 'Publish SEO Blog Post' : 'Save Draft'}
              </>
            )}
          </motion.button>
        </form>

        {/* RIGHT: EXISTING POSTS MANAGEMENT LIST */}
        <div className="flex flex-col lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
              All Posts ({filteredPosts.length})
            </h3>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'published', label: 'Published' },
                { id: 'draft', label: 'Drafts' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setListStatusFilter(tab.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    listStatusFilter === tab.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              aria-label="Filter blog posts"
              value={listSearch}
              onChange={(e) => setListSearch(e.target.value)}
              placeholder="Search posts by title, slug, or tag..."
              className="auth-field py-2 pl-9 pr-8 text-xs"
            />
            {listSearch && (
              <button
                type="button"
                aria-label="Clear blog list search"
                onClick={() => setListSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {loading ? (
            <div className="mt-4 space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center">
              <BookOpen className="mx-auto h-7 w-7 text-slate-400" />
              <p className="mt-2 text-sm font-bold text-slate-800">
                {posts.length === 0 ? 'No blog posts yet' : 'No posts match your filter'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {posts.length === 0
                  ? 'Write your first article on the left to publish it live.'
                  : 'Try clearing your search or switching status filter.'}
              </p>
            </div>
          ) : (
            <div className="mt-4 max-h-[520px] space-y-3 overflow-y-auto pr-1 lg:max-h-[820px]">
              <AnimatePresence>
                {filteredPosts.map((post) => {
                  const style = CATEGORY_STYLES[post.category] || CATEGORY_STYLES['Web & Apps'];
                  const isPublished = post.published !== false;
                  return (
                    <motion.div
                      layout
                      key={post._id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      className={`rounded-2xl border p-4 transition ${
                        editingId === post._id
                          ? 'border-indigo-400 bg-indigo-50/40'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${style.badge}`}>
                            {post.category}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {isPublished ? 'Published' : 'Draft'}
                          </span>
                          {post.featured && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                              <Sparkles className="h-2.5 w-2.5" /> Featured
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[10px] text-slate-400">
                          {formatBlogDate(post.createdAt)} • {post.readTime}
                        </span>
                      </div>

                      <h4 className="mt-2 text-sm font-bold text-slate-900">{post.title}</h4>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-emerald-700">/blogs/{post.slug}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">{post.excerpt}</p>

                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() => startEdit(post)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(post)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-200"
                        >
                          {isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          {isPublished ? 'Unpublish' : 'Publish'}
                        </button>
                        {isPublished && (
                          <Link
                            to={`/blogs/${post.slug}`}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                          >
                            View <ExternalLink className="h-3 w-3" />
                          </Link>
                        )}

                        {confirmDeleteId === post._id ? (
                          <div className="ml-auto flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDelete(post._id)}
                              className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                            >
                              Confirm delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(post._id)}
                            className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
      </div>
    </section>
  );
}
