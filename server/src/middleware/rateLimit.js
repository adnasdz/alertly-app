// Simple in-memory limiter. Successful requests are not counted when failuresOnly is set.
function rateLimit({ windowMs, max, message, getKey = (req) => req.ip, failuresOnly = false }) {
  const attempts = new Map();

  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of attempts) {
      if (entry.resetAt <= now) attempts.delete(key);
    }
  }, windowMs).unref();

  return (req, res, next) => {
    const key = getKey(req);
    const now = Date.now();
    let entry = attempts.get(key);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      attempts.set(key, entry);
    }

    if (entry.count >= max) {
      res.set('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
      return res.status(429).json({ error: message });
    }

    entry.count += 1;

    if (failuresOnly) {
      res.on('finish', () => {
        if (res.statusCode < 400) entry.count -= 1;
      });
    }

    next();
  };
}

module.exports = rateLimit;
