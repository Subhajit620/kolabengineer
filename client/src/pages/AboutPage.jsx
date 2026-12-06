import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Code2,
  Compass,
  Cpu,
  Handshake,
  Layers,
  MessageCircle,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import logoMark from '../assets/kolab-logo-mark.png';
import { usePageSEO } from '../utils/usePageSEO';

const PILLARS = [
  {
    id: 'software',
    label: 'Web & Mobile Apps',
    short: 'Software',
    icon: Code2,
    accent: 'from-indigo-600 to-blue-500',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    headline: 'Clean, fast software that people actually enjoy using.',
    summary:
      'From responsive business websites and MERN dashboards to cross-platform mobile apps, we write maintainable code designed to load fast, rank cleanly, and scale without headaches.',
    highlights: [
      'MERN stack & modern React web applications',
      'iOS & Android mobile apps with offline-first flows',
      'Admin panels, booking systems, and REST APIs',
      'Clean documentation and complete source handover',
    ],
    linkTo: '/projects?domain=it',
    linkLabel: 'Explore web & app demos',
  },
  {
    id: 'hardware',
    label: 'Electronics & Embedded',
    short: 'Hardware',
    icon: Cpu,
    accent: 'from-emerald-600 to-teal-500',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    headline: 'Real hardware — from circuit schematic to working prototype.',
    summary:
      'Most software teams stop at the browser. We stay with you all the way to the workbench: custom multi-layer PCBs, ESP32/STM32 firmware, IoT cloud telemetry, robotics, and 3D-ready enclosures.',
    highlights: [
      'KiCad & Altium schematics with Gerber + BOM files',
      'ESP32, STM32, MQTT & LoRaWAN embedded firmware',
      'Robotics control, motor drivers & sensor integration',
      'Hardware-to-cloud dashboards under one team',
    ],
    linkTo: '/projects?domain=electronics',
    linkLabel: 'Explore electronics builds',
  },
  {
    id: 'growth',
    label: 'SEO & Digital Marketing',
    short: 'SEO & Growth',
    icon: TrendingUp,
    accent: 'from-orange-500 to-rose-500',
    badge: 'bg-orange-50 text-orange-700 border-orange-200',
    headline: 'A great product only works if the right people can find it.',
    summary:
      'We pair technical SEO with focused digital marketing so your website or product brings in steady organic traffic and qualified leads — tracked with clear, honest numbers.',
    highlights: [
      'Technical SEO, Core Web Vitals & Schema markup',
      'Keyword architecture & high-intent landing pages',
      'Google Ads & Meta Ads campaign setup and optimization',
      'GA4, Search Console & conversion funnel tracking',
    ],
    linkTo: '/projects?domain=marketing',
    linkLabel: 'Explore SEO & growth work',
  },
];

const PROCESS_STEPS = [
  {
    step: '01',
    icon: Compass,
    title: 'Plain-English Discovery',
    desc: 'You share your goal, rough sketch, or existing site. We ask practical questions and map out scope, timeline, and deliverables without agency jargon.',
  },
  {
    step: '02',
    icon: Layers,
    title: 'Interactive Prototype',
    desc: 'Before heavy build time, you see clickable UI screens, circuit block diagrams, or an SEO keyword roadmap so we are aligned early.',
  },
  {
    step: '03',
    icon: Wrench,
    title: 'Hands-On Engineering',
    desc: 'We build in short, visible milestones — clean code, tested firmware or PCB files, and real progress links you can click and test.',
  },
  {
    step: '04',
    icon: Rocket,
    title: 'Launch, Handover & Growth',
    desc: 'You get full ownership of your files, deployment support, and optional SEO & digital marketing to keep momentum growing after day one.',
  },
];

