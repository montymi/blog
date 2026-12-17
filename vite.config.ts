/// <reference types="vitest" />
import * as path from 'path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import vercel from 'vite-plugin-vercel';

import { MOVED } from './src/moved';
import { redirects } from './vercel.json';
import devApiPlugin from './vite-dev-api-plugin';
import { publicationPages, publicationPlugin } from './build/publication';

// https://vitejs.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    root: path.resolve(__dirname, './src'),
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          markdown: ['react-markdown', 'rehype-raw'],
        },
      },
    },
  },
  vercel: {
    // The Build Output API routes take precedence over vercel.json on deploy.
    redirects: [
      ...redirects,
      ...Object.entries(MOVED).map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
      })),
    ],
    // Keep crawler metadata when opening a deep link. Unknown paths still reach React's 404.
    rewrites: [
      ...publicationPages
        .filter((page) => page.path !== '/')
        .map((page) => ({
          source: page.path,
          destination: `${page.path}.html`,
        })),
      { source: '/((?!api/).*)', destination: '/index.html', enforce: 'post' },
    ],
  },
  plugins: [react(), publicationPlugin(), vercel(), devApiPlugin()],
});
