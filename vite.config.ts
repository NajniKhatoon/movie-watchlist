/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// IMPORTANT: change "movie-watchlist" to the exact name of your GitHub repository.
export default defineConfig({
  base: '/movie-watchlist/',
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: false,
  },
});
