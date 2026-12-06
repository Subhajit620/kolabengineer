import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, CheckCircle2, ArrowUpRight, MessageCircle, Cpu, Bookmark, GitBranch } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProjectVisualBanner } from './DomainIcon';

export default function ProjectDetailModal() {
  const { selectedProject, setSelectedProject, isProjectSaved, toggleSaveProject } = useApp();

  useEffect(() => {
    if (!selectedProject) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedProject(null);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject, setSelectedProject]);

  const description = selectedProject?.description || '';
  const demoLinkMatch = description.match(/(?:^|\n\n)Demo link: (https?:\/\/[^\s]+)$/i);
  const projectOverview = demoLinkMatch ? description.slice(0, demoLinkMatch.index) : description;
  const demoHref = selectedProject?.demoUrl || demoLinkMatch?.[1] || '';
  const repoHref = selectedProject?.repoUrl || '';
  const saved = selectedProject ? isProjectSaved(selectedProject._id) : false;

  return (
    <AnimatePresence>
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative z-10 max-h-[calc(100dvh-1rem)] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-elevated sm:max-h-[90dvh]"
          >
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition hover:bg-black/50"
            >
              <X className="h-4 w-4" />
            </button>

            <ProjectVisualBanner
              domain={selectedProject.domain}
              specs={selectedProject.hardwareSpecs}
              category={selectedProject.category}
              imageUrl={selectedProject.imageUrl}
              title={selectedProject.title}
            />

            <div className="p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-semibold text-indigo-600">
                  {selectedProject.isSample
                    ? 'Starter reference'
                    : selectedProject.seller?.name
                      ? `Built by ${selectedProject.seller.name}`
                      : 'Engineering reference'}
                </span>
              </div>

              <h2 id="project-modal-title" className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
                {selectedProject.title}
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600 [overflow-wrap:anywhere]">
                {projectOverview}
              </p>

              {/* Hardware Specs if present */}
              {(selectedProject.hardwareSpecs?.mcu || selectedProject.hardwareSpecs?.voltage) && (
                <div className="mt-5 rounded-2xl border border-emerald-200/70 bg-emerald-50/60 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
                    <Cpu className="h-4 w-4" />
                    Hardware & Electronics Specs
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {selectedProject.hardwareSpecs.mcu && (
                      <div>
                        <span className="block text-[11px] text-emerald-700/70">Controller / Platform</span>
                        <span className="font-mono text-xs font-semibold text-slate-900">
                          {selectedProject.hardwareSpecs.mcu}
                        </span>
                      </div>
                    )}
                    {selectedProject.hardwareSpecs.voltage && (
                      <div>
                        <span className="block text-[11px] text-emerald-700/70">Operating Voltage</span>
                        <span className="font-mono text-xs font-semibold text-slate-900">
                          {selectedProject.hardwareSpecs.voltage}
                        </span>
                      </div>
                    )}
                    {selectedProject.hardwareSpecs.pcbLayers && (
                      <div>
                        <span className="block text-[11px] text-emerald-700/70">PCB / Fabrication</span>
                        <span className="font-mono text-xs font-semibold text-slate-900">
                          {selectedProject.hardwareSpecs.pcbLayers}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {selectedProject.deliverables?.length > 0 && (
                <div className="mt-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">What’s included</h4>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {(selectedProject.deliverables || []).map((item) => (
                      <div
                        key={item}
                        className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-sm text-slate-700"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tech Stack */}
              <div className="mt-5 flex flex-wrap gap-1.5">
                {(selectedProject.techStack || []).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-medium text-slate-700"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => toggleSaveProject(selectedProject)}
                  aria-pressed={saved}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors ${
                    saved
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${saved ? 'fill-indigo-600 text-indigo-600' : ''}`} />
                  {saved ? 'Saved in shortlist' : 'Save for later'}
                </button>
                {demoHref && (
                  <a
                    href={demoHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Open live demo <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                {repoHref && (
                  <a
                    href={repoHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <GitBranch className="h-4 w-4" /> Source / Docs
                  </a>
                )}
                <Link
                  to={`/contact?reference=${encodeURIComponent(selectedProject.title)}`}
                  onClick={() => setSelectedProject(null)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <MessageCircle className="h-4 w-4" /> Talk about a build like this
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
