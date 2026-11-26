# 湧健康靈芝漱口水清新版 第 7 版

這是湧健康一頁式商品網站的第 7 版公開發行，包含首頁、響應式版面、圖片、PDF 簡報、公告 API 與公告管理介面。

## 直接查看網頁

從 [GitHub Releases](https://github.com/Ogift-TW/daily-care-v7-public/releases) 下載 `ogift-daily-care-v7-static.zip`，完整解壓縮，再用 Chrome 或 Edge 開啟 `index.html`。靜態示範使用發行時的公告內容。

## 建置完整原始碼

安裝 Node.js 24，在專案目錄執行以下命令。

```sh
npm run install:ci
npm run build
node scripts/test-announcement.mjs
npm run dev
```

首頁 HTML 位於 `site-content/index.html`，版面與素材位於 `public/`。公告資料庫結構位於 `drizzle/`，公告 API 與管理介面位於 `app/`。

完整網站使用 Cloudflare D1 的 `DB` 綁定。原版公告後台使用 ChatGPT Sites 提供的管理者登入，移植到其他主機時需先設定該主機信任的身分驗證與專用資料庫。可執行 `node scripts/test-announcement.mjs` 在本機驗證公告讀寫。
