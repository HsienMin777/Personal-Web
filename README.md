# Personal Web

倪咸民（Ni Hsien-Min）的個人作品集網站：機器學習、量子啟發式運算與系統實作專案。

**https://personal-web-one-eosin.vercel.app**

## 頁面

| 頁面 | 內容 |
|---|---|
| `index.html` | 首頁：自我介紹、論文發表亮點、精選專案、聯絡方式 |
| `about.html` | 關於我：技能、論文發表、經歷時間軸、研究與專題 |

點擊專案卡片會開啟詳細介紹彈窗（封面媒體、技術亮點、系統架構、GitHub 連結）。

## 技術

- 純 HTML / CSS / JavaScript，不需要建置框架
- [Tailwind CSS](https://tailwindcss.com/) v3（預先編譯為 `tailwind.css`）
- [AOS](https://michalsnik.github.io/aos/) 捲動進場動畫
- 自製互動效果（`effects.css` / `effects.js`）：互動點陣背景、游標光暈、卡片聚光與 3D 傾斜、文字解碼動畫、經歷時間軸等
- 中英文切換（偏好存在 `localStorage`）
- 支援鍵盤操作與「減少動態效果」設定，手機版自動降級效果以維持流暢
- 部署於 Vercel

## 專案結構

```
├── index.html / about.html   頁面
├── effects.css / effects.js  共用動態效果與彈窗版面
├── tailwind.css              Tailwind 編譯結果
├── aos.css / aos.js          捲動動畫函式庫
├── assets/                   大頭照、履歷與海報 PDF
├── Video/                    專案 demo 影片與封面
├── .tools/                   Tailwind 編譯設定與檢查腳本
└── projects/                 各專案原始碼（僅本機，不納入版本控制、不部署）
```

`projects/` 底下的每個專案都是獨立的 git repo；用 VS Code 開啟 `Portfolio.code-workspace` 可同時開啟網站與所有專案。

## 本機預覽

直接用瀏覽器開啟 `index.html`，或啟動本機伺服器：

```bash
python -m http.server 8000
# 開啟 http://localhost:8000
```

## 重新編譯 Tailwind

`tailwind.css` 是預先編譯好的，**在 HTML 加入新的 Tailwind class 後需要重新編譯**才會生效。

1. 從 [Tailwind 的 GitHub Releases](https://github.com/tailwindlabs/tailwindcss/releases/tag/v3.4.17) 下載 `tailwindcss-windows-x64.exe`，改名為 `tailwindcss.exe` 放進 `.tools/`（此檔案不納入版本控制）
2. 執行：

```bash
.tools/tailwindcss.exe -i .tools/tailwind-src.css -o tailwind.css --content "./*.html"
```

## License

程式碼以 [MIT](LICENSE) 授權釋出；照片、履歷等個人內容不在授權範圍內，保留所有權利。
