import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Activity, BarChart3, Globe, Sparkles, TrendingUp } from 'lucide-react';
import { DOMAINS } from '../utils/domains';

const RANGES = [
  { id: 7, label: '7D' },
  { id: 14, label: '14D' },
  { id: 30, label: '30D' },
];

const SERVICE_BAR_STYLES = {
  it: { bar: 'from-sky-400 to-indigo-500', soft: 'bg-sky-50 text-sky-700' },
  marketing: { bar: 'from-orange-400 to-rose-400', soft: 'bg-orange-50 text-orange-700' },
  electronics: { bar: 'from-emerald-400 to-teal-500', soft: 'bg-emerald-50 text-emerald-700' },
  iot: { bar: 'from-cyan-400 to-sky-500', soft: 'bg-cyan-50 text-cyan-700' },
  robotics: { bar: 'from-amber-400 to-orange-400', soft: 'bg-amber-50 text-amber-800' },
  ai: { bar: 'from-violet-400 to-indigo-500', soft: 'bg-violet-50 text-violet-700' },
  cad: { bar: 'from-rose-400 to-pink-500', soft: 'bg-rose-50 text-rose-700' },
};

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function dayKey(date) {
  const d = startOfDay(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatShortDay(date, compact = false) {
  return new Intl.DateTimeFormat('en-US', compact ? { day: 'numeric' } : { month: 'short', day: 'numeric' }).format(
    date
  );
}

/**
 * Generates a smooth cubic Bezier SVG path through a list of { x, y } points.
 */
function buildSmoothPath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export default function AdminAnalyticsGraph({ inquiries = [], blogs = [], projects = [], loading = false }) {
  const reduceMotion = useReducedMotion();
  const [view, setView] = useState('trend'); // 'trend' | 'services'
  const [rangeDays, setRangeDays] = useState(7);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [hoveredService, setHoveredService] = useState(null);

  // Build daily lead buckets for the selected range
  const dailySeries = useMemo(() => {
    const today = startOfDay(new Date());
    const buckets = [];
    const lookup = new Map();

    for (let offset = rangeDays - 1; offset >= 0; offset -= 1) {
      const date = new Date(today);
      date.setDate(today.getDate() - offset);
      const key = dayKey(date);
      const entry = {
        key,
        date,
        label: formatShortDay(date, false),
        shortLabel: formatShortDay(date, rangeDays > 14),
        count: 0,
        openCount: 0,
        wonCount: 0,
      };
      buckets.push(entry);
      lookup.set(key, entry);
    }

    inquiries.forEach((lead) => {
      if (!lead?.createdAt) return;
      const key = dayKey(lead.createdAt);
      const bucket = lookup.get(key);
      if (bucket) {
        bucket.count += 1;
        if ((lead.status || 'open') === 'open') bucket.openCount += 1;
        if (lead.status === 'accepted' || lead.status === 'completed') bucket.wonCount += 1;
      }
    });

    return buckets;
  }, [inquiries, rangeDays]);

  // Build service breakdown bars from real leads
  const serviceSeries = useMemo(() => {
    const counts = {};
    inquiries.forEach((lead) => {
      const id = lead.domain || 'it';
      counts[id] = (counts[id] || 0) + 1;
    });

    const total = inquiries.length || 1;
    return DOMAINS.filter((d) => d.id !== 'all')
      .map((d) => ({
        id: d.id,
        label: d.short,
        fullLabel: d.label,
        count: counts[d.id] || 0,
        pct: Math.round(((counts[d.id] || 0) / total) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [inquiries]);

  const totalInRange = useMemo(
    () => dailySeries.reduce((sum, item) => sum + item.count, 0),
    [dailySeries]
  );

  const peakBucket = useMemo(
    () => dailySeries.reduce((best, cur) => (cur.count > best.count ? cur : best), dailySeries[0] || { count: 0, label: '—' }),
    [dailySeries]
  );

  const wonRate = useMemo(() => {
    if (!inquiries.length) return 0;
    const won = inquiries.filter((i) => i.status === 'accepted' || i.status === 'completed').length;
    return Math.round((won / inquiries.length) * 100);
  }, [inquiries]);

  // SVG chart coordinates
  const W = 680;
  const H = 220;
  const PAD = { top: 22, right: 18, bottom: 32, left: 36 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const maxCount = Math.max(3, ...dailySeries.map((d) => d.count));
  const yTicks = useMemo(() => {
    const step = Math.ceil(maxCount / 3);
    const top = step * 3;
    return { top, ticks: [0, step, step * 2, top] };
  }, [maxCount]);

  const points = useMemo(() => {
    const n = dailySeries.length;
    return dailySeries.map((item, idx) => {
      const x = PAD.left + (n === 1 ? plotW / 2 : (idx / (n - 1)) * plotW);
      const y = PAD.top + plotH - (item.count / yTicks.top) * plotH;
      return { ...item, x, y, idx };
    });
  }, [dailySeries, plotW, plotH, yTicks.top]);

  const linePath = useMemo(() => buildSmoothPath(points), [points]);
  const areaPath = useMemo(() => {
    if (!points.length) return '';
    const baseline = PAD.top + plotH;
    const first = points[0];
    const last = points[points.length - 1];
    return `${linePath} L ${last.x.toFixed(1)} ${baseline.toFixed(1)} L ${first.x.toFixed(1)} ${baseline.toFixed(1)} Z`;
  }, [linePath, points, plotH]);

  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;
  const maxServiceCount = Math.max(1, ...serviceSeries.map((s) => s.count));

  // Build Top Lead Sources (UTM source or page path attribution)
  const sourceSeries = useMemo(() => {
    const counts = new Map();
    inquiries.forEach((lead) => {
      const label = lead.utmSource
        ? `UTM: ${lead.utmSource}${lead.utmMedium ? ` (${lead.utmMedium})` : ''}`
        : lead.sourcePage || '/contact';
      counts.set(label, (counts.get(label) || 0) + 1);
    });
    const total = inquiries.length || 1;
    return Array.from(counts.entries())
      .map(([label, count]) => ({ label, count, pct: Math.round((count / total) * 100) }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [inquiries]);

  return (
    <motion.section
      aria-labelledby="admin-analytics-heading"
      initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.1 }}
      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-soft backdrop-blur-sm"
    >
      {/* HEADER BAR */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-white via-sky-50/45 to-orange-50/30 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-sky-100/80 text-sky-700">
              <Activity className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 id="admin-analytics-heading" className="text-sm font-bold text-slate-900">
              Lead analytics &amp; activity
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Live snapshot of incoming leads across {rangeDays} days and service categories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Toggle */}
          <div className="inline-flex rounded-xl border border-slate-200/80 bg-slate-100/70 p-0.5">
            {[
              { id: 'trend', label: 'Trend', icon: TrendingUp },
              { id: 'services', label: 'By Service', icon: BarChart3 },
              { id: 'sources', label: 'Top Sources', icon: Globe },
            ].map(({ id, label, icon: Icon }) => {
              const active = view === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setView(id);
                    setHoveredIdx(null);
                  }}
                  className={`relative inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                    active ? 'text-sky-900' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="analytics-view-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg border border-sky-200/80 bg-white shadow-sm"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Date Range Pills (shown in Trend view) */}
          {view === 'trend' && (
            <div className="inline-flex rounded-xl border border-slate-200/80 bg-white p-0.5">
              {RANGES.map((r) => {
                const active = rangeDays === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setRangeDays(r.id);
                      setHoveredIdx(null);
                    }}
                    className={`relative rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                      active ? 'text-sky-700' : 'text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="analytics-range-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-sky-50"
                      />
                    )}
                    <span className="relative z-10">{r.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* LIVE HIGHLIGHT METRICS STRIP */}
      <div className="grid grid-cols-1 divide-y divide-slate-100 border-b border-slate-100 bg-slate-50/40 px-4 py-2 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 sm:py-3">
        <div className="flex items-center justify-between py-2 sm:block sm:px-2 sm:py-0">
          <span className="block text-[11px] font-medium text-slate-500">Leads ({rangeDays}d)</span>
          <span className="font-mono text-base font-extrabold tabular-nums text-slate-900 sm:mt-0.5 sm:block sm:text-lg">
            {loading ? '—' : totalInRange}
          </span>
        </div>
        <div className="flex items-center justify-between py-2 sm:block sm:px-2 sm:py-0 sm:pl-5">
          <span className="block text-[11px] font-medium text-slate-500">Peak day</span>
          <span className="truncate font-mono text-xs font-bold text-sky-700 sm:mt-0.5 sm:block sm:text-base">
            {loading ? '—' : peakBucket?.count > 0 ? `${peakBucket.count} (${peakBucket.label})` : 'Quiet period'}
          </span>
        </div>
        <div className="flex items-center justify-between py-2 sm:block sm:px-2 sm:py-0 sm:pl-5">
          <span className="block text-[11px] font-medium text-slate-500">Won / Closed rate</span>
          <span className="inline-flex items-center gap-1 font-mono text-base font-extrabold tabular-nums text-emerald-700 sm:mt-0.5 sm:text-lg">
            {loading ? '—' : `${wonRate}%`}
          </span>
        </div>
      </div>

      {/* CHART STAGE */}
      <div className="p-4 sm:p-6">
        {loading ? (
          <div className="h-56 animate-pulse rounded-xl bg-slate-100/80" />
        ) : (
          <AnimatePresence mode="wait">
            {view === 'trend' ? (
              <motion.div
                key={`trend-${rangeDays}`}
                initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
                transition={{ duration: 0.22 }}
                className="relative"
              >
                {/* Floating Interactive Tooltip */}
                <AnimatePresence>
                  {activePoint && (
                    <motion.div
                      key={activePoint.key}
                      initial={{ opacity: 0, y: 4, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.14 }}
                      style={{
                        left: `${Math.min(Math.max((activePoint.x / W) * 100, 18), 82)}%`,
                      }}
                      className="pointer-events-none absolute top-0 z-20 -translate-x-1/2 rounded-xl border border-sky-200/90 bg-white/95 px-3 py-2 text-xs shadow-elevated backdrop-blur-md"
                    >
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        {activePoint.label}
                      </p>
                      <p className="mt-0.5 whitespace-nowrap font-bold text-slate-900">
                        {activePoint.count} lead{activePoint.count === 1 ? '' : 's'}
                      </p>
                      {activePoint.count > 0 && (
                        <p className="mt-0.5 whitespace-nowrap text-[10px] text-slate-500">
                          {activePoint.openCount} new · {activePoint.wonCount} won
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  role="img"
                  aria-label={`Lead trend chart for the last ${rangeDays} days`}
                  className="h-48 w-full overflow-visible select-none sm:h-56"
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <defs>
                    <linearGradient id="kolab-area-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.28" />
                      <stop offset="65%" stopColor="#6366F1" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="kolab-line-stroke" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#0284C7" />
                      <stop offset="55%" stopColor="#4F46E5" />
                      <stop offset="100%" stopColor="#F97316" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Dashed Gridlines + Y Labels */}
                  {yTicks.ticks.map((tick) => {
                    const y = PAD.top + plotH - (tick / yTicks.top) * plotH;
                    return (
                      <g key={tick}>
                        <line
                          x1={PAD.left}
                          x2={W - PAD.right}
                          y1={y}
                          y2={y}
                          stroke="#E2E8F0"
                          strokeDasharray={tick === 0 ? undefined : '4 4'}
                          strokeWidth="1"
                        />
                        <text
                          x={PAD.left - 10}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-slate-400 font-mono text-[10px]"
                        >
                          {tick}
                        </text>
                      </g>
                    );
                  })}

                  {/* Animated Gradient Area Fill */}
                  <motion.path
                    d={areaPath}
                    fill="url(#kolab-area-fill)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: reduceMotion ? 0 : 0.65, delay: 0.15 }}
                  />

                  {/* Animated Smooth Curve Stroke */}
                  <motion.path
                    d={linePath}
                    fill="none"
                    stroke="url(#kolab-line-stroke)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: reduceMotion ? 1 : 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: reduceMotion ? 0 : 0.85, ease: [0.22, 1, 0.36, 1] }}
                  />

                  {/* Vertical Hover Crosshair */}
                  {activePoint && (
                    <line
                      x1={activePoint.x}
                      x2={activePoint.x}
                      y1={PAD.top}
                      y2={PAD.top + plotH}
                      stroke="#94A3B8"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                  )}

                  {/* Interactive Data Points + X-Axis Labels */}
                  {points.map((pt, idx) => {
                    const isActive = hoveredIdx === idx;
                    const showXLabel =
                      rangeDays <= 7 ||
                      idx === 0 ||
                      idx === points.length - 1 ||
                      idx % (rangeDays === 14 ? 2 : 5) === 0;

                    return (
                      <g key={pt.key}>
                        {/* Invisible wide hit zone for smooth hover */}
                        <rect
                          x={pt.x - plotW / (points.length * 2)}
                          y={PAD.top}
                          width={plotW / points.length}
                          height={plotH}
                          fill="transparent"
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onClick={() => setHoveredIdx(isActive ? null : idx)}
                        />

                        {isActive && (
                          <motion.circle
                            cx={pt.x}
                            cy={pt.y}
                            r="11"
                            fill="#0EA5E9"
                            fillOpacity="0.16"
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                          />
                        )}

                        {(rangeDays <= 14 || pt.count > 0 || isActive) && (
                          <motion.circle
                            cx={pt.x}
                            cy={pt.y}
                            r={isActive ? 5.5 : pt.count > 0 ? 4 : 2.5}
                            fill="#FFFFFF"
                            stroke={pt.count > 0 || isActive ? '#0284C7' : '#CBD5E1'}
                            strokeWidth={isActive ? 3 : 2}
                            initial={{ scale: reduceMotion ? 1 : 0 }}
                            animate={{ scale: 1 }}
                            transition={{
                              delay: reduceMotion ? 0 : 0.25 + idx * 0.025,
                              type: 'spring',
                              stiffness: 380,
                              damping: 24,
                            }}
                            className="pointer-events-none"
                          />
                        )}

                        {showXLabel && (
                          <text
                            x={pt.x}
                            y={H - 8}
                            textAnchor="middle"
                            className={`font-mono text-[10px] transition-colors ${
                              isActive ? 'fill-sky-700 font-bold' : 'fill-slate-400'
                            }`}
                          >
                            {pt.shortLabel}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>

                {/* Subtle Bottom Summary */}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-sky-500" />
                    Hover or tap any point to inspect daily lead breakdown
                  </span>
                  <span className="font-mono text-slate-400">
                    {blogs.length} blogs · {projects.length} projects driving organic leads
                  </span>
                </div>
              </motion.div>
            ) : view === 'services' ? (
              <motion.div
                key="services"
                initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
                transition={{ duration: 0.22 }}
                className="space-y-3"
              >
                <div className="overflow-x-auto pb-2">
                  <div className="grid min-w-[460px] grid-cols-7 items-end gap-2 pt-4 sm:min-w-0 sm:gap-4" style={{ height: 210 }}>
                  {serviceSeries.map((item, idx) => {
                    const style = SERVICE_BAR_STYLES[item.id] || SERVICE_BAR_STYLES.it;
                    const heightPct = item.count > 0 ? Math.max(14, Math.round((item.count / maxServiceCount) * 100)) : 6;
                    const active = hoveredService === item.id;

                    return (
                      <div
                        key={item.id}
                        onMouseEnter={() => setHoveredService(item.id)}
                        onMouseLeave={() => setHoveredService(null)}
                        className="group flex h-full flex-col items-center justify-end"
                      >
                        <motion.span
                          animate={{ y: active ? -3 : 0 }}
                          className={`mb-1.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-bold transition-colors ${
                            active || item.count > 0 ? style.soft : 'text-slate-400'
                          }`}
                        >
                          {item.count}
                        </motion.span>

                        <div className="flex h-36 w-full max-w-[46px] items-end rounded-xl bg-slate-100/80 p-1">
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${heightPct}%` }}
                            transition={{
                              duration: reduceMotion ? 0 : 0.55,
                              delay: reduceMotion ? 0 : idx * 0.05,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className={`w-full rounded-lg bg-gradient-to-t shadow-sm transition-all ${
                              item.count > 0 ? style.bar : 'from-slate-200 to-slate-200'
                            } ${active ? 'brightness-105' : ''}`}
                          />
                        </div>

                        <span className="mt-2 truncate text-center text-[10px] font-semibold text-slate-600 sm:text-xs">
                          {item.label}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">{item.pct}%</span>
                      </div>
                    );
                  })}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                  <span>
                    {hoveredService
                      ? `${serviceSeries.find((s) => s.id === hoveredService)?.fullLabel}: ${serviceSeries.find((s) => s.id === hoveredService)?.count} lead(s)`
                      : 'Distribution of all collected leads by service category'}
                  </span>
                  <span className="font-mono text-slate-400">{inquiries.length} total leads</span>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="sources"
                initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
                transition={{ duration: 0.22 }}
                className="space-y-3"
              >
                {sourceSeries.length === 0 ? (
                  <p className="py-12 text-center text-xs text-slate-400">
                    Lead source and UTM attribution will appear here once inquiries arrive.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {sourceSeries.map((src, idx) => (
                      <div key={src.label} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-mono font-semibold text-slate-700">{src.label}</span>
                          <span className="shrink-0 font-mono text-[11px] font-bold text-sky-700">
                            {src.count} lead{src.count === 1 ? '' : 's'} ({src.pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.max(8, src.pct)}%` }}
                            transition={{
                              duration: reduceMotion ? 0 : 0.55,
                              delay: reduceMotion ? 0 : idx * 0.05,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="h-full rounded-full bg-gradient-to-r from-sky-400 via-indigo-500 to-orange-400"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </motion.section>
  );
}
