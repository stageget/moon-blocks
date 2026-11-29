# 擲筊守廟

用擲筊抽兵將、守住廟的塔防遊戲（試玩版）。

線上試玩：https://stageget.github.io/moon-blocks/

## 開發

```sh
npm install
npm run dev            # 本機開發，改程式會自動重新整理
npm run dev -- --host  # 同一個 Wi-Fi 的手機也能連進來測
npm run build          # 打包到 dist/
npm run preview        # 預覽打包結果
```

推到 `main` 之後，GitHub Actions 會自動打包並發布到 GitHub Pages。

## 專案結構

```
index.html          頁面骨架
src/
  main.js           進入點
  style.css         樣式
  core/             存檔、全域狀態、小工具
  data/             籤、神明、妖怪、關卡的資料（調數值改這裡）
  game/             局外進度、局內流程、即時戰鬥、戰鬥繪圖
  art/              造型（SVG）
  audio/            音效與背景音樂
  ui/               各畫面、彈出視窗、按鈕動作、廟埕、拖曳
```

存檔只放在瀏覽器的 localStorage（`jiao-` 開頭的資料），不會上傳到任何伺服器；
戰績頁的「刪除所有存檔」可以一鍵清除。
