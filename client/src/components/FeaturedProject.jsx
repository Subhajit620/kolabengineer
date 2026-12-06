import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Cpu,
  Layers,
  TrendingUp,
} from 'lucide-react';

const TECH_STACK = [
  'React & Next.js',
  'Node.js & Express',
  'MongoDB Atlas',
  'React Native & Flutter',
  'Technical SEO & Schema',
  'Google & Meta Ads',
  'ESP32 & STM32',
  'KiCad & Altium PCB',
  'MQTT & Cloud IoT',
  'ROS2 & Robotics',
  'Fusion 360 CAD',
];

const STAGES = [
  {
    id: 'software',
    step: '01',
    label: 'Web & Mobile Apps',
    icon: Code2,
    accent: 'from-sky-500 to-indigo-600',
    softBg: 'bg-indigo-50/70 border-indigo-200/80 text-indigo-800',
    headline: 'Custom websites, portals & mobile apps built for speed',
    summary:
      'Whether you need a customer-facing website, a SaaS dashboard, or an iOS/Android app, we engineer clean, maintainable software you own 100%.',
    deliverables: [
      'Responsive web & mobile UI tailored to your brand',
      'Secure backend API, database & admin dashboard',
      'Fast page loads, clean code & full Git handover',
    ],
    ctaLabel: 'Discuss a web or app project',
    ctaHref: '/contact?type=website',
  },
  {
    id: 'growth',
    step: '02',
    label: 'SEO & Lead Growth',
    icon: TrendingUp,
    accent: 'from-orange-500 to-rose-500',
    softBg: 'bg-orange-50/70 border-orange-200/80 text-orange-800',
    headline: 'Turn your website into a steady stream of qualified leads',
    summary:
      'We bake technical SEO, structured schema, high-converting landing pages, and tracked ad funnels straight into your site so customers actually find you.',
    deliverables: [
      'Technical SEO, Core Web Vitals & Schema.org setup',
      'Google & Meta Ads campaigns with conversion tracking',
      'Clear GA4 & Search Console reporting on real leads',
    ],
    ctaLabel: 'Discuss SEO & marketing',
    ctaHref: '/contact?type=marketing',
  },
  {
    id: 'hardware',
    step: '03',
    label: 'Electronics & IoT',
    icon: Cpu,
    accent: 'from-emerald-500 to-teal-600',
    softBg: 'bg-emerald-50/70 border-emerald-200/80 text-emerald-800',
    headline: 'Real hardware — from circuit schematic to connected cloud',
    summary:
      'Need custom hardware alongside software? We design multi-layer PCBs, write ESP32/STM32 firmware, and connect live sensors directly to your dashboard.',
    deliverables: [
      'KiCad / Altium schematics, Gerbers & production BOM',
      'ESP32, STM32, MQTT & LoRaWAN embedded firmware',
      '3D-ready enclosure CAD & live cloud telemetry UI',
    ],
    ctaLabel: 'Discuss an electronics or IoT build',
    ctaHref: '/contact?type=electronics',
  },
];

export default function FeaturedProject() {
  const [activeId, setActiveId] = useState('software');
  const reduceMotion = useReducedMotion();
  const current = STAGES.find((s) => s.id === activeId) || STAGES[0];
  const CurrentIcon = current.icon;

  return (
    <section aria-labelledby="how-we-build-heading" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 sm:pt-16 lg:px-8">
      {/* Quiet Tech Stack Ribbon */}
      <div className="mb-10 overflow-hidden rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-soft">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-indigo-600">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Our Stack
          </span>
          {TECH_STACK.map((tool) => (
            <span key={tool} className="whitespace-nowrap transition-colors hover:text-slate-900">
              {tool}
            </span>
          ))}
        </div>
      </div>

      {/* Clear 3-Pillar Interactive System Blueprint */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-soft sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              How Kolab Engineer Works
            </span>
            <h2
              id="how-we-build-heading"
              className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
            >
              One studio from code to circuits to customers
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Core engineering capabilities"
            className="inline-flex w-full gap-1 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 sm:w-auto"
          >
            {STAGES.map(({ id, step, label, icon: Icon }) => {
              const active = activeId === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveId(id)}
                  className={`relative inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-colors sm:flex-none sm:px-4 ${
                    active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="studio-blueprint-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-slate-900"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="relative z-10 hidden sm:inline font-mono text-[10px] opacity-70">{step}</span>
                  <span className="relative z-10 truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Content Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            role="tabpanel"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="mt-6 grid gap-6 rounded-2xl border border-slate-100 bg-slate-50/70 p-5 sm:p-7 lg:grid-cols-12 lg:items-center"
          >
            <div className="lg:col-span-6">
              <div className="flex items-center gap-3">
                <span
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-sm ${current.accent}`}
                >
                  <CurrentIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className={`rounded-full border px-3 py-1 text-xs font-bold ${current.softBg}`}>
                  Pillar {current.step} · {current.label}
                </span>
              </div>

              <h3 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                {current.headline}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{current.summary}</p>

              <Link
                to={current.ctaHref}
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-700 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-800"
              >
                {current.ctaLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="space-y-2.5 lg:col-span-6">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400">
                What you receive
              </p>
              {current.deliverables.map((item, idx) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, x: reduceMotion ? 0 : 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: reduceMotion ? 0 : idx * 0.05 }}
                  className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-sm"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span className="text-sm font-medium text-slate-800">{item}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
