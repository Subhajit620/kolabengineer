import express from 'express';
import mongoose from 'mongoose';
import Project from '../models/Project.js';
import { isDbConnected } from '../config/db.js';
import { memoryStore } from '../data/memoryStore.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

const DOMAIN_ACCENT = {
  electronics: 'emerald',
  iot: 'sky',
  it: 'indigo',
  marketing: 'orange',
  robotics: 'amber',
  ai: 'violet',
  cad: 'rose',
};

const VALID_DOMAINS = new Set(Object.keys(DOMAIN_ACCENT));

function asQueryString(value) {
  if (Array.isArray(value)) return String(value[0] ?? '');
  return value == null ? '' : String(value);
}

function normalizeList(value) {
  if (Array.isArray(value)) return value.map((s) => String(s).trim()).filter(Boolean);
  return String(value || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function sanitizeHttpUrl(value, allowRelative = false) {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw) return { ok: true, value: '' };
  if (allowRelative && raw.startsWith('/') && !raw.startsWith('//')) {
    return { ok: true, value: raw };
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { ok: false, value: '' };
    }
    return { ok: true, value: parsed.toString() };
  } catch {
    return { ok: false, value: '' };
  }
}

// GET /api/projects
router.get('/', async (req, res) => {
  try {
    const domain = asQueryString(req.query.domain).trim();
    const search = asQueryString(req.query.search).trim();
    const sort = asQueryString(req.query.sort).trim() || 'popular';
    const featured = asQueryString(req.query.featured).trim();
    const maxPrice = asQueryString(req.query.maxPrice).trim();

    if (isDbConnected()) {
      const filter = {};
      if (domain && domain !== 'all') filter.domain = domain;
      if (featured === 'true') filter.featured = true;
      if (maxPrice) filter.price = { $lte: Number(maxPrice) };
      if (search) {
        const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ title: rx }, { tagline: rx }, { category: rx }, { techStack: rx }];
      }

      const sortMap = {
        popular: { salesCount: -1, rating: -1 },
        newest: { createdAt: -1 },
        'price-asc': { price: 1 },
        'price-desc': { price: -1 },
      };

      const projects = await Project.find(filter).sort(sortMap[sort] || sortMap.popular);
      return res.json({ projects, total: projects.length });
    }

    let items = [...memoryStore.projects];
    if (domain && domain !== 'all') items = items.filter((p) => p.domain === domain);
    if (featured === 'true') items = items.filter((p) => p.featured);
    if (maxPrice) items = items.filter((p) => p.price <= Number(maxPrice));
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.techStack.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (sort === 'price-asc') items.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') items.sort((a, b) => b.price - a.price);
    else if (sort === 'newest') items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else items.sort((a, b) => b.salesCount - a.salesCount);

    return res.json({ projects: items, total: items.length });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/projects/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      const project = mongoose.isValidObjectId(id)
        ? await Project.findById(id)
        : await Project.findOne({ slug: id });
      if (!project) return res.status(404).json({ message: 'Project not found' });
      return res.json({ project });
    }

    const project = memoryStore.projects.find((p) => p._id === id || p.slug === id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    return res.json({ project });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// POST /api/projects — Admin only
router.post('/', protect, requireAdmin, async (req, res) => {
  try {
    const {
      title,
      tagline,
      description,
      domain,
      category,
      price,
      deliveryDays = 1,
      techStack = [],
      deliverables = [],
      hardwareSpecs = {},
      demoUrl = '',
      repoUrl = '',
      imageUrl = '',
      featured = true,
      sellerName,
    } = req.body;

    if (
      typeof title !== 'string' ||
      typeof tagline !== 'string' ||
      typeof description !== 'string' ||
      !title.trim() ||
      !tagline.trim() ||
      !description.trim() ||
      !VALID_DOMAINS.has(domain)
    ) {
      return res.status(400).json({ message: 'Please complete all required project fields with valid values.' });
    }

    const parsedPrice = price === undefined || price === '' || price === null ? 0 : Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ message: 'Price must be a non-negative number.' });
    }

    const cleanDemo = sanitizeHttpUrl(demoUrl);
    const cleanRepo = sanitizeHttpUrl(repoUrl);
    const cleanImage = sanitizeHttpUrl(imageUrl, true);
    if (!cleanDemo.ok || !cleanRepo.ok || !cleanImage.ok) {
      return res.status(400).json({ message: 'Demo, repository, and cover image links must be valid http(s) URLs.' });
    }

    const cleanTitle = title.trim();
    const slug = `${cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'project'}-${Date.now().toString().slice(-4)}`;
    const payload = {
      title: cleanTitle,
      slug,
      tagline: tagline.trim(),
      description: description.trim(),
      domain,
      category: (typeof category === 'string' && category.trim()) || 'Engineering Project',
      listingType: 'ready-project',
      price: parsedPrice,
      deliveryDays: Number(deliveryDays) || 1,
      rating: 5.0,
      reviewsCount: 1,
      salesCount: 0,
      techStack: normalizeList(techStack),
      deliverables: normalizeList(deliverables),
      hardwareSpecs: {
        mcu: String(hardwareSpecs?.mcu || '').trim(),
        voltage: String(hardwareSpecs?.voltage || '').trim(),
        pcbLayers: String(hardwareSpecs?.pcbLayers || '').trim(),
      },
      demoUrl: cleanDemo.value,
      repoUrl: cleanRepo.value,
      imageUrl: cleanImage.value,
      accent: DOMAIN_ACCENT[domain] || 'indigo',
      featured: Boolean(featured),
      seller: {
        id: req.user?.id || 'community-eng',
        name: req.user?.name || sellerName || 'Kolab Admin',
        title:
          domain === 'it'
            ? 'Software Engineer'
            : domain === 'marketing'
              ? 'Growth & SEO Lead'
              : 'Hardware & Systems Engineer',
        rating: 5.0,
      },
    };

    if (isDbConnected()) {
      const created = await Project.create(payload);
      return res.status(201).json({ project: created });
    }

    const created = {
      _id: `proj-${Date.now()}`,
      ...payload,
      createdAt: new Date().toISOString(),
    };
    memoryStore.projects.unshift(created);
    return res.status(201).json({ project: created });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// PUT /api/projects/:id — Admin only
router.put('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      tagline,
      description,
      domain,
      category,
      techStack,
      deliverables,
      hardwareSpecs,
      demoUrl,
      repoUrl,
      imageUrl,
      featured,
    } = req.body;

    const updates = {};
    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ message: 'Project title cannot be empty.' });
      }
      updates.title = title.trim();
    }
    if (tagline !== undefined) {
      if (typeof tagline !== 'string' || !tagline.trim()) {
        return res.status(400).json({ message: 'Short tagline cannot be empty.' });
      }
      updates.tagline = tagline.trim();
    }
    if (description !== undefined) {
      if (typeof description !== 'string' || !description.trim()) {
        return res.status(400).json({ message: 'Project description cannot be empty.' });
      }
      updates.description = description.trim();
    }
    if (domain !== undefined) {
      if (!VALID_DOMAINS.has(domain)) {
        return res.status(400).json({ message: 'Please select a valid discipline.' });
      }
      updates.domain = domain;
      updates.accent = DOMAIN_ACCENT[domain] || 'indigo';
    }
    if (category !== undefined) {
      updates.category = (typeof category === 'string' && category.trim()) || 'Engineering Project';
    }
    if (techStack !== undefined) updates.techStack = normalizeList(techStack);
    if (deliverables !== undefined) updates.deliverables = normalizeList(deliverables);
    if (hardwareSpecs !== undefined) {
      updates.hardwareSpecs = {
        mcu: String(hardwareSpecs?.mcu || '').trim(),
        voltage: String(hardwareSpecs?.voltage || '').trim(),
        pcbLayers: String(hardwareSpecs?.pcbLayers || '').trim(),
      };
    }
    if (demoUrl !== undefined) {
      const clean = sanitizeHttpUrl(demoUrl);
      if (!clean.ok) return res.status(400).json({ message: 'Live Demo URL must be a valid http(s) link.' });
      updates.demoUrl = clean.value;
    }
    if (repoUrl !== undefined) {
      const clean = sanitizeHttpUrl(repoUrl);
      if (!clean.ok) return res.status(400).json({ message: 'Repository / Docs URL must be a valid http(s) link.' });
      updates.repoUrl = clean.value;
    }
    if (imageUrl !== undefined) {
      const clean = sanitizeHttpUrl(imageUrl, true);
      if (!clean.ok) return res.status(400).json({ message: 'Cover Image URL must be a valid http(s) link or uploaded path.' });
      updates.imageUrl = clean.value;
    }
    if (featured !== undefined) updates.featured = Boolean(featured);

    if (isDbConnected()) {
      if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Project not found.' });
      const project = await Project.findByIdAndUpdate(id, updates, { new: true });
      if (!project) return res.status(404).json({ message: 'Project not found.' });
      return res.json({ project });
    }

    const idx = memoryStore.projects.findIndex((p) => p._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Project not found.' });
    memoryStore.projects[idx] = {
      ...memoryStore.projects[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return res.json({ project: memoryStore.projects[idx] });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// DELETE /api/projects/:id — Admin only
router.delete('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Project not found.' });
      const deleted = await Project.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ message: 'Project not found.' });
      return res.json({ deleted: true, id });
    }

    const idx = memoryStore.projects.findIndex((p) => p._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Project not found.' });
    memoryStore.projects.splice(idx, 1);
    return res.json({ deleted: true, id });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
