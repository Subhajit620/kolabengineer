import express from 'express';
import mongoose from 'mongoose';
import BlogPost from '../models/BlogPost.js';
import { isDbConnected } from '../config/db.js';
import { memoryStore } from '../data/memoryStore.js';
import { optionalAuth, protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

const VALID_CATEGORIES = new Set([
  'Web & Apps',
  'SEO & Marketing',
  'Electronics & PCB',
  'IoT & Embedded',
  'Robotics',
]);

function asQueryString(value) {
  if (Array.isArray(value)) return String(value[0] ?? '');
  return value == null ? '' : String(value);
}

function slugify(text) {
  return String(text || 'post')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

async function generateUniqueSlug(preferredSlug, title, excludeId = null) {
  const base = slugify(preferredSlug || title) || 'post';

  if (isDbConnected()) {
    let candidate = base;
    let suffix = 2;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const existing = await BlogPost.findOne({ slug: candidate });
      if (!existing || (excludeId && existing._id.toString() === String(excludeId))) {
        return candidate;
      }
      candidate = `${base}-${suffix++}`;
    }
  }

  let candidate = base;
  let suffix = 2;
  while (memoryStore.blogs.some((p) => p.slug === candidate && p._id !== excludeId)) {
    candidate = `${base}-${suffix++}`;
  }
  return candidate;
}

function estimateReadTime(content = '') {
  const words = String(content).trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 180));
  return `${mins} min read`;
}

