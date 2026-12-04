import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readdirSync } from 'node:fs';
const root = resolve(import.meta.dirname, 'site');
const input = Object.fromEntries(readdirSync(root).filter((f) => f.endsWith('.html')).map((f) => [f.slice(0, -5), resolve(root, f)]));
export default defineConfig({
  root, publicDir: 'public',
  server: { port: 5510, strictPort: true, host: true },
  preview: { port: 5511, strictPort: true, host: true },
  build: { outDir: resolve(import.meta.dirname, 'dist'), emptyOutDir: true, rollupOptions: { input } },
});
