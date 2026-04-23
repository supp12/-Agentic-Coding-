# 俄羅斯方塊 (Neon Tetris) 開發總結與展示

這是一份關於純 HTML/CSS/JavaScript 俄羅斯方塊遊戲開發的成果展示 (Walkthrough)。

## 開發成果

我們成功實作了一個具備現代化 UI 與順暢操作手感的網頁版俄羅斯方塊，特色包含：
1. **純前端實作**：無需後端伺服器，直接透過 HTML/CSS/JS 執行。
2. **視覺設計**：採用深色模式 (Dark Mode)、玻璃擬物化 (Glassmorphism) 及高對比的霓虹色彩。
3. **動態音效**：使用內建的 Web Audio API 即時合成移動、旋轉、下落、消行與遊戲結束等音效。
4. **核心機制**：
   - 完整的 7 種方塊形狀 (I, J, L, O, S, T, Z)
   - 下一個方塊預覽 (Next Piece Preview)
   - 延遲鎖定 (Lock Delay) 讓方塊著陸時容許微小位移
   - 經典的任天堂計分系統，並具備等級加速機制

## 測試與展示影片

> [!TIP]
> 下方是透過自動化測試錄製的遊戲過程示範影片。

![遊戲展示](./assets/demo.webp)

## 專案檔案結構

所有的專案原始碼皆已放置於當前目錄，您可透過以下連結在 GitHub 或本機檢視：

- [index.html](./index.html)：遊戲主要頁面結構。
- [style.css](./style.css)：版面與視覺設計樣式表。
- [game.js](./game.js)：包含遊戲陣列、繪圖邏輯、碰撞偵測、控制與音效生成的核心程式碼。
- [implementation_plan.md](./implementation_plan.md)：開發初期的實作計畫書。
- [task.md](./task.md)：任務與進度追蹤清單。

## 如何執行

1. 您可以直接在瀏覽器中開啟 `index.html` 進行遊玩。
2. 或是在專案目錄下啟動本機伺服器：
   ```bash
   npx serve -p 8081
   # 或
   python -m http.server 8080
   ```
   然後在瀏覽器前往 `http://localhost:8081/` 即可。

## 手動驗證結果
- `[x]` 左右移動與方塊邊界偵測正常。
- `[x]` 上鍵/X/Z 旋轉並包含簡易的踢牆 (Wall Kick) 機制。
- `[x]` 空白鍵直接下落 (Hard Drop) 測試通過。
- `[x]` 音效功能正常（初次點擊開始按鈕後觸發 Web Audio API）。
- `[x]` 消行功能與分數增加正確無誤。
