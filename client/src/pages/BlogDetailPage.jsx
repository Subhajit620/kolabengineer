import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  HelpCircle,
  ListTree,
  RefreshCw,
  Share2,
  User,
} from 'lucide-react';
import {
  CATEGORY_STYLES,
  fetchBlogBySlug,
  fetchPublicBlogs,
  formatBlogDate,
  parseArticleBlocks,
} from '../utils/blogService';
import { usePageSEO } from '../utils/usePageSEO';
import { useApp } from '../context/AppContext';
import BlogArticleRenderer from '../components/BlogArticleRenderer';
import { InlineLeadCapture } from '../components/QuickLeadWidget';

const CATEGORY_TO_LEAD_DOMAIN = {
  'Web & Apps': 'it',
  'SEO & Marketing': 'marketing',
  'Electronics & PCB': 'electronics',
  'IoT & Embedded': 'electronics',
  Robotics: 'robotics',
};

export default function BlogDetailPage() {
  const { slug } = useParams();
  const { showToast } = useApp();
  const reduceMotion = useReducedMotion();

  const [post, setPost] = useState(null);
  const [adjacent, setAdjacent] = useState({ prev: null, next: null });
  const [related, setRelated] = useState([]);
  const [status, setStatus] = useState('loading');
  const [copied, setCopied] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    let active = true;
    setStatus('loading');
    setCoverFailed(false);
    setOpenFaq(0);
    fetchBlogBySlug(slug)
      .then(({ post: found, adjacent: adj }) => {
        if (!active) return;
        setPost(found);
        setAdjacent(adj || { prev: null, next: null });
        setStatus('ready');
        return fetchPublicBlogs({ category: found.category });
      })
      .then((relRes) => {
        if (!active || !relRes) return;
        setRelated((relRes.posts || []).filter((p) => p.slug !== slug).slice(0, 2));
      })
      .catch(() => {
        if (active) setStatus('error');
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const wordCount = useMemo(() => {
    if (!post?.content) return 0;
    return String(post.content).trim().split(/\s+/).filter(Boolean).length;
  }, [post]);

  const { blocks, headings } = useMemo(
    () => parseArticleBlocks(post?.content || ''),
    [post?.content]
  );

  const validFaqs = useMemo(
    () => (post?.faqs || []).filter((f) => f?.question?.trim() && f?.answer?.trim()),
    [post?.faqs]
  );

  const structuredData = useMemo(() => {
    if (!post) return null;
    const origin = window.location.origin;
    const postUrl = `${origin}/blogs/${post.slug}`;
    const coverUrl = post.coverImage
      ? post.coverImage.startsWith('http')
        ? post.coverImage
        : `${origin}${post.coverImage}`
      : `${origin}/favicon.png`;

    const graph = [
      {
        '@type': 'BlogPosting',
        headline: post.metaTitle || post.title,
        description: post.metaDescription || post.excerpt,
        image: coverUrl,
        datePublished: post.createdAt,
        dateModified: post.updatedAt || post.createdAt,
        wordCount,
        articleSection: post.category,
        keywords: [post.focusKeyword, ...(post.tags || [])].filter(Boolean).join(', '),
        author: {
          '@type': 'Person',
          name: post.author || 'Kolab Engineer Team',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Kolab Engineer',
          logo: {
            '@type': 'ImageObject',
            url: `${origin}/favicon.png`,
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': postUrl,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${origin}/blogs` },
          {
            '@type': 'ListItem',
            position: 3,
            name: post.category,
            item: `${origin}/blogs?category=${encodeURIComponent(post.category)}`,
          },
          { '@type': 'ListItem', position: 4, name: post.title, item: postUrl },
        ],
      },
    ];

    if (validFaqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: validFaqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      });
    }

    return { '@context': 'https://schema.org', '@graph': graph };
  }, [post, wordCount, validFaqs]);

  usePageSEO({
    title:
      status === 'error'
        ? 'Article Not Found | Kolab Engineer'
        : post
          ? post.metaTitle || `${post.title} | Kolab Engineer Blog`
          : 'Loading Article | Kolab Engineer',
    description: post ? post.metaDescription || post.excerpt : 'Engineering and digital growth article from Kolab Engineer.',
    keywords: post ? [post.focusKeyword, post.category, ...(post.tags || [])].filter(Boolean).join(', ') : '',
    path: `/blogs/${slug}`,
    type: post ? 'article' : 'website',
    image: post?.coverImage || '/favicon.png',
    robots: status === 'error' ? 'noindex, nofollow' : 'index, follow',
    publishedTime: post?.createdAt || '',
    modifiedTime: post?.updatedAt || post?.createdAt || '',
    author: post?.author || 'Kolab Engineer Team',
    section: post?.category || '',
    tags: post?.tags || [],
    structuredData,
  });

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      showToast('Article link copied to clipboard');
      setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast('Copy the URL from your browser bar', 'info');
    }
  }

  if (status === 'loading') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="h-8 w-36 animate-pulse rounded-lg bg-slate-200" />
        <div className="mt-6 h-56 animate-pulse rounded-3xl bg-slate-200" />
        <div className="mt-6 space-y-3">
          <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-4/6 animate-pulse rounded bg-slate-200" />
        </div>
      </div>
    );
  }

  if (status === 'error' || !post) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-extrabold text-slate-900">Article not found</h1>
        <p className="mt-2 text-sm text-slate-500">
          This post may have been moved or unpublished by the administrator.
        </p>
        <Link
          to="/blogs"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-bold text-white hover:bg-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all blogs
        </Link>
      </div>
    );
  }

  const style = CATEGORY_STYLES[post.category] || CATEGORY_STYLES['Web & Apps'];
  const showCoverImage = Boolean(post.coverImage && !coverFailed);
  const publishedDay = formatBlogDate(post.createdAt);
  const updatedDay = post.updatedAt ? formatBlogDate(post.updatedAt) : '';
  const showUpdated = Boolean(updatedDay && publishedDay && updatedDay !== publishedDay);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareTitle = post.title || 'Kolab Engineer Blog';

  return (
    <>
      {/* Smooth Reading Progress Indicator */}
      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="fixed left-0 right-0 top-[4.5rem] z-30 h-1 origin-left bg-gradient-to-r from-[#042B5E] via-indigo-600 to-[#F0640A]"
        />
      )}

      <article className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Visual + Semantic Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
            <li>
              <Link to="/" className="hover:text-indigo-700">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            </li>
            <li>
              <Link to="/blogs" className="hover:text-indigo-700">
                Blogs
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            </li>
            <li>
              <Link
                to={`/blogs?category=${encodeURIComponent(post.category)}`}
                className="hover:text-indigo-700"
              >
                {post.category}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            </li>
            <li aria-current="page" className="max-w-[220px] truncate font-semibold text-slate-800 sm:max-w-xs">
              {post.title}
            </li>
          </ol>
        </nav>

        {/* Header Banner */}
        <motion.header
          initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          className={`relative overflow-hidden rounded-3xl bg-gradient-to-br p-6 text-white shadow-elevated sm:p-10 ${style.gradient}`}
        >
          {showCoverImage && (
            <>
              <img
                src={post.coverImage}
                alt={post.coverImageAlt || post.title}
                onError={() => setCoverFailed(true)}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/45" />
            </>
          )}

          <div className="relative z-10">
            <Link
              to={`/blogs?category=${encodeURIComponent(post.category)}`}
              className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm transition hover:bg-white/25"
            >
              {post.category}
            </Link>

            <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              {post.title}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
              {post.excerpt}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4 text-xs font-medium text-white/85">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" />
                  {post.author || 'Kolab Admin'}
                </span>
                <time dateTime={post.createdAt} className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {publishedDay}
                </time>
                {showUpdated && (
                  <time
                    dateTime={post.updatedAt}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Updated {updatedDay}
                  </time>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {post.readTime || '4 min read'}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                {copied ? 'Link copied' : 'Copy link'}
              </button>
            </div>
          </div>
        </motion.header>

        {/* Automatic Table of Contents for SEO jump links */}
        {headings.length >= 2 && (
          <nav
            aria-label="Table of contents"
            className="mt-7 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-soft"
          >
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <ListTree className="h-4 w-4 text-indigo-600" />
              In this article
            </p>
            <ol className="mt-3 grid gap-2 sm:grid-cols-2">
              {headings.map((h, idx) => (
                <li key={h.id}>
                  <a
                    href={`#${h.id}`}
                    className="inline-flex items-baseline gap-2 text-sm font-semibold text-slate-700 transition hover:text-indigo-700"
                  >
                    <span className="font-mono text-xs text-indigo-500">{String(idx + 1).padStart(2, '0')}.</span>
                    <span>{h.text}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* Semantic Body Content */}
        <div className="market-card mt-7 min-w-0 overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-10">
          <BlogArticleRenderer blocks={blocks} />

          {/* Tags + Quick Share Footer */}
          <div className="mt-8 flex flex-col justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center">
            {(post.tags || []).length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Topics:</span>
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/blogs?tag=${encodeURIComponent(tag)}`}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            ) : (
              <span />
            )}

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="mr-1 font-semibold text-slate-400">Share:</span>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${shareTitle} ${shareUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-bold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
              >
                WhatsApp
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-bold text-slate-600 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
              >
                LinkedIn
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareTitle)}&url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-bold text-slate-600 transition hover:border-slate-400 hover:bg-slate-100 hover:text-slate-900"
              >
                X
              </a>
            </div>
          </div>
        </div>

        {/* Per-Article FAQ Accordion (Backed by FAQPage JSON-LD) */}
        {validFaqs.length > 0 && (
          <section className="mt-10" aria-labelledby="article-faq-heading">
            <h2
              id="article-faq-heading"
              className="flex items-center gap-2 text-lg font-extrabold text-slate-900"
            >
              <HelpCircle className="h-5 w-5 text-orange-600" />
              Frequently Asked Questions
            </h2>
            <div className="mt-4 space-y-2.5">
              {validFaqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.question}
                    className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-soft"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-slate-900 transition hover:text-indigo-700"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-indigo-600' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: reduceMotion ? 0 : 0.2 }}
                          className="overflow-hidden"
                        >
                          <p className="border-t border-slate-100 px-5 py-3.5 text-sm leading-relaxed text-slate-600">
                            {item.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Previous / Next Article Navigation */}
        {(adjacent.prev || adjacent.next) && (
          <nav aria-label="Adjacent articles" className="mt-10 grid gap-3 sm:grid-cols-2">
            {adjacent.prev ? (
              <Link
                to={`/blogs/${adjacent.prev.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-soft transition hover:border-indigo-300"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                  Previous article
                </span>
                <p className="mt-1.5 line-clamp-2 text-sm font-bold text-slate-900 group-hover:text-indigo-700">
                  {adjacent.prev.title}
                </p>
              </Link>
            ) : (
              <div />
            )}

            {adjacent.next && (
              <Link
                to={`/blogs/${adjacent.next.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-soft transition hover:border-indigo-300 sm:text-right"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Next article
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
                <p className="mt-1.5 line-clamp-2 text-sm font-bold text-slate-900 group-hover:text-indigo-700">
                  {adjacent.next.title}
                </p>
              </Link>
            )}
          </nav>
        )}

        {/* Related Posts */}
        {related.length > 0 && (
          <section className="mt-10" aria-labelledby="related-articles-heading">
            <h2 id="related-articles-heading" className="text-lg font-extrabold text-slate-900">
              More in {post.category}
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item._id}
                  to={`/blogs/${item.slug}`}
                  className="market-card rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-200 hover:shadow-elevated"
                >
                  <span className="font-mono text-[11px] font-semibold text-indigo-600">{item.readTime}</span>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">{item.excerpt}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Inline Lead Capture Directly Below Article */}
        <div className="mt-12">
          <InlineLeadCapture
            heading="Need help building something like this?"
            subheading="Leave your email or WhatsApp with a quick note — our engineers will get back to you within 24 hours."
            defaultDomain={CATEGORY_TO_LEAD_DOMAIN[post.category] || 'it'}
            referenceTitle={post.title}
          />
        </div>
      </article>
    </>
  );
}
