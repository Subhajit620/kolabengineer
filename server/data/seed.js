import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Project from '../models/Project.js';
import HireRequest from '../models/HireRequest.js';
import BlogPost from '../models/BlogPost.js';
import { SEED_PROJECTS, SEED_HIRE_REQUESTS } from './seedData.js';
import { SEED_BLOGS } from './seedBlogs.js';

dotenv.config();

const runSeed = async () => {
  const uri = process.env.MONGO_URI?.trim();
  if (!uri || uri.includes('<username>') || uri.includes('<password>') || uri.includes('<cluster>')) {
    console.error('[Seed] Please set a valid MongoDB Atlas MONGO_URI in server/.env first.');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('[Seed] Connected to MongoDB Atlas...');

  await User.deleteMany({});
  await Project.deleteMany({});
  await HireRequest.deleteMany({});
  await BlogPost.deleteMany({});

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@kolabengineer.com').toLowerCase().trim();
  await User.create({
    name: process.env.ADMIN_NAME || 'Kolab Admin',
    email: adminEmail,
    password: process.env.ADMIN_PASSWORD || 'KolabAdmin@2026',
    role: 'admin',
    title: 'Platform Administrator',
    discipline: 'IT & Full-Stack',
    avatarColor: '#042B5E',
  });

  for (const p of SEED_PROJECTS) {
    const { _id, ...rest } = p;
    await Project.create(rest);
  }

  for (const h of SEED_HIRE_REQUESTS) {
    const { _id, createdAt, ...rest } = h;
    await HireRequest.create(rest);
  }

  for (const b of SEED_BLOGS) {
    const { _id, createdAt, ...rest } = b;
    await BlogPost.create(rest);
  }

  console.log(`[Seed] Seeded MongoDB Atlas successfully (Admin: ${adminEmail}).`);
  await mongoose.disconnect();
};

runSeed().catch((err) => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
