import express from 'express';
import mongoose from 'mongoose';
import Testimonial from '../models/Testimonial.js';
import { isDbConnected } from '../config/db.js';
import { memoryStore } from '../data/memoryStore.js';
import { optionalAuth, protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/testimonials — Public (published only; admin with ?includeHidden=true sees all)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const showAll = req.query.includeHidden === 'true' && req.user?.role === 'admin';
    if (isDbConnected()) {
      const filter = showAll ? {} : { published: true };
      const testimonials = await Testimonial.find(filter).sort({ createdAt: -1 });
      return res.json({ testimonials });
    }
    const items = showAll
      ? memoryStore.testimonials
      : memoryStore.testimonials.filter((t) => t.published !== false);
    return res.json({ testimonials: items });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// POST /api/testimonials — Admin only
router.post('/', protect, requireAdmin, async (req, res) => {
  try {
    const { clientName, role = 'Client', company = '', service = 'Web & App Development', quote, outcome = '', rating = 5, published = true } = req.body;
    if (typeof clientName !== 'string' || !clientName.trim() || typeof quote !== 'string' || !quote.trim()) {
      return res.status(400).json({ message: 'Client name and review quote are required.' });
    }

    const payload = {
      clientName: clientName.trim(),
      role: String(role || '').trim() || 'Client',
      company: String(company || '').trim(),
      service: String(service || '').trim() || 'Engineering Build',
      quote: quote.trim(),
      outcome: String(outcome || '').trim(),
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      published: Boolean(published),
    };

    if (isDbConnected()) {
      const created = await Testimonial.create(payload);
      return res.status(201).json({ testimonial: created });
    }

    const created = { _id: `rev-${Date.now()}`, ...payload, createdAt: new Date().toISOString() };
    memoryStore.testimonials.unshift(created);
    return res.status(201).json({ testimonial: created });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// PUT /api/testimonials/:id — Admin only
router.put('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { clientName, role, company, service, quote, outcome, rating, published } = req.body;
    const updates = {};
    if (clientName !== undefined && String(clientName).trim()) updates.clientName = String(clientName).trim();
    if (role !== undefined) updates.role = String(role).trim();
    if (company !== undefined) updates.company = String(company).trim();
    if (service !== undefined) updates.service = String(service).trim();
    if (quote !== undefined && String(quote).trim()) updates.quote = String(quote).trim();
    if (outcome !== undefined) updates.outcome = String(outcome).trim();
    if (rating !== undefined) updates.rating = Math.min(5, Math.max(1, Number(rating) || 5));
    if (published !== undefined) updates.published = Boolean(published);

    if (isDbConnected()) {
      if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Review not found.' });
      const testimonial = await Testimonial.findByIdAndUpdate(id, updates, { new: true });
      if (!testimonial) return res.status(404).json({ message: 'Review not found.' });
      return res.json({ testimonial });
    }

    const idx = memoryStore.testimonials.findIndex((t) => t._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Review not found.' });
    memoryStore.testimonials[idx] = { ...memoryStore.testimonials[idx], ...updates };
    return res.json({ testimonial: memoryStore.testimonials[idx] });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// DELETE /api/testimonials/:id — Admin only
router.delete('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Review not found.' });
      const deleted = await Testimonial.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ message: 'Review not found.' });
      return res.json({ deleted: true, id });
    }
    const idx = memoryStore.testimonials.findIndex((t) => t._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Review not found.' });
    memoryStore.testimonials.splice(idx, 1);
    return res.json({ deleted: true, id });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
