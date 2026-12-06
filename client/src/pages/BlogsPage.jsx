import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronRight,
  Clock,
  PenSquare,
  Search,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import {
  BLOG_CATEGORIES,
  CATEGORY_STYLES,
  fetchPublicBlogs,
  formatBlogDate,
} from '../utils/blogService';
import { useApp } from '../context/AppContext';
import { usePageSEO } from '../utils/usePageSEO';

const PAGE_SIZE = 6;

export default function BlogsPage() {
  const { isAdmin } = useApp();
  const reduceMotion = useReducedMotion();
  const [searchParams, setSearchParams] = useSearchParams();

  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [activeTag, setActiveTag] = useState(searchParams.get('tag') || '');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    setActiveTag(searchParams.get('tag') || '');
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setVisibleCount(PAGE_SIZE);
    fetchPublicBlogs({ category, tag: activeTag, search })
      .then((res) => {
        if (active) setPosts(res.posts || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, activeTag, search]);

  function updateCategory(nextCat) {
    setCategory(nextCat);
    const next = new URLSearchParams(searchParams);
    if (nextCat === 'all') next.delete('category');
    else next.set('category', nextCat);
    setSearchParams(next);
  }

  function updateTag(nextTag) {
    setActiveTag(nextTag);
    const next = new URLSearchParams(searchParams);
    if (!nextTag) next.delete('tag');
    else next.set('tag', nextTag);
    setSearchParams(next);
  }

  function clearAllFilters() {
    setCategory('all');
    setActiveTag('');
    setSearch('');
    setSearchParams({});
  }

  const pageTitle =
    category !== 'all'
      ? `${category} Articles | Kolab Engineer Blog`
      : activeTag
        ? `#${activeTag} Articles | Kolab Engineer Blog`
        : 'Engineering, PCB & SEO Blog | Kolab Engineer';

  const pageDescription =
    category !== 'all'
      ? `Read practical ${category} guides, architectures, and engineering tips from Kolab Engineer.`
      : 'Read practical guides from Kolab Engineer on MERN web development, technical SEO, digital marketing, 4-layer PCB design, ESP32 IoT, and robotics.';

  const structuredData = useMemo(() => {
    const origin = window.location.origin;
    const breadcrumbItems = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
      { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${origin}/blogs` },
    ];
    if (category !== 'all') {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 3,
        name: category,
        item: `${origin}/blogs?category=${encodeURIComponent(category)}`,
      });
    }

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: pageTitle,
          description: pageDescription,
          url: `${origin}/blogs`,
        },
        {
          '@type': 'Blog',
          name: 'Kolab Engineer Blog',
          description: pageDescription,
          url: `${origin}/blogs`,
          publisher: {
            '@type': 'Organization',
            name: 'Kolab Engineer',
            logo: {
              '@type': 'ImageObject',
              url: `${origin}/favicon.png`,
            },
          },
          blogPost: posts.slice(0, 12).map((p) => ({
            '@type': 'BlogPosting',
            headline: p.title,
            description: p.metaDescription || p.excerpt,
            url: `${origin}/blogs/${p.slug}`,
            datePublished: p.createdAt,
            author: { '@type': 'Person', name: p.author || 'Kolab Engineer Team' },
          })),
        },
        {
          '@type': 'ItemList',
          itemListElement: posts.slice(0, 12).map((p, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: p.title,
            url: `${origin}/blogs/${p.slug}`,
          })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbItems,
        },
      ],
    };
  }, [posts, category, pageTitle, pageDescription]);

  usePageSEO({
    title: pageTitle,
    description: pageDescription,
    keywords: 'Kolab Engineer blog, MERN development, technical SEO, digital marketing, ESP32 PCB design, IoT tutorials, robotics',
    path: '/blogs',
    structuredData,
  });

  const popularTags = useMemo(() => {
    const counts = new Map();
    posts.forEach((post) => {
      (post.tags || []).forEach((t) => {
        const clean = String(t).trim();
        if (clean) counts.set(clean, (counts.get(clean) || 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tag]) => tag);
  }, [posts]);

  const featuredPost = useMemo(() => {
    if (category !== 'all' || activeTag || search.trim()) return null;
    return posts.find((p) => p.featured) || posts[0] || null;
  }, [posts, category, activeTag, search]);

  const gridPosts = useMemo(() => {
    if (!featuredPost) return posts;
    return posts.filter((p) => p._id !== featuredPost._id);
  }, [posts, featuredPost]);

  const visibleGridPosts = useMemo(
    () => gridPosts.slice(0, visibleCount),
    [gridPosts, visibleCount]
  );

  return (
    <div className="min-w-0">
      {/* HERO */}
      <section className="engineering-hero relative isolate overflow-hidden text-white">
        <div className="engineering-grid pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          {/* Semantic Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-300">
              <li>
                <Link to="/" className="hover:text-white">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
              </li>
              <li aria-current={category === 'all' && !activeTag ? 'page' : undefined}>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className={category === 'all' && !activeTag ? 'font-bold text-white' : 'hover:text-white'}
                >
                  Blogs
                </button>
              </li>
              {category !== 'all' && (
                <>
                  <li aria-hidden="true">
                    <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
                  </li>
                  <li aria-current="page" className="font-bold text-orange-200">
                    {category}
                  </li>
                </>
              )}
              {activeTag && (
                <>
                  <li aria-hidden="true">
                    <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
                  </li>
                  <li aria-current="page" className="font-bold text-teal-200">
                    #{activeTag}
                  </li>
                </>
              )}
            </ol>
          </nav>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <motion.div
              initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="max-w-2xl"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-orange-200">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Kolab Engineer Journal
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                Notes from the{' '}
                <span className="bg-gradient-to-r from-indigo-200 via-teal-200 to-orange-300 bg-clip-text text-transparent">
                  code &amp; circuit bench.
                </span>
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                Practical guides written by our team on web apps, technical SEO, digital marketing, PCB design, and
                embedded IoT — zero fluff, real lessons from real builds.
              </p>
            </motion.div>

            {/* Only visible when logged in as Admin */}
            {isAdmin && (
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/admin/dashboard#blog-studio"
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-indigo-50"
                >
                  <PenSquare className="h-4 w-4 text-indigo-700" />
                  Manage Blogs (Admin)
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FILTER BAR */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-soft">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              aria-label="Search blog articles"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ESP32, PCB, Technical SEO, MQTT, React, or marketing..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear blog search"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <div className="no-scrollbar flex max-w-full flex-nowrap gap-1.5 overflow-x-auto sm:flex-wrap" role="group" aria-label="Filter articles by category">
              {['all', ...BLOG_CATEGORIES].map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateCategory(cat)}
                    className={`relative shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                      active ? 'text-white' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="blog-category-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-slate-900"
                      />
                    )}
                    <span className="relative z-10">{cat === 'all' ? 'All topics' : cat}</span>
                  </button>
                );
              })}
            </div>

            {activeTag && (
              <button
                type="button"
                onClick={() => updateTag('')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
              >
                <Tag className="h-3 w-3" />
                #{activeTag}
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Popular Topic Tags */}
          {popularTags.length > 0 && !activeTag && (
            <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto border-t border-slate-100 pt-3 text-xs sm:flex-wrap">
              <span className="shrink-0 font-semibold text-slate-400">Topics:</span>
              {popularTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => updateTag(tag)}
                  className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <BookOpen className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-3 text-base font-bold text-slate-800">No articles matched your filter</p>
            <p className="mt-1 text-sm text-slate-500">Try another topic or clear your search keyword.</p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-4 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600"
            >
              Show all articles
            </button>
          </div>
        ) : (
          <>
            {/* FEATURED ARTICLE SPOTLIGHT */}
            {featuredPost && (
              <motion.article
                initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
                animate={{ opacity: 1, y: 0 }}
                className="market-card group mt-8 overflow-hidden rounded-3xl border border-slate-200/90 bg-white transition hover:border-indigo-200 hover:shadow-elevated"
              >
                <div className="grid lg:grid-cols-12">
                  <div
                    className={`relative flex min-h-[200px] flex-col justify-between overflow-hidden bg-gradient-to-br p-6 text-white sm:p-8 lg:col-span-5 ${
                      CATEGORY_STYLES[featuredPost.category]?.gradient || CATEGORY_STYLES['Web & Apps'].gradient
                    }`}
                  >
                    {featuredPost.coverImage && (
                      <>
                        <img
                          src={featuredPost.coverImage}
                          alt={featuredPost.coverImageAlt || featuredPost.title}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-slate-950/35" />
                      </>
                    )}
                    <span className="relative z-10 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                      <Sparkles className="h-3.5 w-3.5" />
                      Featured Article
                    </span>
                    <div className="relative z-10 mt-8">
                      <span className="font-mono text-xs uppercase tracking-widest text-white/80">
                        {featuredPost.category}
                      </span>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {(featuredPost.tags || []).slice(0, 4).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => updateTag(tag)}
                            className="rounded-md bg-black/20 px-2 py-0.5 font-mono text-[11px] transition hover:bg-black/35"
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500">
                      <time dateTime={featuredPost.createdAt} className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatBlogDate(featuredPost.createdAt)}
                      </time>
                      <span aria-hidden="true">•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {featuredPost.readTime || '4 min read'}
                      </span>
                      <span aria-hidden="true">•</span>
                      <span>By {featuredPost.author || 'Kolab Admin'}</span>
                    </div>

                    <h2 className="mt-3 text-2xl font-extrabold leading-snug tracking-tight text-slate-900 transition-colors group-hover:text-indigo-700 sm:text-3xl">
                      <Link to={`/blogs/${featuredPost.slug}`}>{featuredPost.title}</Link>
                    </h2>

                    <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                      {featuredPost.excerpt}
                    </p>

                    <div className="mt-6">
                      <Link
                        to={`/blogs/${featuredPost.slug}`}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-bold text-white transition hover:bg-indigo-700"
                      >
                        Read full article <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.article>
            )}

            {/* ARTICLE GRID */}
            <motion.div layout className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {visibleGridPosts.map((post, idx) => {
                  const style = CATEGORY_STYLES[post.category] || CATEGORY_STYLES['Web & Apps'];
                  return (
                    <motion.article
                      layout
                      key={post._id}
                      initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.3, delay: Math.min(idx * 0.05, 0.25) }}
                      whileHover={reduceMotion ? undefined : { y: -5 }}
                      className="market-card group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition hover:border-indigo-200 hover:shadow-elevated"
                    >
                      <Link
                        to={`/blogs/${post.slug}`}
                        className={`relative flex h-36 flex-col justify-between overflow-hidden bg-gradient-to-br p-4 text-white ${style.gradient}`}
                      >
                        {post.coverImage && (
                          <>
                            <img
                              src={post.coverImage}
                              alt={post.coverImageAlt || post.title}
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                              className="absolute inset-0 h-full w-full object-cover"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-slate-950/40" />
                          </>
                        )}
                        <span className="relative z-10 w-fit rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold backdrop-blur-sm">
                          {post.category}
                        </span>
                        <div className="relative z-10 flex items-center justify-between font-mono text-[11px] text-white/85">
                          <span>{post.readTime || '3 min read'}</span>
                          <time dateTime={post.createdAt}>{formatBlogDate(post.createdAt)}</time>
                        </div>
                      </Link>

                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="text-base font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-indigo-700">
                          <Link to={`/blogs/${post.slug}`}>{post.title}</Link>
                        </h3>
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                          {post.excerpt}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {(post.tags || []).slice(0, 3).map((tag) => (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => updateTag(tag)}
                              className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                            >
                              #{tag}
                            </button>
                          ))}
                        </div>

                        <div className="mt-auto pt-5">
                          <Link
                            to={`/blogs/${post.slug}`}
                            className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-indigo-700 hover:text-indigo-800"
                          >
                            Read article{' '}
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                          </Link>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>

            {visibleCount < gridPosts.length && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 text-sm font-bold text-slate-800 shadow-sm transition hover:border-indigo-300 hover:text-indigo-700"
                >
                  Load more articles ({gridPosts.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )}

        {/* SEO Internal Linking Strip to Core Services */}
        <section
          aria-label="Explore our engineering services"
          className="mt-14 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-soft sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Looking for hands-on engineering or SEO support?
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Explore working demos or reach out directly to discuss your website, electronics board, or search growth.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                to="/projects"
                className="inline-flex min-h-10 items-center rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
              >
                View Project Gallery
              </Link>
              <Link
                to="/about"
                className="inline-flex min-h-10 items-center rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
              >
                About Kolab Engineer
              </Link>
              <Link
                to="/contact"
                className="inline-flex min-h-10 items-center rounded-xl bg-indigo-700 px-4 text-xs font-bold text-white hover:bg-indigo-800"
              >
                Start a Project
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
