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
- `printer-design.js`：agy 設計的 3D 模型：上鎖的磁片收納盒、撞針式列表機、報表紙箱、四孔延長線。
- `trash-design.js`：agy 設計的紅色垃圾桶與揉皺的報表紙團。
- `monitor.js`：17 吋 CRT 螢幕的 3D 模型（內斜邊框、弧面玻璃、背面散熱孔與銘牌，接孔位置在 `MONITOR.PORTS`）。
- `vga-plug.js`：VGA 線接頭的 3D 模型（藍色外殼、滾花旋鈕、D 型金屬殼與 15 支針腳）。
- `cable-relief.js`：桌面線材的避讓，後放的線會疊在先放的線上面，不會互相穿過。
- `keyboard.js`：101 鍵鍵盤的 3D 模型（雙色鍵帽，鍵帽文字畫在同一張貼圖）。
- `mouse.js`：三鍵滾珠滑鼠的 3D 模型與專注模式（點桌上的滑鼠：翻面、轉開底蓋、取出滾珠、擦滾珠、刮滾軸、裝回）；髒污程度存在存檔的 `msd` 欄位，用 Windoms 桌面會慢慢變髒。
- `printer-sfx.js`：撞針式列表機音效（剪自參考影片的錄音，mp3 以 base64 內嵌），第一次裝紙或列印時才載入。在 index.html 搜尋 `prRun`。
- `dr-hello.js`：agy 設計的 M-DOS 繪圖程式 Dr. Hello（VGA 16 色），由 w31.js 在 C:\> 輸入 `hello` 啟動，PRINT 會轉成單色交給列表機。
- `desk95.js`：Windoms 95 的桌面圖示（固定格位，拖曳只調整排序）、桌面圖片檔案（點開是點陣圖檢視器，檔案選單可改用失意畫家編輯）與資源回收筒（詳細資料清單，可依欄位排序），存在 localStorage `1999-desk-v1`（上限約 2 MB，重裝電腦與清除存檔會一起清掉）；`desk95-assets.js`：agy 設計、Codex 生成的圖示。
- `paint95.js`：失意畫家（程式集裡的小畫家），畫布固定 440×320，列印共用 Dr. Hello 的單色轉換與 `prPrint`。
- `nsm.js`：NSM Messenger，朋友是網路上的芳鄰裡的玩家，要先連上 HiiNet；只能傳文字與失意畫家的圖片。主視窗開著時，收到訊息會跳出對話視窗並震動；主視窗沒開或正在玩開始大逃亡時只閃工作列。
- `w31.js`：「Windoms 3.1 中文版」12 片磁片安裝支線（磁片收納盒、M-DOS、安裝程式、程式管理員），收納盒另有一張 Dr. Hello 安裝片（#D），進度存在存檔的 `w31` 欄位；`w31-games.js`：3.1 的小算盤（一四珠算盤 30 秒測驗）與接龍（貪食蛇）；`w31-assets.js`：支線的字型子集、圖片與音效。w31.js、w31-games.js 加了新的中文字時，要重新產生字型子集。
- `worker/`：API（Workers ＋ D1）。網路上的芳鄰的在線名單與 NSM Messenger 使用中；Google 登入與雲端存檔**暫停中**，遊戲端已移除。
- 部署到 https://from-1999.tonypa.in：`deploy/deploy.sh`，說明見 `deploy/README.md`。
- 效能：主迴圈與開始大逃亡.exe 上限 60fps；畫面靜止時降到 15fps 只做變化偵測，有輸入立刻回到 60fps；風扇轉動只以 30fps 觸發重畫。在 index.html 搜尋 `FC=`。

## 授權

MIT，見 `LICENSE`。例外：`pen-glyphs.js` 的字形取自 LXGW WenKai TC（霞鶩文楷 TC），依 SIL Open Font License 1.1 授權；`w31-assets.js` 的字型是 GNU Unifont 的子集，依 SIL Open Font License 1.1 授權，全文見 `OFL.txt`。
