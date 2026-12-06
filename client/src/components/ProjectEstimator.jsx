import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Calculator,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  Loader2,
  TrendingUp,
} from 'lucide-react';
import { api } from '../utils/api';
import { getUtmPayload } from '../utils/utm';
import { useApp } from '../context/AppContext';

const SERVICE_PLANS = {
  it: {
    id: 'it',
    label: 'Web & Mobile App',
    icon: Code2,
    baseMin: 450,
    baseMax: 900,
    baseWeeks: 2,
    features: [
      { id: 'admin', label: 'Admin Dashboard & CMS', min: 250, max: 450, weeks: 1 },
      { id: 'auth', label: 'User Auth & Roles', min: 150, max: 300, weeks: 0.5 },
      { id: 'payments', label: 'Payments / Booking Flow', min: 250, max: 500, weeks: 1 },
      { id: 'mobile', label: 'iOS & Android App', min: 550, max: 1100, weeks: 2 },
      { id: 'seo-pack', label: 'Technical SEO & Analytics', min: 150, max: 300, weeks: 0.5 },
    ],
  },
  marketing: {
    id: 'marketing',
    label: 'SEO & Growth',
    icon: TrendingUp,
    baseMin: 300,
    baseMax: 600,
    baseWeeks: 2,
    features: [
      { id: 'audit', label: 'Full Technical SEO & Speed Fix', min: 200, max: 400, weeks: 1 },
      { id: 'landing', label: 'High-Converting Landing Page', min: 250, max: 450, weeks: 1 },
      { id: 'ads', label: 'Google & Meta Ads Setup', min: 200, max: 450, weeks: 0.5 },
      { id: 'content', label: 'SEO Content & Schema Roadmap', min: 200, max: 400, weeks: 1 },
      { id: 'tracking', label: 'GA4 + Conversion Tracking', min: 120, max: 250, weeks: 0.5 },
    ],
  },
  electronics: {
    id: 'electronics',
    label: 'Electronics / PCB / IoT',
    icon: Cpu,
    baseMin: 400,
    baseMax: 850,
    baseWeeks: 2,
    features: [
      { id: 'pcb4', label: '4-Layer KiCad/Altium PCB + BOM', min: 300, max: 600, weeks: 1 },
      { id: 'firmware', label: 'ESP32 / STM32 Firmware', min: 300, max: 650, weeks: 1.5 },
      { id: 'cloud', label: 'Live IoT Web/Mobile Dashboard', min: 400, max: 800, weeks: 1.5 },
      { id: 'cad', label: '3D Printable / IP65 Enclosure CAD', min: 200, max: 450, weeks: 1 },
      { id: 'testing', label: 'Prototype Bring-Up & QA Guide', min: 150, max: 350, weeks: 0.5 },
    ],
  },
};

