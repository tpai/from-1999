-- From 1999：登入與雲端存檔（D1）
-- 只存 Google 帳號的 sub 與顯示名稱，不存 email。
CREATE TABLE IF NOT EXISTS users (
  id         TEXT PRIMARY KEY,          -- 內部 id（隨機）
  sub        TEXT NOT NULL UNIQUE,      -- Google 帳號 sub
  name       TEXT,                      -- 顯示名稱（設定選單裡顯示）
  created    INTEGER NOT NULL,
  last_login INTEGER NOT NULL
);

-- session：cookie 只放隨機 token，資料庫存它的 SHA-256
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL,
  expires    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);

-- 每位玩家一筆存檔：data 是 localStorage 幾個鍵的 JSON，ts 是玩家端最後變更時間
CREATE TABLE IF NOT EXISTS saves (
  user_id TEXT PRIMARY KEY,
  data    TEXT NOT NULL,
  ts      INTEGER NOT NULL,
  updated INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS presence (
  id     TEXT PRIMARY KEY,
  sid    TEXT NOT NULL,
  name   TEXT NOT NULL,
  joined INTEGER NOT NULL,
  seen   INTEGER NOT NULL
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS nsm_online (
  id   TEXT PRIMARY KEY,
  sid  TEXT NOT NULL,
  seen INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'on'
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS nsm_messages (
  n         INTEGER PRIMARY KEY AUTOINCREMENT,
  to_id     TEXT NOT NULL,
  from_id   TEXT NOT NULL,
  from_name TEXT NOT NULL,
  from_key  TEXT NOT NULL,
  kind      TEXT NOT NULL,
  body      TEXT NOT NULL,
  data      TEXT,
  size      INTEGER NOT NULL DEFAULT 0,
  ts        INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS nsm_messages_to ON nsm_messages(to_id, n);
CREATE INDEX IF NOT EXISTS nsm_messages_ts ON nsm_messages(ts);
