const buckets = new Map();

/**
 * Lightweight sliding-window IP rate limiter (no external dependency).
 */
export function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 8, message = 'Too many requests. Please try again later.' } = {}) {
  return (req, res, next) => {
    const ip =
      (req.headers['x-forwarded-for'] ? String(req.headers['x-forwarded-for']).split(',')[0].trim() : '') ||
      req.ip ||
      req.socket?.remoteAddress ||
      'unknown';

    const now = Date.now();
    const cutoff = now - windowMs;
    const timestamps = (buckets.get(ip) || []).filter((ts) => ts > cutoff);

    if (timestamps.length >= max) {
      return res.status(429).json({ message });
    }

    timestamps.push(now);
    buckets.set(ip, timestamps);

    // Opportunistic cleanup so memory stays bounded
    if (buckets.size > 1000) {
      for (const [key, list] of buckets.entries()) {
        if (!list.some((ts) => ts > cutoff)) buckets.delete(key);
      }
    }

    return next();
  };
}
