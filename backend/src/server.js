import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { createApp } from './app.js';

const app = createApp({ prismaClient: prisma, config: env });

const server = app.listen(env.PORT, async (err) => {
  if (err) {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `[FATAL] Port ${env.PORT} sedang digunakan (kemungkinan server backend sudah berjalan di terminal/proses lain).`
      );
    } else {
      console.error('[FATAL] Gagal menjalankan server HTTP:', err.message);
    }
    await prisma.$disconnect().catch(() => {});
    process.exit(1);
  }
  console.log(`Server API portofolio berjalan di http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

async function shutdown(signal) {
  console.log(`Menerima sinyal ${signal}, menutup server dengan aman...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  console.error('[FATAL] Unhandled Promise Rejection:', reason instanceof Error ? reason.message : reason);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(1);
  });
});

process.on('uncaughtException', (err) => {
  console.error('[FATAL] Uncaught Exception:', err.message);
  process.exit(1);
});
