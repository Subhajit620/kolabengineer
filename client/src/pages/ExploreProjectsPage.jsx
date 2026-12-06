import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { getGalleryProjects } from '../utils/projectGallery';
import { DOMAINS } from '../utils/domains';
import ProjectCard from '../components/ProjectCard';
import { usePageSEO } from '../utils/usePageSEO';

export default function ExploreProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [domain, setDomain] = useState(searchParams.get('domain') || 'all');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState('newest');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  usePageSEO({
    title: 'Project Gallery | Web, SEO & Electronics Demos | Kolab Engineer',
    description:
      'Browse responsive web & mobile app demos, SEO & digital marketing playbooks, and custom electronics, PCB, IoT, and robotics reference designs.',
    path: '/projects',
  });

  useEffect(() => {
    setDomain(searchParams.get('domain') || 'all');
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getGalleryProjects({ domain, search, sort })
      .then((results) => {
        if (active) setProjects(results);
      })
      .catch(() => { if (active) setProjects([]); })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [domain, search, sort]);

  const handleDomainSelect = (id) => {
    setDomain(id);
    const next = new URLSearchParams(searchParams);
    if (id === 'all') next.delete('domain');
    else next.set('domain', id);
    if (search.trim()) next.set('search', search);
    else next.delete('search');
    setSearchParams(next, { replace: true });
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    const next = new URLSearchParams(searchParams);
    if (value.trim()) next.set('search', value);
    else next.delete('search');
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Project Gallery</span>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
            Explore Web, Marketing & Electronics Projects
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Browse website and mobile app demos, SEO & digital marketing playbooks, and electronics reference designs.
          </p>
        </div>
        <span className="font-mono text-xs font-semibold text-slate-500">
          {projects.length} project{projects.length === 1 ? '' : 's'} found
        </span>
      </div>

      {/* Filter Bar */}
      <div className="mt-7 space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-soft">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-9">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search React, SEO, Google Ads, mobile apps, dashboards, or PCB designs..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-9 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear project search"
                onClick={() => handleSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 md:col-span-3">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-400" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
            >
              <option value="popular">Popular</option>
              <option value="newest">Newest First</option>
            </select>
          </div>

        </div>

        {/* Animated Domain Tabs */}
        <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto border-t border-slate-100 pt-3 sm:flex-wrap">
          {DOMAINS.map((d) => {
            const active = domain === d.id;
            return (
              <button
                key={d.id}
                onClick={() => handleDomainSelect(d.id)}
                className={`relative shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  active ? 'text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="explore-domain-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-slate-900"
                  />
                )}
                <span className="relative z-10">{d.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-bold text-slate-800">No projects matched your filters</p>
          <p className="mt-1 text-sm text-slate-500">Try a different keyword or discipline.</p>
          <button
            onClick={() => {
              setDomain('all');
              setSearch('');
              setSearchParams({});
            }}
            className="mt-4 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <motion.div layout className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {projects.map((project, idx) => (
              <ProjectCard key={project._id} project={project} index={idx} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
