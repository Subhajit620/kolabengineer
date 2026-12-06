const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Recursively strips MongoDB query operators ($gt, $ne, $where, etc.),
 * dotted keys, and prototype-pollution keys from incoming objects.
 */
function sanitizeObject(value, depth = 0) {
  if (depth > 12 || value === null || typeof value !== 'object') return value;

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeObject(item, depth + 1));
  }

  const clean = {};
  for (const [key, val] of Object.entries(value)) {
    if (FORBIDDEN_KEYS.has(key) || key.startsWith('$') || key.includes('.')) {
      continue;
    }
    clean[key] = sanitizeObject(val, depth + 1);
  }
  return clean;
}

export function sanitizeMongoInput(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    const cleanedQuery = sanitizeObject(req.query);
    for (const key of Object.keys(req.query)) {
      if (!(key in cleanedQuery)) delete req.query[key];
      else req.query[key] = cleanedQuery[key];
    }
  }
  if (req.params && typeof req.params === 'object') {
    for (const key of Object.keys(req.params)) {
      if (typeof req.params[key] === 'string') {
        req.params[key] = req.params[key].replace(/\0/g, '');
      }
    }
  }
  next();
}

/**
 * Helmet-grade defensive HTTP security headers.
 */
export function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  // Enable HSTS when served over HTTPS or in production behind TLS proxy
  if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
}

/**
 * Prevents uploaded files from ever executing scripts or sniffing as HTML.
 */
export function uploadStaticHeaders(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self'; sandbox");
  res.setHeader('Cache-Control', 'public, max-age=2592000, immutable');
  next();
}

/**
 * Global error handler that avoids leaking internal stack traces to clients.
 */
export function safeErrorHandler(err, _req, res, _next) {
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request payload is too large.' });
  }
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON payload.' });
  }
  console.error('[Security] Unhandled server error:', err?.message || err);
  return res.status(500).json({ message: 'Internal server error.' });
}
