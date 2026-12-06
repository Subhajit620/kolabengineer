import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Bell,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Search,
  StickyNote,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { api } from '../utils/api';
import { useApp } from '../context/AppContext';
import { getDomainMeta } from '../utils/domains';
import { formatBlogDate } from '../utils/blogService';
import { openBrandedQuotePdf } from '../utils/quotePdf';

const STATUS_SELECT_STYLES = {
  open: 'border-orange-200 bg-orange-50 text-orange-700',
  'in-review': 'border-sky-200 bg-sky-50 text-sky-700',
  accepted: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  completed: 'border-slate-200 bg-slate-50 text-slate-600',
};

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'New' },
  { id: 'in-review', label: 'In review' },
  { id: 'accepted', label: 'Won' },
  { id: 'completed', label: 'Completed' },
];

function csvCell(value) {
  let str = String(value ?? '').replace(/\r?\n/g, ' ');
  // Neutralize CSV formula injection (Excel/Sheets =, +, -, @ prefixes)
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function toWhatsAppUrl(phone, clientName, projectTitle) {
  const digits = String(phone || '').replace(/[^\d]/g, '');
  if (digits.length < 7) return '';
  const text = `Hi ${clientName || ''}, thanks for reaching out to Kolab Engineer about "${projectTitle || 'your project'}". When is a good time to connect?`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export default function AdminInquiriesPanel({
  inquiries = [],
  loading = false,
  error = '',
  notifierStatus = null,
  onInquiriesChange,
}) {
  const { isAdmin, showToast } = useApp();
  const reduceMotion = useReducedMotion();
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [noteDrafts, setNoteDrafts] = useState({});
  const [savingNoteId, setSavingNoteId] = useState(null);
  const [testingEmail, setTestingEmail] = useState(false);

  const visibleInquiries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((req) => {
      if (statusFilter !== 'all' && (req.status || 'open') !== statusFilter) return false;
      if (!q) return true;
      return [
        req.clientName,
        req.clientEmail,
        req.clientPhone,
        req.projectTitle,
        req.description,
        req.sourcePage,
        req.adminNotes,
      ].some((v) => v?.toLowerCase().includes(q));
    });
  }, [inquiries, statusFilter, search]);

  if (!isAdmin) return null;

  async function handleStatusChange(id, nextStatus) {
    try {
      const res = await api.updateInquiryStatus(id, nextStatus);
      onInquiriesChange?.((prev) => prev.map((item) => (item._id === id ? res.request : item)));
      showToast(`Lead marked as "${nextStatus}"`);
    } catch (err) {
      showToast(err.message || 'Could not update lead status', 'error');
    }
  }

  async function handleSaveNote(req) {
    const draft = noteDrafts[req._id];
    if (draft === undefined || savingNoteId === req._id) return;
    setSavingNoteId(req._id);
    try {
      const res = await api.updateInquiry(req._id, { adminNotes: draft });
      onInquiriesChange?.((prev) => prev.map((item) => (item._id === req._id ? res.request : item)));
      setNoteDrafts((prev) => {
        const next = { ...prev };
        delete next[req._id];
        return next;
      });
      showToast('Note saved');
    } catch (err) {
      showToast(err.message || 'Could not save note', 'error');
    } finally {
      setSavingNoteId(null);
    }
  }

  async function handleDelete(id) {
    try {
      await api.deleteInquiry(id);
      onInquiriesChange?.((prev) => prev.filter((item) => item._id !== id));
      setConfirmDeleteId(null);
      showToast('Lead removed', 'info');
    } catch (err) {
      showToast(err.message || 'Could not delete lead', 'error');
    }
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copied`);
    } catch {
      showToast('Could not copy to clipboard', 'info');
    }
  }

  async function handleTestEmail() {
    if (testingEmail) return;
    setTestingEmail(true);
    try {
      const res = await api.testLeadNotification();
      showToast(res.message || 'Test alert email sent!');
    } catch (err) {
      showToast(err.message || 'Could not send test alert email', 'error');
    } finally {
      setTestingEmail(false);
    }
  }

  function handleExportCsv() {
    if (!visibleInquiries.length) {
      showToast('No leads to export', 'info');
      return;
    }
    const headers = [
      'Date',
      'Name',
      'Email',
      'Phone / WhatsApp',
      'Service',
      'Title',
      'Budget',
      'Timeline',
      'Status',
      'Source Page',
      'Message',
      'Admin Notes',
    ];
    const rows = visibleInquiries.map((r) => [
      formatBlogDate(r.createdAt),
      r.clientName,
      r.clientEmail,
      r.clientPhone || '',
      getDomainMeta(r.domain).label,
      r.projectTitle,
      r.budgetRange || '',
      r.timeline || '',
      r.status || 'open',
      r.sourcePage || '/contact',
      r.description,
      r.adminNotes || '',
    ]);
    const csv = [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kolab-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${visibleInquiries.length} leads`);
  }

  return (
    <section
      id="inquiries"
      aria-labelledby="admin-inquiries-heading"
      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-soft backdrop-blur-sm"
    >
      {/* LIGHT AIRY HEADER */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-white via-sky-50/40 to-white px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="admin-inquiries-heading" className="text-base font-bold text-slate-900">
              Leads inbox
              <span className="ml-2 rounded-full bg-sky-50 px-2 py-0.5 font-mono text-xs font-semibold text-sky-700">
                {inquiries.length}
              </span>
            </h2>
            {notifierStatus && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  notifierStatus.emailConfigured
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-amber-200 bg-amber-50 text-amber-800'
                }`}
                title={
                  notifierStatus.emailConfigured
                    ? `Instant lead alerts & auto-reply active (${notifierStatus.notifyEmail})`
                    : 'Add SMTP_HOST, SMTP_USER, and SMTP_PASS in server/.env to enable instant lead alerts & auto-reply'
                }
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    notifierStatus.emailConfigured ? 'bg-emerald-500' : 'bg-amber-400'
                  }`}
                />
                {notifierStatus.emailConfigured ? 'Email alerts active' : 'SMTP not configured'}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Captured from Contact, Home, Blog articles, and the Connect with Us drawer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            type="button"
            disabled={testingEmail}
            whileHover={reduceMotion ? undefined : { y: -1 }}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            onClick={handleTestEmail}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-sky-300 hover:bg-sky-50/50 hover:text-sky-800 disabled:opacity-60"
          >
            {testingEmail ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-600" />
            ) : (
              <Bell className="h-3.5 w-3.5 text-orange-500" />
            )}
            {testingEmail ? 'Sending…' : 'Test alert'}
          </motion.button>

          <motion.button
            type="button"
            whileHover={reduceMotion ? undefined : { y: -1 }}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            onClick={handleExportCsv}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-sky-200/80 bg-sky-50/70 px-3.5 text-xs font-semibold text-sky-800 transition hover:bg-sky-100"
          >
            <Download className="h-3.5 w-3.5 text-sky-600" />
            Export CSV ({visibleInquiries.length})
          </motion.button>
        </div>
      </div>

      {/* ANIMATED LIGHT FILTER + SEARCH BAR */}
      <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/60 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex max-w-full flex-nowrap gap-1 overflow-x-auto rounded-xl border border-slate-200/80 bg-white p-1 sm:inline-flex sm:flex-wrap">
          {STATUS_FILTERS.map((f) => {
            const active = statusFilter === f.id;
            const count =
              f.id === 'all'
                ? inquiries.length
                : inquiries.filter((i) => (i.status || 'open') === f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`relative shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  active ? 'text-sky-900' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="lead-status-light-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg border border-sky-200/80 bg-sky-50"
                  />
                )}
                <span className="relative z-10">
                  {f.label}{' '}
                  <span className={`ml-0.5 font-mono text-[11px] ${active ? 'text-sky-700' : 'text-slate-400'}`}>
                    {count}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            aria-label="Search leads"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name, email, phone, source..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-8 text-xs text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear lead search"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mx-5 mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900 sm:mx-6">
          {error}
        </div>
      )}

      {/* ANIMATED LEAD ROWS */}
      {loading ? (
        <div className="divide-y divide-slate-100 px-5 sm:px-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="py-5">
              <div className="h-4 w-1/3 animate-pulse rounded bg-slate-100" />
              <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : visibleInquiries.length === 0 ? (
        <div className="px-6 py-14 text-center text-sm text-slate-500">
          {inquiries.length === 0
            ? 'No leads collected yet. New inquiries from your site will land here automatically.'
            : 'No leads match your current filter.'}
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          <AnimatePresence initial={false}>
            {visibleInquiries.map((req, idx) => {
              const domainMeta = getDomainMeta(req.domain);
              const mailHref = `mailto:${req.clientEmail}?subject=${encodeURIComponent(`Re: ${req.projectTitle} — Kolab Engineer`)}`;
              const waHref = toWhatsAppUrl(req.clientPhone, req.clientName, req.projectTitle);
              const noteValue = noteDrafts[req._id] !== undefined ? noteDrafts[req._id] : req.adminNotes || '';
              const noteDirty = noteDrafts[req._id] !== undefined && noteDrafts[req._id] !== (req.adminNotes || '');
              const initial = (req.clientName || '?').trim().charAt(0).toUpperCase();

              return (
                <motion.li
                  layout
                  key={req._id}
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                  transition={{ duration: 0.22, delay: reduceMotion ? 0 : Math.min(idx * 0.03, 0.15) }}
                  className="px-5 py-5 transition-colors hover:bg-sky-50/30 sm:px-6"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    {/* Left: Client & Inquiry Details */}
                    <div className="flex min-w-0 flex-1 items-start gap-3.5">
                      <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-sky-200/70 bg-gradient-to-br from-sky-50 to-indigo-50 text-xs font-bold text-sky-700">
                        {initial}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900">{req.clientName}</h3>
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${domainMeta.badgeClass}`}>
                            {domainMeta.short}
                          </span>
                          {req.budgetRange && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700">
                              <Wallet className="h-3 w-3" />
                              {req.budgetRange}
                            </span>
                          )}
                          {req.timeline && req.timeline !== 'Flexible' && (
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                              <Clock className="h-3 w-3 text-slate-400" />
                              {req.timeline}
                            </span>
                          )}
                          {req.createdAt && (
                            <span className="font-mono text-[11px] text-slate-400">
                              {formatBlogDate(req.createdAt)}
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-sm font-semibold text-slate-800">{req.projectTitle}</p>
                        <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                          {req.description}
                        </p>

                        {/* Contact & Source Metadata */}
                        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                          <button
                            type="button"
                            onClick={() => copyText(req.clientEmail, 'Email')}
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-600 transition hover:text-sky-700"
                            title="Copy email"
                          >
                            {req.clientEmail}
                            <Copy className="h-3 w-3 text-slate-400" />
                          </button>
                          {req.clientPhone && (
                            <button
                              type="button"
                              onClick={() => copyText(req.clientPhone, 'Phone')}
                              className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-emerald-700 transition hover:text-emerald-900"
                              title="Copy phone"
                            >
                              <Phone className="h-3 w-3" />
                              {req.clientPhone}
                            </button>
                          )}
                          {req.sourcePage && (
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                              <Globe className="h-3 w-3 text-sky-400" />
                              {req.sourcePage}
                            </span>
                          )}
                          {req.utmSource && (
                            <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-indigo-700">
                              UTM: {req.utmSource}
                              {req.utmMedium ? ` / ${req.utmMedium}` : ''}
                            </span>
                          )}
                          {req.referenceUrl && (
                            <a
                              href={req.referenceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline"
                            >
                              Spec link <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>

                        {/* Inline Private Follow-Up Note */}
                        <div className="mt-3 flex max-w-lg items-center gap-1.5">
                          <div className="relative flex-1">
                            <StickyNote className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            <input
                              aria-label={`Follow-up note for ${req.clientName}`}
                              value={noteValue}
                              onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [req._id]: e.target.value }))}
                              placeholder="Add private follow-up note..."
                              className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-1.5 pl-8 pr-2.5 text-xs text-slate-700 outline-none transition focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-100"
                            />
                          </div>
                          {noteDirty && (
                            <motion.button
                              type="button"
                              whileTap={reduceMotion ? undefined : { scale: 0.95 }}
                              disabled={savingNoteId === req._id}
                              onClick={() => handleSaveNote(req)}
                              className="inline-flex h-7 items-center gap-1 rounded-lg bg-sky-600 px-2.5 text-[11px] font-semibold text-white transition hover:bg-sky-700 disabled:opacity-50"
                            >
                              <Check className="h-3 w-3" />
                              Save
                            </motion.button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Stage Selector & Reply Actions */}
                    <div className="flex flex-wrap items-center gap-2 pl-0 sm:pl-14 lg:flex-col lg:items-end lg:pl-0">
                      <select
                        aria-label={`Status for ${req.projectTitle}`}
                        value={req.status || 'open'}
                        onChange={(e) => handleStatusChange(req._id, e.target.value)}
                        className={`h-8 rounded-lg border px-2.5 text-xs font-semibold outline-none transition ${
                          STATUS_SELECT_STYLES[req.status] || STATUS_SELECT_STYLES.open
                        }`}
                      >
                        <option value="open">New</option>
                        <option value="in-review">In review</option>
                        <option value="accepted">Won</option>
                        <option value="completed">Completed</option>
                      </select>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <motion.button
                          type="button"
                          whileHover={reduceMotion ? undefined : { y: -1 }}
                          whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                          onClick={() => openBrandedQuotePdf(req)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-600 hover:text-white"
                          title="Generate printable Kolab Engineer Proposal PDF"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Quote PDF
                        </motion.button>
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
                          href={mailHref}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          Email
                        </motion.a>

                        {confirmDeleteId === req._id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(req._id)}
                              className="h-8 rounded-lg bg-rose-500 px-2.5 text-xs font-semibold text-white hover:bg-rose-600"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="h-8 rounded-lg px-2 text-xs font-medium text-slate-500 hover:bg-slate-100"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Delete lead from ${req.clientName}`}
                            onClick={() => setConfirmDeleteId(req._id)}
                            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}
