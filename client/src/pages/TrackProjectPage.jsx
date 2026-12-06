import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  MessageCircle,
  Radar,
  Search,
} from 'lucide-react';
import { api } from '../utils/api';
import { getDomainMeta } from '../utils/domains';
import { formatBlogDate } from '../utils/blogService';
import { usePageSEO } from '../utils/usePageSEO';

export default function TrackProjectPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const reduceMotion = useReducedMotion();
  const initialCode = searchParams.get('code') || '';

  const [codeInput, setCodeInput] = useState(initialCode);
  const [tracker, setTracker] = useState(null);
  const [loading, setLoading] = useState(Boolean(initialCode));
  const [error, setError] = useState('');

  usePageSEO({
    title: 'Track Your Project | Kolab Engineer',
    description:
      'Enter your Kolab Engineer project tracking code to view live engineering milestones, progress percentage, and the latest update from your engineer.',
    path: '/track',
  });

  async function lookupCode(rawCode) {
    const clean = String(rawCode || '').trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.trackProject(clean);
      setTracker(res.tracker);
      setSearchParams({ code: clean }, { replace: true });
    } catch (err) {
      setTracker(null);
      setError(err.message || 'No active project found with that tracking code.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialCode) lookupCode(initialCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    lookupCode(codeInput);
  }

  const domainMeta = tracker ? getDomainMeta(tracker.domain) : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="engineering-hero relative isolate overflow-hidden rounded-3xl p-6 text-white shadow-elevated sm:p-10">
        <div className="engineering-grid pointer-events-none absolute inset-0" />
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-teal-200">
            <Radar className="h-3.5 w-3.5" aria-hidden="true" />
            Live Client Milestone Tracker
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Track your active project in real time
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
            Enter the private tracking ID shared by your Kolab Engineer lead to check milestone status, live completion percentage, and recent workbench notes.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                aria-label="Project tracking code"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="Enter code (e.g., KLB-2026-101)"
                className="w-full rounded-xl border border-white/20 bg-white px-10 py-3 font-mono text-sm font-bold tracking-wider text-slate-900 outline-none focus:ring-4 focus:ring-indigo-400/40"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Check Status'}
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span>Preview demo code:</span>
            <button
              type="button"
              onClick={() => {
                setCodeInput('KLB-2026-101');
                lookupCode('KLB-2026-101');
              }}
              className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 font-mono font-bold text-white transition hover:bg-white/20"
            >
              KLB-2026-101
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-800"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {tracker && (
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="market-card mt-7 overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold text-white">
                  {tracker.trackingCode}
                </span>
                {domainMeta && (
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${domainMeta.badgeClass}`}>
                    {domainMeta.label}
                  </span>
                )}
              </div>
              <h2 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                {tracker.projectTitle}
              </h2>
              <p className="mt-1 text-xs font-medium text-slate-500">
                Client: <strong className="text-slate-800">{tracker.clientName}</strong> · Current stage:{' '}
                <strong className="text-indigo-700">{tracker.currentStage}</strong>
              </p>
            </div>

            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-left sm:text-right">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                Overall Progress
              </span>
              <span className="mt-0.5 block font-mono text-3xl font-extrabold text-slate-900">
                {tracker.progress}%
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                <Clock className="h-3.5 w-3.5 text-indigo-600" />
                {tracker.estimatedDelivery}
              </span>
            </div>
          </div>

          {/* Animated Progress Bar */}
          <div className="mt-6">
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${tracker.progress}%` }}
                transition={{ duration: reduceMotion ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-[#042B5E] via-indigo-600 to-orange-500"
              />
            </div>
          </div>

          {/* Latest Engineer Note */}
          {tracker.latestUpdate && (
            <div className="mt-6 rounded-2xl border border-sky-100 bg-sky-50/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold uppercase tracking-wider text-sky-800">Latest Workbench Update</span>
                {tracker.updatedAt && (
                  <span className="font-mono text-slate-500">Updated {formatBlogDate(tracker.updatedAt)}</span>
                )}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{tracker.latestUpdate}</p>
            </div>
          )}

          {/* Milestones List */}
          <div className="mt-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Project Milestones</h3>
            <ol className="mt-3 space-y-2.5">
              {(tracker.milestones || []).map((m, idx) => {
                const isDone = m.status === 'done';
                const isActive = m.status === 'in-progress';
                return (
                  <li
                    key={`${m.title}-${idx}`}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-4 ${
                      isDone
                        ? 'border-emerald-200/80 bg-emerald-50/40'
                        : isActive
                          ? 'border-indigo-200 bg-indigo-50/40'
                          : 'border-slate-200/80 bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {isDone ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      ) : isActive ? (
                        <Loader2 className="h-5 w-5 shrink-0 animate-spin text-indigo-600" />
                      ) : (
                        <Circle className="h-5 w-5 shrink-0 text-slate-300" />
                      )}
                      <span className="text-sm font-bold text-slate-900">{m.title}</span>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                        isDone
                          ? 'bg-emerald-100 text-emerald-800'
                          : isActive
                            ? 'bg-indigo-100 text-indigo-800'
                            : 'bg-slate-200/70 text-slate-600'
                      }`}
                    >
                      {isDone ? 'Completed' : isActive ? 'In Progress' : 'Upcoming'}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Direct Support Strip */}
          <div className="mt-7 flex flex-col justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-500">
              Questions about this milestone? Reach your engineer directly.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href={`https://wa.me/917001798477?text=${encodeURIComponent(`Hi Kolab Engineer, checking in on project ${tracker.trackingCode} (${tracker.projectTitle}).`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Engineer
              </a>
              <Link
                to="/contact"
                className="inline-flex min-h-10 items-center rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Contact Form
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
