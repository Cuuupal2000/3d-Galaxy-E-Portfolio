import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

function copyStaticAssetsPlugin() {
  return {
    name: 'copy-portfolio-assets',
    closeBundle() {
      const root = process.cwd();
      const outDir = path.resolve(root, 'dist');
      for (const dir of ['images', 'resume']) {
        const src = path.join(root, dir);
        const dest = path.join(outDir, dir);
        if (fs.existsSync(src)) {
          fs.cpSync(src, dest, { recursive: true });
        }
      }
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [copyStaticAssetsPlugin()],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-three': ['three'],
          'vendor-gsap': ['gsap']
        }
      }
    }
  }
});
