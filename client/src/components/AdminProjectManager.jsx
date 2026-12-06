import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Cpu,
  Edit3,
  ExternalLink,
  Eye,
  GitBranch,
  Globe,
  Image as ImageIcon,
  Layers,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../utils/api';
import { DOMAINS, getDomainMeta } from '../utils/domains';
import { DomainIcon } from './DomainIcon';
import { useApp } from '../context/AppContext';
import ImageUploadField from './ImageUploadField';

const HARDWARE_DOMAINS = new Set(['electronics', 'iot', 'robotics', 'cad']);

const DOMAIN_DEFAULTS = {
  it: {
    category: 'Web & App Development',
    techStack: 'React, Node.js, MongoDB, Tailwind CSS',
    deliverables: 'Full Source Code, Responsive UI, REST API, Deployment Guide',
  },
  marketing: {
    category: 'SEO & Digital Marketing',
    techStack: 'Technical SEO, GA4, Google Ads, Schema Markup',
    deliverables: 'Technical SEO Audit, Keyword Roadmap, Schema Setup, Analytics Dashboard',
  },
  electronics: {
    category: 'Electronics & PCB',
    techStack: 'KiCad 8, STM32, Power Electronics, BOM',
    deliverables: 'KiCad Schematics, Gerber + BOM Files, Firmware Source, Test Report',
  },
  iot: {
    category: 'IoT & Embedded',
    techStack: 'ESP32-S3, MQTT, React, Node.js',
    deliverables: 'PCB & Schematics, Embedded Firmware, Cloud Dashboard, Setup Guide',
  },
  robotics: {
    category: 'Robotics & Control',
    techStack: 'ROS2, C++, Python, ESP32',
    deliverables: 'ROS2 Workspace, Controller Firmware, CAD Files, Simulation Setup',
  },
  ai: {
    category: 'AI & Computer Vision',
    techStack: 'Python, PyTorch, FastAPI, React',
    deliverables: 'Trained Model Pipeline, Inference API, Inspection UI, Deployment Guide',
  },
  cad: {
    category: 'CAD & Enclosures',
    techStack: 'Fusion 360, STEP, STL, DFM Drawings',
    deliverables: 'Parametric CAD Source, STEP Assembly, 3D Print STLs, Tolerance Drawings',
  },
};

const EMPTY_PROJECT = {
  title: '',
  domain: 'it',
  category: DOMAIN_DEFAULTS.it.category,
  tagline: '',
  description: '',
  demoUrl: '',
  repoUrl: '',
  imageUrl: '',
  techStack: DOMAIN_DEFAULTS.it.techStack,
  deliverables: DOMAIN_DEFAULTS.it.deliverables,
  mcu: '',
  voltage: '',
  pcbLayers: '',
  featured: true,
};

