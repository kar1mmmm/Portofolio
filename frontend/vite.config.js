import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(rootDir, 'index.html'),
        about: resolve(rootDir, 'about.html'),
        portofolio: resolve(rootDir, 'portofolio.html'),
        report: resolve(rootDir, 'report.html'),
        kontak: resolve(rootDir, 'kontak.html'),
        admin: resolve(rootDir, 'admin.html'),
      },
    },
  },
});
