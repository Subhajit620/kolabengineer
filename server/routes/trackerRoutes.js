import express from 'express';
import mongoose from 'mongoose';
import ProjectTracker from '../models/ProjectTracker.js';
import { isDbConnected } from '../config/db.js';
import { memoryStore } from '../data/memoryStore.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = express.Router();
const trackerLookupLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: 'Too many tracking code lookups. Please wait a few minutes and try again.',
});

const VALID_DOMAINS = new Set(['electronics', 'it', 'marketing', 'iot', 'robotics', 'ai', 'cad']);
const VALID_MILESTONE_STATUS = new Set(['done', 'in-progress', 'pending']);

const DEFAULT_MILESTONES = [
  { title: 'Discovery & Scope Sign-off', status: 'done' },
  { title: 'Architecture / Schematic / Prototype', status: 'in-progress' },
  { title: 'Core Build & Integration', status: 'pending' },
  { title: 'Testing, QA & Final Handover', status: 'pending' },
];

function normalizeMilestones(milestones) {
  if (!Array.isArray(milestones) || milestones.length === 0) return DEFAULT_MILESTONES;
  const cleaned = milestones
    .map((m) => ({
      title: typeof m?.title === 'string' ? m.title.trim() : '',
      status: VALID_MILESTONE_STATUS.has(m?.status) ? m.status : 'pending',
    }))
    .filter((m) => m.title);
  return cleaned.length ? cleaned : DEFAULT_MILESTONES;
}

function computeProgress(milestones, explicitProgress) {
  if (typeof explicitProgress === 'number' && Number.isFinite(explicitProgress)) {
    return Math.min(100, Math.max(0, Math.round(explicitProgress)));
  }
  if (!milestones.length) return 0;
  const score = milestones.reduce(
    (sum, m) => sum + (m.status === 'done' ? 1 : m.status === 'in-progress' ? 0.5 : 0),
    0
  );
  return Math.round((score / milestones.length) * 100);
}

function generateTrackingCode() {
  const year = new Date().getFullYear();
  const rand = Math.floor(100 + Math.random() * 900);
  return `KLB-${year}-${rand}`;
}

// GET /api/tracker — Admin only (list all client trackers)
router.get('/', protect, requireAdmin, async (_req, res) => {
  try {
    if (isDbConnected()) {
      const trackers = await ProjectTracker.find().sort({ updatedAt: -1 });
      return res.json({ trackers });
    }
    return res.json({ trackers: memoryStore.trackers });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/tracker/:code — Public status lookup by tracking code (rate-limited against enumeration)
router.get('/:code', trackerLookupLimiter, async (req, res) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!code) return res.status(400).json({ message: 'Please enter a tracking code.' });

    const tracker = isDbConnected()
      ? await ProjectTracker.findOne({ trackingCode: code, active: true })
      : memoryStore.trackers.find((t) => t.trackingCode.toUpperCase() === code && t.active !== false);

    if (!tracker) {
      return res.status(404).json({ message: 'No active project found with that tracking code.' });
    }

    return res.json({
      tracker: {
        trackingCode: tracker.trackingCode,
        projectTitle: tracker.projectTitle,
        clientName: tracker.clientName,
        domain: tracker.domain,
        currentStage: tracker.currentStage,
        progress: tracker.progress,
        estimatedDelivery: tracker.estimatedDelivery,
        latestUpdate: tracker.latestUpdate,
        milestones: tracker.milestones || [],
        updatedAt: tracker.updatedAt || tracker.createdAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// POST /api/tracker — Admin only
router.post('/', protect, requireAdmin, async (req, res) => {
  try {
    const {
      trackingCode,
      projectTitle,
      clientName,
      domain = 'it',
      currentStage = 'Architecture & Prototype',
      estimatedDelivery = '2–3 weeks',
      latestUpdate = 'Project kicked off and milestones scheduled.',
      milestones,
    } = req.body;

    if (typeof projectTitle !== 'string' || !projectTitle.trim() || typeof clientName !== 'string' || !clientName.trim()) {
      return res.status(400).json({ message: 'Project title and client name are required.' });
    }

    const cleanMilestones = normalizeMilestones(milestones);
    const code = (typeof trackingCode === 'string' && trackingCode.trim()
      ? trackingCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '')
      : generateTrackingCode()
    ).slice(0, 24);

    const payload = {
      trackingCode: code || generateTrackingCode(),
      projectTitle: projectTitle.trim(),
      clientName: clientName.trim(),
      domain: VALID_DOMAINS.has(domain) ? domain : 'it',
      currentStage: String(currentStage || '').trim() || 'In Progress',
      progress: computeProgress(cleanMilestones),
      estimatedDelivery: String(estimatedDelivery || '').trim() || 'Flexible',
      latestUpdate: String(latestUpdate || '').trim(),
      milestones: cleanMilestones,
      active: true,
    };

    if (isDbConnected()) {
      const created = await ProjectTracker.create(payload);
      return res.status(201).json({ tracker: created });
    }

    const created = {
      _id: `trk-${Date.now()}`,
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    memoryStore.trackers.unshift(created);
    return res.status(201).json({ tracker: created });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'That tracking code already exists. Leave it blank to auto-generate one.' });
    }
    return res.status(500).json({ message: err.message });
  }
});

// PUT /api/tracker/:id — Admin only
router.put('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { projectTitle, clientName, domain, currentStage, estimatedDelivery, latestUpdate, milestones, active } =
      req.body;

    const updates = {};
    if (projectTitle !== undefined && String(projectTitle).trim()) updates.projectTitle = String(projectTitle).trim();
    if (clientName !== undefined && String(clientName).trim()) updates.clientName = String(clientName).trim();
    if (domain !== undefined && VALID_DOMAINS.has(domain)) updates.domain = domain;
    if (currentStage !== undefined) updates.currentStage = String(currentStage).trim();
    if (estimatedDelivery !== undefined) updates.estimatedDelivery = String(estimatedDelivery).trim();
    if (latestUpdate !== undefined) updates.latestUpdate = String(latestUpdate).trim();
    if (active !== undefined) updates.active = Boolean(active);
    if (milestones !== undefined) {
      updates.milestones = normalizeMilestones(milestones);
      updates.progress = computeProgress(updates.milestones);
    }

    if (isDbConnected()) {
      if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Tracker not found.' });
      const tracker = await ProjectTracker.findByIdAndUpdate(id, updates, { new: true });
      if (!tracker) return res.status(404).json({ message: 'Tracker not found.' });
      return res.json({ tracker });
    }

    const idx = memoryStore.trackers.findIndex((t) => t._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Tracker not found.' });
    memoryStore.trackers[idx] = {
      ...memoryStore.trackers[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return res.json({ tracker: memoryStore.trackers[idx] });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// DELETE /api/tracker/:id — Admin only
router.delete('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Tracker not found.' });
      const deleted = await ProjectTracker.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ message: 'Tracker not found.' });
      return res.json({ deleted: true, id });
    }
    const idx = memoryStore.trackers.findIndex((t) => t._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Tracker not found.' });
    memoryStore.trackers.splice(idx, 1);
    return res.json({ deleted: true, id });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
