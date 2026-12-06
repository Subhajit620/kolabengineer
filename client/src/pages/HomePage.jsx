import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Search,
  Pause,
  Play,
  ArrowRight,
  Code2,
  Cpu,
  Sparkles,
} from 'lucide-react';
import appDevices from '../assets/hero-web-app.webp';
import circuitBoard from '../assets/hero-circuit-board.webp';
import { getGalleryProjects } from '../utils/projectGallery';
import { DOMAINS } from '../utils/domains';
import { DomainIcon } from '../components/DomainIcon';
import ProjectCard from '../components/ProjectCard';
import FeaturedProject from '../components/FeaturedProject';
import ProjectEstimator from '../components/ProjectEstimator';
import TrustSection from '../components/TrustSection';
import { InlineLeadCapture } from '../components/QuickLeadWidget';
import { usePageSEO } from '../utils/usePageSEO';

const HERO_VISUALS = [
  {
    id: 'software',
    label: 'Web & Apps',
    icon: Code2,
    image: appDevices,
    alt: 'A responsive web application and analytics dashboard displayed on a laptop and smartphone',
    badge: 'MERN • Mobile • SEO',
    dotClass: 'bg-cyan-300 shadow-[0_0_10px_#67e8f9]',
  },
  {
    id: 'hardware',
    label: 'Electronics & PCB',
    icon: Cpu,
    image: circuitBoard,
    alt: 'A custom multi-layer embedded circuit board with processor module and glowing status LED',
    badge: '4-Layer PCB • ESP32 • IoT',
    dotClass: 'bg-emerald-300 shadow-[0_0_10px_#6ee7b7]',
  },
];

const inquiryLinks = [
  { type: 'website', label: 'Website' },
  { type: 'mobile', label: 'Mobile app' },
  { type: 'marketing', label: 'SEO & Marketing' },
  { type: 'electronics', label: 'Electronics' },
];

const QUICK_SEARCHES = ['React', 'Mobile Apps', 'SEO', 'Google Ads', 'MERN', 'PCB'];

