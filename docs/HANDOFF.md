# uk-royalmail-size 接手紀錄

## 目標與使用情境
- **產品名稱**：Royal Mail Size & Rate Finder（`uk-royalmail-size`）
- **版本狀態**：`v001 · Beta`（(A) 類硬地區限定，`data-region="GB"`）
- **使用情境**：在英國本地打包信件或包裹時，以直尺／皮尺量出長寬厚（cm，任意順序輸入自動排序）與廚房秤重量（g），離線秒查符合 Royal Mail Letter（5 mm）／Large Letter（25 mm）／Small Parcel／Medium Parcel 哪一級距、卡在哪個尺寸或重量門檻，並對照 Post Office / Stamps 與 Online (Click & Drop) 2026 資費。

## 使用者已確認的偏好、專案例外及原因
- **單語 Beta 例外**：介面僅提供 `en`（en-GB 英式拼字與術語），待日後轉正前補齊 18 語介面與 Persona QA。
- **公開清單投遞**：`tools/directory-names.json` 已填齊 18 語系簡短名稱並附註英國地區。
- **免責與來源**：結果區與「？」說明頁清楚標示僅供本機試算參考，非正式法律／郵政意見，資費常數依據 2026-04-07（Letters/Large Letters）與 2026-10-05（Parcels & Tracked 24/48）Royal Mail 英國國內標準費率。

## 施工前查核與適用條件
- 查核日期：2026-12-26（已讀取 `webApp/AGENTS.md`、`webapp-kit/AGENTS.md`、`languages.md`、`publishing.md`、`design.md`、`legal.md`、`TASTE.md`）。
- 裝置優先：行動裝置優先並兼顧桌機雙欄；無須麥克風、相機或定位權限；不適用 Siri 捷徑與多份獨立安裝分開記帳。
- 分享按鈕（R053 / R102）：屬於帶參數／結果試算工具，主結果區保留「Share」按鈕，輸出可讀尺寸級距與費率摘要＋`#l=...&w=...&d=...&g=...&ch=...` 深連結，不含任何個資或廣告。

## 檔案分工、資料保存、版本與快取機制
- `index.html` / `style.css` / `app.js`：主介面與 Royal Mail UK 級距費率核心試算邏輯（`evaluateRoyalMail`）。
- `version.js`：`const RELEASE = 'v001';`（頁首顯示 `v001 · Beta by TaiOne`）。
- `locales.js`：Beta 期單一 `en` 語系文案。
- `sw.js` / `site.js` / `download.js` / `versions.js`：瀏覽器自動查版與安裝版手動更新隔離、GoatCounter（僅正式站 `/uk-royalmail-size/`）、`Ctrl+S`/`⌘S` 離線單檔下載、按需歷史版本。
- `localStorage` 鍵：`uk-royalmail-size.state.v1`（含 `schemaVersion: 1`，全程包於 `try/catch`）。

## 單檔離線版產生與驗收、授權和素材來源
- `offline.html` 由 `node tools/offline.mjs`（或 `prepare-preview.mjs`）生成，保留 `LICENSE`（MIT © 2026 TaiOne）與公開意見箱連結。
- `icons/app-180.png`、`192`、`512` 由 `tools/icons.mjs` 原創程式繪製（信封與槽口刻度幾何圖示），無第三方素材。

## 本機預覽、測試、建置及發布指令
- 預覽準備：`node tools/prepare-preview.mjs`
- 單元與規格測試：`node --test tools/verify.mjs`
- 共用靜態檢核：`node ../webapp-kit/tools/stability-lint.mjs uk-royalmail-size`
- 共用無頭煙霧測試：`node ../webapp-kit/tools/stability-smoke.mjs uk-royalmail-size`
- 本機預覽：`node tools/preview.mjs`
- 佇列發布：`node ../webapp-kit/tools/publish-app.mjs uk-royalmail-size --publish --queue`

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：`https://github.com/peterkuo/uk-royalmail-size`（`main` 分支，Pages 來源 `main` `/`）
- 正式網址：`https://peterkuo.github.io/uk-royalmail-size/`
- 發布提交：`a8920164dcd770a3fa53ccfb6d4ff39e0ffe4f2d`（Pages `status: built`）
- 公開清單標記：(A) 類 `data-region="GB"`，`Beta` 標籤，已透過 `--publish --queue` 投遞至 `webApps` 佇列（entry id: `211`，`status: pending`，待 `webApps` 批次 `flush` 補上 `data-region="GB"` 與 `Beta` 標籤）。
- 本機測試清單（`catalog.local`）：`2026-12-26` 嘗試 `catalog.mjs --add uk-royalmail-size` 時因 `@catalog` 由 `node 13448` 持有逾時未取得鎖；待 `@catalog` 閒置時補跑 `node C:\projects\webApp\webapp-kit\tools\catalog.mjs --add uk-royalmail-size "Royal Mail Size & Rate Finder"`。

## 已測項目與結果、實機待測項目
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步生成 `offline.html`）
- `node --test tools/verify.mjs`：PASS（20/20 通過，0 略過；涵蓋 Royal Mail UK 級距／邊界／2026 費率單測、18 語目錄名檢核、離線單檔與歷史隔離）
- `node ../webapp-kit/tools/stability-lint.mjs uk-royalmail-size --strict`：PASS（0 error, 0 warn）
- `node ../webapp-kit/tools/stability-smoke.mjs uk-royalmail-size`：PASS（5/5 gates：桌面＋手機雙視窗 0 溢位／0 遮擋、活體按鈕、損毀 localStorage 自癒、`file://offline.html`）
- `node tools/smoke.mjs --url https://peterkuo.github.io/uk-royalmail-size/`：PASS（`v001`，`index.html`／`version.js`／`offline.html` 皆 HTTP 200）
- 實機待測：iOS Safari / Android Chrome 主畫面安裝與實機觸控手感（留待轉正前與 5 角色黑盒假人驗貨一併補齊）。

## 已知限制與下一步
- 不涵蓋 Signed For 附加費、Special Delivery Guaranteed、高地／離島偏遠加價或商業合約帳戶折扣。
- 日後若要移除 `Beta` 標記轉為正式版：需補齊 18 語系 UI 翻譯並通過 5 角色黑盒假人驗貨（Persona QA）。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
