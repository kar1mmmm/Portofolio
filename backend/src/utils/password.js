import crypto from 'node:crypto';

export const SCRYPT_N = 32768;
export const SCRYPT_R = 8;
export const SCRYPT_P = 1;
const KEY_LENGTH = 64;
const SALT_BYTES = 16;
export const MIN_ADMIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;
const MAX_SCRYPT_MEMORY = 128 * 1024 * 1024;
const ADMIN_USERNAME_REGEX = /^[a-zA-Z0-9._-]+$/;

export const DUMMY_SCRYPT_HASH = `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${'0'.repeat(SALT_BYTES * 2)}$${'0'.repeat(KEY_LENGTH * 2)}`;

function scryptAsync(password, salt, keylen, options) {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, keylen, options, (err, derivedKey) => {
      if (err) return reject(err);
      return resolve(derivedKey);
    });
  });
}

function isValidHex(str) {
  return typeof str === 'string' && str.length > 0 && str.length % 2 === 0 && /^[0-9a-f]+$/i.test(str);
}

function isPowerOfTwo(n) {
  return Number.isInteger(n) && n > 0 && (n & (n - 1)) === 0;
}

/**
 * Validate admin username and password bounds consistently across CLI & seed scripts.
 */
export function validateAdminCredentials({ username, password }) {
  if (typeof username !== 'string' || username.length < 2 || username.length > 60) {
    throw new Error('Username admin harus 2-60 karakter.');
  }
  if (!ADMIN_USERNAME_REGEX.test(username)) {
    throw new Error(
      'Username admin hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.'
    );
  }
  if (
    typeof password !== 'string' ||
    password.length < MIN_ADMIN_PASSWORD_LENGTH ||
    password.length > MAX_PASSWORD_LENGTH
  ) {
    throw new Error(
      `Password admin harus ${MIN_ADMIN_PASSWORD_LENGTH}-${MAX_PASSWORD_LENGTH} karakter.`
    );
  }
}

/**
 * Hash a plaintext password using scrypt with a random 16-byte salt.
 * Format: scrypt$N$r$p$saltHex$hashHex
 */
export async function hashPassword(plain) {
  if (typeof plain !== 'string' || plain.length === 0 || plain.length > MAX_PASSWORD_LENGTH) {
    throw new Error(`Password wajib berupa string 1-${MAX_PASSWORD_LENGTH} karakter.`);
  }
  const salt = crypto.randomBytes(SALT_BYTES);
  const derived = await scryptAsync(plain, salt, KEY_LENGTH, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: MAX_SCRYPT_MEMORY,
  });

  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString('hex')}$${derived.toString('hex')}`;
}

/**
 * Verify a plaintext password against a stored scrypt hash in constant time.
 * Remains backward-compatible with stored N/r/p parameters within safe bounds.
 */
export async function verifyPassword(plain, storedHash) {
  if (
    typeof plain !== 'string' ||
    plain.length === 0 ||
    plain.length > MAX_PASSWORD_LENGTH ||
    typeof storedHash !== 'string'
  ) {
    return false;
  }

  try {
    const parts = storedHash.split('$');
    if (parts.length !== 6 || parts[0] !== 'scrypt') {
      return false;
    }

    const N = Number(parts[1]);
    const r = Number(parts[2]);
    const p = Number(parts[3]);
    const saltHex = parts[4];
    const hashHex = parts[5];

    if (
      !isPowerOfTwo(N) ||
      N < 1024 ||
      N > 1048576 ||
      !Number.isInteger(r) ||
      r < 1 ||
      r > 64 ||
      !Number.isInteger(p) ||
      p < 1 ||
      p > 16 ||
      128 * N * r > MAX_SCRYPT_MEMORY ||
      !isValidHex(saltHex) ||
      !isValidHex(hashHex)
    ) {
      return false;
    }

    const salt = Buffer.from(saltHex, 'hex');
    const expected = Buffer.from(hashHex, 'hex');
    if (expected.length < 16 || expected.length > 128) {
      return false;
    }

    const derived = await scryptAsync(plain, salt, expected.length, {
      N,
      r,
      p,
      maxmem: MAX_SCRYPT_MEMORY,
    });

    if (derived.length !== expected.length) {
      return false;
    }

    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
