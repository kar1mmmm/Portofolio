export const SESSION_COOKIE_NAME = 'fp_cms_session';

/**
 * Safely parse an HTTP Cookie header string into a key-value map.
 */
export function parseCookies(cookieHeader = '') {
  const result = {};
  if (typeof cookieHeader !== 'string' || cookieHeader.trim() === '') {
    return result;
  }

  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx <= 0) continue;
    const key = pair.slice(0, idx).trim();
    const rawVal = pair.slice(idx + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(rawVal);
    } catch {
      result[key] = rawVal;
    }
  }
  return result;
}

export function buildSessionCookie(token, { isProd = false, maxAgeSeconds = 7200 } = {}) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
  ];
  if (isProd) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export function buildClearSessionCookie({ isProd = false } = {}) {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    'Max-Age=0',
  ];
  if (isProd) {
    parts.push('Secure');
  }
  return parts.join('; ');
}
