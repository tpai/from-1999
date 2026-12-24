import { pickName } from './names.js';

const SESSION_COOKIE = 's1999';
const STATE_COOKIE = 'o1999';
const SESSION_DAYS = 90;
const MAX_SAVE_BYTES = 256 * 1024;
const PRESENCE_TTL = 150 * 1000;
const PRESENCE_GRACE = 10 * 1000, PRESENCE_REFRESH = 30 * 1000;
const PRESENCE_MAX = 500;
const PRESENCE_SHOW = 60;
const NSM_TTL = 10 * 60 * 1000;
const NSM_TEXT = 300, NSM_FILE = 400 * 1024;
const NSM_STATUS = ['on', 'away', 'busy'];
const NSM_BURST = 10 * 1000, NSM_BURST_MAX = 10;
const NSM_FILES_EACH = 5, NSM_FILES_ALL = 200;
const PAINT_W = 440, PAINT_H = 320;
const SAVE_KEYS = ['1999-save-v1', '1999-awards-v1', '1999-awards-v2'];

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    try {
      const r = await route(req, env, url);
      return withNoStore(r);
    } catch (e) {
      console.error(e && e.stack || e);
      return withNoStore(json({ error: 'server_error' }, 500));
    }
  },
};

async function route(req, env, url) {
  const p = url.pathname, m = req.method;
  if (p === '/api/me' && m === 'GET') return me(req, env);
  if (p === '/api/auth/login' && m === 'GET') return login(req, env, url);
  if (p === '/api/auth/callback' && m === 'GET') return callback(req, env, url);
  if (p === '/api/auth/logout' && m === 'POST') return sameOrigin(req, env) || logout(req, env);
  if (p === '/api/save' && m === 'GET') return getSave(req, env);
  if (p === '/api/save' && m === 'PUT') return sameOrigin(req, env) || putSave(req, env);
  if (p === '/api/presence' && m === 'POST') return sameOrigin(req, env) || presence(req, env);
  if (p.startsWith('/api/nsm/') && m === 'POST') return sameOrigin(req, env) || nsm(req, env, p.slice(9));
  return json({ error: 'not_found' }, 404);
}

/* ---------- 共用 ---------- */
const json = (o, status = 200, headers = {}) =>
  new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...headers } });

function withNoStore(r) {
  const h = new Headers(r.headers);
  h.set('cache-control', 'no-store');
  return new Response(r.body, { status: r.status, headers: h });
}

const configured = env => !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
const origin = env => env.ORIGIN || 'https://from-1999.tonypa.in';

// 會改資料的請求：Origin 必須是遊戲網址（SameSite=Lax 之外再擋一層 CSRF）
function sameOrigin(req, env) {
  if (req.headers.get('origin') !== origin(env)) return json({ error: 'bad_origin' }, 403);
  return null;
}

function cookies(req) {
  const out = {};
  (req.headers.get('cookie') || '').split(';').forEach(kv => {
    const i = kv.indexOf('=');
    if (i > 0) out[kv.slice(0, i).trim()] = decodeURIComponent(kv.slice(i + 1).trim());
  });
  return out;
}

