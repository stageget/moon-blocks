import {defineConfig} from 'vite';

// base './' keeps asset paths relative, so the build works under https://stageget.github.io/moon-blocks/
// __VER__：打包時間（台灣時間），顯示在標題畫面和玩法視窗，方便確認手機載入的是哪一版
const t=new Date(Date.now()+8*3600e3).toISOString();
const VER='v'+t.slice(0,10).replace(/-/g,'.')+'.'+t.slice(11,16).replace(':','');

export default defineConfig({
  base: './',
  define: {__VER__: JSON.stringify(VER)},
  build: {outDir: 'dist', assetsInlineLimit: 0},
});
