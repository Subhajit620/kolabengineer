import { api } from './api';

export const BLOG_CATEGORIES = [
  'Web & Apps',
  'SEO & Marketing',
  'Electronics & PCB',
  'IoT & Embedded',
  'Robotics',
];

export const CATEGORY_STYLES = {
  'Web & Apps': {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    gradient: 'from-indigo-600 via-blue-600 to-indigo-700',
  },
  'SEO & Marketing': {
    badge: 'bg-orange-50 text-orange-700 border-orange-200',
    gradient: 'from-orange-500 via-rose-500 to-pink-600',
  },
  'Electronics & PCB': {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    gradient: 'from-emerald-600 via-teal-600 to-emerald-700',
  },
  'IoT & Embedded': {
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    gradient: 'from-sky-600 via-cyan-600 to-blue-700',
  },
  Robotics: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    gradient: 'from-amber-500 via-orange-500 to-amber-600',
  },
};

export const FALLBACK_BLOGS = [
  {
    _id: 'sample-blog-1',
    title: 'How to Design a Clean 4-Layer ESP32 PCB Without EMI Headaches',
    slug: 'clean-4-layer-esp32-pcb-design-guide',
    excerpt:
      'Practical stackup choices, ground plane discipline, and RF antenna keep-out rules we use on real production ESP32 boards.',
    metaTitle: '4-Layer ESP32 PCB Design Guide: Stackup & EMI Rules | Kolab Engineer',
    metaDescription:
      'Learn proven 4-layer ESP32 PCB stackup, unbroken ground planes, antenna keep-out zones, and decoupling strategies for reliable IoT hardware.',
    focusKeyword: '4-layer ESP32 PCB design',
    content: `Designing an ESP32 board that works on a breadboard is easy. Designing one that passes reliability testing in the field comes down to stackup discipline and power integrity.

## Choose a Proven 4-Layer Stackup
Start with a solid 4-layer stackup: Signal + Components on Layer 1, an unbroken Ground plane on Layer 2, Power rails on Layer 3, and secondary signals on Layer 4. Keeping Ground directly under your top signal layer dramatically reduces return-path inductance and keeps Wi-Fi RF performance stable.

## Protect the RF Antenna Keep-Out Zone
Always respect the antenna keep-out zone. Never route copper, ground pours, or silkscreen pads directly underneath the PCB trace antenna on an ESP32-S3 or ESP32-WROOM module. Position the module on a board edge so the antenna radiates freely into open space.

## Decoupling Capacitors Prevent Brownouts
Place 100 nF decoupling capacitors as close as physically possible to every VDD pin, paired with a bulk 10 uF capacitor near the 3.3 V regulator output. When Wi-Fi transmits, current spikes can exceed 350 mA in microseconds — clean local capacitance prevents brownout resets before they ever start.`,
    category: 'Electronics & PCB',
    tags: ['ESP32', 'KiCad', 'PCB Design', 'Hardware'],
    readTime: '4 min read',
    author: 'Kolab Engineer Team',
    featured: true,
    published: true,
    createdAt: '2026-11-28T10:00:00.000Z',
    isStarter: true,
  },
  {
    _id: 'sample-blog-2',
    title: 'Technical SEO Checklist Before Launching Your React or MERN Website',
    slug: 'technical-seo-checklist-react-mern-website',
    excerpt:
      'Why fast React apps still miss Google rankings — and the 5 technical SEO fixes that turn a launch into steady organic traffic.',
    metaTitle: 'Technical SEO Checklist for React & MERN Websites | Kolab Engineer',
    metaDescription:
      'Ship a search-ready React or MERN app with route-level metadata, Schema.org JSON-LD, Core Web Vitals optimization, and clean XML sitemaps.',
    focusKeyword: 'Technical SEO for React',
    content: `Single-page React applications feel snappy to users, yet many launch with identical page titles, missing meta descriptions, and zero structured data. Search engines reward clarity as much as speed.

## Give Every Route Unique Metadata
Give every route a unique, human-written title and meta description. Your About page, Projects page, and individual articles should each speak to a clear search intent instead of repeating the homepage tagline.

## Add Schema.org JSON-LD Structured Data
Add Schema.org JSON-LD structured data for your Organization, Services, BlogPosting articles, and FAQs. Structured data helps Google understand what your business actually builds and unlocks richer search snippets.

## Optimize Core Web Vitals & Crawl Files
Convert heavy hero PNGs into WebP, set explicit image width and height attributes to prevent layout shift, and ship a clean robots.txt alongside an up-to-date sitemap.xml. Combine those fundamentals with consistent, helpful blog posts and your organic leads will compound month after month.`,
    category: 'SEO & Marketing',
    tags: ['Technical SEO', 'React', 'MERN', 'Core Web Vitals'],
    readTime: '4 min read',
    author: 'Kolab Engineer Team',
    featured: false,
    published: true,
    createdAt: '2026-12-01T10:00:00.000Z',
    isStarter: true,
  },
  {
    _id: 'sample-blog-3',
    title: 'Connecting Field Sensors to a Real-Time MERN Dashboard via MQTT',
    slug: 'connecting-field-sensors-mern-dashboard-mqtt',
    excerpt:
      'A straightforward architecture for streaming reliable ESP32 and STM32 sensor telemetry into Node.js, MongoDB, and React.',
    metaTitle: 'ESP32 MQTT to MERN Real-Time IoT Dashboard Architecture',
    metaDescription:
      'Step-by-step architecture for streaming ESP32 and STM32 field sensor telemetry via MQTT into Node.js, MongoDB, and live React dashboards.',
    focusKeyword: 'MQTT MERN IoT dashboard',
    content: `When teams build their first IoT product, they often poll HTTP endpoints every two seconds from a microcontroller. That wastes battery, clogs the server, and breaks down the moment Wi-Fi drops.

## Why MQTT Beats HTTP Polling for Embedded Devices
MQTT solves this cleanly with lightweight publish/subscribe messaging. Your ESP32 publishes compact JSON payloads to structured topics like devices/{deviceId}/telemetry, while your Node.js service subscribes, validates readings, writes history to MongoDB, and pushes live updates to React dashboards.

## Handling Offline Devices With Last Will & Testament
One detail that separates prototypes from production systems is heartbeat monitoring. Use MQTT Last Will and Testament (LWT) messages so the dashboard immediately marks a device as offline when power cuts out instead of showing stale numbers from an hour ago.`,
    category: 'IoT & Embedded',
    tags: ['MQTT', 'IoT', 'Node.js', 'React'],
    readTime: '3 min read',
    author: 'Kolab Engineer Team',
    featured: false,
    published: true,
    createdAt: '2026-12-03T10:00:00.000Z',
    isStarter: true,
  },
  {
    _id: 'sample-blog-4',
    title: 'Why Combining Web Engineering and Digital Marketing Beats Separate Agencies',
    slug: 'combining-web-engineering-and-digital-marketing',
    excerpt:
      'Cutting out the endless back-and-forth between developers and marketers helps landing pages convert faster and rank higher.',
    metaTitle: 'Web Engineering + Digital Marketing: Why One Team Wins',
    metaDescription:
      'Discover how combining web development with technical SEO and paid acquisition speeds up landing page iteration, tracking accuracy, and ROI.',
    focusKeyword: 'web development and digital marketing',
    content: `Almost every growing business hits the same wall: a marketing agency recommends faster landing pages, custom event tracking, and schema markup — and then waits three weeks for an outside web developer to implement a two-hour change.

## Faster Iteration Without Handoff Delays
When the same engineering team builds your site and runs your technical SEO and ad funnels, iteration happens in hours instead of weeks. Tracking pixels fire accurately, landing page experiments ship cleanly without bloated third-party plugins, and site performance stays fast as campaigns scale.

## Measurable Growth Built Into the Codebase
Great digital growth is half storytelling and half solid engineering. Putting both on the same workbench keeps your costs leaner and your results measurable.`,
    category: 'Web & Apps',
    tags: ['Web Development', 'Digital Marketing', 'Growth', 'Conversion'],
    readTime: '3 min read',
    author: 'Kolab Engineer Team',
    featured: false,
    published: true,
    createdAt: '2026-12-05T10:00:00.000Z',
    isStarter: true,
  },
];

