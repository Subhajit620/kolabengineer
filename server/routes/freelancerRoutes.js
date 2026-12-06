import express from 'express';
import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { memoryStore } from '../data/memoryStore.js';

const router = express.Router();

// GET /api/freelancers
router.get('/', async (req, res) => {
  try {
    const { discipline, search, available } = req.query;

    if (isDbConnected()) {
      const filter = { role: { $in: ['freelancer', 'both'] } };
      if (discipline && discipline !== 'all') filter.discipline = discipline;
      if (available === 'true') filter.available = true;
      if (search) {
        const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ name: rx }, { title: rx }, { skills: rx }, { discipline: rx }];
      }
      const freelancers = await User.find(filter).select('-password').sort({ rating: -1 });
      return res.json({ freelancers, total: freelancers.length });
    }

    let items = memoryStore.users.filter((u) => u.role === 'freelancer' || u.role === 'both');
    if (discipline && discipline !== 'all') items = items.filter((u) => u.discipline === discipline);
    if (available === 'true') items = items.filter((u) => u.available);
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.title.toLowerCase().includes(q) ||
          u.discipline.toLowerCase().includes(q) ||
          u.skills.some((s) => s.toLowerCase().includes(q))
      );
    }

    return res.json({
      freelancers: items.map(({ passwordPlainDemo, ...safe }) => safe),
      total: items.length,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
