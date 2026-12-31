import express from 'express';
import helmet from 'helmet';
import { createCorsMiddleware } from './config/cors.js';
import {
  createGlobalLimiter,
  createContactLimiter,
  createAuthLimiter,
  createAuthUsernameLimiter,
} from './middleware/rateLimit.js';
import { createSecurityLogger, requestLogger } from './middleware/logger.js';
import { noStoreHeaders } from './middleware/cacheControl.js';
import { createRequireAdminAuth } from './middleware/auth.js';
import { notFoundHandler, createErrorHandler } from './middleware/errorHandler.js';
import { createTokenRevocationStore } from './utils/tokenRevocation.js';
import { createProjectsService } from './services/projects.service.js';
import { createContactService } from './services/contact.service.js';
import { createContentService } from './services/content.service.js';
import { createAuthService } from './services/auth.service.js';
import { createAdminService } from './services/admin.service.js';
import { createProjectsController } from './controllers/projects.controller.js';
import { createContactController } from './controllers/contact.controller.js';
import { createContentController } from './controllers/content.controller.js';
import { createAuthController } from './controllers/auth.controller.js';
import { createAdminController } from './controllers/admin.controller.js';
import { createHealthRouter } from './routes/health.routes.js';
import { createProjectsRouter } from './routes/projects.routes.js';
import { createContactRouter } from './routes/contact.routes.js';
import { createContentRouter } from './routes/content.routes.js';
import { createAuthRouter } from './routes/auth.routes.js';
import { createAdminRouter } from './routes/admin.routes.js';

export function createApp({ prismaClient, config }) {
  const app = express();
  const securityLogger = createSecurityLogger(config);
  const tokenRevocationStore = createTokenRevocationStore({ prismaClient });

  app.disable('x-powered-by');
  if (config.TRUST_PROXY > 0) {
    app.set('trust proxy', config.TRUST_PROXY);
  }

  app.use(
    helmet({
      hsts:
        config.NODE_ENV === 'production'
          ? { maxAge: 31536000, includeSubDomains: true }
          : false,
    })
  );

  app.use(requestLogger);
  app.use(createCorsMiddleware(config.corsOriginsList, securityLogger));

  app.use(
    createGlobalLimiter({
      windowMs: config.RATE_LIMIT_WINDOW_MS,
      max: config.RATE_LIMIT_MAX,
      securityLogger,
    })
  );

  const publicJsonParser = express.json({ limit: '10kb' });
  const adminJsonParser = express.json({ limit: '150kb' });

  const projectsService = createProjectsService(prismaClient);
  const contactService = createContactService(prismaClient, config);
  const contentService = createContentService(prismaClient);
  const authService = createAuthService(prismaClient, config);
  const adminService = createAdminService(prismaClient);

  const projectsController = createProjectsController(projectsService);
  const contactController = createContactController(contactService);
  const contentController = createContentController(contentService);
  const authController = createAuthController(authService, config, {
    tokenRevocationStore,
    securityLogger,
  });
  const adminController = createAdminController(adminService, contentService);

  const contactLimiter = createContactLimiter({
    windowMs: config.CONTACT_RATE_LIMIT_WINDOW_MS,
    max: config.CONTACT_RATE_LIMIT_MAX,
    securityLogger,
  });
  const authIpLimiter = createAuthLimiter({
    windowMs: config.AUTH_RATE_LIMIT_WINDOW_MS,
    max: config.AUTH_RATE_LIMIT_MAX,
    securityLogger,
  });
  const authUsernameLimiter = createAuthUsernameLimiter({
    windowMs: config.AUTH_RATE_LIMIT_WINDOW_MS,
    max: config.AUTH_RATE_LIMIT_MAX,
    securityLogger,
  });
  const requireAdminAuth = createRequireAdminAuth({
    jwtSecret: config.JWT_SECRET,
    config,
    prismaClient,
    tokenRevocationStore,
    securityLogger,
  });

  app.use('/api/health', createHealthRouter(prismaClient));
  app.use('/api/projects', createProjectsRouter(projectsController));
  app.use('/api/content', createContentRouter(contentController));
  app.use(
    '/api/contact',
    createContactRouter(contactController, contactLimiter, publicJsonParser)
  );
  app.use(
    '/api/auth',
    noStoreHeaders,
    createAuthRouter(
      authController,
      { ipLimiter: authIpLimiter, usernameLimiter: authUsernameLimiter },
      requireAdminAuth,
      publicJsonParser
    )
  );
  app.use(
    '/api/admin',
    noStoreHeaders,
    createAdminRouter(adminController, requireAdminAuth, adminJsonParser)
  );

  app.use(notFoundHandler);
  app.use(createErrorHandler(config));

  return app;
}
