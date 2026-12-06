import { useEffect } from 'react';

function upsertMeta(selector, attributes) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  Object.entries(attributes).forEach(([key, value]) => {
    el.setAttribute(key, value);
  });
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Sets complete page-level SEO tags (title, description, keywords, robots,
 * canonical URL, Open Graph website/article metadata, Twitter Card,
 * and Schema.org JSON-LD structured data).
 */
export function usePageSEO({
  title,
  description,
  keywords = '',
  path = '/',
  type = 'website',
  image = '/favicon.png',
  robots = 'index, follow',
  publishedTime = '',
  modifiedTime = '',
  author = '',
  section = '',
  tags = [],
  structuredData = null,
}) {
  useEffect(() => {
    const previousTitle = document.title;
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${path}`;
    const absoluteImage = image?.startsWith('http') ? image : `${origin}${image || '/favicon.png'}`;

    if (title) document.title = title;
    if (description) {
      upsertMeta('meta[name="description"]', { name: 'description', content: description });
    }
    if (keywords) {
      upsertMeta('meta[name="keywords"]', { name: 'keywords', content: keywords });
    }
    upsertMeta('meta[name="robots"]', { name: 'robots', content: robots });

    upsertLink('canonical', canonicalUrl);

    // Open Graph
    if (title) upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title });
    if (description) {
      upsertMeta('meta[property="og:description"]', { property: 'og:description', content: description });
    }
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: type });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl });
    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: 'Kolab Engineer' });
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: absoluteImage });

    // Article-specific Open Graph metadata (always clean up stale tags first)
    const articleSelectors = [
      'meta[property="article:published_time"]',
      'meta[property="article:modified_time"]',
      'meta[property="article:author"]',
      'meta[property="article:section"]',
      'meta[property="article:tag"]',
    ];
    const clearArticleMeta = () => {
      articleSelectors.forEach((sel) => {
        document.head.querySelectorAll(sel).forEach((node) => node.remove());
      });
    };
    clearArticleMeta();

    if (type === 'article') {
      if (publishedTime) {
        upsertMeta('meta[property="article:published_time"]', {
          property: 'article:published_time',
          content: publishedTime,
        });
      }
      if (modifiedTime || publishedTime) {
        upsertMeta('meta[property="article:modified_time"]', {
          property: 'article:modified_time',
          content: modifiedTime || publishedTime,
        });
      }
      if (author) {
        upsertMeta('meta[property="article:author"]', { property: 'article:author', content: author });
      }
      if (section) {
        upsertMeta('meta[property="article:section"]', { property: 'article:section', content: section });
      }
      (tags || []).forEach((tag) => {
        const meta = document.createElement('meta');
        meta.setAttribute('property', 'article:tag');
        meta.setAttribute('content', tag);
        document.head.appendChild(meta);
      });
    }

    // Twitter Card
    upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
    if (title) upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title });
    if (description) {
      upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description });
    }
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: absoluteImage });

    // JSON-LD Structured Data
    const scriptId = 'kolab-page-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    let scriptEl = null;
    if (structuredData) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      scriptEl.text = JSON.stringify(structuredData);
      document.head.appendChild(scriptEl);
    }

    return () => {
      document.title = previousTitle;
      clearArticleMeta();
      if (scriptEl) scriptEl.remove();
    };
  }, [
    title,
    description,
    keywords,
    path,
    type,
    image,
    robots,
    publishedTime,
    modifiedTime,
    author,
    section,
    tags,
    structuredData,
  ]);
}
