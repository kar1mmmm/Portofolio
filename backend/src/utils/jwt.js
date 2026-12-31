import crypto from 'node:crypto';

export const DEFAULT_JWT_ISSUER = 'finalporto-api';
export const DEFAULT_JWT_AUDIENCE = 'finalporto-admin';
const MAX_TOKEN_LENGTH = 4096;
const BASE64URL_REGEX = /^[A-Za-z0-9_-]+$/;

function toBase64Url(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64url');
}

function fromBase64Url(str) {
  return Buffer.from(str, 'base64url').toString('utf8');
}

function signData(signingInput, secret) {
  return crypto.createHmac('sha256', secret).update(signingInput).digest('base64url');
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Derive a domain-separated HMAC fingerprint of an admin's passwordHash so
 * password changes immediately invalidate previously issued JWT sessions.
 */
export function computePasswordFingerprint(passwordHash, secret) {
  if (typeof passwordHash !== 'string' || passwordHash.length === 0) {
    throw new Error('Password hash tidak valid.');
  }
  if (typeof secret !== 'string' || secret.length < 32) {
    throw new Error('JWT secret tidak valid.');
  }
  return crypto
    .createHmac('sha256', secret)
    .update(`pwh-v1:${passwordHash}`)
    .digest('base64url');
}

/**
 * Sign a compact HS256 JWT token using Node's built-in crypto module.
 */
export function signJwt(payload, secret, expiresInSeconds = 7200, options = {}) {
  if (!secret || typeof secret !== 'string' || secret.length < 32) {
    throw new Error('JWT secret tidak valid.');
  }
  if (!Number.isFinite(expiresInSeconds) || expiresInSeconds <= 0) {
    throw new Error('Masa berlaku JWT tidak valid.');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const issuer = options.issuer ?? DEFAULT_JWT_ISSUER;
  const audience = options.audience ?? DEFAULT_JWT_AUDIENCE;
  const jti =
    typeof payload?.jti === 'string' && payload.jti.length >= 8 && payload.jti.length <= 64
      ? payload.jti
      : crypto.randomUUID();

  const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = toBase64Url(
    JSON.stringify({
      ...payload,
      jti,
      iss: issuer,
      aud: audience,
      iat: nowSec,
      nbf: nowSec,
      exp: nowSec + Math.floor(expiresInSeconds),
    })
  );

  const signingInput = `${header}.${body}`;
  const signature = signData(signingInput, secret);
  return `${signingInput}.${signature}`;
}

/**
 * Verify an HS256 JWT token in constant time. Returns the decoded payload or null.
 */
export function verifyJwt(token, secret, options = {}) {
  if (
    typeof token !== 'string' ||
    token.length === 0 ||
    token.length > MAX_TOKEN_LENGTH ||
    typeof secret !== 'string' ||
    secret.length < 32
  ) {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  const [headerPart, bodyPart, signaturePart] = parts;
  if (
    !headerPart ||
    !bodyPart ||
    !signaturePart ||
    !BASE64URL_REGEX.test(headerPart) ||
    !BASE64URL_REGEX.test(bodyPart) ||
    !BASE64URL_REGEX.test(signaturePart)
  ) {
    return null;
  }

  try {
    const header = JSON.parse(fromBase64Url(headerPart));
    if (
      !isPlainObject(header) ||
      header.alg !== 'HS256' ||
      header.typ !== 'JWT' ||
      header.crit !== undefined
    ) {
      return null;
    }

    const expectedSig = signData(`${headerPart}.${bodyPart}`, secret);
    const actualBuf = Buffer.from(signaturePart, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');

    if (actualBuf.length !== expectedBuf.length) {
      return null;
    }
    if (!crypto.timingSafeEqual(actualBuf, expectedBuf)) {
      return null;
    }

    const payload = JSON.parse(fromBase64Url(bodyPart));
    if (!isPlainObject(payload)) {
      return null;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const expectedIssuer = options.issuer ?? DEFAULT_JWT_ISSUER;
    const expectedAudience = options.audience ?? DEFAULT_JWT_AUDIENCE;

    if (
      typeof payload.exp !== 'number' ||
      !Number.isFinite(payload.exp) ||
      payload.exp <= nowSec
    ) {
      return null;
    }
    if (
      typeof payload.nbf !== 'number' ||
      !Number.isFinite(payload.nbf) ||
      payload.nbf > nowSec
    ) {
      return null;
    }
    if (
      typeof payload.iat !== 'number' ||
      !Number.isFinite(payload.iat) ||
      payload.iat > nowSec + 5
    ) {
      return null;
    }
    if (payload.iss !== expectedIssuer || payload.aud !== expectedAudience) {
      return null;
    }
    if (
      typeof payload.jti !== 'string' ||
      payload.jti.length < 8 ||
      payload.jti.length > 64
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
