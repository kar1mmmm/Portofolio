import net from 'node:net';
import rateLimit from 'express-rate-limit';

/**
 * Normalize IPv4/IPv6 client addresses for rate limiting.
 * Groups IPv6 clients into /64 prefixes to prevent trivial suffix rotation bypasses.
 */
export function normalizeIpForRateLimit(rawIp) {
  if (typeof rawIp !== 'string' || rawIp.trim() === '') {
    return 'unknown';
  }

  let ip = rawIp.trim();
  const zoneIdx = ip.indexOf('%');
  if (zoneIdx !== -1) {
    ip = ip.slice(0, zoneIdx);
  }

  if (net.isIPv4(ip)) {
    return `v4:${ip}`;
  }

  if (!net.isIPv6(ip)) {
    return 'unknown';
  }

  const lower = ip.toLowerCase();
  if (lower.startsWith('::ffff:')) {
    const mapped = lower.slice(7);
    if (net.isIPv4(mapped)) {
      return `v4:${mapped}`;
    }
  }

  let working = lower;
  const lastColon = working.lastIndexOf(':');
  if (lastColon !== -1 && working.slice(lastColon + 1).includes('.')) {
    const ipv4Tail = working.slice(lastColon + 1);
    if (net.isIPv4(ipv4Tail)) {
      const octets = ipv4Tail.split('.').map(Number);
      const hi = ((octets[0] << 8) | octets[1]).toString(16);
      const lo = ((octets[2] << 8) | octets[3]).toString(16);
      working = `${working.slice(0, lastColon)}:${hi}:${lo}`;
    }
  }

  const [leftRaw, rightRaw] = working.split('::');
  const left = leftRaw ? leftRaw.split(':').filter(Boolean) : [];
  const right = rightRaw ? rightRaw.split(':').filter(Boolean) : [];
  const missing = Math.max(0, 8 - (left.length + right.length));
  const fullGroups = [
    ...left,
    ...Array.from({ length: missing }, () => '0'),
    ...right,
  ]
    .slice(0, 8)
    .map((group) => group.padStart(4, '0'));

  return `v6:${fullGroups.slice(0, 4).join(':')}::/64`;
}

export function createGlobalLimiter({ windowMs, max, securityLogger = null }) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    keyGenerator: (req) => normalizeIpForRateLimit(req.ip),
    handler(req, res) {
      securityLogger?.log('RATE_LIMITED', req, { limiter: 'global' });
      res.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Terlalu banyak permintaan. Silakan coba lagi beberapa saat.',
        },
      });
    },
  });
}

export function createContactLimiter({ windowMs, max, securityLogger = null }) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    keyGenerator: (req) => normalizeIpForRateLimit(req.ip),
    handler(req, res) {
      securityLogger?.log('RATE_LIMITED', req, { limiter: 'contact' });
      res.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Batas pengiriman pesan tercapai (maksimal 5 pesan per jam). Silakan coba lagi nanti.',
        },
      });
    },
  });
}

export function createAuthLimiter({ windowMs, max, securityLogger = null }) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    keyGenerator: (req) => normalizeIpForRateLimit(req.ip),
    handler(req, res) {
      securityLogger?.log('RATE_LIMITED', req, { limiter: 'auth_ip' });
      res.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Terlalu banyak percobaan login. Silakan coba lagi nanti.',
        },
      });
    },
  });
}

export function createAuthUsernameLimiter({ windowMs, max, securityLogger = null }) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    keyGenerator: (req) => {
      const rawUsername = req.validated?.body?.username ?? req.body?.username;
      if (typeof rawUsername === 'string' && rawUsername.trim().length > 0) {
        return `user:${rawUsername.trim().toLowerCase()}`;
      }
      return `ip:${normalizeIpForRateLimit(req.ip)}`;
    },
    handler(req, res) {
      const rawUsername = req.validated?.body?.username ?? req.body?.username;
      securityLogger?.log('RATE_LIMITED', req, {
        limiter: 'auth_username',
        username: typeof rawUsername === 'string' ? rawUsername.trim().toLowerCase() : undefined,
      });
      res.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Terlalu banyak percobaan login. Silakan coba lagi nanti.',
        },
      });
    },
  });
}
