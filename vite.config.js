import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  if (mode === 'production' && env.VITE_USE_MOCK_API === 'true') {
    throw new Error('Production builds cannot enable VITE_USE_MOCK_API.');
  }

  return {
    plugins: [react()],
    server: {
      port: 3000,
    },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.js',
      globals: true,
      exclude: ['e2e/**', 'node_modules/**'],
    },
  };
});
