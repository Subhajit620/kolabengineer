import express from 'express';
import mongoose from 'mongoose';
import HireRequest from '../models/HireRequest.js';
import { isDbConnected } from '../config/db.js';
import { memoryStore } from '../data/memoryStore.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import {
  getNotifierStatus,
  sendLeadNotifications,
  sendTestLeadNotification,
} from '../utils/leadNotifier.js';

const router = express.Router();
const leadRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many inquiries sent from this device. Please wait a few minutes or WhatsApp us directly.',
});

const VALID_DOMAINS = new Set(['electronics', 'it', 'marketing', 'iot', 'robotics', 'ai', 'cad']);
const VALID_STATUSES = new Set(['open', 'in-review', 'accepted', 'completed']);

// GET /api/hire/notifier-status — Admin only
router.get('/notifier-status', protect, requireAdmin, (_req, res) => {
  return res.json(getNotifierStatus());
});

// POST /api/hire/test-notification — Admin only (verifies SMTP credentials)
router.post('/test-notification', protect, requireAdmin, async (req, res) => {
  try {
    const result = await sendTestLeadNotification(req.body?.email || '');
    if (!result.ok) {
      return res.status(400).json({ message: result.message });
    }
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Could not send test alert email.' });
  }
});

// GET /api/hire — Admin only (protects client emails & project briefs)
router.get('/', protect, requireAdmin, async (_req, res) => {
  try {
    if (isDbConnected()) {
      const requests = await HireRequest.find().sort({ createdAt: -1 });
      return res.json({ requests });
    }
    return res.json({ requests: memoryStore.hireRequests });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// POST /api/hire — Public inquiry submission (with rate limit + silent honeypot)
router.post('/', leadRateLimiter, async (req, res) => {
  try {
    // Silent honeypot trap: bots that fill hidden `website` field get a fake 201 without saving or emailing
    if (typeof req.body?.website === 'string' && req.body.website.trim().length > 0) {
      return res.status(201).json({ request: { _id: 'ok', status: 'open' } });
    }

    const {
      clientName,
      clientEmail,
      clientPhone = '',
      projectTitle,
      domain = 'it',
      budgetMin,
      budgetMax,
      budgetRange = '',
      timeline,
      sourcePage = '/contact',
      utmSource = '',
      utmMedium = '',
      utmCampaign = '',
      referenceUrl = '',
      description,
      requiredDeliverables = [],
      targetFreelancerId = null,
      targetFreelancerName = '',
    } = req.body;

    if (
      typeof clientName !== 'string' ||
      typeof clientEmail !== 'string' ||
      typeof description !== 'string' ||
      !clientName.trim() ||
      !clientEmail.trim() ||
      !description.trim()
    ) {
      return res.status(400).json({ message: 'Please enter your name, email, and project details.' });
    }

    const cleanEmail = clientEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    const parsedMin = budgetMin !== undefined && budgetMin !== '' && budgetMin !== null ? Number(budgetMin) : null;
    const parsedMax = budgetMax !== undefined && budgetMax !== '' && budgetMax !== null ? Number(budgetMax) : null;

    const payload = {
      clientName: clientName.trim(),
      clientEmail: cleanEmail,
      clientPhone: typeof clientPhone === 'string' ? clientPhone.trim().slice(0, 40) : '',
      projectTitle: (typeof projectTitle === 'string' && projectTitle.trim()
        ? projectTitle
        : 'Custom Project Inquiry'
      ).trim(),
      domain: VALID_DOMAINS.has(domain) ? domain : 'it',
      budgetMin: Number.isFinite(parsedMin) ? parsedMin : null,
      budgetMax: Number.isFinite(parsedMax) ? parsedMax : null,
      budgetRange: typeof budgetRange === 'string' ? budgetRange.trim().slice(0, 60) : '',
      timeline: typeof timeline === 'string' && timeline.trim() ? timeline.trim().slice(0, 60) : 'Flexible',
      sourcePage: typeof sourcePage === 'string' && sourcePage.trim() ? sourcePage.trim().slice(0, 160) : '/contact',
      utmSource: typeof utmSource === 'string' ? utmSource.trim().slice(0, 80) : '',
      utmMedium: typeof utmMedium === 'string' ? utmMedium.trim().slice(0, 80) : '',
      utmCampaign: typeof utmCampaign === 'string' ? utmCampaign.trim().slice(0, 100) : '',
      referenceUrl:
        typeof referenceUrl === 'string' && /^https?:\/\//i.test(referenceUrl.trim())
          ? referenceUrl.trim().slice(0, 300)
          : '',
      adminNotes: '',
      description: description.trim(),
      requiredDeliverables: Array.isArray(requiredDeliverables)
        ? requiredDeliverables
        : String(requiredDeliverables)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
      targetFreelancerId,
      targetFreelancerName,
      status: 'open',
    };

    if (isDbConnected()) {
      const created = await HireRequest.create(payload);
      // Fire-and-forget instant admin email alert + client confirmation auto-reply
      void sendLeadNotifications(created);
      return res.status(201).json({ request: created });
    }

    const created = {
      _id: `hire-${Date.now()}`,
      ...payload,
      createdAt: new Date().toISOString(),
    };
    memoryStore.hireRequests.unshift(created);
    void sendLeadNotifications(created);
    return res.status(201).json({ request: created });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// PATCH /api/hire/:id — Admin only (update lead status and/or private follow-up notes)
router.patch('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;
    const updates = {};

    if (status !== undefined) {
      if (!VALID_STATUSES.has(status)) {
        return res.status(400).json({ message: 'Invalid status value.' });
      }
      updates.status = status;
    }

    if (adminNotes !== undefined) {
      updates.adminNotes = typeof adminNotes === 'string' ? adminNotes.trim().slice(0, 1000) : '';
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No valid update fields provided.' });
    }

    if (isDbConnected()) {
      if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Inquiry not found.' });
      const request = await HireRequest.findByIdAndUpdate(id, updates, { new: true });
      if (!request) return res.status(404).json({ message: 'Inquiry not found.' });
      return res.json({ request });
    }

    const item = memoryStore.hireRequests.find((r) => r._id === id);
    if (!item) return res.status(404).json({ message: 'Inquiry not found.' });
    Object.assign(item, updates);
    return res.json({ request: item });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// DELETE /api/hire/:id — Admin only
router.delete('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Inquiry not found.' });
      const deleted = await HireRequest.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ message: 'Inquiry not found.' });
      return res.json({ deleted: true, id });
    }

    const idx = memoryStore.hireRequests.findIndex((r) => r._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Inquiry not found.' });
    memoryStore.hireRequests.splice(idx, 1);
    return res.json({ deleted: true, id });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
