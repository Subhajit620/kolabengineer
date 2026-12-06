import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  Phone,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { api } from '../utils/api';
import { getUtmPayload } from '../utils/utm';
import { useApp } from '../context/AppContext';

const SERVICE_OPTIONS = [
  { id: 'it', label: 'Web / App' },
  { id: 'marketing', label: 'SEO & Growth' },
  { id: 'electronics', label: 'Electronics / IoT' },
  { id: 'robotics', label: 'Robotics / CAD' },
];

export function InlineLeadCapture({
  heading = 'Get a free project scope & estimate',
  subheading = 'Share your contact details and a quick note — our engineers will reply within 24 hours.',
  defaultDomain = 'it',
  referenceTitle = '',
  dark = false,
}) {
  const { showToast } = useApp();
  const location = useLocation();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [domain, setDomain] = useState(defaultDomain);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'sending' | 'sent' | 'error'
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    setDomain(defaultDomain);
  }, [defaultDomain]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (status === 'sending') return;

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();
    if (!cleanName || !cleanEmail || !cleanMessage) {
      setErrorText('Please enter your name, email, and a short note.');
      setStatus('error');
      return;
    }

    setStatus('sending');
    setErrorText('');
    try {
      const serviceLabel = SERVICE_OPTIONS.find((s) => s.id === domain)?.label || 'Project';
      await api.submitInquiry({
        clientName: cleanName,
        clientEmail: cleanEmail,
        clientPhone: phone.trim(),
        domain,
        projectTitle: referenceTitle
          ? `Lead from: ${referenceTitle.slice(0, 110)}`
          : `Connect Request — ${serviceLabel}`,
        sourcePage: location.pathname,
        ...getUtmPayload(),
        description: cleanMessage,
      });
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setStatus('sent');
      showToast('Request received! We will get back to you within 24 hours.');
    } catch (err) {
      setErrorText(err.message || 'Could not submit right now. Please try again.');
      setStatus('error');
    }
  }

  return (
    <div
      className={`relative overflow-hidden rounded-3xl p-6 sm:p-9 ${
        dark
          ? 'engineering-hero text-white shadow-elevated'
          : 'border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-orange-50/40 text-slate-900 shadow-soft'
      }`}
    >
      {dark && <div className="engineering-grid pointer-events-none absolute inset-0" />}

      <div className="relative z-10 grid gap-7 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              dark
                ? 'border border-white/15 bg-white/10 text-orange-200'
                : 'border border-indigo-200 bg-indigo-50 text-indigo-700'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Free Estimate • Replies in 24h
          </span>

          <h2 className={`mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl ${dark ? 'text-white' : 'text-slate-900'}`}>
            {heading}
          </h2>
          <p className={`mt-2 text-sm leading-relaxed ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
            {subheading}
          </p>

          <p className={`mt-4 flex items-center gap-2 text-xs font-medium ${dark ? 'text-teal-200' : 'text-emerald-700'}`}>
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            Direct to the Kolab Engineer team — zero spam, no obligation.
          </p>
        </div>

        <div className="lg:col-span-7">
          {status === 'sent' ? (
            <div className="rounded-2xl border border-emerald-200 bg-white p-6 text-center text-slate-900 shadow-sm">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h3 className="mt-3 text-lg font-extrabold">Thanks! Your request is in.</h3>
              <p className="mt-1 text-sm text-slate-600">
                We&apos;ve saved your brief and will reach out by email or WhatsApp within 24 hours.
              </p>
              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="mt-4 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Send another inquiry
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 text-slate-900 shadow-sm sm:p-5"
            >
              <div className="flex flex-wrap gap-1.5">
                {SERVICE_OPTIONS.map((opt) => {
                  const active = domain === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDomain(opt.id)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <input
                  required
                  aria-label="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name *"
                  maxLength={100}
                  className="auth-field py-2.5 text-sm"
                />
                <input
                  required
                  type="email"
                  aria-label="Your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address *"
                  maxLength={254}
                  className="auth-field py-2.5 text-sm"
                />
                <input
                  type="tel"
                  aria-label="Phone or WhatsApp"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp"
                  maxLength={40}
                  className="auth-field py-2.5 text-sm sm:col-span-2 xl:col-span-1"
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  required
                  aria-label="Project need"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="What are you looking to build or grow? *"
                  maxLength={500}
                  className="auth-field flex-1 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-800 disabled:opacity-60"
                >
                  {status === 'sending' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      Connect with Us <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>

              {status === 'error' && errorText && (
                <p role="alert" className="text-xs font-semibold text-rose-600">
                  {errorText}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function FloatingQuoteWidget() {
  const location = useLocation();
  const { showToast } = useApp();
  const reduceMotion = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [domain, setDomain] = useState('it');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle');
  const [errorText, setErrorText] = useState('');

  const hidden =
    location.pathname.startsWith('/admin') || location.pathname === '/contact';

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (hidden) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (status === 'sending') return;

    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorText('Please enter your name, email, and project details.');
      setStatus('error');
      return;
    }

    setStatus('sending');
    setErrorText('');
    try {
      const serviceLabel = SERVICE_OPTIONS.find((s) => s.id === domain)?.label || 'Project';
      await api.submitInquiry({
        clientName: name.trim(),
        clientEmail: email.trim(),
        clientPhone: phone.trim(),
        domain,
        projectTitle: `Quick Quote — ${serviceLabel}`,
        sourcePage: location.pathname,
        ...getUtmPayload(),
        description: message.trim(),
      });
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setStatus('sent');
      showToast('Quote request sent! We will reply shortly.');
    } catch (err) {
      setErrorText(err.message || 'Could not submit right now. Please try again.');
      setStatus('error');
    }
  }

  return (
    <>
      {/* Subtle Floating CTA Button */}
      <motion.button
        type="button"
        onClick={() => {
          setStatus('idle');
          setErrorText('');
          setOpen(true);
        }}
        whileHover={reduceMotion ? undefined : { scale: 1.04 }}
        whileTap={reduceMotion ? undefined : { scale: 0.96 }}
        aria-label="Open Connect with Us form"
        className="fixed bottom-4 right-4 z-40 inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#042B5E] via-indigo-700 to-[#F0640A] px-4 text-xs font-bold text-white shadow-elevated transition hover:brightness-110 sm:bottom-5 sm:right-5 sm:min-h-12 sm:px-5 sm:text-sm"
      >
        <MessageSquarePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Connect with Us</span>
      </motion.button>

      {/* Smooth Quick Quote Modal */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="quick-quote-title"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 24, scale: reduceMotion ? 1 : 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : 16, scale: reduceMotion ? 1 : 0.96 }}
              transition={{ duration: 0.22 }}
              className="relative z-10 max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-elevated"
            >
              <div className="engineering-hero relative px-6 py-5 text-white">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close quote modal"
                  className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                >
                  <X className="h-4 w-4" />
                </button>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-300">
                  <Sparkles className="h-3 w-3" /> Free Consultation
                </span>
                <h2 id="quick-quote-title" className="mt-1 text-xl font-extrabold tracking-tight">
                  Tell us what you need
                </h2>
                <p className="mt-1 text-xs text-slate-300">
                  Quick 30-second brief — we reply by email or WhatsApp within 24 hours.
                </p>
              </div>

              <div className="p-6">
                {status === 'sent' ? (
                  <div className="py-4 text-center">
                    <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" />
                    <h3 className="mt-3 text-lg font-extrabold text-slate-900">Request received!</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Thank you — our engineering team has your brief and will follow up soon.
                    </p>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="mt-5 min-h-11 rounded-xl bg-slate-900 px-6 text-sm font-bold text-white hover:bg-indigo-700"
                    >
                      Done
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3.5">
                    <div>
                      <span className="mb-1.5 block text-xs font-bold text-slate-700">Service needed</span>
                      <div className="flex flex-wrap gap-1.5">
                        {SERVICE_OPTIONS.map((opt) => {
                          const active = domain === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setDomain(opt.id)}
                              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                                active
                                  ? 'border-indigo-600 bg-indigo-600 text-white'
                                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <input
                      required
                      aria-label="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name *"
                      maxLength={100}
                      className="auth-field py-2.5"
                    />

                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        required
                        type="email"
                        aria-label="Email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email *"
                        maxLength={254}
                        className="auth-field py-2.5"
                      />
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        <input
                          type="tel"
                          aria-label="Phone or WhatsApp"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="WhatsApp / Phone"
                          maxLength={40}
                          className="auth-field py-2.5 pl-9"
                        />
                      </div>
                    </div>

                    <textarea
                      required
                      rows={3}
                      aria-label="Project summary"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Briefly describe your website, app, SEO goal, or electronics project... *"
                      maxLength={1000}
                      className="auth-field resize-none py-2.5"
                    />

                    {status === 'error' && errorText && (
                      <p role="alert" className="text-xs font-semibold text-rose-600">
                        {errorText}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={status === 'sending'}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-800 disabled:opacity-60"
                    >
                      {status === 'sending' ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending…
                        </>
                      ) : (
                        <>
                          Connect with Us <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