export function slugifyText(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

/**
 * Parses markdown-style content (`## Heading`, `### Subheading`, fenced code
 * blocks ```lang, `> quote`, `- bullet`, `1. numbered`, and paragraphs) into
 * semantic blocks and a deduplicated Table of Contents.
 */
export function parseArticleBlocks(content = '') {
  const normalized = String(content || '').replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const blocks = [];
  const headings = [];
  const usedIds = new Map();

  function uniqueHeadingId(baseText, idx) {
    const base = slugifyText(baseText) || `section-${idx}`;
    const count = usedIds.get(base) || 0;
    usedIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  }

  let i = 0;
  let blockIndex = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block ```lang
    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim() || 'code';
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1; // skip closing ```
      blocks.push({ type: 'code', language, code: codeLines.join('\n') });
      blockIndex += 1;
      continue;
    }

    // H3 heading
    if (trimmed.startsWith('### ')) {
      const text = trimmed.slice(4).trim();
      const id = uniqueHeadingId(text, blockIndex);
      headings.push({ id, text, level: 3 });
      blocks.push({ type: 'h3', id, text });
      i += 1;
      blockIndex += 1;
      continue;
    }

    // H2 heading
    if (trimmed.startsWith('## ')) {
      const text = trimmed.slice(3).trim();
      const id = uniqueHeadingId(text, blockIndex);
      headings.push({ id, text, level: 2 });
      blocks.push({ type: 'h2', id, text });
      i += 1;
      blockIndex += 1;
      continue;
    }

    // Blockquote (> ...)
    if (trimmed.startsWith('> ')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2).trim());
        i += 1;
      }
      blocks.push({ type: 'quote', text: quoteLines.join(' ') });
      blockIndex += 1;
      continue;
    }

    // Unordered list (- or *)
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const items = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))
      ) {
        items.push(lines[i].trim().slice(2).trim());
        i += 1;
      }
      blocks.push({ type: 'ul', items });
      blockIndex += 1;
      continue;
    }

    // Ordered list (1. 2. ...)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, '').trim());
        i += 1;
      }
      blocks.push({ type: 'ol', items });
      blockIndex += 1;
      continue;
    }

    // Standard paragraph (collect consecutive non-special lines)
    const paraLines = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (
        !cur ||
        cur.startsWith('```') ||
        cur.startsWith('## ') ||
        cur.startsWith('### ') ||
        cur.startsWith('> ') ||
        cur.startsWith('- ') ||
        cur.startsWith('* ') ||
        /^\d+\.\s+/.test(cur)
      ) {
        break;
      }
      paraLines.push(cur);
      i += 1;
    }
    if (paraLines.length) {
      blocks.push({ type: 'p', text: paraLines.join('\n') });
      blockIndex += 1;
    }
  }

  return { blocks, headings };
}

