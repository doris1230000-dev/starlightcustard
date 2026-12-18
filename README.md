# 星光卡士達

純 HTML / CSS / JavaScript 的網頁養成遊戲，無需任何建置工具。

## 部署到 GitHub Pages
1. 在 GitHub 建立新的 repository（例如 `starlight-custard`）。
2. 把本資料夾內所有檔案（`index.html`、`assets/`、`.nojekyll`、`README.md`）上傳到 repository 根目錄。
3. 到 **Settings → Pages**，Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾選 `/ (root)`，按 Save。
4. 約 1 分鐘後即可用 `https://<你的帳號>.github.io/<repository 名稱>/` 開啟遊戲。

## 注意
- 存檔使用瀏覽器 localStorage，綁定同一個網址與瀏覽器；換裝置或清除瀏覽器資料就沒有存檔。
- 圖片全部放在 `assets/`，檔名請勿更動（程式以相對路徑讀取）。
- 戀愛期專屬 CG（`assets/cg_sy_rom_midnight_earphone.jpg`、`assets/cg_gt_rom_jacket.jpg`）尚未提供，缺檔時會自動以角色立繪代替；之後把同名圖片放進 `assets/` 即可。
