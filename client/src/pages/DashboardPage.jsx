import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  FolderPlus,
  Inbox,
  Layers,
  LayoutGrid,
  LogOut,
  Mail,
  MessageCircle,
  PenSquare,
  Radar,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { api } from '../utils/api';
import { getGalleryProjects } from '../utils/projectGallery';
import { formatBlogDate } from '../utils/blogService';
import { useApp } from '../context/AppContext';
import { usePageSEO } from '../utils/usePageSEO';
import logoMark from '../assets/kolab-logo-mark.png';
import AdminBlogManager from '../components/AdminBlogManager';
import AdminInquiriesPanel from '../components/AdminInquiriesPanel';
import AdminProjectManager from '../components/AdminProjectManager';
import AdminAnalyticsGraph from '../components/AdminAnalyticsGraph';
import AdminTrustTrackerPanel from '../components/AdminTrustTrackerPanel';

const STATUS_META = {
  open: { label: 'New', dot: 'bg-orange-400', pill: 'bg-orange-50 text-orange-700 ring-orange-200/80' },
  'in-review': { label: 'In review', dot: 'bg-sky-500', pill: 'bg-sky-50 text-sky-700 ring-sky-200/80' },
  accepted: { label: 'Won', dot: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80' },
  completed: { label: 'Completed', dot: 'bg-slate-400', pill: 'bg-slate-100 text-slate-600 ring-slate-200' },
};

function AnimatedCounter({ value, loading }) {
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (loading) return undefined;
    const target = Number(value) || 0;
    if (reduceMotion) {
      setDisplay(target);
      return undefined;
    }

    let rafId;
    const duration = 520;
    const startVal = display;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startVal + (target - startVal) * eased));
      if (progress < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, loading, reduceMotion]);

  if (loading) return <span>—</span>;
  return <span>{display}</span>;
}

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatTodayStamp() {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date());
}

function hashToTab(hash) {
  if (hash === '#blog-studio' || hash === '#blogs') return 'blogs';
  if (hash === '#inquiries' || hash === '#leads') return 'inquiries';
  if (hash === '#projects') return 'projects';
  if (hash === '#trackers' || hash === '#trust') return 'trust';
  return 'overview';
}

function tabToHash(tab) {
  if (tab === 'blogs') return '#blog-studio';
  if (tab === 'inquiries') return '#inquiries';
  if (tab === 'projects') return '#projects';
  if (tab === 'trust') return '#trackers';
  return '';
}

function getDbStatusMeta(dbMode) {
  if (dbMode === 'mongodb-atlas') return { label: 'Atlas live', dot: 'bg-emerald-500', pill: 'border-emerald-200/80 bg-emerald-50/80 text-emerald-700' };
  if (dbMode === 'mongodb') return { label: 'MongoDB live', dot: 'bg-emerald-500', pill: 'border-emerald-200/80 bg-emerald-50/80 text-emerald-700' };
  if (dbMode === 'memory-fallback') return { label: 'Demo memory', dot: 'bg-amber-400', pill: 'border-amber-200/80 bg-amber-50/80 text-amber-800' };
  if (dbMode === 'offline') return { label: 'API offline', dot: 'bg-rose-500', pill: 'border-rose-200/80 bg-rose-50/80 text-rose-700' };
  return { label: 'Connecting', dot: 'bg-sky-400 animate-pulse', pill: 'border-sky-200/80 bg-sky-50/80 text-sky-700' };
}