export function formatBlogDate(dateStr) {
  if (!dateStr) return '';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(dateStr));
  } catch {
    return '';
  }
}

export async function fetchPublicBlogs(params = {}) {
  try {
    const res = await api.getBlogs(params);
    return { posts: res.posts || [], source: 'live' };
  } catch {
    const { category, tag, search } = params;
    let items = [...FALLBACK_BLOGS];
    if (category && category !== 'all') {
      items = items.filter((p) => p.category === category);
    }
    if (tag) {
      const tLower = tag.toLowerCase();
      items = items.filter((p) => (p.tags || []).some((t) => t.toLowerCase() === tLower));
    }
    if (search?.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          (p.focusKeyword || '').toLowerCase().includes(q) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }
    return { posts: items, source: 'starter' };
  }
}

export async function fetchBlogBySlug(slug) {
  try {
    const res = await api.getBlogBySlug(slug);
    return {
      post: res.post,
      adjacent: res.adjacent || { prev: null, next: null },
    };
  } catch (err) {
    // If the live server explicitly returned 404 (deleted or unpublished draft), honor it!
    if (err?.status === 404) {
      throw new Error('Blog article not found');
    }
    const idx = FALLBACK_BLOGS.findIndex((p) => p.slug === slug || p._id === slug);
    if (idx !== -1) {
      const prev = idx > 0 ? FALLBACK_BLOGS[idx - 1] : null;
      const next = idx + 1 < FALLBACK_BLOGS.length ? FALLBACK_BLOGS[idx + 1] : null;
      return {
        post: FALLBACK_BLOGS[idx],
        adjacent: {
          prev: prev ? { title: prev.title, slug: prev.slug, category: prev.category } : null,
          next: next ? { title: next.title, slug: next.slug, category: next.category } : null,
        },
      };
    }
    throw new Error('Blog article not found');
  }
}
