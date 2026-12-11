import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  base: '/kaizen/kaizen-vue/',
  server: {
    host: 'localhost',
    port: 5174,
    strictPort: true,
  },
  build: {
    target: ['es2015', 'chrome80', 'safari13'],
    cssCodeSplit: true,
    emptyOutDir: true,
  },
});