const VALUES = [
  {
    icon: Handshake,
    title: 'One team, zero handoff friction',
    desc: 'No need to coordinate separate freelancers for your website, circuit board, and SEO. Everything talks to each other cleanly.',
  },
  {
    icon: ShieldCheck,
    title: 'Full ownership of your work',
    desc: 'Source repositories, PCB Gerbers, BOM spreadsheets, and analytics accounts stay yours — clean, documented, and never locked in.',
  },
  {
    icon: Sparkles,
    title: 'Built for speed & search from day one',
    desc: 'Semantic HTML, fast bundle sizes, responsive layouts, and structured metadata are baked in while we build — not bolted on later.',
  },
  {
    icon: MessageCircle,
    title: 'Direct, human communication',
    desc: 'You speak directly with the engineers and marketers doing the work, with honest timelines and clear updates every step of the way.',
  },
];

const FAQS = [
  {
    question: 'Does Kolab Engineer work on both IT software and electronics projects?',
    answer:
      'Yes. That is our core strength. We build websites, mobile apps, and dashboards, and we also engineer electronics projects including PCB schematics, ESP32/STM32 firmware, IoT telemetry systems, and robotics prototypes.',
  },
  {
    question: 'Can you help with SEO and digital marketing for an existing website?',
    answer:
      'Absolutely. Even if your site was built elsewhere, we run technical SEO audits, fix Core Web Vitals and structured data, build high-converting landing pages, and manage Google & Meta ad campaigns with GA4 conversion tracking.',
  },
  {
    question: 'What files and deliverables do I receive when a project wraps up?',
    answer:
      'For software builds, you receive the complete source code, database schemas, and deployment instructions. For electronics projects, you receive schematics, PCB layouts, Gerber & BOM manufacturing files, and firmware. For SEO/marketing, you get full access to your analytics, ad accounts, and reports.',
  },
  {
    question: 'How do I start a custom project or ask for a quote?',
    answer:
      'Head to our Contact page, choose whether you need a website, mobile app, SEO & digital marketing, or electronics build, and share a short summary. Even a rough idea is plenty — we will follow up by email with clear next steps.',
  },
];

