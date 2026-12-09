import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import path from 'node:path';

const target = process.env.BUILD_TARGET || 'game';
const isPrintables = target === 'printables';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    viteSingleFile({ removeViteModuleLoader: true }),
  ],
  server: {
    allowedHosts: ['.googlers.com'],
  },
  preview: {
    allowedHosts: ['.googlers.com'],
  },
  build: {
    outDir: isPrintables ? 'dist-printables' : 'dist-game',
    emptyOutDir: true,
    assetsInlineLimit: 100000000,
    cssCodeSplit: false,
    rollupOptions: {
      input: path.resolve(__dirname, isPrintables ? 'printables.html' : 'index.html'),
    },
  },
});
