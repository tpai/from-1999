# From 1999 部署

正式網址：https://from-1999.tonypa.in

| 路徑 | 由誰提供 |
|---|---|
| `/`、`*.js` | 主機上的 nginx（docker，`127.0.0.1:8790`），經 Cloudflare Tunnel 對外 |
| `/api/*` | Cloudflare Worker `from-1999-api` ＋ D1 `from-1999`（登入與雲端存檔，**暫停中**：遊戲端已移除呼叫） |

## 靜態檔

第一次先建立 `deploy/.env`（不進 git），寫上 ssh 主機名稱：`HOST=<ssh 主機>`。

```sh
deploy/deploy.sh
```

- 部署 `index.html`、`play.js`、`night-assets.js`、`pen-glyphs.js` 到主機的 `~/from-1999/site`。
- JS 網址自動加上內容雜湊（`?v=…`），瀏覽器與 Cloudflare 邊緣快取一年；改了內容網址就變。
- `index.html` 是 `no-cache`：每次用 `Last-Modified` 重新驗證，沒改過只回 304。
- nginx 先 gzip，Cloudflare 對玩家再改用 brotli／zstd。

## Worker（登入與存檔 API，暫停中）

遊戲端的同步程式已從 index.html 移除，原樣保存在 `worker/client-sync.js`（裡面註明要放回哪裡）；要恢復登入時再接回去。

第一次先把 `worker/wrangler.example.toml` 複製成 `worker/wrangler.toml`（不進 git），填入 Cloudflare 帳號 ID 與 D1 資料庫 ID。

```sh
cd worker
export CLOUDFLARE_API_KEY=<Cloudflare API key> CLOUDFLARE_EMAIL=<Cloudflare 帳號 email>
npx wrangler@4 deploy
npx wrangler@4 d1 execute from-1999 --remote --file=schema.sql   # 只有改資料表時
npx wrangler@4 secret put GOOGLE_CLIENT_ID                       # Google OAuth client
npx wrangler@4 secret put GOOGLE_CLIENT_SECRET
```

- Google OAuth 的授權重新導向 URI：`https://from-1999.tonypa.in/api/auth/callback`；範圍只要 `openid profile`。
- 兩個 secret 都設好之前，`/api/me` 回 `{"login":false}`，遊戲裡不會出現登入按鈕。
- D1 只存 Google `sub` 與顯示名稱，不存 email。

## API

| 方法 | 路徑 | 說明 |
|---|---|---|
| GET | `/api/me` | `{login, user}` |
| GET | `/api/auth/login` | 轉到 Google 登入（PKCE） |
| GET | `/api/auth/callback` | Google 回來，建立 session cookie `s1999`（90 天） |
| POST | `/api/auth/logout` | 登出 |
| GET | `/api/save` | `{data, ts}` |
| PUT | `/api/save` | `{data, ts}`；比雲端舊的 `ts` 會回 409 並附上雲端那份 |

會改資料的請求必須帶 `Origin: https://from-1999.tonypa.in`。