export default function AboutPage() {
  const [activePillar, setActivePillar] = useState('software');
  const [openFaq, setOpenFaq] = useState(0);
  const reduceMotion = useReducedMotion();

  const structuredData = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          name: 'Kolab Engineer',
          slogan: 'Innovation for the nation',
          description:
            'Multidisciplinary engineering and digital studio delivering web & mobile app development, technical SEO & digital marketing, and custom electronics, PCB, and IoT prototypes.',
          url: window.location.origin,
          knowsAbout: [
            'Web Development',
            'Mobile App Development',
            'MERN Stack',
            'Technical SEO',
            'Digital Marketing',
            'Electronics Engineering',
            'PCB Design',
            'Embedded Systems',
            'IoT',
            'Robotics',
          ],
        },
        {
          '@type': 'AboutPage',
          name: 'About Kolab Engineer',
          url: `${window.location.origin}/about`,
          description:
            'Learn how Kolab Engineer brings web & app development, SEO & digital marketing, and electronics engineering together under one roof.',
        },
        {
          '@type': 'FAQPage',
          mainEntity: FAQS.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        },
      ],
    }),
    []
  );

  usePageSEO({
    title: 'About Kolab Engineer | Web, App, SEO & Electronics Studio',
    description:
      'Meet Kolab Engineer — Innovation for the nation. One hands-on engineering studio for web & mobile apps, technical SEO & digital marketing, and custom electronics, PCB, and IoT builds.',
    path: '/about',
    structuredData,
  });

  const currentPillar = PILLARS.find((p) => p.id === activePillar) || PILLARS[0];
  const CurrentPillarIcon = currentPillar.icon;

  return (
    <div className="min-w-0">
      {/* ANIMATED HERO SECTION */}
      <section
        aria-labelledby="about-hero-heading"
        className="engineering-hero relative isolate overflow-hidden text-white"
      >
        <div className="engineering-grid pointer-events-none absolute inset-0" />

        {/* Soft animated brand-tinted ambient orbs */}
        {!reduceMotion && (
          <>
            <motion.div
              aria-hidden="true"
              animate={{ scale: [1, 1.12, 1], opacity: [0.22, 0.36, 0.22] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/35 blur-3xl"
            />
            <motion.div
              aria-hidden="true"
              animate={{ scale: [1, 1.14, 1], opacity: [0.18, 0.32, 0.18] }}
              transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
              className="pointer-events-none absolute -bottom-28 right-0 h-96 w-96 rounded-full bg-orange-500/25 blur-3xl"
            />
          </>
        )}

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-orange-200">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-400" aria-hidden="true" />
                About Kolab Engineer • Innovation for the nation
              </span>

              <h1
                id="about-hero-heading"
                className="mt-5 max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[54px]"
              >
                Built for people who don’t want to split{' '}
                <span className="bg-gradient-to-r from-indigo-200 via-teal-200 to-orange-300 bg-clip-text text-transparent">
                  code, circuits &amp; growth.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Kolab Engineer started with a simple frustration: real ideas rarely fit inside one box. A business
                might need a fast website, SEO to bring in customers, and a connected electronics device — all working
                together. We bring those disciplines onto one workbench.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/contact"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-indigo-50"
                >
                  Start a conversation <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/projects"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  See what we build
                </Link>
              </div>
            </motion.div>

            {/* Right Animated Brand Emblem Stage */}
            <motion.div
              initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="relative mx-auto w-full max-w-md lg:col-span-5"
            >
              <div className="engineering-panel relative overflow-hidden rounded-3xl border border-white/10 p-6 sm:p-8">
                {/* Animated concentric glow ring */}
                <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
                  {!reduceMotion && (
                    <>
                      <motion.span
                        aria-hidden="true"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
                        className="absolute inset-0 rounded-full border border-dashed border-indigo-300/30"
                      />
                      <motion.span
                        aria-hidden="true"
                        animate={{ rotate: -360 }}
                        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                        className="absolute inset-3 rounded-full border border-orange-300/35 border-t-transparent border-l-transparent"
                      />
                    </>
                  )}
                  <motion.div
                    animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
                    transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="brand-logo-badge relative z-10 flex h-28 w-28 items-center justify-center rounded-3xl p-3 shadow-elevated"
                  >
                    <img
                      src={logoMark}
                      alt="Kolab Engineer circuit and K-G brand emblem"
                      className="h-full w-full object-contain"
                    />
                  </motion.div>
                </div>

                <div className="mt-5 text-center">
                  <p className="text-lg font-extrabold tracking-tight text-white">
                    KOLAB <span className="text-orange-400">ENGINEER</span>
                  </p>
                  <p className="mt-1 text-xs font-medium tracking-widest text-slate-300 uppercase">
                    Innovation for the nation
                  </p>
                </div>

                {/* Floating discipline chips */}
                <div className="mt-6 grid grid-cols-3 gap-2 text-center">
                  {[
                    { icon: Code2, label: 'Web & Apps', color: 'text-indigo-200 border-indigo-400/25' },
                    { icon: TrendingUp, label: 'SEO & Ads', color: 'text-orange-200 border-orange-400/25' },
                    { icon: Cpu, label: 'Electronics', color: 'text-emerald-200 border-emerald-400/25' },
                  ].map(({ icon: Icon, label, color }, idx) => (
                    <motion.div
                      key={label}
                      initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.25 + idx * 0.08 }}
                      whileHover={reduceMotion ? undefined : { y: -3 }}
                      className={`min-w-0 rounded-2xl border bg-white/5 px-1.5 py-2.5 sm:px-2 sm:py-3 ${color}`}
                    >
                      <Icon className="mx-auto h-4 w-4" aria-hidden="true" />
                      <span className="mt-1.5 block truncate text-[10px] font-semibold text-white sm:text-[11px]">{label}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE 3-PILLAR CAPABILITY SHOWCASE */}
      <section aria-labelledby="pillars-heading" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">What We Do</span>
            <h2 id="pillars-heading" className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Three disciplines, one shared standard of craft
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Kolab Engineer service pillars"
            className="inline-flex w-full gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-soft sm:w-auto"
          >
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const active = activePillar === pillar.id;
              return (
                <button
                  key={pillar.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActivePillar(pillar.id)}
                  className={`relative inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-bold transition-colors sm:flex-none sm:gap-2 sm:px-4 ${
                    active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="about-pillar-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-slate-900"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                  <span className="relative z-10">{pillar.short}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.article
            key={currentPillar.id}
            role="tabpanel"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
            transition={{ duration: 0.24 }}
            className="market-card mt-6 grid gap-8 rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 lg:grid-cols-12 lg:items-center"
          >
            <div className="lg:col-span-6">
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${currentPillar.accent} text-white shadow-sm`}
                >
                  <CurrentPillarIcon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className={`rounded-full border px-3 py-1 text-xs font-bold ${currentPillar.badge}`}>
                  {currentPillar.label}
                </span>
              </div>

              <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
                {currentPillar.headline}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">{currentPillar.summary}</p>

              <Link
                to={currentPillar.linkTo}
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-700 px-5 text-sm font-bold text-white transition hover:bg-indigo-800"
              >
                {currentPillar.linkLabel} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
              {currentPillar.highlights.map((item, idx) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex items-start gap-2.5 rounded-2xl border border-slate-100 bg-slate-50/80 p-4"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span className="text-sm font-medium text-slate-700">{item}</span>
                </motion.div>
              ))}
            </div>
          </motion.article>
        </AnimatePresence>
      </section>

      {/* ANIMATED 4-STEP PROCESS TIMELINE */}
      <section aria-labelledby="process-heading" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">How We Work</span>
          <h2 id="process-heading" className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            From rough idea to shipped product — without the guesswork
          </h2>
        </div>

        <div className="relative mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map(({ step, icon: Icon, title, desc }, idx) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
              whileHover={reduceMotion ? undefined : { y: -5 }}
              className="market-card relative flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-slate-900 text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-bold text-orange-600">STEP {step}</span>
              </div>
              <h3 className="mt-4 text-base font-extrabold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* WHY TEAMS WORK WITH US */}
      <section aria-labelledby="values-heading" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-soft sm:p-10">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Our Principles</span>
            <h2 id="values-heading" className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              What working with Kolab Engineer feels like
            </h2>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {VALUES.map(({ icon: Icon, title, desc }, idx) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.32, delay: idx * 0.06 }}
                className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-5 transition hover:border-indigo-200 hover:bg-white"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-700">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SEO-FRIENDLY FAQ ACCORDION (BACKED BY FAQPage JSON-LD) */}
      <section aria-labelledby="faq-heading" className="mx-auto max-w-4xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600">Common Questions</span>
          <h2 id="faq-heading" className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Answers before you reach out
          </h2>
        </div>

        <div className="mt-8 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.question}
                className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-soft"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-slate-900 transition hover:text-indigo-700 sm:text-base"
                >
                  <span>{item.question}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="shrink-0 text-slate-400"
                  >
                    <ChevronDown className="h-5 w-5" />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduceMotion ? 0 : 0.22 }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* WARM CLOSING CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="engineering-hero relative isolate overflow-hidden rounded-3xl px-6 py-12 text-white shadow-elevated sm:px-12 sm:py-14"
        >
          <div className="engineering-grid pointer-events-none absolute inset-0" />
          <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Ready to build something solid together?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
                Tell us what you’re working on — whether it’s a website, mobile app, SEO &amp; marketing push, or a
                custom electronics board. We’ll reply with an honest plan.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-slate-900 transition hover:bg-indigo-50"
              >
                Talk to our team <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/projects"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Explore projects
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
