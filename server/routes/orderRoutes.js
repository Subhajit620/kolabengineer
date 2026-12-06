import express from 'express';
import Order from '../models/Order.js';
import { isDbConnected } from '../config/db.js';
import { memoryStore } from '../data/memoryStore.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/orders — Admin only
router.get('/', protect, requireAdmin, async (_req, res) => {
  try {
    if (isDbConnected()) {
      const orders = await Order.find().sort({ createdAt: -1 });
      return res.json({ orders });
    }
    return res.json({ orders: memoryStore.orders });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// POST /api/orders
router.post('/', async (req, res) => {
  try {
    const { buyerName, buyerEmail, items } = req.body;
    if (!buyerName || !buyerEmail || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Buyer details and at least one project are required.' });
    }

    const totalAmount = items.reduce((sum, item) => sum + Number(item.price || 0), 0);
    const payload = {
      buyerName: buyerName.trim(),
      buyerEmail: buyerEmail.trim(),
      items: items.map((i) => ({
        projectId: i._id || i.projectId,
        title: i.title,
        domain: i.domain,
        price: Number(i.price),
      })),
      totalAmount,
      status: 'confirmed',
    };

    if (isDbConnected()) {
      const order = await Order.create(payload);
      return res.status(201).json({ order });
    }

    const order = {
      _id: `ord-${Date.now()}`,
      ...payload,
      createdAt: new Date().toISOString(),
    };
    memoryStore.orders.unshift(order);
    return res.status(201).json({ order });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
