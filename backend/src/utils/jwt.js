import crypto from 'node:crypto';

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

/**
 * Sign a compact HS256 JWT token using Node's built-in crypto module.
 */
export function signJwt(payload, secret, expiresInSeconds = 7200) {
  if (!secret || typeof secret !== 'string' || secret.length < 32) {
    throw new Error('JWT secret tidak valid.');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = toBase64Url(
    JSON.stringify({
      ...payload,
      iat: nowSec,
      exp: nowSec + expiresInSeconds,
    })
  );

  const signingInput = `${header}.${body}`;
  const signature = signData(signingInput, secret);
  return `${signingInput}.${signature}`;
}

/**
 * Verify an HS256 JWT token in constant time. Returns the decoded payload or null.
 */
export function verifyJwt(token, secret) {
  if (typeof token !== 'string' || typeof secret !== 'string' || secret.length < 32) {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  const [headerPart, bodyPart, signaturePart] = parts;
  if (!headerPart || !bodyPart || !signaturePart) {
    return null;
  }

  try {
    const header = JSON.parse(fromBase64Url(headerPart));
    if (!header || header.alg !== 'HS256' || header.typ !== 'JWT') {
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
    if (!payload || typeof payload !== 'object') {
      return null;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
