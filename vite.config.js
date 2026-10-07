import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
 const config = loadEnv(mode, process.cwd(), '');
 const pages = process.env.DEPLOY_TARGET === 'github-pages';
 if (pages) {
   let api;
   try { api = new URL(config.VITE_API_BASE_URL); } catch {}
   if (!api || api.protocol !== 'https:' || api.pathname.replace(/\/$/, '') !== '/api') {
     throw new Error('GitHub Pages requires VITE_API_BASE_URL=https://YOUR_HOSTED_SERVER/api. Configure this repository variable before publishing; Pages cannot run the login server.');
   }
 }
 return {
  base: pages ? "/virtual-science/" : "/",
  plugins: [react()],
  server: {
    proxy: {
      "/api": config.VITE_API_PROXY_TARGET || "http://127.0.0.1:5056",
    },
  },
 };
});
