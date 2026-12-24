# From 1999 部署

正式網址：https://from-1999.tonypa.in

| 路徑 | 由誰提供 |
|---|---|
| `/`、`*.js` | 主機上的 nginx（docker，`127.0.0.1:8790`），經 Cloudflare Tunnel 對外 |
| `/api/*` | Cloudflare Worker `from-1999-api` ＋ D1 `from-1999`（網路上的芳鄰的在線名單、NSM Messenger；登入與雲端存檔**暫停中**，遊戲端已移除呼叫） |

## 靜態檔

第一次先建立 `deploy/.env`（不進 git），寫上 ssh 主機名稱：`HOST=<ssh 主機>`。

```sh
deploy/deploy.sh
```

- 部署 `index.html` 與 `deploy.sh` 裡列出的 JS 到主機的 `~/from-1999/site`。
- JS 網址自動加上內容雜湊（`?v=…`），瀏覽器與 Cloudflare 邊緣快取一年；改了內容網址就變。
- `index.html` 是 `no-cache`：每次用 `Last-Modified` 重新驗證，沒改過只回 304。
- nginx 先 gzip，Cloudflare 對玩家再改用 brotli／zstd。

## Worker

網路上的芳鄰用 `/api/presence`，NSM Messenger 用 `/api/nsm/*`。登入與存檔暫停中：遊戲端的同步程式已從 index.html 移除，原樣保存在 `worker/client-sync.js`（裡面註明要放回哪裡）；要恢復登入時再接回去。

第一次先把 `worker/wrangler.example.toml` 複製成 `worker/wrangler.toml`（不進 git），填入 Cloudflare 帳號 ID 與 D1 資料庫 ID。

```sh
cd worker
export CLOUDFLARE_API_KEY=<Cloudflare API key> CLOUDFLARE_EMAIL=<Cloudflare 帳號 email>
npx wrangler@4 d1 execute from-1999 --remote --file=schema.sql   # 只有改資料表時，要在 deploy 之前
npx wrangler@4 deploy
npx wrangler@4 secret put GOOGLE_CLIENT_ID                       # Google OAuth client
npx wrangler@4 secret put GOOGLE_CLIENT_SECRET
```

- Google OAuth 的授權重新導向 URI：`https://from-1999.tonypa.in/api/auth/callback`；範圍只要 `openid profile`。
- 兩個 secret 都設好之前，`/api/me` 回 `{"login":false}`，遊戲裡不會出現登入按鈕。
- D1 只存 Google `sub` 與顯示名稱，不存 email。

## 本機測試網路上的芳鄰

```sh
cd worker
npx wrangler@4 d1 execute from-1999 --local --file=schema.sql
npx wrangler@4 dev --local --port 8787 --var ORIGIN:http://localhost:8780
```

另開一個終端機執行 `python3 server.py`，它只把 `/api/presence` 與 `/api/nsm/*` 轉給本機 Worker。沒開 Worker 時遊戲照常運作，網路上的芳鄰顯示「目前找不到其他電腦」。

## 在線名單

- 網頁開著時每 60 秒報到一次，網路上的芳鄰視窗開著時每 10 秒一次；關掉網頁 10 秒後移除（重新整理會沿用原名），異常離線的 150 秒後消失。
- 名字由伺服器從 `worker/src/names.js` 隨機分配，同時在線不重複，清單用完才隨機拼湊。
- 只存瀏覽器自己產生的隨機代號、名字與時間，不存 IP；代號不會傳給其他玩家。最多 500 人，視窗最多列 60 台。

## NSM Messenger

- 視窗開著時才算上線，每 3～6 秒收一次訊息（分頁在背景時 15 秒）；只能傳給同時開著 NSM 的人。
- 狀態（線上、忙碌、離開）存在 `nsm_online.status`。2026-12-25 前建立的資料庫要先執行一次 `ALTER TABLE nsm_online ADD COLUMN status TEXT NOT NULL DEFAULT 'on'`，再部署 Worker。
- 對象以名字加上 `key`（報到時間）指定，名字換人用時不會送錯人。
- 訊息與圖片最多留 10 分鐘；圖片在對方接收或拒絕時立即刪除。圖片只收 440×320 的 PNG，400 KB 以內。
- 每人 10 秒最多 10 則、同時最多 5 個待收檔案；全站最多 200 個待收檔案。

## API

| 方法 | 路徑 | 說明 |
|---|---|---|
| POST | `/api/presence` | `{id, sid, leave?}` → `{count, self, others, keys}` |
| POST | `/api/nsm/poll` | `{id, sid, after?, status?}` → `{online, cur, msgs}`；`status` 是 `on`／`away`／`busy` |
| POST | `/api/nsm/send` | `{id, sid, to, key, text}` 或 `{id, sid, to, key, name, data}` |
| POST | `/api/nsm/file` | `{id, sid, n, take}` → 接收時附 `{name, data}` |
| POST | `/api/nsm/leave` | `{id, sid}` |
| GET | `/api/me` | `{login, user}` |
| GET | `/api/auth/login` | 轉到 Google 登入（PKCE） |
| GET | `/api/auth/callback` | Google 回來，建立 session cookie `s1999`（90 天） |
| POST | `/api/auth/logout` | 登出 |
| GET | `/api/save` | `{data, ts}` |
| PUT | `/api/save` | `{data, ts}`；比雲端舊的 `ts` 會回 409 並附上雲端那份 |

會改資料的請求必須帶 `Origin: https://from-1999.tonypa.in`。
