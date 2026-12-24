window.NSM = (() => {
const G = window.__G, D = window.DESK95, { S, LZ, esc, ico, WI, NET, PEER } = G, A = window.D95A || {};
const APP = 'NSM Messenger', CUR = '1999-nsm-cur', MAX = 300;
const pic = (k, alt) => { WI[k] = A[k] ? `<image href="${A[k]}" width="16" height="16" style="image-rendering:auto"/>` : WI[alt]; };
pic('nsm', 'net'); pic('nsmon', 'comp'); pic('nsmoff', 'comp'); pic('send', 'txt');
const N = { st: 'off', on: [], cur: null, chats: new Map(), n: 0, timer: 0, busy: false };
try { const c = sessionStorage.getItem(CUR); if (c !== null && /^\d+$/.test(c)) N.cur = +c; } catch (_) {}

const main = () => document.getElementById('w-nsm');
const alive = () => S.on && S.mode === 'desk' && !S.hung && !!(main() || [...N.chats.values()].some(c => c.w && c.w.isConnected));
const online = () => N.st === 'on';
const keyOf = (name, key) => key + '\n' + name;
const later = ms => { clearTimeout(N.timer); N.timer = setTimeout(tick, ms); };
const time = t => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

async function api(path, body) {
  try {
    const r = await fetch('/api/nsm/' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: PEER.id, sid: PEER.sid, ...body }) });
    if (!/json/.test(r.headers.get('content-type') || '')) return { error: 'net' };
    return await r.json();
  } catch (_) { return { error: 'net' }; }
}
function leave() {
  const was = online();
  N.st = 'off';
  N.on = [];
  if (was) try { navigator.sendBeacon('/api/nsm/leave', new Blob([JSON.stringify({ id: PEER.id, sid: PEER.sid })], { type: 'application/json' })); } catch (_) {}
}
function state(st) { if (N.st !== st) { N.st = st; draw(); N.chats.forEach(foot); } }
async function tick() {
  if (N.busy) return;
  clearTimeout(N.timer);
  if (!alive()) return leave();
  if (NET.st !== 'on') { leave(); state('nonet'); return later(700); }
  if (N.st === 'nonet' || N.st === 'off') state('sign');
  N.busy = true;
  const d = await api('poll', N.cur === null ? {} : { after: N.cur });
  N.busy = false;
  if (!alive() || NET.st !== 'on') { if (!d.error) N.st = 'on'; return tick(); }
  if (d.error) {
    if (d.error === 'no_presence') { await G.peerBeat(); if (PEER.d) return later(300); }
    N.on = [];
    state('err');
    return later(8000);
  }
  N.on = Array.isArray(d.online) ? d.online : [];
  state('on');
  if (Number.isInteger(d.cur)) { N.cur = d.cur; try { sessionStorage.setItem(CUR, d.cur); } catch (_) {} }
  (d.msgs || []).forEach(take);
  draw();
  N.chats.forEach(foot);
  later(document.hidden ? 15000 : [...N.chats.values()].some(c => c.w && c.w.isConnected) ? 3000 : 6000);
}
addEventListener('pagehide', leave);
addEventListener('pageshow', e => { if (e.persisted) tick(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && alive()) tick(); });

function draw() {
  const w = main();
  if (!w) return;
  const L = w.querySelector('.nsl'), me = w.querySelector('.nsm-me');
  me.innerHTML = ico(online() ? 'nsmon' : 'nsmoff') + '<div><b></b><span></span></div>';
  me.querySelector('b').textContent = PEER.d ? PEER.d.self : APP;
  me.querySelector('span').textContent = { on: LZ('線上', 'Online'), nonet: LZ('尚未連線', 'Not connected'), err: LZ('無法登入', 'Cannot sign in') }[N.st] || LZ('正在登入...', 'Signing in...');
  if (!online()) {
    L.dataset.k = '';
    L.innerHTML = N.st === 'nonet' ? `<div class="nse"><p>${LZ('這台電腦還沒有連上網路。', 'This computer is not connected to the Internet.')}</p><button type="button" class="bv" data-o="dial">${LZ('連線到 HiiNet', 'Connect To HiiNet')}</button></div>`
      : N.st === 'err' ? `<div class="nse"><p>${LZ('暫時無法登入 NSM 服務，稍後會自動重試。', 'The NSM service is not available right now. It will retry automatically.')}</p></div>` : `<div class="nse"><p>${LZ('正在登入...', 'Signing in...')}</p></div>`;
    return;
  }
  const ks = new Set(N.on.map(f => f.key + '\n' + f.name)), P = PEER.d || { others: [] }, off = P.others.map((name, i) => ({ name, key: (P.keys || [])[i] || '' })).filter(f => !ks.has(keyOf(f.name, f.key)));
  const k = JSON.stringify([N.on, off]);
  if (L.dataset.k === k) return;
  L.dataset.k = k;
  const row = on => f => `<button type="button" class="nsf"${on ? ` data-who="${esc(f.key)}" data-name="${esc(f.name)}"` : ' disabled'}>${ico(on ? 'nsmon' : 'nsmoff')}<span>${esc(f.name)}</span></button>`;
  L.innerHTML = `<h5>${LZ('線上的朋友', 'Friends Online')} (${N.on.length})</h5>${N.on.map(row(1)).join('') || `<p>${LZ('目前沒有朋友上線。', 'No friends are online.')}</p>`}<h5>${LZ('離線的朋友', 'Friends Not Online')} (${off.length})</h5>${off.map(row(0)).join('') || `<p>${LZ('沒有其他朋友。', 'No other friends.')}</p>`}`;
}
function open() {
  const had = main(), w = G.win('nsm', APP, '<div class="nsm-me"></div><div class="nsl"></div>', 'nsw');
  if (!had) {
    w.dataset.noi18n = '';
    w.style.left = '500px';
    w.style.top = '16px';
    if (document.getElementById('scr').classList.contains('lo')) w.style.left = '370px';
    w.addEventListener('click', e => { const f = e.target.closest('[data-who]'); if (f) chat(f.dataset.name, f.dataset.who); });
    if (N.st === 'off') N.st = 'sign';
    if (performance.now() - PEER.t > 2000) G.peerBeat();
    tick();
  }
  draw();
  return w;
}

