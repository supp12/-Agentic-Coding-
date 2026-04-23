# 俄羅斯方塊 Web 遊戲實作計畫

這個計畫旨在建立一個基於純 HTML/CSS/JavaScript 的俄羅斯方塊網頁遊戲，並加入現代化的設計美學與動態效果。

## 使用者審查需求 (User Review Required)

> [!IMPORTANT]
> 請確認以下設計與按鍵配置是否符合您的期望：
> 1. **直接下落 (Hard Drop)**：預設使用 `空白鍵 (Space)`。
> 2. **旋轉控制**：預設使用 `上箭頭` 進行順時針旋轉。為了滿足「左右旋轉」的需求，將增加 `Z` 鍵進行逆時針旋轉，`X` 鍵進行順時針旋轉。
> 3. **音效實作**：為了確保「純 HTML」且不需要您額外下載音檔，我計畫使用瀏覽器內建的 **Web Audio API** 來即時合成音效（如：移動聲、旋轉聲、硬下落聲、消除聲）。您同意這個做法嗎？

## 開放性問題 (Open Questions)

> [!NOTE]
> 1. 關於「直接下落」後，是否需要稍微延遲鎖定（Lock Delay，讓玩家在方塊落地時還有微小時間可以平移），還是落地即刻鎖定？
> 2. 畫面的設計風格，我會以深色模式 (Dark Mode) 結合玻璃擬物化 (Glassmorphism) 與霓虹色彩來製作，給您最優質的視覺體驗。如果有特別偏好的風格，請告訴我。

## 預定變更 (Proposed Changes)

我們將建立以下核心檔案：

---

### UI 與樣式 (Frontend)

#### [NEW] [index.html](file:///c:/Users/user/Desktop/tetris/index.html)
- 遊戲的主要 HTML 結構。
- 包含主遊戲畫布 (Canvas)、顯示下一個方塊的預覽畫布 (Preview Canvas)。
- 包含分數 (Score)、等級 (Level)、消除行數 (Lines) 的顯示區塊。

#### [NEW] [style.css](file:///c:/Users/user/Desktop/tetris/style.css)
- 現代化的視覺設計，包含深色背景、玻璃擬物化面板。
- 加入流暢的動畫與光暈效果，提升視覺回饋。

---

### 遊戲邏輯與音效 (Logic & Audio)

#### [NEW] [game.js](file:///c:/Users/user/Desktop/tetris/game.js)
- **核心邏輯**：7 種方塊 (Tetrominoes) 的定義、碰撞偵測、行消除判定、計分系統。
- **輸入處理**：監聽鍵盤事件 (箭頭、空白鍵、Z/X)，並防止預設捲動行為。
- **音效系統**：基於 `AudioContext` 建立一個簡單的音效合成器 (Synthesizer)，處理各種遊戲行為的音效回饋。

## 驗證計畫 (Verification Plan)

### 手動測試與驗證
- 我將使用瀏覽器開啟 `index.html` 進行測試（或提供給您在本地端開啟）。
- 測試各個按鍵對應的動作是否靈敏且正確（左右移動、加速下落、直接下落、順逆時針旋轉）。
- 驗證方塊落到底部或碰到其他方塊時是否正確停止。
- 確認填滿一行時是否會正確消除並計分。
- 確保每一次動作都有對應的合成音效觸發。
- 測試在各種視窗大小下的響應式與視覺顯示效果。
