import express from 'express';
import crypto from 'crypto';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { generateToken, protect, requireAdmin } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = express.Router();

const loginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 8,
  message: 'Too many failed login attempts. Please wait 15 minutes before trying again.',
});

function constantTimeEquals(a = '', b = '') {
  const hashA = crypto.createHash('sha256').update(String(a)).digest();
  const hashB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

const getAdminCredentials = () => ({
  email: (process.env.ADMIN_EMAIL || 'admin@kolabengineer.com').toLowerCase().trim(),
  password: process.env.ADMIN_PASSWORD || 'KolabAdmin@2026',
  name: process.env.ADMIN_NAME || 'Kolab Admin',
});

const sanitizeAdmin = (u) => ({
  _id: u._id?.toString() || 'admin-primary',
  name: u.name,
  email: u.email,
  role: 'admin',
  title: u.title || 'Platform Administrator',
  discipline: u.discipline || 'IT & Full-Stack',
  avatarColor: u.avatarColor || '#042B5E',
});

// POST /api/auth/register — Disabled: Admin-only portal
router.post('/register', (_req, res) => {
  return res.status(403).json({
    message: 'Public registration is disabled. Only Kolab Engineer administrators can sign in.',
  });
});

// POST /api/auth/login — Strictly Admin Only (rate-limited against brute force)
router.post('/login', loginRateLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ message: 'Admin email and password are required.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const envAdmin = getAdminCredentials();

    // 1. Check MongoDB Atlas User collection when connected
    if (isDbConnected()) {
      const user = await User.findOne({ email: normalizedEmail });
      if (user) {
        if (user.role !== 'admin') {
          return res.status(403).json({
            message: 'Access restricted. Only authorized administrators can log in.',
          });
        }
        const matched = await user.matchPassword(password);
        if (!matched) {
          return res.status(401).json({ message: 'Invalid admin credentials.' });
        }
        const admin = sanitizeAdmin(user);
        return res.json({ user: admin, token: generateToken(admin) });
      }
    }

    // 2. Check configured environment admin credentials using constant-time comparison
    if (constantTimeEquals(normalizedEmail, envAdmin.email) && constantTimeEquals(password, envAdmin.password)) {
      const adminUser = sanitizeAdmin({
        _id: 'admin-primary',
        name: envAdmin.name,
        email: envAdmin.email,
        role: 'admin',
      });
      return res.json({ user: adminUser, token: generateToken(adminUser) });
    }

    return res.status(403).json({
      message: 'Access denied. Only authorized Kolab Engineer administrators can sign in.',
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Authentication failed.' });
  }
});

// GET /api/auth/me — Admin session verification
router.get('/me', protect, requireAdmin, async (req, res) => {
  try {
    if (isDbConnected() && mongoose.isValidObjectId(req.user.id)) {
      const user = await User.findById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: 'Administrator access required.' });
      }
      return res.json({ user: sanitizeAdmin(user) });
    }

    return res.json({
      user: sanitizeAdmin({
        _id: req.user.id,
        name: req.user.name,
        email: req.user.email,
      }),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
