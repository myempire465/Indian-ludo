import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Chowka Bara — Indian Ludo',
        short_name: 'Chowka Bara',
        description: 'Classic Indian strategy board game',
        theme_color: '#1a0a2e',
        background_color: '#0d0618',
        display: 'standalone',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      // Absolute path — required for ESM vite configs; relative strings silently fail
      '@ludo/game-engine': fileURLToPath(
        new URL('../../packages/game-engine/src/index.ts', import.meta.url)
      ),
    },
  },
  optimizeDeps: {
    // Tell Vite not to pre-bundle the workspace TS package —
    // it's handled directly by the alias above
    exclude: ['@ludo/game-engine'],
  },
});
