import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { createApp } from './app.js';

const SHUTDOWN_TIMEOUT_MS = 10000;
const app = createApp({ prismaClient: prisma, config: env });
let isShuttingDown = false;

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

server.headersTimeout = 15000;
server.requestTimeout = 30000;
server.keepAliveTimeout = 5000;

async function shutdown(signal, exitCode = 0) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`Menerima sinyal ${signal}, menutup server dengan aman...`);

  const forceTimer = setTimeout(async () => {
    console.error('[FATAL] Batas waktu shutdown terlampaui, memutus koneksi aktif.');
    if (typeof server.closeAllConnections === 'function') {
      server.closeAllConnections();
    }
    await prisma.$disconnect().catch(() => {});
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);
  forceTimer.unref();

  if (typeof server.closeIdleConnections === 'function') {
    server.closeIdleConnections();
  }

  server.close(async () => {
    clearTimeout(forceTimer);
    await prisma.$disconnect().catch(() => {});
    process.exit(exitCode);
  });
}

process.on('SIGINT', () => shutdown('SIGINT', 0));
process.on('SIGTERM', () => shutdown('SIGTERM', 0));

process.on('unhandledRejection', (reason) => {
  console.error('[FATAL] Unhandled Promise Rejection:', reason instanceof Error ? reason.message : reason);
  shutdown('unhandledRejection', 1);
});

process.on('uncaughtException', (err) => {
  console.error('[FATAL] Uncaught Exception:', err.message);
  process.exit(1);
});
