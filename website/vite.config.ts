import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// https://vitejs.dev/config/
// The build goes to dist/, which .github/workflows/deploy-website.yml publishes to GitHub Pages.
export default defineConfig({
  base: '/',
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  build: {
    rollupOptions: {
      // The homepage, and the enquiry form at /enquire/ (shares src/enquiry.ts with it).
      input: {
        main: resolve(__dirname, 'index.html'),
        enquire: resolve(__dirname, 'enquire/index.html'),
      },
    },
  },
});
