# uk-royalmail-size 專案規則

此為獨立的 GitHub Pages Web App。先讀相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 地區分類與語系例外

- **地區類別**：**(A) 類硬法規／硬格式地區限定**，地區代碼 **`GB`**（ISO 3166-1 alpha-2）。公開清單 `webApps` 標記 `data-region="GB"`。
- **Beta 期單語系例外（`v001 · Beta`）**：依使用者 2026-12-26 核准之方案 B 規範，本版介面語系僅提供目標地區英文（`en`，en-GB 英式拼字與 Royal Mail 術語），免於 Beta 期翻譯 18 語 UI；待日後拍板轉正前再補齊全 18 語介面並執行 5 角色黑盒假人驗貨（Persona QA）。
- **公開清單名稱**：`tools/directory-names.json` 已填齊 18 語系簡短名稱並標註適用英國（UK），供 `webApps` 直接收錄。
- **法規／資費免責聲明**：結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／郵政／稅務意見」及依據年份與來源（Royal Mail UK 2026-04-07 及 2026-10-05 資費表）。

## 共用規範與指令

- 每次施工先依 `../webapp-kit/AGENTS.md` 檢查規範更新，並讀本專案 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md` 與 `docs/RIGHTS.md`。
- 預覽與驗證指令：
  - `node tools/prepare-preview.mjs`
  - `node --test tools/verify.mjs`
  - `node ../webapp-kit/tools/stability-lint.mjs uk-royalmail-size`
  - `node ../webapp-kit/tools/stability-smoke.mjs uk-royalmail-size`（執行前後以 `concurrency-gate.mjs` 控管無頭瀏覽器併發）
  - 發布投遞佇列：`node ../webapp-kit/tools/publish-app.mjs uk-royalmail-size --publish --queue`
