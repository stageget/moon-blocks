import {defineConfig} from 'vite';

// base './' keeps asset paths relative, so the build works under https://stageget.github.io/moon-blocks/
export default defineConfig({
  base: './',
  build: {outDir: 'dist', assetsInlineLimit: 0},
});
