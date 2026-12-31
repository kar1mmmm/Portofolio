export const SESSION_COOKIE_NAME = 'fp_cms_session';
export const HOST_SESSION_COOKIE_NAME = '__Host-fp_cms_session';
const MAX_COOKIE_HEADER_LENGTH = 8192;
const FORBIDDEN_COOKIE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function isSecureRequest(req, config = {}) {
  return config?.NODE_ENV === 'production' || Boolean(req?.secure);
}

export function getSessionCookieName({ isSecure = false } = {}) {
  return isSecure ? HOST_SESSION_COOKIE_NAME : SESSION_COOKIE_NAME;
}

/**
 * Safely parse an HTTP Cookie header string into a null-prototype key-value map.
 * Rejects prototype-pollution keys and preserves the first occurrence of duplicate cookies.
 */
export function parseCookies(cookieHeader = '') {
  const result = Object.create(null);
  if (
    typeof cookieHeader !== 'string' ||
    cookieHeader.trim() === '' ||
    cookieHeader.length > MAX_COOKIE_HEADER_LENGTH
  ) {
    return result;
  }

  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx <= 0) continue;
    const key = pair.slice(0, idx).trim();
    const rawVal = pair.slice(idx + 1).trim();
    if (!key || FORBIDDEN_COOKIE_KEYS.has(key) || Object.hasOwn(result, key)) {
      continue;
    }
    try {
      result[key] = decodeURIComponent(rawVal);
    } catch {
      result[key] = rawVal;
    }
  }
  return result;
}

export function buildSessionCookie(
  token,
  { isSecure = false, isProd = false, maxAgeSeconds = 7200 } = {}
) {
  const secure = Boolean(isSecure || isProd);
  const cookieName = getSessionCookieName({ isSecure: secure });
  const parts = [
    `${cookieName}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
  ];
  if (secure) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export function buildClearSessionCookie({ isSecure = false, isProd = false } = {}) {
  const secure = Boolean(isSecure || isProd);
  const cookieName = getSessionCookieName({ isSecure: secure });
  const parts = [
    `${cookieName}=`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    'Max-Age=0',
  ];
  if (secure) {
    parts.push('Secure');
  }
  return parts.join('; ');
}
