import {
  buildClearSessionCookie,
  buildSessionCookie,
  isSecureRequest,
} from '../utils/cookies.js';
import { AppError } from '../utils/errors.js';

export function createAuthController(
  authService,
  config,
  { tokenRevocationStore = null, securityLogger = null } = {}
) {
  return {
    async login(req, res) {
      let loginResult;
      try {
        loginResult = await authService.login(req.validated.body);
      } catch (err) {
        if (err instanceof AppError && err.code === 'INVALID_CREDENTIALS') {
          securityLogger?.log('AUTH_LOGIN_FAILED', req, {
            username: req.validated?.body?.username,
          });
        }
        throw err;
      }

      const { user, token, csrfToken } = loginResult;
      const secure = isSecureRequest(req, config);

      res.setHeader(
        'Set-Cookie',
        buildSessionCookie(token, {
          isSecure: secure,
          maxAgeSeconds: config.SESSION_TTL_SECONDS,
        })
      );

      securityLogger?.log('AUTH_LOGIN_SUCCESS', req, {
        username: user.username,
      });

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
      if (tokenRevocationStore && req.admin?.jti && req.admin?.exp) {
        await tokenRevocationStore.revoke(req.admin.jti, req.admin.exp);
      }

      const secure = isSecureRequest(req, config);
      res.setHeader('Set-Cookie', buildClearSessionCookie({ isSecure: secure }));

      securityLogger?.log('AUTH_LOGOUT', req, {
        username: req.admin?.username,
      });

      return res.status(200).json({
        success: true,
        data: {
          loggedOut: true,
        },
      });
    },
  };
}
