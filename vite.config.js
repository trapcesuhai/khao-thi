import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const api = env.VITE_API_URL || '(chưa đặt VITE_API_URL)';
  const local = /localhost|127\.0\.0\.1/.test(api);
  console.log(`[khao-thi] ${mode} → ${local ? 'LOCAL' : 'PRO'} ${api}`);
  return {
    plugins: [vue()],
    base: '/',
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
  };
});
