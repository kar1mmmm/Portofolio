import crypto from 'node:crypto';
import { AppError } from '../utils/errors.js';
import { verifyPassword } from '../utils/password.js';
import { signJwt } from '../utils/jwt.js';

const DUMMY_SCRYPT_HASH = `scrypt$16384$8$1$${'0'.repeat(32)}$${'0'.repeat(128)}`;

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
