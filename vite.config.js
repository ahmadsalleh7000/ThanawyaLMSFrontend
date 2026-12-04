import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  if (mode === 'production') {
    if (env.VITE_USE_MOCK_API === 'true') {
      throw new Error('Production builds cannot enable VITE_USE_MOCK_API.');
    }

    if (!env.VITE_API_URL) {
      throw new Error('Production builds require VITE_API_URL.');
    }

    const apiUrl = new globalThis.URL(env.VITE_API_URL);
    if (apiUrl.protocol !== 'https:') {
      throw new Error('Production VITE_API_URL must use HTTPS.');
    }
  }

  return {
    plugins: [react()],
    server: {
      port: 3000,
      // Dev only: with VITE_API_URL=/api the browser talks to one origin whatever host the page
      // is opened on (localhost, 127.0.0.1, a LAN IP), so cookie sign-in works. A page on
      // 127.0.0.1:3000 calling localhost:8000 is cross-site and the session cookie is dropped.
      proxy: {
        '/api': 'http://localhost:8000',
        '/sanctum': 'http://localhost:8000',
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.js',
      globals: true,
      exclude: ['e2e/**', 'node_modules/**'],
    },
  };
});
