import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, getDbProvider, isDbConnected } from './config/db.js';
import { getNotifierStatus } from './utils/leadNotifier.js';
import User from './models/User.js';
import Project from './models/Project.js';
import HireRequest from './models/HireRequest.js';
import BlogPost from './models/BlogPost.js';
import ProjectTracker from './models/ProjectTracker.js';
import Testimonial from './models/Testimonial.js';
import { SEED_PROJECTS, SEED_HIRE_REQUESTS } from './data/seedData.js';
import { SEED_BLOGS } from './data/seedBlogs.js';
import { SEED_TRACKERS, SEED_TESTIMONIALS } from './data/memoryStore.js';

import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import hireRoutes from './routes/hireRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import trackerRoutes from './routes/trackerRoutes.js';
import testimonialRoutes from './routes/testimonialRoutes.js';
import {
  safeErrorHandler,
  sanitizeMongoInput,
  securityHeaders,
  uploadStaticHeaders,
} from './middleware/security.js';
import { createRateLimiter } from './middleware/rateLimit.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(securityHeaders);

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin / server-to-server requests (no Origin header) and whitelisted frontends
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

const apiRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: 'Too many API requests from this IP. Please slow down and try again shortly.',
});

app.use('/api', apiRateLimiter);
app.use(express.json({ limit: '6mb' }));
app.use(sanitizeMongoInput);
app.use('/uploads', uploadStaticHeaders, express.static(path.resolve(__dirname, 'uploads')));

// Health check (never exposes private admin email addresses publicly)
app.get('/api/health', (_req, res) => {
  const notifier = getNotifierStatus();
  res.json({
    status: 'ok',
    service: 'Kolab Engineer API',
    database: getDbProvider(),
    notifications: {
      emailConfigured: notifier.emailConfigured,
      webhookConfigured: notifier.webhookConfigured,
    },
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/hire', hireRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/tracker', trackerRoutes);
app.use('/api/testimonials', testimonialRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'API endpoint not found.' });
});

app.use(safeErrorHandler);

// Auto-seed MongoDB on first boot of an empty database (never resurrects intentionally deleted items)
const ensureInitialSeed = async () => {
  if (!isDbConnected()) return;
  try {
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@kolabengineer.com').toLowerCase().trim();
    const existingAdmin = await User.findOne({ email: adminEmail });
    const isFreshDatabase = !existingAdmin && (await User.countDocuments()) === 0;

    if (!existingAdmin) {
      await User.create({
        name: process.env.ADMIN_NAME || 'Kolab Admin',
        email: adminEmail,
        password: process.env.ADMIN_PASSWORD || 'KolabAdmin@2026',
        role: 'admin',
        title: 'Platform Administrator',
        discipline: 'IT & Full-Stack',
        avatarColor: '#042B5E',
      });
      console.log(`[MongoDB Atlas] Created default admin account (${adminEmail}).`);
    }

    if (!isFreshDatabase) return;

    const projectCount = await Project.countDocuments();
    if (projectCount === 0) {
      for (const p of SEED_PROJECTS) {
        const { _id, ...rest } = p;
        await Project.create(rest);
      }
      console.log('[MongoDB Atlas] Seeded initial projects.');
    }

    const hireCount = await HireRequest.countDocuments();
    if (hireCount === 0) {
      for (const h of SEED_HIRE_REQUESTS) {
        const { _id, createdAt, ...rest } = h;
        await HireRequest.create(rest);
      }
    }

    const blogCount = await BlogPost.countDocuments();
    if (blogCount === 0) {
      for (const b of SEED_BLOGS) {
        const { _id, createdAt, ...rest } = b;
        await BlogPost.create(rest);
      }
      console.log('[MongoDB Atlas] Seeded initial SEO blog articles.');
    }

    const trackerCount = await ProjectTracker.countDocuments();
    if (trackerCount === 0) {
      for (const t of SEED_TRACKERS) {
        const { _id, createdAt, updatedAt, ...rest } = t;
        await ProjectTracker.create(rest);
      }
    }

    const testimonialCount = await Testimonial.countDocuments();
    if (testimonialCount === 0) {
      for (const r of SEED_TESTIMONIALS) {
        const { _id, createdAt, ...rest } = r;
        await Testimonial.create(rest);
      }
    }
  } catch (err) {
    console.warn('[MongoDB Atlas] Auto-seed skipped:', err.message);
  }
};

const startServer = async () => {
  await connectDB();
  await ensureInitialSeed();
  await new Promise((resolve, reject) => {
    const server = app.listen(PORT, resolve);
    server.once('error', reject);
  });
  console.log(`[Kolab Engineer] Server listening on http://localhost:${PORT}`);
};

startServer().catch((err) => {
  const message = err.code === 'EADDRINUSE'
    ? `Port ${PORT} is already in use. Stop the existing API before starting another instance.`
    : `Startup failed: ${err.message}`;
  console.error(`[Kolab Engineer] ${message}`);
  process.exit(1);
});
