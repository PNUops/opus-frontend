import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tsconfigPaths from 'vite-tsconfig-paths';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tsconfigPaths({
      // Local backups and worktrees may contain incomplete or unrelated configs.
      skip: (dir) => ['.local-backups', '.worktrees', '.demo-worktrees'].includes(dir),
    }),
    tailwindcss(),
  ],
  css: {
    postcss: './postcss.config.cjs',
  },
  build: {
    minify: 'esbuild',
    cssMinify: 'esbuild',
  },
});