function normalizeTags(tags) {
  if (Array.isArray(tags)) return tags.map((t) => String(t).trim()).filter(Boolean);
  return String(tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

function normalizeFaqs(faqs) {
  if (!Array.isArray(faqs)) return [];
  return faqs
    .map((item) => ({
      question: typeof item?.question === 'string' ? item.question.trim() : '',
      answer: typeof item?.answer === 'string' ? item.answer.trim() : '',
    }))
    .filter((item) => item.question && item.answer)
    .slice(0, 10);
}

function sanitizeImageUrl(value) {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw) return { ok: true, value: '' };
  if (raw.startsWith('/') && !raw.startsWith('//')) return { ok: true, value: raw };
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return { ok: false, value: '' };
    return { ok: true, value: parsed.toString() };
  } catch {
    return { ok: false, value: '' };
  }
}

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function getPublishedPosts() {
  if (isDbConnected()) {
    return BlogPost.find({ published: true }).sort({ createdAt: -1 });
  }
  return memoryStore.blogs
    .filter((p) => p.published !== false)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

// GET /api/blogs/sitemap.xml — Dynamic SEO XML sitemap for published blog posts
router.get('/sitemap.xml', async (req, res) => {
  try {
    const posts = await getPublishedPosts();
    const baseUrl = (process.env.CLIENT_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const urls = [
      `  <url><loc>${escapeXml(baseUrl)}/blogs</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>`,
      ...posts.map((post) => {
        const lastmod = new Date(post.updatedAt || post.createdAt || Date.now()).toISOString().split('T')[0];
        const imgUrl = post.coverImage
          ? post.coverImage.startsWith('http')
            ? post.coverImage
            : `${baseUrl}${post.coverImage}`
          : '';
        const imageTag = imgUrl
          ? `<image:image><image:loc>${escapeXml(imgUrl)}</image:loc><image:title>${escapeXml(post.coverImageAlt || post.title)}</image:title></image:image>`
          : '';
        return `  <url><loc>${escapeXml(baseUrl)}/blogs/${escapeXml(post.slug)}</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority>${imageTag}</url>`;
      }),
    ].join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>`;
    res.set('Content-Type', 'application/xml');
    return res.send(xml);
  } catch {
    return res.status(500).send('Could not generate sitemap');
  }
});

// GET /api/blogs/rss.xml — SEO RSS feed for published blog posts
router.get('/rss.xml', async (req, res) => {
  try {
    const posts = await getPublishedPosts();
    const baseUrl = (process.env.CLIENT_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const items = posts
      .map(
        (post) => `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(baseUrl)}/blogs/${escapeXml(post.slug)}</link>
      <guid>${escapeXml(baseUrl)}/blogs/${escapeXml(post.slug)}</guid>
      <description>${escapeXml(post.metaDescription || post.excerpt)}</description>
      <category>${escapeXml(post.category)}</category>
      <pubDate>${new Date(post.createdAt || Date.now()).toUTCString()}</pubDate>
    </item>`
      )
      .join('\n');

    const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Kolab Engineer Blog</title>
    <link>${escapeXml(baseUrl)}/blogs</link>
    <description>Practical engineering and digital growth articles from Kolab Engineer.</description>
${items}
  </channel>
</rss>`;
    res.set('Content-Type', 'application/rss+xml');
    return res.send(rss);
  } catch {
    return res.status(500).send('Could not generate RSS feed');
  }
});

// GET /api/blogs — Public (published only; admin with ?includeDrafts=true sees all)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const category = asQueryString(req.query.category).trim();
    const tag = asQueryString(req.query.tag).trim();
    const search = asQueryString(req.query.search).trim();
    const includeDrafts = asQueryString(req.query.includeDrafts);
    const canSeeDrafts = includeDrafts === 'true' && req.user?.role === 'admin';

    if (isDbConnected()) {
      const filter = {};
      if (!canSeeDrafts) filter.published = true;
      if (category && category !== 'all') filter.category = category;
      if (tag) filter.tags = new RegExp(`^${tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
      if (search) {
        const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ title: rx }, { excerpt: rx }, { content: rx }, { tags: rx }, { focusKeyword: rx }];
      }
      const posts = await BlogPost.find(filter).sort({ featured: -1, createdAt: -1 });
      return res.json({ posts, total: posts.length });
    }

    let items = [...memoryStore.blogs];
    if (!canSeeDrafts) items = items.filter((p) => p.published !== false);
    if (category && category !== 'all') items = items.filter((p) => p.category === category);
    if (tag) {
      const tagLower = tag.toLowerCase();
      items = items.filter((p) => (p.tags || []).some((t) => t.toLowerCase() === tagLower));
    }
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          (p.focusKeyword || '').toLowerCase().includes(q) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }
    items.sort(
      (a, b) =>
        Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
        new Date(b.createdAt) - new Date(a.createdAt)
    );
    return res.json({ posts: items, total: items.length });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/blogs/:slugOrId — Public for published posts; admin can also view drafts
router.get('/:slugOrId', optionalAuth, async (req, res) => {
  try {
    const { slugOrId } = req.params;
    const isAdmin = req.user?.role === 'admin';

    if (isDbConnected()) {
      const post =
        (await BlogPost.findOne({ slug: slugOrId })) ||
        (mongoose.isValidObjectId(slugOrId) ? await BlogPost.findById(slugOrId) : null);
      if (!post || (!post.published && !isAdmin)) {
        return res.status(404).json({ message: 'Blog post not found.' });
      }
      const [prev, next] = await Promise.all([
        BlogPost.findOne({ published: true, createdAt: { $lt: post.createdAt } })
          .sort({ createdAt: -1 })
          .select('title slug category'),
        BlogPost.findOne({ published: true, createdAt: { $gt: post.createdAt } })
          .sort({ createdAt: 1 })
          .select('title slug category'),
      ]);
      return res.json({ post, adjacent: { prev: prev || null, next: next || null } });
    }

    const post = memoryStore.blogs.find((p) => p.slug === slugOrId || p._id === slugOrId);
    if (!post || (!post.published && !isAdmin)) {
      return res.status(404).json({ message: 'Blog post not found.' });
    }
    const publishedList = memoryStore.blogs
      .filter((p) => p.published !== false)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const idx = publishedList.findIndex((p) => p._id === post._id);
    const prev = idx >= 0 && idx + 1 < publishedList.length ? publishedList[idx + 1] : null;
    const next = idx > 0 ? publishedList[idx - 1] : null;
    return res.json({
      post,
      adjacent: {
        prev: prev ? { title: prev.title, slug: prev.slug, category: prev.category } : null,
        next: next ? { title: next.title, slug: next.slug, category: next.category } : null,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// POST /api/blogs — STRICTLY ADMIN ONLY
router.post('/', protect, requireAdmin, async (req, res) => {
  try {
    const {
      title,
      slug,
      excerpt,
      content,
      metaTitle = '',
      metaDescription = '',
      focusKeyword = '',
      coverImage = '',
      coverImageAlt = '',
      faqs = [],
      category = 'Web & Apps',
      tags = [],
      featured = false,
      published = true,
    } = req.body;

    if (
      typeof title !== 'string' ||
      typeof excerpt !== 'string' ||
      typeof content !== 'string' ||
      !title.trim() ||
      !excerpt.trim() ||
      !content.trim()
    ) {
      return res.status(400).json({ message: 'Title, excerpt, and article content are required.' });
    }

    if (!VALID_CATEGORIES.has(category)) {
      return res.status(400).json({ message: 'Please select a valid blog category.' });
    }

    const cleanCover = sanitizeImageUrl(coverImage);
    if (!cleanCover.ok) {
      return res.status(400).json({ message: 'Cover image must be a valid http(s) URL or local path.' });
    }

    const cleanSlug = await generateUniqueSlug(slug, title);
    const payload = {
      title: title.trim(),
      slug: cleanSlug,
      excerpt: excerpt.trim(),
      content: content.trim(),
      metaTitle: String(metaTitle || '').trim(),
      metaDescription: String(metaDescription || '').trim(),
      focusKeyword: String(focusKeyword || '').trim(),
      coverImage: cleanCover.value,
      coverImageAlt: String(coverImageAlt || '').trim(),
      faqs: normalizeFaqs(faqs),
      category,
      tags: normalizeTags(tags),
      readTime: estimateReadTime(content),
      author: req.user?.name || 'Kolab Admin',
      featured: Boolean(featured),
      published: Boolean(published),
    };

    if (isDbConnected()) {
      const post = await BlogPost.create(payload);
      return res.status(201).json({ post });
    }

    const post = {
      _id: `blog-${Date.now()}`,
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    memoryStore.blogs.unshift(post);
    return res.status(201).json({ post });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// PUT /api/blogs/:id — STRICTLY ADMIN ONLY
router.put('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      slug,
      excerpt,
      content,
      metaTitle,
      metaDescription,
      focusKeyword,
      coverImage,
      coverImageAlt,
      faqs,
      category,
      tags,
      featured,
      published,
    } = req.body;

    const updates = {};
    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ message: 'Article title cannot be empty.' });
      }
      updates.title = title.trim();
    }
    if (slug !== undefined) {
      const slugInput = typeof slug === 'string' ? slug.trim() : '';
      if (slugInput) {
        updates.slug = await generateUniqueSlug(slugInput, updates.title || title, id);
      } else if (updates.title) {
        updates.slug = await generateUniqueSlug('', updates.title, id);
      }
    }
    if (excerpt !== undefined) {
      if (typeof excerpt !== 'string' || !excerpt.trim()) {
        return res.status(400).json({ message: 'Article excerpt cannot be empty.' });
      }
      updates.excerpt = excerpt.trim();
    }
    if (content !== undefined) {
      if (typeof content !== 'string' || !content.trim()) {
        return res.status(400).json({ message: 'Article content cannot be empty.' });
      }
      updates.content = content.trim();
      updates.readTime = estimateReadTime(content);
    }
    if (metaTitle !== undefined) updates.metaTitle = String(metaTitle || '').trim();
    if (metaDescription !== undefined) updates.metaDescription = String(metaDescription || '').trim();
    if (focusKeyword !== undefined) updates.focusKeyword = String(focusKeyword || '').trim();
    if (coverImage !== undefined) {
      const cleanCover = sanitizeImageUrl(coverImage);
      if (!cleanCover.ok) {
        return res.status(400).json({ message: 'Cover image must be a valid http(s) URL or local path.' });
      }
      updates.coverImage = cleanCover.value;
    }
    if (coverImageAlt !== undefined) updates.coverImageAlt = String(coverImageAlt || '').trim();
    if (faqs !== undefined) updates.faqs = normalizeFaqs(faqs);
    if (category !== undefined) {
      if (!VALID_CATEGORIES.has(category)) {
        return res.status(400).json({ message: 'Please select a valid blog category.' });
      }
      updates.category = category;
    }
    if (tags !== undefined) updates.tags = normalizeTags(tags);
    if (featured !== undefined) updates.featured = Boolean(featured);
    if (published !== undefined) updates.published = Boolean(published);

    if (isDbConnected()) {
      if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Blog post not found.' });
      const post = await BlogPost.findByIdAndUpdate(id, updates, { new: true });
      if (!post) return res.status(404).json({ message: 'Blog post not found.' });
      return res.json({ post });
    }

    const idx = memoryStore.blogs.findIndex((p) => p._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Blog post not found.' });
    memoryStore.blogs[idx] = {
      ...memoryStore.blogs[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return res.json({ post: memoryStore.blogs[idx] });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// DELETE /api/blogs/:id — STRICTLY ADMIN ONLY
router.delete('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (isDbConnected()) {
      if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Blog post not found.' });
      const deleted = await BlogPost.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ message: 'Blog post not found.' });
      return res.json({ deleted: true, id });
    }

    const idx = memoryStore.blogs.findIndex((p) => p._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Blog post not found.' });
    memoryStore.blogs.splice(idx, 1);
    return res.json({ deleted: true, id });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
