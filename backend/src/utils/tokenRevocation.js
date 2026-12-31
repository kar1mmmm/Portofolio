const MAX_JTI_LENGTH = 64;
const DEFAULT_CLEANUP_INTERVAL_MS = 5 * 60 * 1000;

/**
 * Persistent (MySQL via Prisma) + in-memory cached JWT revocation store keyed by JTI.
 * Safely falls back to in-memory storage when a partial mock prismaClient omits `revokedToken`.
 */
export function createTokenRevocationStore({
  prismaClient = null,
  maxEntries = 10000,
  cleanupIntervalMs = DEFAULT_CLEANUP_INTERVAL_MS,
} = {}) {
  const revoked = new Map();
  let lastCleanupAt = 0;

  const hasDbStore = Boolean(
    prismaClient?.revokedToken &&
      typeof prismaClient.revokedToken.upsert === 'function' &&
      typeof prismaClient.revokedToken.findUnique === 'function'
  );

  function isValidJti(jti) {
    return typeof jti === 'string' && jti.length > 0 && jti.length <= MAX_JTI_LENGTH;
  }

  function purgeExpired(nowSec = Math.floor(Date.now() / 1000)) {
    for (const [jti, expSec] of revoked.entries()) {
      if (expSec <= nowSec) {
        revoked.delete(jti);
      }
    }
  }

  function cacheRevoked(jti, expSec, nowSec = Math.floor(Date.now() / 1000)) {
    if (expSec <= nowSec) {
      return;
    }
    purgeExpired(nowSec);
    while (revoked.size >= maxEntries) {
      const oldestKey = revoked.keys().next().value;
      if (oldestKey === undefined) break;
      revoked.delete(oldestKey);
    }
    revoked.set(jti, expSec);
  }

  async function purgeExpiredDb(nowMs = Date.now()) {
    if (!hasDbStore || typeof prismaClient.revokedToken.deleteMany !== 'function') {
      return 0;
    }
    const result = await prismaClient.revokedToken.deleteMany({
      where: {
        expiresAt: { lte: new Date(nowMs) },
      },
    });
    lastCleanupAt = nowMs;
    return result?.count ?? 0;
  }

  return {
    isPersistent: hasDbStore,

    async revoke(jti, expSec) {
      if (!isValidJti(jti)) {
        return false;
      }
      if (typeof expSec !== 'number' || !Number.isFinite(expSec)) {
        return false;
      }

      const nowSec = Math.floor(Date.now() / 1000);
      if (expSec <= nowSec) {
        revoked.delete(jti);
        return false;
      }

      cacheRevoked(jti, expSec, nowSec);

      if (hasDbStore) {
        const expiresAt = new Date(expSec * 1000);
        await prismaClient.revokedToken.upsert({
          where: { jti },
          update: { expiresAt },
          create: { jti, expiresAt },
        });

        const nowMs = Date.now();
        if (
          typeof prismaClient.revokedToken.deleteMany === 'function' &&
          nowMs - lastCleanupAt >= cleanupIntervalMs
        ) {
          lastCleanupAt = nowMs;
          try {
            await prismaClient.revokedToken.deleteMany({
              where: {
                expiresAt: { lte: new Date(nowMs) },
              },
            });
          } catch {
            // Non-fatal: token revocation upsert already persisted
          }
        }
      }

      return true;
    },

    async isRevoked(jti) {
      if (!isValidJti(jti)) {
        return false;
      }

      const nowSec = Math.floor(Date.now() / 1000);
      const cachedExpSec = revoked.get(jti);
      if (cachedExpSec !== undefined) {
        if (cachedExpSec > nowSec) {
          return true;
        }
        revoked.delete(jti);
      }

      if (!hasDbStore) {
        return false;
      }

      const record = await prismaClient.revokedToken.findUnique({
        where: { jti },
        select: { jti: true, expiresAt: true },
      });

      if (!record) {
        return false;
      }

      const expiresAtMs =
        record.expiresAt instanceof Date
          ? record.expiresAt.getTime()
          : new Date(record.expiresAt).getTime();

      if (!Number.isFinite(expiresAtMs) || expiresAtMs <= Date.now()) {
        return false;
      }

      cacheRevoked(jti, Math.floor(expiresAtMs / 1000), nowSec);
      return true;
    },

    size() {
      purgeExpired();
      return revoked.size;
    },

    purgeExpiredDb,
  };
}
