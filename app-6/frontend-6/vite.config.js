import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Read the shared .env from the repo root (two levels up).
  envDir: path.resolve(__dirname, '../../'),
  server: { port: 5006, allowedHosts: ['test.likhilesh.in'] }, // app-6 frontend
});