export default function HomePage() {
  const [projects, setProjects] = useState([]);
  const [activeDomain, setActiveDomain] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [orbitPaused, setOrbitPaused] = useState(false);
  const [heroVisualId, setHeroVisualId] = useState('software');

  const activeHeroVisual = HERO_VISUALS.find((item) => item.id === heroVisualId) || HERO_VISUALS[0];

  usePageSEO({
    title: 'Kolab Engineer | Web, App, SEO & Electronics Development',
    description:
      'Build smarter — from code to circuits. Kolab Engineer delivers websites, mobile apps, technical SEO & digital marketing, and custom electronics, PCB, and IoT prototypes.',
    keywords: 'Kolab Engineer, web development, mobile apps, technical SEO, digital marketing, PCB design, ESP32, IoT, robotics',
    path: '/',
  });

  // Auto-cycle smoothly between Web & Apps and Electronics & PCB unless paused or reduced-motion
  useEffect(() => {
    if (orbitPaused || reduceMotion) return undefined;
    const timer = setInterval(() => {
      setHeroVisualId((current) => (current === 'software' ? 'hardware' : 'software'));
    }, 5500);
    return () => clearInterval(timer);
  }, [orbitPaused, reduceMotion, heroVisualId]);

  useEffect(() => {
    let active = true;
    getGalleryProjects({ sort: 'newest' })
      .then((gallery) => {
        if (!active) return;
        setProjects([
          ...gallery.filter((project) => project.domain === 'it'),
          ...gallery.filter((project) => project.domain !== 'it'),
        ]);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredProjects =
    activeDomain === 'all'
      ? projects.slice(0, 6)
      : projects.filter((p) => p.domain === activeDomain).slice(0, 6);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/projects${searchTerm.trim() ? `?search=${encodeURIComponent(searchTerm.trim())}` : ''}`);
  };

  return (
    <div>
      <section className="engineering-hero relative isolate overflow-hidden text-white">
        <div className="engineering-grid pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="min-w-0 lg:col-span-6"
            >
              <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-slate-200">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-400" aria-hidden="true" />
                Web &amp; Apps • SEO &amp; Marketing • Electronics
              </span>

              <h1 className="max-w-2xl text-[clamp(2.4rem,5.2vw,4.5rem)] font-extrabold leading-[1.04] tracking-[-0.055em] text-white">
                Build smarter.{' '}
                <span className="block bg-gradient-to-r from-indigo-200 via-teal-200 to-orange-300 bg-clip-text text-transparent">
                  From code to circuits.
                </span>
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-300 sm:text-lg">
                Websites, mobile apps, SEO &amp; digital marketing, and custom electronics — crafted by one hands-on engineering team.
              </p>

              <form
                onSubmit={handleSearch}
                className="mt-7 flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-soft sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-1.5">
                  <Search className="h-5 w-5 shrink-0 text-slate-400" />
                  <input
                    aria-label="Search project gallery"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search websites, mobile apps, SEO, marketing, or PCB demos"
                    className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                  />
                </div>
                <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700">
                  Search <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <Link to="/contact" className="mt-5 inline-flex items-center gap-2 rounded-lg text-sm font-bold text-teal-200 hover:text-white">
                Discuss your project <ArrowRight className="h-4 w-4" />
              </Link>
              <div className="mt-2 flex flex-wrap gap-2" aria-label="Start a project inquiry">
                {inquiryLinks.map(({ type, label }) => (
                  <Link
                    key={type}
                    to={`/contact?type=${type}`}
                    className="inline-flex min-h-11 items-center rounded-xl border border-white/20 bg-white/5 px-3 text-xs font-semibold text-slate-100 transition-colors hover:border-teal-200/60 hover:bg-white/10"
                  >
                    {label}
                  </Link>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-slate-400">Popular:</span>
                {QUICK_SEARCHES.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => navigate(`/projects?search=${encodeURIComponent(tag)}`)}
                    className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-medium text-slate-200 transition hover:border-indigo-300 hover:bg-white/10"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </motion.div>

            <div className="mx-auto flex w-full max-w-[20rem] flex-col items-center sm:max-w-[26rem] lg:col-span-6 lg:max-w-[34rem]">
              <figure className="hero-orbit relative w-full" data-paused={orbitPaused}>
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeHeroVisual.id}
                    src={activeHeroVisual.image}
                    alt={activeHeroVisual.alt}
                    width="960"
                    height="960"
                    fetchPriority="high"
                    initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: reduceMotion ? 1 : 1.03 }}
                    transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="hero-orbit-image"
                  />
                </AnimatePresence>

                {['inner', 'middle', 'outer'].map((ring) => (
                  <div key={ring} className={`hero-orbit-plane hero-orbit-plane-${ring}`} aria-hidden="true">
                    <span className="hero-orbit-track" />
                  </div>
                ))}

                {/* Floating live capability badge */}
                <AnimatePresence mode="wait">
                  <motion.figcaption
                    key={activeHeroVisual.id}
                    initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
                    transition={{ duration: reduceMotion ? 0 : 0.28 }}
                    className="absolute bottom-2 left-2 z-10 inline-flex max-w-[calc(100%-4rem)] items-center gap-2 truncate rounded-full border border-white/15 bg-slate-950/80 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-wide text-slate-100 backdrop-blur-md sm:px-3.5 sm:text-[11px]"
                  >
                    <span className={`h-2 w-2 shrink-0 rounded-full ${activeHeroVisual.dotClass}`} aria-hidden="true" />
                    <span className="truncate">{activeHeroVisual.badge}</span>
                  </motion.figcaption>
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => setOrbitPaused((paused) => !paused)}
                  aria-label={orbitPaused ? 'Resume orbit and visual cycle' : 'Pause orbit and visual cycle'}
                  className="hero-orbit-control absolute bottom-1 right-1 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-slate-950/80 text-slate-200 transition hover:border-white/50 hover:text-white"
                >
                  {orbitPaused ? <Play size={15} /> : <Pause size={15} />}
                </button>
              </figure>

              {/* Interactive Web & Apps <-> Electronics & PCB Switcher */}
              <div
                role="tablist"
                aria-label="Switch hero preview between Web & Apps and Electronics & PCB"
                className="mt-4 inline-flex w-full max-w-xs items-center gap-1 rounded-2xl border border-white/15 bg-white/5 p-1.5 backdrop-blur-md sm:w-auto sm:max-w-none"
              >
                {HERO_VISUALS.map(({ id, label, icon: Icon }) => {
                  const active = heroVisualId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setHeroVisualId(id)}
                      className={`relative inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-colors sm:flex-none sm:gap-2 sm:px-4 ${
                        active ? 'text-slate-950' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="hero-visual-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-white shadow-sm"
                        />
                      )}
                      <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                      <span className="relative z-10">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <FeaturedProject />

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">All Engineering Fields</span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Explore by Discipline</h2>
          </div>
          <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700">
            View all categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DOMAINS.filter((domain) => domain.id !== 'all').map((domain, index) => (
            <motion.button
              key={domain.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              whileHover={{ y: -4 }}
              onClick={() => navigate(`/projects?domain=${domain.id}`)}
              className="market-card group flex items-start gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-soft transition hover:border-indigo-200 hover:shadow-elevated"
            >
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${domain.gradient} text-white shadow-sm transition-transform group-hover:scale-105`}>
                <DomainIcon domain={domain.id} className="h-6 w-6" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2">
                  <span className="text-base font-bold text-slate-900 group-hover:text-indigo-600">{domain.label}</span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500">
                    {domain.isHardware ? 'HW' : domain.isGrowth ? 'SEO' : 'SW'}
                  </span>
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-slate-500">{domain.description}</span>
              </span>
            </motion.button>
          ))}

          {/* Balanced 2-col Custom Multi-Discipline Card (fills row cleanly on both 2-col & 3-col layouts) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: 0.2 }}
            whileHover={reduceMotion ? undefined : { y: -4 }}
            className="engineering-hero relative isolate flex flex-col justify-between gap-4 overflow-hidden rounded-2xl p-5 text-white shadow-soft sm:flex-row sm:items-center lg:col-span-2"
          >
            <div className="engineering-grid pointer-events-none absolute inset-0" />
            <div className="relative z-10 min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-300/30 bg-orange-500/15 px-2.5 py-0.5 text-[11px] font-bold text-orange-200">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Combined Build
              </span>
              <h3 className="mt-2 text-base font-extrabold tracking-tight text-white sm:text-lg">
                Need hardware, software &amp; SEO working together?
              </h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-300">
                Tell us what you’re planning — we handle full-stack apps, custom PCBs, and search growth as one unified team.
              </p>
            </div>
            <Link
              to="/contact"
              className="relative z-10 inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 text-xs font-bold text-slate-900 shadow-sm transition hover:bg-indigo-50"
            >
              Start a custom brief <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Reference Designs & Demos</span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Projects in the Gallery</h2>
          </div>

          <div className="no-scrollbar flex max-w-full flex-nowrap gap-1.5 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-sm sm:flex-wrap">
            {DOMAINS.map((domain) => {
              const active = activeDomain === domain.id;
              return (
                <button
                  key={domain.id}
                  aria-pressed={active}
                  onClick={() => setActiveDomain(domain.id)}
                  className={`relative shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${active ? 'text-white' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  {active && (
                    <motion.span
                      layoutId="home-domain-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-slate-900"
                    />
                  )}
                  <span className="relative z-10">{domain.short}</span>
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            ))}
          </div>
        ) : filteredProjects.length ? (
          <motion.div layout className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {filteredProjects.map((project, index) => (
                <ProjectCard key={project._id} project={project} index={index} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <p className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            No featured projects to show for this discipline right now.
          </p>
        )}

        <div className="mt-10 text-center">
          <Link to="/projects" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-800 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600">
            Browse All Projects <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <ProjectEstimator />

      <TrustSection />

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <InlineLeadCapture
          dark
          heading="Have a website, app, SEO or electronics project in mind?"
          subheading="Drop your contact details and a quick summary — we'll send you a clear plan and ballpark estimate within 24 hours."
        />
      </section>
    </div>
  );
}
