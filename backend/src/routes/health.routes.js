import { Router } from 'express';

export function createHealthRouter(prismaClient) {
  const router = Router();

  router.get('/', async (_req, res) => {
    let dbStatus = 'connected';
    try {
      await prismaClient.category.count();
    } catch {
      dbStatus = 'disconnected';
    }

    return res.status(200).json({
      success: true,
      data: {
        status: 'ok',
        database: dbStatus,
        timestamp: new Date().toISOString(),
      },
    });
  });

  return router;
}
