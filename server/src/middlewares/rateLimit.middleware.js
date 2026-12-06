/**
 * Lightweight in-memory sliding-window rate limiter per authenticated user or IP.
 */
export function createRateLimiter({
  windowMs = 10 * 60 * 1000,
  max = 15,
  message = "Too many CV parse requests. Please wait a few minutes and try again.",
} = {}) {
  const hits = new Map();

  return (req, res, next) => {
    const key = String(req.user?.id || req.ip || "anon");
    const now = Date.now();
    const recent = (hits.get(key) || []).filter((ts) => now - ts < windowMs);

    if (recent.length >= max) {
      return res.status(429).json({
        message,
        error: {
          code: "RATE_LIMIT_EXCEEDED",
          message,
        },
      });
    }

    recent.push(now);
    hits.set(key, recent);

    // Opportunistic cleanup so memory stays bounded
    if (hits.size > 1000) {
      for (const [k, list] of hits.entries()) {
        if (!list.some((ts) => now - ts < windowMs)) hits.delete(k);
      }
    }

    return next();
  };
}
