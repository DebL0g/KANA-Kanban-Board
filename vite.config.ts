import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// BASE_PATH is set by the GitHub Pages workflow ("/KANA-Kanban-Board/"); local builds use "/".
const base = process.env.BASE_PATH ?? '/';
// Tauri sets TAURI_ENV_PLATFORM while building the desktop app, which needs no service worker.
const isDesktopBuild = Boolean(process.env.TAURI_ENV_PLATFORM);

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    !isDesktopBuild &&
      VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'KANA — Kanban Board',
        short_name: 'KANA',
        description: 'A cozy pixel-art Kanban board. Finish tasks, light the town.',
        start_url: base,
        scope: base,
        display: 'standalone',
        display_override: ['window-controls-overlay', 'standalone'],
        background_color: '#0e0f1c',
        theme_color: '#0e0f1c',
        categories: ['productivity'],
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Cache the app shell, fonts and all artwork so the installed app works offline.
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
    }),
  ],
});
