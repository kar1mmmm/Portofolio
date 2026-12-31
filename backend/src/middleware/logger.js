export function sanitizeLogValue(value, maxLen = 120) {
  return String(value ?? '')
    .replace(/[\r\n\t\x00-\x1f\x7f]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function maskEmail(email = '') {
  const [local, domain] = String(email).split('@');
  if (!local || !domain) return '***';
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

export function requestLogger(req, res, next) {
  if (process.env.NODE_ENV === 'test') {
    return next();
  }

  const start = Date.now();
  res.on('finish', () => {
    const durationMs = Date.now() - start;
    const safePath = sanitizeLogValue(String(req.originalUrl || req.url || '').split('?')[0], 200);
    // Hanya catat metadata request aman — dilarang mencatat body, token, atau isi pesan
    console.log(
      `[${new Date().toISOString()}] ${sanitizeLogValue(req.method, 12)} ${safePath} ${res.statusCode} ${durationMs}ms`
    );
  });
  return next();
}

const SENSITIVE_DETAIL_KEYS = new Set([
  'password',
  'passwordHash',
  'token',
  'jwt',
  'csrf',
  'csrfToken',
  'cookie',
  'authorization',
  'email',
  'message',
  'phone',
]);

/**
 * Create a structured security audit logger that never prints secrets, tokens, cookies, or PII.
 */
export function createSecurityLogger(config = {}) {
  return {
    log(event, req, details = {}) {
      const sanitizedDetails = {};
      if (details && typeof details === 'object') {
        for (const [key, val] of Object.entries(details)) {
          if (SENSITIVE_DETAIL_KEYS.has(key) || val === undefined || val === null) {
            continue;
          }
          sanitizedDetails[key] =
            typeof val === 'string' ? sanitizeLogValue(val, 120) : val;
        }
      }

      const entry = {
        type: 'SECURITY_EVENT',
        timestamp: new Date().toISOString(),
        event: sanitizeLogValue(event, 60),
        method: sanitizeLogValue(req?.method || '-', 12),
        path: sanitizeLogValue(String(req?.originalUrl || req?.url || '-').split('?')[0], 200),
        ip: sanitizeLogValue(req?.ip || '-', 64),
        ...sanitizedDetails,
      };

      if (typeof config?.onSecurityEvent === 'function') {
        config.onSecurityEvent(entry);
      }

      const shouldConsoleLog =
        process.env.NODE_ENV !== 'test' && config?.NODE_ENV !== 'test';
      if (shouldConsoleLog) {
        console.warn(JSON.stringify(entry));
      }

      return entry;
    },
  };
}