function chat(name, key, quiet) {
  const k = keyOf(name, key);
  let c = N.chats.get(k);
  if (!c) N.chats.set(k, c = { k, name, key, no: ++N.n, lines: [], w: null });
  if (c.w && c.w.isConnected) {
    if (!quiet) { G.win('nsc' + c.no); c.w.querySelector('input').focus({ preventScroll: true }); }
    return c;
  }
  const w = c.w = G.win('nsc' + c.no, LZ(`${esc(name)} - 交談`, `${esc(name)} - Conversation`), `<div class="nst">${LZ('收件者：', 'To: ')}<b>${esc(name)}</b></div><div class="nsg" role="log" tabindex="0"></div><div class="nsb"><button type="button" class="bv" data-ns="file">${ico('send')}${LZ('傳送圖片...', 'Send a Picture...')}</button></div><form class="nsi"><input type="text" maxlength="${MAX}" aria-label="${LZ('訊息', 'Message')}"><button class="bv">${LZ('傳送', 'Send')}</button></form><div class="d9s"></div>`, 'nsx');
  w.dataset.noi18n = '';
  w.dataset.nsm = k;
  w.style.left = 40 + c.no * 22 % 110 + 'px';
  w.style.top = 24 + c.no * 22 % 88 + 'px';
  const i = w.querySelector('input');
  G.kbGate(i);
  w.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const t = i.value.trim(); if (!t || !G.kbOK()) return; i.value = ''; say(c, t); });
  i.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); if (e.key === 'Enter' && e.isComposing) e.preventDefault(); });
  w.addEventListener('click', async e => {
    if (e.target.closest('[data-ns="file"]')) { const f = await D.pick(LZ('傳送圖片', 'Send a Picture'), LZ('傳送', 'Send')); if (f) give(c, f); return; }
    const b = e.target.closest('[data-get]');
    if (b) answer(c, c.lines[+b.dataset.l], b.dataset.get === '1');
  });
  if (quiet) w.classList.add('min', 'fl');
  else i.focus({ preventScroll: true });
  log(c);
  foot(c);
  if (!N.busy) later(300);
  return c;
}
function foot(c) {
  if (!c.w || !c.w.isConnected) return;
  const here = online() && N.on.some(f => f.name === c.name && f.key === c.key), last = c.lines.filter(l => l.who === 'peer').pop();
  c.w.querySelector('.d9s').textContent = !online() ? LZ('你目前沒有連線。', 'You are not connected.') : !here ? LZ(`${c.name} 已離線。`, `${c.name} is offline.`) : last ? LZ(`最後收到訊息：${time(last.t)}`, `Last message received at ${time(last.t)}.`) : LZ('線上', 'Online');
}
function log(c) {
  if (!c.w || !c.w.isConnected) return;
  const g = c.w.querySelector('.nsg');
  g.innerHTML = c.lines.map((l, i) => {
    const img = l.u ? `<img src="${l.u}" alt="">` : '';
    if (l.who === 'sys') return `<p class="sys">${esc(l.text)}</p>${img}`;
    const o = l.offer, act = o ? o.st === 'ask' ? `<div><button type="button" class="bv" data-get="1" data-l="${i}">${LZ('接收', 'Accept')}</button> <button type="button" class="bv" data-get="0" data-l="${i}">${LZ('拒絕', 'Decline')}</button></div>` : o.st === 'busy' ? `<div>${LZ('正在接收...', 'Receiving...')}</div>` : '' : '';
    return `<p class="${l.who}"><b>${esc(l.who === 'me' ? PEER.d ? PEER.d.self : LZ('我', 'Me') : c.name)}${LZ(' 說：', ' says:')}</b><span>${esc(l.text)}</span></p>${act}${img}`;
  }).join('');
  g.scrollTop = g.scrollHeight;
}
function put(c, l) { const x = { t: Date.now(), ...l }; c.lines.push(x); if (c.lines.length > 200) c.lines.shift(); log(c); foot(c); return x; }
const why = (c, e) => ({
  offline: LZ(`${c.name} 已離線，無法傳送。`, `${c.name} is offline. Not sent.`),
  too_fast: LZ('傳得太快了，請稍等一下再傳。', 'You are sending too fast. Wait a moment and try again.'),
  busy: LZ('NSM 服務忙線中，請稍後再傳。', 'The NSM service is busy. Try again later.'),
  too_large: LZ('檔案太大，無法傳送。', 'The file is too large to send.'),
  gone: LZ('檔案傳送已逾時。', 'The file transfer has expired.')
}[e] || LZ('無法連線到 NSM 服務，沒有傳送成功。', 'Cannot reach the NSM service. Not sent.'));
const sys = (c, text, u) => put(c, { who: 'sys', text, u });
async function say(c, text) {
  if (!online()) return sys(c, LZ('你目前沒有連線，無法傳送訊息。', 'You are not connected. Message not sent.'));
  put(c, { who: 'me', text });
  const r = await api('send', { to: c.name, key: c.key, text });
  if (r.error) sys(c, why(c, r.error) + LZ(`（${text}）`, ` (${text})`));
  else traffic(text.length * 3, 0);
}
async function give(c, f) {
  if (!online()) return sys(c, LZ('你目前沒有連線，無法傳送檔案。', 'You are not connected. File not sent.'));
  sys(c, LZ(`正在傳送「${f.name}」，等待 ${c.name} 接收...`, `Sending ${f.name}. Waiting for ${c.name} to accept...`), f.u);
  const r = await api('send', { to: c.name, key: c.key, name: f.name, data: f.u });
  if (r.error) sys(c, why(c, r.error));
  else traffic(f.u.length, 0);
}
function traffic(tx, rx) { NET.tx += tx; NET.rx += rx; NET.rxT = performance.now() + 400; }
function take(m) {
  if (!m || typeof m.from !== 'string' || typeof m.body !== 'string') return;
  const c = chat(m.from, String(m.key || ''), true);
  if (m.kind === 'text') put(c, { who: 'peer', text: m.body });
  else if (m.kind === 'file') put(c, { who: 'peer', text: LZ(`想傳送「${m.body}」給你（${Math.ceil(m.size * .75 / 1024)} KB）。`, `would like to send you ${m.body} (${Math.ceil(m.size * .75 / 1024)} KB).`), offer: { n: m.n, name: m.body, size: m.size, st: 'ask' } });
  else if (m.kind === 'took') sys(c, LZ(`${c.name} 已接收「${m.body}」。`, `${c.name} accepted ${m.body}.`));
  else if (m.kind === 'refused') sys(c, LZ(`${c.name} 拒絕了「${m.body}」。`, `${c.name} declined ${m.body}.`));
  c.w.classList.add('fl');
  traffic(0, m.body.length * 3);
}
async function answer(c, l, yes) {
  const o = l && l.offer;
  if (!o || o.st !== 'ask') return;
  if (yes && !D.room(o.size)) return D.full();
  if (!online()) return sys(c, LZ('你目前沒有連線。', 'You are not connected.'));
  o.st = 'busy';
  log(c);
  const r = await api('file', { n: o.n, take: yes });
  if (r.error) { o.st = r.error === 'gone' ? 'done' : 'ask'; return sys(c, r.error === 'gone' ? why(c, 'gone') : LZ('接收失敗，請再試一次。', 'The transfer failed. Try again.')); }
  o.st = 'done';
  if (!yes) return sys(c, LZ(`你拒絕了「${o.name}」。`, `You declined ${o.name}.`));
  const f = D.PNG.test(r.data) && D.add(r.name, r.data);
  if (!f) return log(c);
  traffic(0, r.data.length);
  sys(c, LZ(`已接收「${f.name}」，存到桌面。`, `Received ${f.name} and saved it to the desktop.`), f.u);
}
function drop(w, id) { const c = N.chats.get(w.dataset.nsm), f = D.get(id); if (c && f) { w.classList.remove('min'); give(c, f); } }

return { open, drop, tick };
})();