function parseCommaList(text = '') {
  return String(text)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function AdminProjectManager({
  projects = [],
  onProjectsChange,
  openCreateSignal = 0,
}) {
  const { isAdmin, setSelectedProject, showToast } = useApp();
  const [formOpen, setFormOpen] = useState(openCreateSignal > 0);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    if (openCreateSignal > 0) {
      setEditingId(null);
      setForm(EMPTY_PROJECT);
      setFormOpen(true);
    }
  }, [openCreateSignal]);

  const isHardware = HARDWARE_DOMAINS.has(form.domain);
  const techPreview = useMemo(() => parseCommaList(form.techStack), [form.techStack]);
  const deliverablePreview = useMemo(() => parseCommaList(form.deliverables), [form.deliverables]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (domainFilter !== 'all' && p.domain !== domainFilter) return false;
      if (!q) return true;
      return [p.title, p.tagline, p.category, ...(p.techStack || [])].some((v) =>
        v?.toLowerCase().includes(q)
      );
    });
  }, [projects, search, domainFilter]);

  if (!isAdmin) return null;

  function resetAndClose() {
    setEditingId(null);
    setForm(EMPTY_PROJECT);
    setFormOpen(false);
  }

  function handleToggleForm() {
    if (formOpen) {
      resetAndClose();
    } else {
      setEditingId(null);
      setForm(EMPTY_PROJECT);
      setFormOpen(true);
    }
  }

  function startEdit(project) {
    setEditingId(project._id);
    setForm({
      title: project.title || '',
      domain: project.domain || 'it',
      category: project.category || getDomainMeta(project.domain).label,
      tagline: project.tagline || '',
      description: project.description || '',
      demoUrl: project.demoUrl || '',
      repoUrl: project.repoUrl || '',
      imageUrl: project.imageUrl || '',
      techStack: (project.techStack || []).join(', '),
      deliverables: (project.deliverables || []).join(', '),
      mcu: project.hardwareSpecs?.mcu || '',
      voltage: project.hardwareSpecs?.voltage || '',
      pcbLayers: project.hardwareSpecs?.pcbLayers || '',
      featured: Boolean(project.featured),
    });
    setFormOpen(true);
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleDomainPick(domainId) {
    const defaults = DOMAIN_DEFAULTS[domainId] || DOMAIN_DEFAULTS.it;
    const hw = HARDWARE_DOMAINS.has(domainId);

    setForm((prev) => {
      // Preserve admin's custom text when editing an existing project
      if (editingId) {
        return {
          ...prev,
          domain: domainId,
          category: prev.category || defaults.category,
          mcu: hw ? prev.mcu : '',
          voltage: hw ? prev.voltage : '',
          pcbLayers: hw ? prev.pcbLayers : '',
        };
      }
      return {
        ...prev,
        domain: domainId,
        category: defaults.category,
        techStack: defaults.techStack,
        deliverables: defaults.deliverables,
        mcu: hw ? prev.mcu || 'ESP32-S3' : '',
        voltage: hw ? prev.voltage || '5V / 12V DC' : '',
        pcbLayers: hw ? prev.pcbLayers || '4-Layer FR4' : '',
      };
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const cleanTitle = form.title.trim();
    const cleanTagline = form.tagline.trim();
    const cleanDescription = form.description.trim();

    if (!cleanTitle || !cleanTagline || !cleanDescription) {
      showToast('Please enter a project title, short tagline, and description.', 'error');
      return;
    }

    const payload = {
      title: cleanTitle,
      domain: form.domain,
      category: form.category.trim() || getDomainMeta(form.domain).label,
      tagline: cleanTagline,
      description: cleanDescription,
      demoUrl: form.demoUrl.trim(),
      repoUrl: form.repoUrl.trim(),
      imageUrl: form.imageUrl.trim(),
      techStack: parseCommaList(form.techStack),
      deliverables: parseCommaList(form.deliverables),
      hardwareSpecs: isHardware
        ? {
            mcu: form.mcu.trim(),
            voltage: form.voltage.trim(),
            pcbLayers: form.pcbLayers.trim(),
          }
        : { mcu: '', voltage: '', pcbLayers: '' },
      featured: Boolean(form.featured),
    };

    setSaving(true);
    try {
      if (editingId) {
        const res = await api.updateProject(editingId, payload);
        onProjectsChange?.((prev) => prev.map((p) => (p._id === editingId ? res.project : p)));
        showToast(`Updated "${res.project.title}"`);
      } else {
        const res = await api.createProject({ ...payload, price: 0 });
        onProjectsChange?.((prev) => [res.project, ...prev]);
        showToast(`Published "${res.project.title}"!`);
      }
      resetAndClose();
    } catch (err) {
      showToast(err.message || 'Could not save project', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(project) {
    if (project.isSample) {
      showToast('Starter reference demos are built-in and cannot be deleted', 'info');
      return;
    }
    try {
      await api.deleteProject(project._id);
      onProjectsChange?.((prev) => prev.filter((p) => p._id !== project._id));
      if (editingId === project._id) resetAndClose();
      setConfirmDeleteId(null);
      showToast(`Deleted "${project.title}"`, 'info');
    } catch (err) {
      showToast(err.message || 'Could not delete project', 'error');
    }
  }

  return (
    <section
      id="projects"
      aria-labelledby="admin-projects-heading"
      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-soft backdrop-blur-sm"
    >
      {/* CLEAN LIGHT HEADER */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-white via-emerald-50/40 to-white px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <h2 id="admin-projects-heading" className="text-base font-bold text-slate-900">
            Portfolio projects
            <span className="ml-2 rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700">
              {projects.length}
            </span>
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Add, edit, or preview your web, SEO, and electronics showcase.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleToggleForm}
          className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold shadow-sm transition ${
            formOpen
              ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              : 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white hover:brightness-110'
          }`}
        >
          {formOpen ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {formOpen ? 'Close form' : 'Add project'}
        </motion.button>
      </div>

      <div className="p-5 sm:p-6">

      {/* STRUCTURED 3-PART ADD / EDIT PROJECT FORM */}
      <AnimatePresence initial={false}>
        {formOpen && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24 }}
            onSubmit={handleSubmit}
            className="overflow-hidden"
          >
            <div className="mt-5 space-y-4 rounded-3xl border border-slate-200 bg-slate-50/70 p-4 sm:p-6">
              {/* Form Title Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {editingId ? 'Edit Project' : 'Add New Project'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Fields marked with <span className="font-bold text-slate-700">*</span> are required.
                  </p>
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 hover:bg-white hover:text-slate-800"
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel edit
                  </button>
                )}
              </div>

              {/* SECTION 1: BASIC DETAILS */}
              <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                  <span className="grid h-6 w-6 place-items-center rounded-lg bg-slate-900 font-mono text-[11px] font-bold text-white">
                    1
                  </span>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    Basic Details
                  </h4>
                </div>

                {/* Discipline Picker */}
                <div>
                  <span className="mb-2 block text-xs font-bold text-slate-700">Discipline *</span>
                  <div className="flex flex-wrap gap-2">
                    {DOMAINS.filter((d) => d.id !== 'all').map((d) => {
                      const active = form.domain === d.id;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => handleDomainPick(d.id)}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                            active
                              ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                              : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <DomainIcon domain={d.id} className="h-3.5 w-3.5" />
                          {d.short}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="proj-title" className="mb-1 block text-xs font-bold text-slate-700">
                      Project Title *
                    </label>
                    <input
                      id="proj-title"
                      required
                      maxLength={120}
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="e.g., Smart Solar Inverter Telemetry Dashboard"
                      className="auth-field bg-slate-50/70"
                    />
                  </div>
                  <div>
                    <label htmlFor="proj-category" className="mb-1 block text-xs font-bold text-slate-700">
                      Category Label
                    </label>
                    <input
                      id="proj-category"
                      maxLength={60}
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      placeholder="e.g., Smart Energy & IoT"
                      className="auth-field bg-slate-50/70"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <label htmlFor="proj-tagline" className="font-bold text-slate-700">
                      Short Tagline * <span className="font-normal text-slate-400">(shown on project cards)</span>
                    </label>
                    <span className="font-mono text-[11px] text-slate-400">{form.tagline.length}/140</span>
                  </div>
                  <input
                    id="proj-tagline"
                    required
                    maxLength={140}
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                    placeholder="One crisp sentence explaining what this project builds or solves..."
                    className="auth-field bg-slate-50/70"
                  />
                </div>
              </div>

              {/* SECTION 2: OVERVIEW & LINKS */}
              <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                  <span className="grid h-6 w-6 place-items-center rounded-lg bg-slate-900 font-mono text-[11px] font-bold text-white">
                    2
                  </span>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    Overview &amp; Links
                  </h4>
                </div>

                <div>
                  <label htmlFor="proj-desc" className="mb-1 block text-xs font-bold text-slate-700">
                    Full Description *
                  </label>
                  <textarea
                    id="proj-desc"
                    required
                    rows={4}
                    maxLength={2000}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Explain the problem solved, architecture, key features, and results..."
                    className="auth-field resize-y bg-slate-50/70 leading-relaxed"
                  />
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  <div>
                    <label htmlFor="proj-demo" className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                      <Globe className="h-3.5 w-3.5 text-indigo-600" />
                      Live Demo URL <span className="font-normal text-slate-400">(optional)</span>
                    </label>
                    <input
                      id="proj-demo"
                      type="url"
                      value={form.demoUrl}
                      onChange={(e) => setForm({ ...form, demoUrl: e.target.value })}
                      placeholder="https://demo.kolabengineer.com"
                      className="auth-field bg-slate-50/70 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="proj-repo" className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                      <GitBranch className="h-3.5 w-3.5 text-slate-600" />
                      GitHub / Docs URL <span className="font-normal text-slate-400">(optional)</span>
                    </label>
                    <input
                      id="proj-repo"
                      type="url"
                      value={form.repoUrl}
                      onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
                      placeholder="https://github.com/..."
                      className="auth-field bg-slate-50/70 font-mono text-xs"
                    />
                  </div>
                  <ImageUploadField
                    id="proj-image"
                    label="Cover Image"
                    value={form.imageUrl}
                    onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
                    placeholder="https://... or upload"
                  />
                </div>
              </div>

              {/* SECTION 3: SPECS, DELIVERABLES & VISIBILITY */}
              <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                  <span className="grid h-6 w-6 place-items-center rounded-lg bg-slate-900 font-mono text-[11px] font-bold text-white">
                    3
                  </span>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    Technical Details &amp; Deliverables
                  </h4>
                </div>

                {isHardware && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                      <Cpu className="h-3.5 w-3.5" /> Hardware Specifications
                    </p>
                    <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                      <input
                        aria-label="MCU or Platform"
                        value={form.mcu}
                        onChange={(e) => setForm({ ...form, mcu: e.target.value })}
                        placeholder="MCU (e.g., ESP32-S3)"
                        className="auth-field bg-white py-2 font-mono text-xs"
                      />
                      <input
                        aria-label="Operating Voltage"
                        value={form.voltage}
                        onChange={(e) => setForm({ ...form, voltage: e.target.value })}
                        placeholder="Voltage (e.g., 5V / 24V DC)"
                        className="auth-field bg-white py-2 font-mono text-xs"
                      />
                      <input
                        aria-label="PCB or Fabrication"
                        value={form.pcbLayers}
                        onChange={(e) => setForm({ ...form, pcbLayers: e.target.value })}
                        placeholder="PCB (e.g., 4-Layer FR4)"
                        className="auth-field bg-white py-2 font-mono text-xs"
                      />
                    </div>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="proj-tech" className="mb-1 block text-xs font-bold text-slate-700">
                      Tech Stack <span className="font-normal text-slate-400">(comma separated)</span>
                    </label>
                    <input
                      id="proj-tech"
                      value={form.techStack}
                      onChange={(e) => setForm({ ...form, techStack: e.target.value })}
                      placeholder="React, Node.js, MongoDB, Tailwind CSS"
                      className="auth-field bg-slate-50/70 font-mono text-xs"
                    />
                    {techPreview.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {techPreview.slice(0, 6).map((item) => (
                          <span
                            key={item}
                            className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="proj-deliv" className="mb-1 block text-xs font-bold text-slate-700">
                      What&apos;s Included <span className="font-normal text-slate-400">(comma separated)</span>
                    </label>
                    <input
                      id="proj-deliv"
                      value={form.deliverables}
                      onChange={(e) => setForm({ ...form, deliverables: e.target.value })}
                      placeholder="Source Code, Responsive UI, REST API, Guide"
                      className="auth-field bg-slate-50/70 text-xs"
                    />
                    {deliverablePreview.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {deliverablePreview.slice(0, 4).map((item) => (
                          <span
                            key={item}
                            className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700"
                          >
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            {item}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 rounded accent-indigo-600"
                  />
                  Mark as Featured project in showcase highlights
                </label>
              </div>

              {/* SUBMIT BAR */}
              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="min-h-11 rounded-xl px-4 text-xs font-bold text-slate-600 transition hover:bg-slate-200"
                >
                  Cancel
                </button>
                <motion.button
                  type="submit"
                  disabled={saving}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 px-5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : editingId ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Publish Project'}
                </motion.button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* SEARCH + FILTER BAR */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            aria-label="Search projects"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by title or tech stack..."
            className="auth-field py-2.5 pl-10 pr-9 text-sm"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear project search"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <select
          aria-label="Filter projects by discipline"
          value={domainFilter}
          onChange={(e) => setDomainFilter(e.target.value)}
          className="auth-field sm:w-52"
        >
          {DOMAINS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.id === 'all' ? 'All disciplines' : d.label}
            </option>
          ))}
        </select>
      </div>

      {/* CLEAN 2-COLUMN PROJECTS LIST */}
      {filtered.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center">
          <p className="text-sm font-bold text-slate-800">
            {projects.length === 0 ? 'No projects published yet' : 'No projects match your filter'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {projects.length === 0
              ? 'Click "Add Project" above to publish your first project.'
              : 'Try clearing your search or choosing another discipline.'}
          </p>
          {(search || domainFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDomainFilter('all');
              }}
              className="mt-3 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <AnimatePresence>
            {filtered.map((project) => {
              const meta = getDomainMeta(project.domain);
              const isEditing = editingId === project._id;
              return (
                <motion.div
                  layout
                  key={project._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2 }}
                  className={`flex min-w-0 flex-col justify-between gap-3 rounded-2xl border p-4 transition-shadow ${
                    isEditing
                      ? 'border-sky-300 bg-sky-50/40 shadow-soft'
                      : 'border-slate-200/80 bg-white hover:border-sky-200 hover:shadow-elevated'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}>
                        {meta.short}
                      </span>
                      {project.featured && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          <Sparkles className="h-2.5 w-2.5" /> Featured
                        </span>
                      )}
                      {project.demoUrl && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                          <ExternalLink className="h-2.5 w-2.5" /> Live Demo
                        </span>
                      )}
                      {project.isSample && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                          Offline demo
                        </span>
                      )}
                    </div>
                    <h4 className="mt-2 truncate text-sm font-bold text-slate-900">{project.title}</h4>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{project.tagline}</p>

                    {(project.techStack || []).length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {project.techStack.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Preview
                      </button>
                      {!project.isSample && (
                        <button
                          type="button"
                          onClick={() => startEdit(project)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                      )}
                    </div>

                    {!project.isSample &&
                      (confirmDeleteId === project._id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDelete(project)}
                            className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Delete ${project.title}`}
                          onClick={() => setConfirmDeleteId(project._id)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      ))}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
      </div>
    </section>
  );
}
