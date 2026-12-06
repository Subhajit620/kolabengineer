import { SEED_FREELANCERS, SEED_PROJECTS, SEED_HIRE_REQUESTS } from './seedData.js';
import { SEED_BLOGS } from './seedBlogs.js';

export const SEED_TRACKERS = [
  {
    _id: 'trk-demo-1',
    trackingCode: 'KLB-2026-101',
    projectTitle: 'ESP32-S3 Solar Telemetry Board & Web Portal',
    clientName: 'Vikram D.',
    domain: 'iot',
    currentStage: 'PCB Fabrication & Firmware QA',
    progress: 75,
    estimatedDelivery: '5 days remaining',
    latestUpdate: '4-layer Gerbers verified and MQTT live telemetry dashboard connected to staging server.',
    milestones: [
      { title: 'Discovery & Schematic Architecture', status: 'done' },
      { title: '4-Layer KiCad PCB & BOM Review', status: 'done' },
      { title: 'ESP32 Firmware & Live Web Dashboard', status: 'in-progress' },
      { title: 'Field Burn-In Test & Full Handover', status: 'pending' },
    ],
    active: true,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const SEED_TESTIMONIALS = [
  {
    _id: 'rev-1',
    clientName: 'Rohan Kulkarni',
    role: 'Co-Founder',
    company: 'GridPulse Energy',
    service: 'Electronics & IoT',
    quote:
      'Kolab Engineer handled both our 4-layer ESP32 board and the React cloud dashboard under one roof. The PCB worked cleanly on the first fabrication spin.',
    outcome: 'Worked on 1st PCB spin',
    rating: 5,
    published: true,
    createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
  },
  {
    _id: 'rev-2',
    clientName: 'Ananya Chatterjee',
    role: 'Director',
    company: 'CareSync Clinics',
    service: 'Web App & Technical SEO',
    quote:
      'Our old site was slow and invisible on Google. They rebuilt the booking web app, fixed Core Web Vitals, and structured our local SEO — inquiries doubled within two months.',
    outcome: '2.4× organic inquiries',
    rating: 5,
    published: true,
    createdAt: new Date(Date.now() - 86400000 * 9).toISOString(),
  },
  {
    _id: 'rev-3',
    clientName: 'David Park',
    role: 'Product Lead',
    company: 'Kinetix Labs',
    service: 'Full-Stack MERN & Growth',
    quote:
      'Direct communication with actual engineers instead of account managers made every milestone fast and transparent. Full Git handover with clean docs.',
    outcome: 'Shipped in 3 weeks',
    rating: 5,
    published: true,
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
];

export const memoryStore = {
  users: SEED_FREELANCERS.map((u) => ({
    ...u,
    passwordPlainDemo: 'demo1234',
  })),
  projects: SEED_PROJECTS.map((p) => ({
    ...p,
    createdAt: new Date().toISOString(),
  })),
  hireRequests: [...SEED_HIRE_REQUESTS],
  orders: [],
  blogs: [...SEED_BLOGS],
  trackers: [...SEED_TRACKERS],
  testimonials: [...SEED_TESTIMONIALS],
};