const cookie = (name, value, maxAge, path = '/') =>
  `${name}=${encodeURIComponent(value)}; Path=${path}; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;

const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const rand = (n = 32) => b64url(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async s => b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));

async function currentUser(req, env) {
  const tok = cookies(req)[SESSION_COOKIE];
  if (!tok) return null;
  const row = await env.DB.prepare(
    'SELECT u.id, u.name, s.expires FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?'
  ).bind(await sha256(tok)).first();
  if (!row || row.expires < Date.now()) return null;
  return { id: row.id, name: row.name };
}

/* ---------- 登入狀態 ---------- */
async function me(req, env) {
  if (!configured(env)) return json({ login: false, user: null });
  const u = await currentUser(req, env);
  return json({ login: true, user: u ? { name: u.name || '' } : null });
}

/* ---------- Google OAuth（授權碼＋PKCE） ---------- */
async function login(req, env, url) {
  if (!configured(env)) return json({ error: 'login_not_configured' }, 503);
  const state = rand(16), verifier = rand(48);
  const q = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: origin(env) + '/api/auth/callback',
    response_type: 'code',
    scope: 'openid profile',
    state,
    code_challenge: await sha256(verifier),
    code_challenge_method: 'S256',
    prompt: 'select_account',
  });
  return new Response(null, {
    status: 302,
    headers: {
      location: 'https://accounts.google.com/o/oauth2/v2/auth?' + q,
      'set-cookie': cookie(STATE_COOKIE, state + '.' + verifier, 600, '/api/auth'),
    },
  });
}

async function callback(req, env, url) {
  if (!configured(env)) return json({ error: 'login_not_configured' }, 503);
  const back = (q = '') => new Response(null, {
    status: 302,
    headers: { location: origin(env) + '/' + q, 'set-cookie': cookie(STATE_COOKIE, '', 0, '/api/auth') },
  });
  const [state, verifier] = (cookies(req)[STATE_COOKIE] || '').split('.');
  const code = url.searchParams.get('code');
  if (!state || !verifier || !code || url.searchParams.get('state') !== state) return back('?login=failed');

  const tr = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: origin(env) + '/api/auth/callback',
      grant_type: 'authorization_code',
      code_verifier: verifier,
    }),
  });
  if (!tr.ok) return back('?login=failed');
  const tok = await tr.json();
  // id_token 是直接從 Google token 端點（TLS）拿到的，依 Google 文件可不另驗簽章；仍檢查 aud／iss／exp
  const claims = decodeJwt(tok.id_token);
  if (!claims || claims.aud !== env.GOOGLE_CLIENT_ID ||
      !['accounts.google.com', 'https://accounts.google.com'].includes(claims.iss) ||
      claims.exp * 1000 < Date.now() || !claims.sub) return back('?login=failed');

  const now = Date.now(), name = String(claims.name || claims.given_name || '').slice(0, 80);
  let user = await env.DB.prepare('SELECT id FROM users WHERE sub = ?').bind(claims.sub).first();
  if (user) await env.DB.prepare('UPDATE users SET name = ?, last_login = ? WHERE id = ?').bind(name, now, user.id).run();
  else {
    user = { id: rand(12) };
    await env.DB.prepare('INSERT INTO users (id, sub, name, created, last_login) VALUES (?, ?, ?, ?, ?)')
      .bind(user.id, claims.sub, name, now, now).run();
  }
  const session = rand(32), maxAge = SESSION_DAYS * 86400;
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND expires < ?').bind(user.id, now),
    env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires) VALUES (?, ?, ?)')
      .bind(await sha256(session), user.id, now + maxAge * 1000),
  ]);
  const h = new Headers({ location: origin(env) + '/' });
  h.append('set-cookie', cookie(STATE_COOKIE, '', 0, '/api/auth'));
  h.append('set-cookie', cookie(SESSION_COOKIE, session, maxAge));
  return new Response(null, { status: 302, headers: h });
}

function decodeJwt(t) {
  try {
    const p = t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(p), c => c.charCodeAt(0))));
  } catch (_) { return null }
}

async function logout(req, env) {
  const tok = cookies(req)[SESSION_COOKIE];
  if (tok) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(tok)).run();
  return json({ ok: true }, 200, { 'set-cookie': cookie(SESSION_COOKIE, '', 0) });
}

/* ---------- 存檔 ---------- */
async function getSave(req, env) {
  const u = await currentUser(req, env);
  if (!u) return json({ error: 'unauthorized' }, 401);
  const row = await env.DB.prepare('SELECT data, ts FROM saves WHERE user_id = ?').bind(u.id).first();
  return json(row ? { data: JSON.parse(row.data), ts: row.ts } : { data: null, ts: 0 });
}

// 以玩家端的變更時間 ts 判斷新舊：比雲端舊的上傳會被拒（409），並附上雲端那份
async function putSave(req, env) {
  const u = await currentUser(req, env);
  if (!u) return json({ error: 'unauthorized' }, 401);
  const body = await req.text();
  if (body.length > MAX_SAVE_BYTES) return json({ error: 'too_large' }, 413);
  let b;
  try { b = JSON.parse(body) } catch (_) { return json({ error: 'bad_json' }, 400) }
  const ts = Number(b && b.ts);
  if (!b || typeof b.data !== 'object' || b.data === null || !Number.isFinite(ts) || ts <= 0 || ts > Date.now() + 86400000)
    return json({ error: 'bad_request' }, 400);
  const data = {};
  for (const k of SAVE_KEYS) {
    const v = b.data[k];
    if (v === null || v === undefined) data[k] = null;
    else if (typeof v === 'string') data[k] = v;
    else return json({ error: 'bad_request' }, 400);
  }
  const prev = await env.DB.prepare('SELECT data, ts FROM saves WHERE user_id = ?').bind(u.id).first();
  if (prev && prev.ts > ts) return json({ error: 'stale', data: JSON.parse(prev.data), ts: prev.ts }, 409);
  await env.DB.prepare(
    'INSERT INTO saves (user_id, data, ts, updated) VALUES (?, ?, ?, ?) ' +
    'ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, ts = excluded.ts, updated = excluded.updated'
  ).bind(u.id, JSON.stringify(data), ts, Date.now()).run();
  return json({ ok: true, ts });
}

const validId = v => typeof v === 'string' && /^[0-9a-f-]{32,36}$/.test(v);
const peerKey = r => r.joined.toString(36);

async function presence(req, env) {
  const body = await req.text();
  if (body.length > 512) return json({ error: 'too_large' }, 413);
  let b;
  try { b = JSON.parse(body) } catch (_) { return json({ error: 'bad_json' }, 400) }
  if (!b || !validId(b.id) || !validId(b.sid)) return json({ error: 'bad_request' }, 400);
  const id = await sha256(b.id), now = Date.now();
  if (b.leave) {
    await env.DB.prepare('UPDATE presence SET seen = ? WHERE id = ? AND sid = ?').bind(now - PRESENCE_TTL + PRESENCE_GRACE, id, b.sid).run();
    return json({ ok: true });
  }
  const { results } = await env.DB.prepare('SELECT id, sid, name, joined, seen FROM presence ORDER BY joined, id').all();
  const live = results.filter(r => r.seen > now - PRESENCE_TTL);
  if (live.length < results.length)
    await env.DB.prepare('DELETE FROM presence WHERE seen <= ?').bind(now - PRESENCE_TTL).run();
  let self = live.find(r => r.id === id);
  if (self) {
    if (self.sid !== b.sid || self.seen < now - PRESENCE_REFRESH)
      await env.DB.prepare('UPDATE presence SET sid = ?, seen = ? WHERE id = ?').bind(b.sid, now, id).run();
  } else {
    if (live.length >= PRESENCE_MAX) return json({ error: 'full' }, 503);
    self = { id, joined: now, name: pickName(new Set(live.map(r => r.name))) };
    await env.DB.prepare(
      'INSERT INTO presence (id, sid, name, joined, seen) VALUES (?, ?, ?, ?, ?) ' +
      'ON CONFLICT(id) DO UPDATE SET sid = excluded.sid, seen = excluded.seen'
    ).bind(id, b.sid, self.name, now, now).run();
    live.push(self);
  }
  const others = live.filter(r => r.id !== id).slice(0, PRESENCE_SHOW - 1);
  return json({ count: live.length, self: self.name, others: others.map(r => r.name), keys: others.map(peerKey) });
}

async function nsm(req, env, op) {
  if (!['poll', 'send', 'file', 'leave'].includes(op)) return json({ error: 'not_found' }, 404);
  const body = await req.text();
  if (body.length > (op === 'send' ? NSM_FILE + 1024 : 512)) return json({ error: 'too_large' }, 413);
  let b;
  try { b = JSON.parse(body) } catch (_) { return json({ error: 'bad_json' }, 400) }
  if (!b || !validId(b.id) || !validId(b.sid)) return json({ error: 'bad_request' }, 400);
  const id = await sha256(b.id), now = Date.now();
  if (op === 'leave') {
    await env.DB.prepare('DELETE FROM nsm_online WHERE id = ? AND sid = ?').bind(id, b.sid).run();
    return json({ ok: true });
  }
  const me = await env.DB.prepare('SELECT id, name, joined FROM presence WHERE id = ? AND seen > ?').bind(id, now - PRESENCE_TTL).first();
  if (!me) return json({ error: 'no_presence' }, 409);
  if (op === 'poll') return nsmPoll(env, b, me, now);
  if (op === 'send') return nsmSend(env, b, me, now);
  return nsmFile(env, b, me, now);
}

async function nsmPoll(env, b, me, now) {
  const { results } = await env.DB.prepare(
    'SELECT o.id, o.sid, o.seen, o.status, p.name, p.joined FROM nsm_online o JOIN presence p ON p.id = o.id WHERE o.seen > ? AND p.seen > ? ORDER BY p.joined, p.id'
  ).bind(now - PRESENCE_TTL, now - PRESENCE_TTL).all();
  const self = results.find(r => r.id === me.id), status = NSM_STATUS.includes(b.status) ? b.status : 'on';
  if (!self || self.sid !== b.sid || self.status !== status || self.seen < now - PRESENCE_REFRESH)
    await env.DB.batch([
      env.DB.prepare('INSERT INTO nsm_online (id, sid, seen, status) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET sid = excluded.sid, seen = excluded.seen, status = excluded.status').bind(me.id, b.sid, now, status),
      env.DB.prepare('DELETE FROM nsm_online WHERE seen <= ?').bind(now - PRESENCE_TTL),
      env.DB.prepare('DELETE FROM nsm_messages WHERE ts <= ?').bind(now - NSM_TTL),
    ]);
  const online = results.filter(r => r.id !== me.id).slice(0, PRESENCE_SHOW - 1).map(r => ({ name: r.name, key: peerKey(r), status: r.status }));
  if (!Number.isInteger(b.after) || b.after < 0) {
    const last = await env.DB.prepare('SELECT MAX(n) AS n FROM nsm_messages WHERE to_id = ?').bind(me.id).first();
    return json({ online, cur: last && last.n || 0, msgs: [] });
  }
  const r = await env.DB.prepare(
    'SELECT n, from_name, from_key, kind, body, size FROM nsm_messages WHERE to_id = ? AND n > ? AND ts > ? ORDER BY n LIMIT 50'
  ).bind(me.id, b.after, now - NSM_TTL).all();
  const msgs = r.results.map(x => ({ n: x.n, from: x.from_name, key: x.from_key, kind: x.kind, body: x.body, size: x.size }));
  return json({ online, cur: msgs.length ? msgs[msgs.length - 1].n : b.after, msgs });
}

const nsmPut = (env, to, me, now, kind, body, data = null) => env.DB.prepare(
  'INSERT INTO nsm_messages (to_id, from_id, from_name, from_key, kind, body, data, size, ts) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
).bind(to, me.id, me.name, peerKey(me), kind, body, data, data ? data.length : 0, now);

async function nsmSend(env, b, me, now) {
  const file = b.data !== undefined;
  if (typeof b.to !== 'string' || typeof b.key !== 'string') return json({ error: 'bad_request' }, 400);
  if (file ? typeof b.name !== 'string' || !b.name.trim() || b.name.length > 80 || !paintPng(b.data)
    : typeof b.text !== 'string' || !b.text.trim() || b.text.length > NSM_TEXT) return json({ error: 'bad_request' }, 400);
  const to = await env.DB.prepare(
    'SELECT p.id, p.joined FROM presence p JOIN nsm_online o ON o.id = p.id WHERE p.name = ? AND p.seen > ? AND o.seen > ?'
  ).bind(b.to, now - PRESENCE_TTL, now - PRESENCE_TTL).first();
  if (!to || peerKey(to) !== b.key || to.id === me.id) return json({ error: 'offline' }, 409);
  const c = await env.DB.prepare(
    "SELECT COALESCE(SUM(from_id = ?1 AND ts > ?2), 0) AS burst, COALESCE(SUM(from_id = ?1 AND kind = 'file'), 0) AS mine, COALESCE(SUM(kind = 'file'), 0) AS files FROM nsm_messages WHERE ts > ?3"
  ).bind(me.id, now - NSM_BURST, now - NSM_TTL).first();
  if (c.burst >= NSM_BURST_MAX || file && c.mine >= NSM_FILES_EACH) return json({ error: 'too_fast' }, 429);
  if (file && c.files >= NSM_FILES_ALL) return json({ error: 'busy' }, 503);
  await nsmPut(env, to.id, me, now, file ? 'file' : 'text', file ? b.name.trim() : b.text.trim(), file ? b.data : null).run();
  return json({ ok: true });
}

async function nsmFile(env, b, me, now) {
  if (!Number.isInteger(b.n)) return json({ error: 'bad_request' }, 400);
  const f = await env.DB.prepare(
    "DELETE FROM nsm_messages WHERE n = ? AND to_id = ? AND kind = 'file' AND ts > ? RETURNING from_id, body, data"
  ).bind(b.n, me.id, now - NSM_TTL).first();
  if (!f) return json({ error: 'gone' }, 404);
  await nsmPut(env, f.from_id, me, now, b.take ? 'took' : 'refused', f.body).run();
  return json(b.take ? { ok: true, name: f.body, data: f.data } : { ok: true });
}

function paintPng(u) {
  if (typeof u !== 'string' || u.length > NSM_FILE || !/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(u)) return false;
  try {
    const h = Uint8Array.from(atob(u.slice(22, 22 + 32)), c => c.charCodeAt(0)), v = new DataView(h.buffer);
    return v.getUint32(0) === 0x89504e47 && v.getUint32(4) === 0x0d0a1a0a && v.getUint32(12) === 0x49484452 && v.getUint32(16) === PAINT_W && v.getUint32(20) === PAINT_H;
  } catch (_) { return false }
}
