import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Clock, Mail, Phone, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INQUIRY_TYPES } from '../utils/inquiryTypes';
import { api } from '../utils/api';
import { getUtmPayload } from '../utils/utm';
import { usePageSEO } from '../utils/usePageSEO';

const externalLeadEndpoint = import.meta.env.VITE_LEAD_FORM_URL?.trim();

const TYPE_TO_DOMAIN = {
  website: 'it',
  mobile: 'it',
  marketing: 'marketing',
  electronics: 'electronics',
  other: 'it',
};

const TYPE_LABELS = {
  website: 'Website or Web App Inquiry',
  mobile: 'Mobile App Inquiry',
  marketing: 'SEO & Digital Marketing Inquiry',
  electronics: 'Electronics & Embedded Inquiry',
  other: 'Custom Engineering Inquiry',
};

const BUDGET_OPTIONS = [
  'Under $500',
  '$500 – $1,500',
  '$1,500 – $5,000',
  '$5,000+',
  'Not sure yet',
];

const TIMELINE_OPTIONS = [
  'ASAP (1–2 weeks)',
  'Within 1 month',
  '1–3 months',
  'Flexible',
];

export default function ContactPage() {
  const { showToast } = useApp();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const reference = searchParams.get('reference')?.slice(0, 180) || '';
  const requestedType = searchParams.get('type') || '';
  const initialProjectType = INQUIRY_TYPES.find(({ id }) => id === requestedType)?.id || '';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState(initialProjectType);
  const [budgetRange, setBudgetRange] = useState('');
  const [timeline, setTimeline] = useState('Flexible');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [website, setWebsite] = useState(''); // silent anti-spam honeypot
  const [message, setMessage] = useState(
    reference ? `I'd like to discuss a project similar to ${reference}.\n\n` : ''
  );
  const [status, setStatus] = useState('idle');
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    if (initialProjectType) setProjectType(initialProjectType);
    if (reference) {
      setMessage(`I'd like to discuss a project similar to ${reference}.\n\n`);
    }
  }, [initialProjectType, reference]);

  usePageSEO({
    title: 'Connect with Us | Kolab Engineer',
    description:
      'Request a free scope and quote from Kolab Engineer for websites, mobile apps, technical SEO & digital marketing, or custom PCB & electronics builds.',
    path: '/contact',
  });

  async function handleSubmit(event) {
    event.preventDefault();
    if (status === 'sending') return;

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
      setStatus('invalid');
      return;
    }

    setStatus('sending');
    setErrorText('');
    try {
      if (externalLeadEndpoint) {
        const response = await fetch(externalLeadEndpoint, {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: cleanName,
            email: cleanEmail,
            phone: phone.trim(),
            projectType,
            budgetRange,
            timeline,
            message: cleanMessage,
          }),
        });
        if (!response.ok) throw new Error('Submission failed');
      } else {
        await api.submitInquiry({
          clientName: cleanName,
          clientEmail: cleanEmail,
          clientPhone: phone.trim(),
          projectTitle: reference
            ? `Similar to: ${reference.slice(0, 120)}`
            : TYPE_LABELS[projectType] || 'Custom Project Inquiry',
          domain: TYPE_TO_DOMAIN[projectType] || 'it',
          budgetRange,
          timeline,
          referenceUrl: referenceUrl.trim(),
          sourcePage: reference ? `${location.pathname}?reference=${reference.slice(0, 80)}` : location.pathname,
          ...getUtmPayload(),
          website,
          description: cleanMessage,
        });
      }
      setName('');
      setEmail('');
      setPhone('');
      setProjectType('');
      setBudgetRange('');
      setTimeline('Flexible');
      setReferenceUrl('');
      setMessage('');
      if (reference || requestedType) {
        setSearchParams({}, { replace: true });
      }
      setStatus('sent');
      showToast('Lead received! We will follow up within 24 hours.');
    } catch (err) {
      setErrorText(err.message || 'Could not reach the server. Please try again.');
      setStatus('error');
    }
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-5 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[0.95fr_1.25fr]">
      <header className="engineering-hero relative isolate flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl p-6 text-white sm:p-10">
        <div className="engineering-grid pointer-events-none absolute inset-0" />
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-teal-200">
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            Free Project Consultation
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Let&apos;s build your next project
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300 sm:text-base">
            Share a few quick details about your website, mobile app, SEO &amp; marketing goal, or electronics design.
            We&apos;ll reply with a clear plan and honest estimate.
          </p>

          <ul className="mt-6 space-y-2.5 text-xs font-medium text-slate-200">
            <li className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-orange-300" aria-hidden="true" />
              Fast response — within 24 hours
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
              Free initial scope, timeline &amp; ballpark quote
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-teal-200" aria-hidden="true" />
              <span>
                Call / WhatsApp:{' '}
                <a
                  href="https://wa.me/917001798477"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-white underline decoration-teal-300/60 underline-offset-2 hover:text-teal-200"
                >
                  +91 70017 98477
                </a>
              </span>
            </li>
          </ul>
        </div>

        <div className="relative z-10 mt-8 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-slate-300 backdrop-blur-sm">
          <p className="flex items-center gap-2 font-bold text-white">
            <ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" />
            Private &amp; direct to engineers
          </p>
          <p className="mt-1 leading-relaxed">
            Your details go straight to the Kolab Engineer team — never shared with third parties.
          </p>
        </div>
      </header>

      <motion.form
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        aria-busy={status === 'sending'}
        className="market-card min-w-0 rounded-3xl border border-slate-200 bg-white p-5 sm:p-8"
      >
        <fieldset disabled={status === 'sending'} className="min-w-0 space-y-4 disabled:opacity-60">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="min-w-0 text-sm font-semibold">
              Your Name *
              <input
                className="auth-field mt-1.5"
                name="name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                required
                maxLength={100}
              />
            </label>
            <label className="min-w-0 text-sm font-semibold">
              Email Address *
              <input
                className="auth-field mt-1.5"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                maxLength={254}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="min-w-0 text-sm font-semibold">
              Phone / WhatsApp <span className="font-normal text-slate-500">(optional)</span>
              <input
                className="auth-field mt-1.5"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 70017 98477"
                maxLength={40}
              />
            </label>
            <label className="min-w-0 text-sm font-semibold">
              Service Needed
              <select
                className="auth-field mt-1.5"
                name="projectType"
                value={projectType}
                onChange={(e) => setProjectType(e.target.value)}
              >
                <option value="">Choose a service</option>
                {INQUIRY_TYPES.map(({ id, label }) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="min-w-0 text-sm font-semibold">
              Estimated Budget <span className="font-normal text-slate-500">(optional)</span>
              <select
                className="auth-field mt-1.5"
                name="budgetRange"
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
              >
                <option value="">Select budget range</option>
                {BUDGET_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
            <label className="min-w-0 text-sm font-semibold">
              Target Timeline
              <select
                className="auth-field mt-1.5"
                name="timeline"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
              >
                {TIMELINE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
          <label className="block text-sm font-semibold">
            Spec / Reference Link <span className="font-normal text-slate-500">(optional — Google Drive, Figma, GitHub, PDF)</span>
            <input
              className="auth-field mt-1.5 font-mono text-xs"
              name="referenceUrl"
              type="url"
              value={referenceUrl}
              onChange={(e) => setReferenceUrl(e.target.value)}
              placeholder="https://drive.google.com/... or https://figma.com/..."
              maxLength={300}
            />
          </label>
          <label className="block text-sm font-semibold">
            Tell us about your project *
            <textarea
              className="auth-field mt-1.5 min-h-28 resize-y"
              name="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share your goals, key features, or technical requirements..."
              rows={4}
              required
              maxLength={2000}
            />
          </label>

          <button
            type="submit"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-800 sm:w-auto"
          >
            {status === 'sending' ? 'Sending…' : 'Connect with Us'} <ArrowRight className="h-4 w-4" />
          </button>
        </fieldset>

        <div role="status" className="text-sm">
          {status === 'sent' && (
            <p className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              Your inquiry is saved! We&apos;ll reply by email or WhatsApp within 24 hours.
            </p>
          )}
          {status === 'invalid' && (
            <p className="mt-4 text-rose-700">Enter your name, email, and a short project description.</p>
          )}
          {status === 'error' && (
            <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">
              {errorText || 'Your inquiry could not be sent. Please try again.'}
            </p>
          )}
        </div>
      </motion.form>
    </div>
  );
}
