import crypto from 'node:crypto';
import { AppError } from '../utils/errors.js';
import { DUMMY_SCRYPT_HASH, verifyPassword } from '../utils/password.js';
import { computePasswordFingerprint, signJwt } from '../utils/jwt.js';

export function createAuthService(prismaClient, config) {
  return {
    async login({ username, password }) {
      const user = await prismaClient.adminUser.findUnique({
        where: { username },
        select: {
          id: true,
          username: true,
          displayName: true,
          passwordHash: true,
        },
      });

      const hashToCheck = user ? user.passwordHash : DUMMY_SCRYPT_HASH;
      const isValid = await verifyPassword(password, hashToCheck);

      if (!user || !isValid) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Username atau password tidak valid.');
      }

      const csrfToken = crypto.randomBytes(24).toString('hex');
      const token = signJwt(
        {
          sub: user.id,
          username: user.username,
          displayName: user.displayName,
          csrf: csrfToken,
          pwh: computePasswordFingerprint(user.passwordHash, config.JWT_SECRET),
        },
        config.JWT_SECRET,
        config.SESSION_TTL_SECONDS
      );

      return {
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
        },
        token,
        csrfToken,
      };
    },
  };
}