export default function ProjectEstimator() {
  const { showToast } = useApp();
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  const [serviceId, setServiceId] = useState('it');
  const [selectedIds, setSelectedIds] = useState(['admin', 'seo-pack']);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState(''); // silent honeypot
  const [status, setStatus] = useState('idle');

  const plan = SERVICE_PLANS[serviceId] || SERVICE_PLANS.it;

  function switchService(nextId) {
    setServiceId(nextId);
    const firstFeature = SERVICE_PLANS[nextId]?.features?.[0]?.id;
    setSelectedIds(firstFeature ? [firstFeature] : []);
    setStatus('idle');
  }

  function toggleFeature(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const estimate = useMemo(() => {
    const picked = plan.features.filter((f) => selectedIds.includes(f.id));
    const min = plan.baseMin + picked.reduce((s, f) => s + f.min, 0);
    const max = plan.baseMax + picked.reduce((s, f) => s + f.max, 0);
    const totalWeeks = Math.max(1, Math.round(plan.baseWeeks + picked.reduce((s, f) => s + f.weeks, 0)));
    return {
      min,
      max,
      rangeText: `$${min.toLocaleString()} – $${max.toLocaleString()}`,
      timelineText: `${totalWeeks}–${totalWeeks + 1} weeks`,
      pickedLabels: picked.map((p) => p.label),
    };
  }, [plan, selectedIds]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (status === 'sending') return;
    if (!name.trim() || !email.trim()) return;

    setStatus('sending');
    try {
      const utm = getUtmPayload();
      await api.submitInquiry({
        clientName: name.trim(),
        clientEmail: email.trim(),
        clientPhone: phone.trim(),
        domain: serviceId,
        projectTitle: `Estimated Scope — ${plan.label}`,
        budgetRange: estimate.rangeText,
        timeline: estimate.timelineText,
        sourcePage: `${location.pathname}#estimator`,
        ...utm,
        website,
        description: `Selected Service: ${plan.label}\nSelected Features: ${
          estimate.pickedLabels.length ? estimate.pickedLabels.join(', ') : 'Core Starter Package'
        }\nBallpark Estimate: ${estimate.rangeText}\nTarget Timeline: ${estimate.timelineText}`,
      });
      setName('');
      setEmail('');
      setPhone('');
      setStatus('sent');
      showToast('Scope sent! Check your email for instant confirmation.');
    } catch (err) {
      setStatus('idle');
      showToast(err.message || 'Could not send estimate right now.', 'error');
    }
  }

  return (
    <section id="estimator" aria-labelledby="estimator-heading" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-soft">
        <div className="grid lg:grid-cols-12">
          {/* LEFT: INTERACTIVE 2-STEP SELECTOR */}
          <div className="p-6 sm:p-8 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              Interactive Project Estimator
            </span>
            <h2 id="estimator-heading" className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Estimate your timeline &amp; ballpark budget in 15 seconds
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Pick your discipline and toggle the features you need for an instant rough scope.
            </p>

            {/* Step 1: Service */}
            <div className="mt-6">
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                1. Choose primary service
              </span>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                {Object.values(SERVICE_PLANS).map(({ id, label, icon: Icon }) => {
                  const active = serviceId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => switchService(id)}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-white'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Features */}
            <div className="mt-6">
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                2. Select scope &amp; deliverables
              </span>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {plan.features.map((feat) => {
                  const active = selectedIds.includes(feat.id);
                  return (
                    <button
                      key={feat.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleFeature(feat.id)}
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                        active
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`grid h-4 w-4 place-items-center rounded-md border ${
                          active ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white'
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                      </span>
                      {feat.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: LIVE RESULT + ONE-CLICK SEND */}
          <div className="flex flex-col justify-between border-t border-slate-200/80 bg-gradient-to-br from-slate-50 via-indigo-50/35 to-orange-50/30 p-6 sm:p-8 lg:col-span-5 lg:border-l lg:border-t-0">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Estimated Scope
              </span>
              <motion.p
                key={estimate.rangeText}
                initial={{ opacity: 0.6, y: reduceMotion ? 0 : 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-2 font-mono text-3xl font-extrabold tracking-tight text-slate-900"
              >
                {estimate.rangeText}
              </motion.p>
              <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-indigo-700 ring-1 ring-indigo-100">
                <Clock className="h-3.5 w-3.5" />
                Est. delivery: {estimate.timelineText}
              </p>
            </div>

            {status === 'sent' ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-white p-5 text-center shadow-sm">
                <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
                <p className="mt-2 text-sm font-extrabold text-slate-900">Scope received!</p>
                <p className="mt-1 text-xs text-slate-600">
                  We emailed your confirmation and will reply with an exact milestone quote within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-2.5">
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
                <input
                  required
                  aria-label="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name *"
                  className="auth-field bg-white py-2.5 text-sm"
                />
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    required
                    type="email"
                    aria-label="Your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email *"
                    className="auth-field bg-white py-2.5 text-sm"
                  />
                  <input
                    type="tel"
                    aria-label="Phone or WhatsApp"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="WhatsApp / Phone"
                    className="auth-field bg-white py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-800 disabled:opacity-60"
                >
                  {status === 'sending' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      Send Scope &amp; Connect with Us <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
