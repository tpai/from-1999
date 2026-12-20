# From 1999

從 From 1999 抽出的組裝電腦遊戲：撕開紙箱、照手冊把電腦組好、接線、開機進到 Windoms 95 桌面，桌面上有「開始大逃亡.exe」。

- 正式網址：https://from-1999.tonypa.in
- 本機：`python3 server.py`（預設 8780 埠，只接受本機與 192.168.x.x）→ http://localhost:8780/
- 存檔只在瀏覽器（localStorage `1999-save-v1`、錦旗 `1999-awards-v2`）。

## 檔案
- `index.html`：遊戲本體，**直接改這個檔**。內容已經和 From 1999 分開，不再從原遊戲重新產生。
- 場景：暖灰色升降桌（T 形腳、線孔、掛勾、理線盒）、米灰水泥漆牆與深紅棕踢腳板、右牆深咖啡色鋁窗（直紋玻璃）、後牆一張傳統撕頁日曆（1999/12/16，宜忌是電腦相關）、地磚；光源是頭頂的日光燈管（不閃）。在 index.html 搜尋 `paintT`、`RIGHTD`、`撕頁日曆`、`tubeL`。
- `server.py`：本機開發用的靜態檔案伺服器。
- `play.js`：開始大逃亡.exe 與牆上錦旗（開始大逃亡、小算盤、接龍各一面，設定在 `FLAGS`）；`pen-glyphs.js`：錦旗書法字形。
- `night-assets.js`：材質貼圖（塑膠、金屬、紙箱、環境反射）與「連線到 HiiNet」、瀏覽器首頁的圖片。
- `net-sfx.js`：56K 撥接音效（ElevenLabs 生成後剪接成一段 mp3，以 base64 內嵌，按鍵音為 20806449）。在 index.html 搜尋 `NET=`、`D56=`。
- `worker/`：API（Workers ＋ D1）。網路上的芳鄰的在線名單使用中；Google 登入與雲端存檔**暫停中**，遊戲端已移除。
- 部署到 https://from-1999.tonypa.in：`deploy/deploy.sh`，說明見 `deploy/README.md`。
- 效能：主迴圈與 開始大逃亡.exe 上限 60fps；畫面靜止時降到 15fps 只做變化偵測，有輸入立刻回到 60fps；風扇轉動只以 30fps 觸發重畫。在 index.html 搜尋 `FC=`。

## 授權

MIT，見 `LICENSE`。例外：`pen-glyphs.js` 的字形取自 LXGW WenKai TC（霞鶩文楷 TC），依 SIL Open Font License 1.1 授權。
