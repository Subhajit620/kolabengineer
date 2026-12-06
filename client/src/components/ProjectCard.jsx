import { motion } from 'framer-motion';
import { ArrowRight, Bookmark } from 'lucide-react';
import { ProjectVisualBanner } from './DomainIcon';
import { useApp } from '../context/AppContext';

export default function ProjectCard({ project, index = 0 }) {
  const { setSelectedProject, isProjectSaved, toggleSaveProject } = useApp();
  const saved = isProjectSaved(project._id);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
      whileHover={{ y: -5 }}
      className="market-card group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-soft transition-shadow hover:border-indigo-200 hover:shadow-elevated"
    >
      <div className="cursor-pointer" onClick={() => setSelectedProject(project)}>
        <ProjectVisualBanner
          domain={project.domain}
          specs={project.hardwareSpecs}
          category={project.category}
          imageUrl={project.imageUrl}
          title={project.title}
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          {project.isSample ? (
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
              Starter reference
            </span>
          ) : project.seller?.name ? (
            <span className="truncate text-xs font-medium text-slate-600">{project.seller.name}</span>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={() => toggleSaveProject(project)}
            aria-label={saved ? `Remove ${project.title} from shortlist` : `Save ${project.title} to shortlist`}
            aria-pressed={saved}
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border transition-colors ${
              saved
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 bg-white text-slate-400 hover:border-indigo-200 hover:text-indigo-700'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? 'fill-indigo-600 text-indigo-600' : ''}`} />
          </button>
        </div>

        <h3
          onClick={() => setSelectedProject(project)}
          className="mt-2 cursor-pointer text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-indigo-600"
        >
          {project.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm text-slate-500">{project.tagline}</p>

        {/* Tech tags */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {(project.techStack || []).slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-5">
          <button
            type="button"
            onClick={() => setSelectedProject(project)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-50 px-3.5 text-sm font-bold text-indigo-700 transition-colors hover:bg-indigo-100"
          >
            Take a closer look <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
