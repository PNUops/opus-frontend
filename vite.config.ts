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
    // 초기 번들의 동적 import와 preload 목록에서 청크 이름이 반복되지 않도록
    rollupOptions: {
      output: { chunkFileNames: 'assets/[hash].js' },
    },
  },
});
