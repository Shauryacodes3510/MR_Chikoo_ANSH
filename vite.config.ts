import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig, loadEnv, type Plugin} from 'vite';

/** /volunteers is its own small page (volunteer/index.html), not part of the student app. */
function volunteerPage(): Plugin {
  const use = (server: { middlewares: { use: (fn: (req: any, res: any, next: () => void) => void) => void } }) => {
    server.middlewares.use((req, _res, next) => {
      const [pathname, query] = (req.url || '').split('?');
      if (/^\/volunteers(\/[^.]*)?$/.test(pathname)) req.url = '/volunteer/index.html' + (query ? `?${query}` : '');
      next();
    });
  };
  return { name: 'volunteer-page', configureServer: use, configurePreviewServer: use };
}


export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss(), volunteerPage()],
    // Production only: strip console.log/info/debug/trace calls and `debugger`
    // statements during minification (console.error/warn are kept for crash
    // reports). Dev builds are untouched.
    esbuild: mode === 'production'
      ? {
          pure: ['console.log', 'console.info', 'console.debug', 'console.trace'],
          drop: ['debugger'],
        }
      : undefined,
    define: {
      // 'demo' = sample data and no payments. A constant, so a live build drops all demo code.
      'import.meta.env.VITE_VOLUNTEER_MODE': JSON.stringify(env.VITE_VOLUNTEER_MODE === 'demo' ? 'demo' : 'live'),
      'process.env.APP_URL': JSON.stringify(env.APP_URL || ''),
      'process.env.VITE_API_URL': JSON.stringify(env.VITE_API_URL || env.APP_URL || ''),
      'process.env.VITE_SUPABASE_URL': JSON.stringify(env.VITE_SUPABASE_URL || env.SUPABASE_URL || ''),
      'process.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(env.VITE_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY || ''),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
      dedupe: ['react', 'react-dom'],
    },
    build: {
      outDir: 'dist',
      target: 'esnext',
      minify: 'esbuild',
      sourcemap: false,
      cssCodeSplit: true,
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          volunteer: path.resolve(__dirname, 'volunteer/index.html'),
        },
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
              return 'react-vendor';
            }
            if (id.includes('node_modules/framer-motion/') || id.includes('node_modules/motion/')) {
              return 'motion-vendor';
            }
            if (id.includes('node_modules/lucide-react/')) {
              return 'lucide-icons';
            }
            if (id.includes('node_modules/@supabase/')) {
              return 'supabase-vendor';
            }
            if (id.includes('node_modules/recharts/') || id.includes('node_modules/d3-')) {
              return 'charts-vendor';
            }
          },
        },
      },
    },
    // The volunteer demo runs a small Postgres in the browser; Vite's pre-bundling breaks its .wasm paths.
    optimizeDeps: { exclude: ['@electric-sql/pglite'] },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      fs: {
        strict: true,
        deny: [
          'server.ts',
          'server.app.ts',
          'dist/**',
          'package.json',
          'package-lock.json',
          'tsconfig*.json',
          'vite.config.ts',
          '.env*',
          '.git/**',
          'data/**'
        ]
      },
    },
  };
});
