import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// One HTML file per URL, so each language and page has its own
// title, description and canonical link for search engines.
const page = (path: string) => resolve(import.meta.dirname, path);

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5180 },
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        en: page('index.html'),
        id: page('id/index.html'),
        privacy: page('privacy.html'),
        terms: page('terms.html'),
        notFound: page('404.html'),
        admin: page('admin.html'),
      },
    },
  },
});
