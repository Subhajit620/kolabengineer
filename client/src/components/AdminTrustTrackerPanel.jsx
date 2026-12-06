import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Circle,
  Copy,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Radar,
  Star,
  Trash2,
} from 'lucide-react';
import { api } from '../utils/api';
import { DOMAINS } from '../utils/domains';
import { useApp } from '../context/AppContext';

const MILESTONE_CYCLE = {
  pending: 'in-progress',
  'in-progress': 'done',
  done: 'pending',
};

export default function AdminTrustTrackerPanel({
  trackers = [],
  testimonials = [],
  onTrackersChange,
  onTestimonialsChange,
}) {
  const { showToast } = useApp();

  // New Client Tracker form
  const [trkTitle, setTrkTitle] = useState('');
  const [trkClient, setTrkClient] = useState('');
  const [trkDomain, setTrkDomain] = useState('it');
  const [trkDelivery, setTrkDelivery] = useState('2–3 weeks');
  const [trkUpdate, setTrkUpdate] = useState('Kickoff complete — architecture in progress.');
  const [savingTrk, setSavingTrk] = useState(false);

  // New Client Review form
  const [revName, setRevName] = useState('');
  const [revRole, setRevRole] = useState('Founder');
  const [revCompany, setRevCompany] = useState('');
  const [revService, setRevService] = useState('Web & App Development');
  const [revOutcome, setRevOutcome] = useState('');
  const [revQuote, setRevQuote] = useState('');
  const [savingRev, setSavingRev] = useState(false);

  async function handleCreateTracker(event) {
    event.preventDefault();
    if (savingTrk || !trkTitle.trim() || !trkClient.trim()) return;
    setSavingTrk(true);
    try {
      const res = await api.createTracker({
        projectTitle: trkTitle.trim(),
        clientName: trkClient.trim(),
        domain: trkDomain,
        estimatedDelivery: trkDelivery.trim(),
        latestUpdate: trkUpdate.trim(),
      });
      onTrackersChange?.((prev) => [res.tracker, ...prev]);
      setTrkTitle('');
      setTrkClient('');
      showToast(`Created tracker ${res.tracker.trackingCode}`);
    } catch (err) {
      showToast(err.message || 'Could not create tracker', 'error');
    } finally {
      setSavingTrk(false);
    }
  }

  async function handleCycleMilestone(tracker, milestoneIdx) {
    const nextMilestones = (tracker.milestones || []).map((m, i) =>
      i === milestoneIdx ? { ...m, status: MILESTONE_CYCLE[m.status] || 'done' } : m
    );
    const activeMilestone =
      nextMilestones.find((m) => m.status === 'in-progress')?.title ||
      (nextMilestones.every((m) => m.status === 'done') ? 'Completed & Handed Over' : tracker.currentStage);

    try {
      const res = await api.updateTracker(tracker._id, {
        milestones: nextMilestones,
        currentStage: activeMilestone,
      });
      onTrackersChange?.((prev) => prev.map((t) => (t._id === tracker._id ? res.tracker : t)));
      showToast(`Updated ${tracker.trackingCode} (${res.tracker.progress}%)`);
    } catch (err) {
      showToast(err.message || 'Could not update milestone', 'error');
    }
  }

  async function handleDeleteTracker(id) {
    try {
      await api.deleteTracker(id);
      onTrackersChange?.((prev) => prev.filter((t) => t._id !== id));
      showToast('Tracker removed', 'info');
    } catch (err) {
      showToast(err.message || 'Could not delete tracker', 'error');
    }
  }

  async function copyTrackerLink(code) {
    try {
      const url = `${window.location.origin}/track?code=${encodeURIComponent(code)}`;
      await navigator.clipboard.writeText(url);
      showToast(`Copied tracking link for ${code}`);
    } catch {
      showToast('Could not copy link', 'info');
    }
  }

  async function handleCreateReview(event) {
    event.preventDefault();
    if (savingRev || !revName.trim() || !revQuote.trim()) return;
    setSavingRev(true);
    try {
      const res = await api.createTestimonial({
        clientName: revName.trim(),
        role: revRole.trim(),
        company: revCompany.trim(),
        service: revService.trim(),
        outcome: revOutcome.trim(),
        quote: revQuote.trim(),
        rating: 5,
        published: true,
      });
      onTestimonialsChange?.((prev) => [res.testimonial, ...prev]);
      setRevName('');
      setRevCompany('');
      setRevOutcome('');
      setRevQuote('');
      showToast('Client review published to Homepage!');
    } catch (err) {
      showToast(err.message || 'Could not save review', 'error');
    } finally {
      setSavingRev(false);
    }
  }

  async function handleToggleReview(rev) {
    try {
      const res = await api.updateTestimonial(rev._id, { published: !rev.published });
      onTestimonialsChange?.((prev) => prev.map((r) => (r._id === rev._id ? res.testimonial : r)));
      showToast(res.testimonial.published ? 'Review visible on site' : 'Review hidden', 'info');
    } catch (err) {
      showToast(err.message || 'Could not update review', 'error');
    }
  }

  async function handleDeleteReview(id) {
    try {
      await api.deleteTestimonial(id);
      onTestimonialsChange?.((prev) => prev.filter((r) => r._id !== id));
      showToast('Review deleted', 'info');
    } catch (err) {
      showToast(err.message || 'Could not delete review', 'error');
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* LEFT: CLIENT MILESTONE TRACKERS */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-soft backdrop-blur-sm">
        <div className="border-b border-slate-100 bg-gradient-to-r from-white via-sky-50/45 to-white px-5 py-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Radar className="h-4 w-4 text-sky-600" />
            Client Project Trackers
            <span className="rounded-full bg-sky-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-700">
              {trackers.length}
            </span>
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Share a private <code className="font-mono">/track</code> code so clients follow live milestones.
          </p>
        </div>

        <div className="space-y-5 p-5">
          <form onSubmit={handleCreateTracker} className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Create New Tracker</p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                required
                value={trkClient}
                onChange={(e) => setTrkClient(e.target.value)}
                placeholder="Client name *"
                className="auth-field bg-white py-2 text-xs"
              />
              <select
                value={trkDomain}
                onChange={(e) => setTrkDomain(e.target.value)}
                className="auth-field bg-white py-2 text-xs font-semibold"
              >
                {DOMAINS.filter((d) => d.id !== 'all').map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.short}
                  </option>
                ))}
              </select>
            </div>
            <input
              required
              value={trkTitle}
              onChange={(e) => setTrkTitle(e.target.value)}
              placeholder="Project title *"
              className="auth-field bg-white py-2 text-xs"
            />
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                value={trkDelivery}
                onChange={(e) => setTrkDelivery(e.target.value)}
                placeholder="Est. delivery (e.g., 2 weeks)"
                className="auth-field bg-white py-2 text-xs"
              />
              <input
                value={trkUpdate}
                onChange={(e) => setTrkUpdate(e.target.value)}
                placeholder="Latest workbench update"
                className="auth-field bg-white py-2 text-xs"
              />
            </div>
            <motion.button
              type="submit"
              disabled={savingTrk}
              whileTap={{ scale: 0.98 }}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 text-xs font-semibold text-white shadow-sm hover:brightness-110 disabled:opacity-60"
            >
              {savingTrk ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Generate Client Tracking Code
            </motion.button>
          </form>

          <div className="space-y-3">
            {trackers.map((trk) => (
              <div key={trk._id || trk.trackingCode} className="rounded-xl border border-slate-200/80 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-sky-50 px-2 py-0.5 font-mono text-xs font-bold text-sky-800">
                      {trk.trackingCode}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-600">{trk.progress}%</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => copyTrackerLink(trk.trackingCode)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-sky-50 hover:text-sky-700"
                    >
                      <Copy className="h-3 w-3" />
                      Share link
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete tracker ${trk.trackingCode}`}
                      onClick={() => handleDeleteTracker(trk._id)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-2 text-sm font-bold text-slate-900">{trk.projectTitle}</p>
                <p className="text-xs text-slate-500">Client: {trk.clientName} · Click any milestone to cycle status:</p>

                <div className="mt-2.5 space-y-1.5">
                  {(trk.milestones || []).map((m, idx) => (
                    <button
                      key={`${m.title}-${idx}`}
                      type="button"
                      onClick={() => handleCycleMilestone(trk, idx)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-1.5 text-left text-xs transition hover:border-sky-200 hover:bg-sky-50/40"
                    >
                      <span className="flex items-center gap-2 font-medium text-slate-700">
                        {m.status === 'done' ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        ) : m.status === 'in-progress' ? (
                          <Loader2 className="h-3.5 w-3.5 text-sky-600" />
                        ) : (
                          <Circle className="h-3.5 w-3.5 text-slate-300" />
                        )}
                        {m.title}
                      </span>
                      <span className="font-mono text-[10px] font-bold uppercase text-slate-500">{m.status}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RIGHT: CLIENT REVIEWS / TESTIMONIALS MANAGER */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-soft backdrop-blur-sm">
        <div className="border-b border-slate-100 bg-gradient-to-r from-white via-amber-50/45 to-white px-5 py-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Star className="h-4 w-4 text-amber-500" />
            Client Reviews &amp; Trust Proof
            <span className="rounded-full bg-amber-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-800">
              {testimonials.length}
            </span>
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Manage verified reviews displayed on your Homepage trust section.
          </p>
        </div>

        <div className="space-y-5 p-5">
          <form onSubmit={handleCreateReview} className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Add Client Review</p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Client name *"
                className="auth-field bg-white py-2 text-xs"
              />
              <input
                value={revCompany}
                onChange={(e) => setRevCompany(e.target.value)}
                placeholder="Company / Startup"
                className="auth-field bg-white py-2 text-xs"
              />
            </div>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <input
                value={revRole}
                onChange={(e) => setRevRole(e.target.value)}
                placeholder="Role (Founder)"
                className="auth-field bg-white py-2 text-xs"
              />
              <input
                value={revService}
                onChange={(e) => setRevService(e.target.value)}
                placeholder="Service built"
                className="auth-field bg-white py-2 text-xs"
              />
              <input
                value={revOutcome}
                onChange={(e) => setRevOutcome(e.target.value)}
                placeholder="Outcome (e.g., 2× leads)"
                className="auth-field bg-white py-2 text-xs"
              />
            </div>
            <textarea
              required
              rows={2}
              value={revQuote}
              onChange={(e) => setRevQuote(e.target.value)}
              placeholder="Client's review quote... *"
              className="auth-field resize-none bg-white py-2 text-xs"
            />
            <motion.button
              type="submit"
              disabled={savingRev}
              whileTap={{ scale: 0.98 }}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 text-xs font-semibold text-white shadow-sm hover:brightness-110 disabled:opacity-60"
            >
              {savingRev ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Publish Client Review
            </motion.button>
          </form>

          <div className="space-y-2.5">
            {testimonials.map((rev) => (
              <div key={rev._id} className="rounded-xl border border-slate-200/80 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {rev.clientName}{' '}
                      {rev.outcome && (
                        <span className="ml-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          {rev.outcome}
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {rev.role}
                      {rev.company ? ` · ${rev.company}` : ''} — {rev.service}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleReview(rev)}
                      title={rev.published ? 'Hide review' : 'Show review'}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                    >
                      {rev.published !== false ? <Eye className="h-3.5 w-3.5 text-emerald-600" /> : <EyeOff className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete review by ${rev.clientName}`}
                      onClick={() => handleDeleteReview(rev._id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">&ldquo;{rev.quote}&rdquo;</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
