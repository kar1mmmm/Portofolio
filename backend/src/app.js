import express from 'express';
import helmet from 'helmet';
import { createCorsMiddleware } from './config/cors.js';
import { createGlobalLimiter, createContactLimiter, createAuthLimiter } from './middleware/rateLimit.js';
import { requestLogger } from './middleware/logger.js';
import { createRequireAdminAuth } from './middleware/auth.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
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

  app.use(createCorsMiddleware(config.corsOriginsList));
  app.use(requestLogger);

  app.use(
    createGlobalLimiter({
      windowMs: config.RATE_LIMIT_WINDOW_MS,
      max: config.RATE_LIMIT_MAX,
    })
  );

  const publicJsonParser = express.json({ limit: '10kb' });
  const adminJsonParser = express.json({ limit: '150kb' });

  const projectsService = createProjectsService(prismaClient);
  const contactService = createContactService(prismaClient);
  const contentService = createContentService(prismaClient);
  const authService = createAuthService(prismaClient, config);
  const adminService = createAdminService(prismaClient);

  const projectsController = createProjectsController(projectsService);
  const contactController = createContactController(contactService);
  const contentController = createContentController(contentService);
  const authController = createAuthController(authService, config);
  const adminController = createAdminController(adminService, contentService);

  const contactLimiter = createContactLimiter({
    windowMs: config.CONTACT_RATE_LIMIT_WINDOW_MS,
    max: config.CONTACT_RATE_LIMIT_MAX,
  });
  const authLimiter = createAuthLimiter({
    windowMs: config.AUTH_RATE_LIMIT_WINDOW_MS,
    max: config.AUTH_RATE_LIMIT_MAX,
  });
  const requireAdminAuth = createRequireAdminAuth(config.JWT_SECRET);

  app.use('/api/health', createHealthRouter(prismaClient));
  app.use('/api/projects', createProjectsRouter(projectsController));
  app.use('/api/content', createContentRouter(contentController));
  app.use('/api/contact', publicJsonParser, createContactRouter(contactController, contactLimiter));
  app.use('/api/auth', publicJsonParser, createAuthRouter(authController, authLimiter, requireAdminAuth));
  app.use('/api/admin', adminJsonParser, createAdminRouter(adminController, requireAdminAuth));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
