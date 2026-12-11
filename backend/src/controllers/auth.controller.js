import { buildClearSessionCookie, buildSessionCookie } from '../utils/cookies.js';

function isSecureRequest(req) {
  const protoHeader = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  return Boolean(req.secure || protoHeader === 'https');
}

export function createAuthController(authService, config) {
  return {
    async login(req, res) {
      const { user, token, csrfToken } = await authService.login(req.validated.body);

      res.setHeader(
        'Set-Cookie',
        buildSessionCookie(token, {
          isProd: isSecureRequest(req),
          maxAgeSeconds: config.SESSION_TTL_SECONDS,
        })
      );

      if (process.env.NODE_ENV !== 'test') {
        console.log(`[AUTH] Admin login berhasil: ${user.username}`);
      }

      return res.status(200).json({
        success: true,
        data: {
          user,
          csrfToken,
        },
      });
    },

    async me(req, res) {
      return res.status(200).json({
        success: true,
        data: {
          user: {
            id: req.admin.id,
            username: req.admin.username,
            displayName: req.admin.displayName,
          },
          csrfToken: req.admin.csrf,
        },
      });
    },

    async logout(req, res) {
      res.setHeader('Set-Cookie', buildClearSessionCookie({ isProd: isSecureRequest(req) }));
      return res.status(200).json({
        success: true,
        data: {
          loggedOut: true,
        },
      });
    },
  };
}
