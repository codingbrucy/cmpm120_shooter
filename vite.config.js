import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  publicDir: false,
  server: {
    open: true,
  },
  build: {
    outDir: 'dist',
  },
});