function toWhatsAppUrl(phone, name, title) {
  const digits = String(phone || '').replace(/[^\d]/g, '');
  if (digits.length < 7) return '';
  const text = `Hi ${name || ''}, thanks for contacting Kolab Engineer regarding "${title || 'your project'}".`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export default function DashboardPage() {
  const { user, logoutUser, showToast } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const [activeTab, setActiveTab] = useState(() => hashToTab(location.hash));
  const [openProjectFormCount, setOpenProjectFormCount] = useState(0);
  const [projects, setProjects] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [trackers, setTrackers] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [dbMode, setDbMode] = useState('checking');
  const [notifierStatus, setNotifierStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [inquiryError, setInquiryError] = useState('');
  const [blogError, setBlogError] = useState('');

  usePageSEO({
    title: 'Workspace | Kolab Engineer Admin',
    description: 'Private Kolab Engineer administrator workspace.',
    path: '/admin/dashboard',
    robots: 'noindex, nofollow',
  });

  useEffect(() => {
    setActiveTab(hashToTab(location.hash));
  }, [location.hash]);

  function selectTab(nextTab) {
    setActiveTab(nextTab);
    const nextHash = tabToHash(nextTab);
    if (location.hash !== nextHash) {
      navigate(`/admin/dashboard${nextHash}`, { replace: true });
    }
  }

  async function loadDashboardData(isManual = false) {
    if (isManual) setRefreshing(true);
    else setLoading(true);
    setInquiryError('');
    setBlogError('');

    const [meRes, healthRes, projRes, inqRes, blogRes, trkRes, revRes] = await Promise.allSettled([
      api.me(),
      api.health(),
      getGalleryProjects({ sort: 'newest' }),
      api.getInquiries(),
      api.getBlogs({ includeDrafts: 'true' }),
      api.getTrackers(),
      api.getTestimonials(true),
    ]);

    const authRejected =
      (meRes.status === 'rejected' && (meRes.reason?.status === 401 || meRes.reason?.status === 403)) ||
      (inqRes.status === 'rejected' && (inqRes.reason?.status === 401 || inqRes.reason?.status === 403));

    if (authRejected) {
      logoutUser();
      showToast('Your admin session expired. Please sign in again.', 'error');
      navigate('/admin/login', { replace: true, state: { restricted: true } });
      return;
    }

    if (healthRes.status === 'fulfilled' && healthRes.value?.database) {
      setDbMode(healthRes.value.database);
      setNotifierStatus(healthRes.value.notifications || null);
    } else {
      setDbMode('offline');
      setNotifierStatus(null);
    }

    if (projRes.status === 'fulfilled') setProjects(projRes.value || []);
    if (inqRes.status === 'fulfilled') setInquiries(inqRes.value?.requests || []);
    else setInquiryError(inqRes.reason?.message || 'Could not load leads from the server.');

    if (blogRes.status === 'fulfilled') setBlogs(blogRes.value?.posts || []);
    else setBlogError(blogRes.reason?.message || 'Could not load blogs from the server.');

    if (trkRes.status === 'fulfilled') setTrackers(trkRes.value?.trackers || []);
    if (revRes.status === 'fulfilled') setTestimonials(revRes.value?.testimonials || []);

    setLoading(false);
    if (isManual) {
      setRefreshing(false);
      showToast(
        healthRes.status === 'fulfilled' ? 'Workspace synced' : 'Backend server is offline',
        healthRes.status === 'fulfilled' ? 'success' : 'error'
      );
    }
  }

  useEffect(() => {
    loadDashboardData(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Admin';
  const dbMeta = getDbStatusMeta(dbMode);

  const leadStats = useMemo(() => {
    const counts = { open: 0, 'in-review': 0, accepted: 0, completed: 0 };
    inquiries.forEach((item) => {
      const key = item.status && counts[item.status] !== undefined ? item.status : 'open';
      counts[key] += 1;
    });
    return counts;
  }, [inquiries]);

  const publishedBlogsCount = useMemo(
    () => blogs.filter((b) => b.published !== false).length,
    [blogs]
  );
  const draftBlogsCount = blogs.length - publishedBlogsCount;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    {
      id: 'inquiries',
      label: 'Leads',
      icon: Inbox,
      count: inquiries.length,
      highlight: leadStats.open > 0,
    },
    { id: 'blogs', label: 'Blogs', icon: PenSquare, count: blogs.length },
    { id: 'projects', label: 'Projects', icon: Layers, count: projects.length },
    { id: 'trust', label: 'Track & Reviews', icon: Radar, count: trackers.length + testimonials.length },
  ];

  const metricCards = [
    {
      id: 'new-leads',
      label: 'New leads',
      value: leadStats.open,
      hint: leadStats.open > 0 ? 'Ready for reply' : 'All caught up',
      icon: Sparkles,
      surface: 'bg-gradient-to-br from-white via-orange-50/45 to-amber-50/55 border-orange-200/70 hover:border-orange-300',
      iconChip: 'bg-orange-100/80 text-orange-600',
      hintTone: leadStats.open > 0 ? 'text-orange-700 font-semibold' : 'text-slate-500',
      onClick: () => selectTab('inquiries'),
    },
    {
      id: 'total-leads',
      label: 'Total leads',
      value: inquiries.length,
      hint: `${leadStats.accepted} won · ${leadStats['in-review']} reviewing`,
      icon: TrendingUp,
      surface: 'bg-gradient-to-br from-white via-sky-50/50 to-indigo-50/45 border-sky-200/70 hover:border-sky-300',
      iconChip: 'bg-sky-100/80 text-sky-700',
      hintTone: 'text-slate-500',
      onClick: () => selectTab('inquiries'),
    },
    {
      id: 'blogs',
      label: 'Published blogs',
      value: publishedBlogsCount,
      hint: draftBlogsCount > 0 ? `${draftBlogsCount} draft${draftBlogsCount === 1 ? '' : 's'} saved` : 'All articles live',
      icon: BookOpen,
      surface: 'bg-gradient-to-br from-white via-indigo-50/45 to-violet-50/40 border-indigo-200/70 hover:border-indigo-300',
      iconChip: 'bg-indigo-100/80 text-indigo-700',
      hintTone: 'text-slate-500',
      onClick: () => selectTab('blogs'),
    },
    {
      id: 'projects',
      label: 'Portfolio projects',
      value: projects.length,
      hint: 'Manage catalog',
      icon: Layers,
      surface: 'bg-gradient-to-br from-white via-emerald-50/45 to-teal-50/40 border-emerald-200/70 hover:border-emerald-300',
      iconChip: 'bg-emerald-100/80 text-emerald-700',
      hintTone: 'text-slate-500',
      onClick: () => selectTab('projects'),
    },
  ];

  function handleSignOut() {
    logoutUser();
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="relative isolate min-h-[calc(100dvh-4.5rem)] overflow-x-clip bg-gradient-to-br from-[#F7FAFF] via-[#FDFCFB] to-[#FFF7F0]">
      {/* SOFT LUMINOUS AMBIENT LIGHT WASH (LIGHT MODE ONLY) */}
      {!reduceMotion && (
        <>
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, 26, 0], y: [0, 14, 0] }}
            transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -left-24 top-10 -z-10 h-80 w-80 rounded-full bg-sky-200/35 blur-3xl"
          />
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, -24, 0], y: [0, -16, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
            className="pointer-events-none absolute -right-24 top-28 -z-10 h-96 w-96 rounded-full bg-orange-200/30 blur-3xl"
          />
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute bottom-10 left-1/3 -z-10 h-72 w-72 rounded-full bg-emerald-100/35 blur-3xl"
          />
        </>
      )}

      {/* AIRY FROSTED TOP WORKSPACE HEADER */}
      <div className="border-b border-slate-200/75 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
          <motion.header
            initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-3.5">
              <motion.div
                whileHover={reduceMotion ? undefined : { rotate: -4, scale: 1.04 }}
                transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-sky-100 bg-gradient-to-br from-white to-sky-50/80 p-2 shadow-sm sm:flex"
              >
                <img src={logoMark} alt="Kolab Engineer" className="h-full w-full object-contain" />
              </motion.div>
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">Kolab Workspace</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>{formatTodayStamp()}</span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${dbMeta.pill}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${dbMeta.dot}`} aria-hidden="true" />
                    {dbMeta.label}
                  </span>
                </div>
                <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.025em] text-slate-900 sm:text-[28px]">
                  {getTimeGreeting()}, <span className="text-sky-700">{firstName}</span>
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <motion.button
                type="button"
                whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                onClick={() => loadDashboardData(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-sky-300 hover:bg-sky-50/50 hover:text-sky-800"
              >
                <RefreshCw className={`h-3.5 w-3.5 text-sky-600 ${refreshing ? 'animate-spin' : ''}`} />
                Sync
              </motion.button>
              <Link
                to="/"
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200/90 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
              >
                Live site
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>
              <motion.button
                type="button"
                whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                onClick={handleSignOut}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-200/80 bg-rose-50/70 px-3.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </motion.button>
            </div>
          </motion.header>

          {/* SPRING-ANIMATED LIGHT PILL NAVIGATION */}
          <nav
            aria-label="Workspace sections"
            className="no-scrollbar mt-5 inline-flex w-full items-center gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1 sm:w-auto"
          >
            {tabs.map(({ id, label, icon: Icon, count, highlight }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => selectTab(id)}
                  className={`relative inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors sm:gap-2 sm:px-4 sm:text-sm ${
                    active ? 'text-sky-950' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-light-tab-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl border border-sky-200/80 bg-white shadow-sm"
                    />
                  )}
                  <Icon
                    className={`relative z-10 h-4 w-4 transition-colors ${active ? 'text-sky-600' : 'text-slate-400'}`}
                    aria-hidden="true"
                  />
                  <span className="relative z-10">{label}</span>
                  {typeof count === 'number' && (
                    <span
                      className={`relative z-10 rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums ${
                        highlight
                          ? 'bg-orange-100 font-bold text-orange-700'
                          : active
                            ? 'bg-sky-50 font-semibold text-sky-700'
                            : 'bg-white/80 text-slate-500'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* MAIN WORKSPACE CONTENT */}
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              {/* STAGGERED LIGHT METRIC CARDS WITH ANIMATED COUNTERS */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {metricCards.map((card, idx) => {
                  const Icon = card.icon;
                  return (
                    <motion.button
                      key={card.id}
                      type="button"
                      onClick={card.onClick}
                      initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.32, delay: reduceMotion ? 0 : idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                      whileHover={reduceMotion ? undefined : { y: -4 }}
                      whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                      className={`group relative min-w-0 overflow-hidden rounded-2xl border p-4 text-left shadow-soft transition-shadow hover:shadow-elevated sm:p-5 ${card.surface}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[11px] font-semibold text-slate-600 sm:text-xs">{card.label}</span>
                        <span
                          className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl transition-transform duration-200 group-hover:scale-110 sm:h-9 sm:w-9 ${card.iconChip}`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                      <p className="mt-2.5 text-2xl font-extrabold tracking-tight tabular-nums text-slate-900 sm:mt-3 sm:text-3xl">
                        <AnimatedCounter value={card.value} loading={loading} />
                      </p>
                      <p className={`mt-1 truncate text-[11px] sm:text-xs ${card.hintTone}`}>{card.hint}</p>
                    </motion.button>
                  );
                })}
              </div>

              {/* INTERACTIVE ANIMATED LEAD ANALYTICS GRAPH */}
              <AdminAnalyticsGraph
                inquiries={inquiries}
                blogs={blogs}
                projects={projects}
                loading={loading}
              />

              {/* 2-COLUMN WORKSPACE OVERVIEW */}
              <div className="grid gap-6 lg:grid-cols-12">
                {/* LEFT: LATEST LEADS LIST */}
                <motion.section
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.34, delay: 0.14 }}
                  className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-soft backdrop-blur-sm lg:col-span-8"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-white to-sky-50/40 px-5 py-4">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">Latest leads</h2>
                      <p className="text-xs text-slate-500">Fresh quote requests across your site</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => selectTab('inquiries')}
                      className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100"
                    >
                      View all ({inquiries.length})
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {loading ? (
                    <div className="divide-y divide-slate-100 px-5">
                      {[1, 2, 3].map((n) => (
                        <div key={n} className="py-4">
                          <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
                          <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-slate-100" />
                        </div>
                      ))}
                    </div>
                  ) : inquiryError ? (
                    <div className="m-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
                      <span className="flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" />
                        {inquiryError}
                      </span>
                      <button
                        type="button"
                        onClick={() => loadDashboardData(true)}
                        className="rounded-lg bg-white px-3 py-1 font-semibold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100"
                      >
                        Retry
                      </button>
                    </div>
                  ) : inquiries.length === 0 ? (
                    <div className="px-5 py-12 text-center">
                      <p className="text-sm font-semibold text-slate-700">No leads yet</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Submissions from the Contact page, Home form, and Blog articles will appear here.
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {inquiries.slice(0, 5).map((req, idx) => {
                        const statusMeta = STATUS_META[req.status || 'open'] || STATUS_META.open;
                        const waHref = toWhatsAppUrl(req.clientPhone, req.clientName, req.projectTitle);
                        const initial = (req.clientName || '?').trim().charAt(0).toUpperCase();

                        return (
                          <motion.li
                            key={req._id}
                            initial={{ opacity: 0, x: reduceMotion ? 0 : -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.24, delay: reduceMotion ? 0 : idx * 0.04 }}
                            className="flex flex-col justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-sky-50/35 sm:flex-row sm:items-center"
                          >
                            <div className="flex min-w-0 items-start gap-3">
                              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-sky-200/70 bg-gradient-to-br from-sky-50 to-indigo-50 text-xs font-bold text-sky-700">
                                {initial}
                              </span>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="truncate text-sm font-semibold text-slate-900">
                                    {req.clientName}
                                  </span>
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${statusMeta.pill}`}
                                  >
                                    <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
                                    {statusMeta.label}
                                  </span>
                                  {req.budgetRange && (
                                    <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                                      {req.budgetRange}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 truncate text-xs font-medium text-slate-600">{req.projectTitle}</p>
                                <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                                  {req.clientEmail}
                                  {req.clientPhone ? ` · ${req.clientPhone}` : ''}
                                  {req.sourcePage ? ` · ${req.sourcePage}` : ''} · {formatBlogDate(req.createdAt)}
                                </p>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5 sm:pl-0">
                              {waHref && (
                                <motion.a
                                  whileHover={reduceMotion ? undefined : { y: -1 }}
                                  whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                                  href={waHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" />
                                  WhatsApp
                                </motion.a>
                              )}
                              <motion.a
                                whileHover={reduceMotion ? undefined : { y: -1 }}
                                whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                                href={`mailto:${req.clientEmail}?subject=${encodeURIComponent(`Re: ${req.projectTitle}`)}`}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-600 hover:text-white"
                              >
                                <Mail className="h-3.5 w-3.5" />
                                Reply
                              </motion.a>
                            </div>
                          </motion.li>
                        );
                      })}
                    </ul>
                  )}
                </motion.section>

                {/* RIGHT: QUICK ACTIONS & ANIMATED PIPELINE */}
                <motion.div
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.34, delay: 0.2 }}
                  className="space-y-5 lg:col-span-4"
                >
                  <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-soft backdrop-blur-sm">
                    <div className="border-b border-slate-100 bg-gradient-to-r from-white to-orange-50/40 px-5 py-3.5">
                      <h2 className="text-sm font-bold text-slate-900">Quick actions</h2>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {[
                        {
                          title: 'Write blog post',
                          desc: 'Publish an SEO article',
                          icon: PenSquare,
                          chip: 'bg-indigo-50 text-indigo-600',
                          onClick: () => selectTab('blogs'),
                        },
                        {
                          title: 'Add project',
                          desc: 'Showcase new work',
                          icon: FolderPlus,
                          chip: 'bg-orange-50 text-orange-600',
                          onClick: () => {
                            setOpenProjectFormCount((c) => c + 1);
                            selectTab('projects');
                          },
                        },
                        {
                          title: 'Open leads CRM',
                          desc: 'Follow up or export CSV',
                          icon: Inbox,
                          chip: 'bg-sky-50 text-sky-600',
                          onClick: () => selectTab('inquiries'),
                        },
                      ].map(({ title, desc, icon: Icon, chip, onClick }) => (
                        <motion.button
                          key={title}
                          type="button"
                          whileHover={reduceMotion ? undefined : { x: 3 }}
                          whileTap={reduceMotion ? undefined : { scale: 0.99 }}
                          onClick={onClick}
                          className="group flex w-full items-center justify-between px-5 py-3.5 text-left transition-colors hover:bg-slate-50/80"
                        >
                          <span className="flex items-center gap-3">
                            <span className={`grid h-9 w-9 place-items-center rounded-xl ${chip}`}>
                              <Icon className="h-4 w-4" />
                            </span>
                            <span>
                              <span className="block text-sm font-semibold text-slate-900">{title}</span>
                              <span className="block text-xs text-slate-500">{desc}</span>
                            </span>
                          </span>
                          <ChevronRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-sky-600" />
                        </motion.button>
                      ))}
                    </div>
                  </section>

                  {/* ANIMATED LEAD PIPELINE SUMMARY */}
                  <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-soft backdrop-blur-sm">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-slate-900">Lead pipeline</h2>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                        {inquiries.length} total
                      </span>
                    </div>

                    {inquiries.length > 0 && (
                      <div className="mt-3.5 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-slate-100 p-0.5">
                        {[
                          { key: 'open', color: 'bg-orange-400' },
                          { key: 'in-review', color: 'bg-sky-500' },
                          { key: 'accepted', color: 'bg-emerald-500' },
                          { key: 'completed', color: 'bg-slate-400' },
                        ].map(({ key, color }) => {
                          const pct = (leadStats[key] / inquiries.length) * 100;
                          if (pct <= 0) return null;
                          return (
                            <motion.span
                              key={key}
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: reduceMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
                              className={`h-full rounded-full ${color}`}
                            />
                          );
                        })}
                      </div>
                    )}

                    <dl className="mt-4 space-y-2.5 text-xs">
                      {[
                        { key: 'open', label: 'New / needs reply', dot: 'bg-orange-400' },
                        { key: 'in-review', label: 'In review', dot: 'bg-sky-500' },
                        { key: 'accepted', label: 'Won / accepted', dot: 'bg-emerald-500' },
                        { key: 'completed', label: 'Completed', dot: 'bg-slate-400' },
                      ].map(({ key, label, dot }) => (
                        <div key={key} className="flex items-center justify-between">
                          <dt className="flex items-center gap-2 text-slate-600">
                            <span className={`h-2 w-2 rounded-full ${dot}`} />
                            {label}
                          </dt>
                          <dd className="font-mono font-bold tabular-nums text-slate-800">
                            {loading ? '—' : leadStats[key]}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                </motion.div>
              </div>
            </motion.div>
          )}

          {activeTab === 'inquiries' && (
            <motion.div
              key="inquiries"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <AdminInquiriesPanel
                inquiries={inquiries}
                loading={loading}
                error={inquiryError}
                notifierStatus={notifierStatus}
                onInquiriesChange={setInquiries}
              />
            </motion.div>
          )}

          {activeTab === 'blogs' && (
            <motion.div
              key="blogs"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <AdminBlogManager
                posts={blogs}
                loading={loading}
                error={blogError}
                onPostsChange={setBlogs}
              />
            </motion.div>
          )}

          {activeTab === 'projects' && (
            <motion.div
              key="projects"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <AdminProjectManager
                projects={projects}
                onProjectsChange={setProjects}
                openCreateSignal={openProjectFormCount}
              />
            </motion.div>
          )}

          {activeTab === 'trust' && (
            <motion.div
              key="trust"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <AdminTrustTrackerPanel
                trackers={trackers}
                testimonials={testimonials}
                onTrackersChange={setTrackers}
                onTestimonialsChange={setTestimonials}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
