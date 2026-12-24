window.NSM = (() => {
const G = window.__G, D = window.DESK95, { S, LZ, esc, ico, WI, NET, PEER } = G, A = window.D95A || {};
const APP = 'NSM Messenger', CUR = '1999-nsm-cur', MAX = 300;
const pic = (k, src, alt) => { WI[k] = src ? `<image href="${src}" width="16" height="16" style="image-rendering:auto"/>` : WI[alt]; }, B = A.nsmArt || {};
pic('nsm', B.app, 'net'); pic('nson', B.on, 'comp'); pic('nsaway', B.away, 'comp'); pic('nsbusy', B.busy, 'comp'); pic('nsoff', B.off, 'comp');
pic('nsmail', B.mail, 'txt'); pic('nsup', B.up, 'txt'); pic('nsdn', B.down, 'txt'); pic('nsfind', B.find, 'net'); pic('nsmsg', B.msg, 'txt'); pic('nspic', B.pic, 'bmp'); pic('nstel', B.tel, 'dun'); pic('nspaint', A.paint, 'bmp');
const STAT = { on: ['線上', 'Online'], busy: ['忙碌', 'Busy'], away: ['離開', 'Away'] }, UIK = '1999-nsm-ui';
const MENUS = [
  ['file', '檔案(F)', 'File', [['st:on', '線上', 'Online'], ['st:busy', '忙碌', 'Busy'], ['st:away', '離開', 'Away'], 0, ['exit', '結束', 'Exit']]],
  ['act', '動作(A)', 'Actions', [['msg', '傳送即時訊息...', 'Send an Instant Message...'], ['pic', '傳送圖片...', 'Send a Picture...'], ['tel', '撥打電話...', 'Make a Phone Call...']]],
  ['tool', '工具(T)', 'Tools', [['find', '網路上的芳鄰', 'Network Neighborhood'], ['paint', '失意畫家', 'Sad Painter']]],
  ['help', '說明(H)', 'Help', [['about', '關於 NSM Messenger', 'About NSM Messenger']]]];
const WANT = [['find', 'nsfind', '尋找朋友', 'Find a Friend'], ['msg', 'nsmsg', '傳送即時訊息', 'Send an Instant Message'], ['pic', 'nspic', '傳送圖片', 'Send a Picture'], ['tel', 'nstel', '撥打電話', 'Make a Phone Call'], ['paint', 'nspaint', '用失意畫家畫圖', 'Draw in Sad Painter']];
let V = { st: 'on', shut: [] };
try { const v = JSON.parse(localStorage.getItem(UIK) || 'null'); if (v && STAT[v.st] && Array.isArray(v.shut)) V = v; } catch (_) {}
const keepUi = () => { try { localStorage.setItem(UIK, JSON.stringify(V)); } catch (_) {} };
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
const stat = f => STAT[f.status] ? f.status : 'on';
function setStatus(st) { V.st = st; keepUi(); draw(); if (alive()) tick(); }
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
  const d = await api('poll', { status: V.st, ...(N.cur === null ? {} : { after: N.cur }) });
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
  me.querySelector('.nsm-av').innerHTML = ico(online() ? 'ns' + V.st : 'nsoff');
  me.querySelector('b').textContent = PEER.d ? PEER.d.self : LZ('訪客', 'Guest');
  me.querySelector('i').textContent = `(${{ on: LZ(...STAT[V.st]), nonet: LZ('尚未連線', 'Not connected'), err: LZ('無法登入', 'Cannot sign in') }[N.st] || LZ('正在登入...', 'Signing in...')})`;
  w.querySelectorAll('[data-na="msg"],[data-na="pic"]').forEach(x => { x.disabled = !N.on.length; });
  const shut = k => V.shut.includes(k), P = PEER.d || { others: [] }, ks = new Set(N.on.map(f => keyOf(f.name, f.key)));
  const off = P.others.map((name, i) => ({ name, key: (P.keys || [])[i] || '' })).filter(f => !ks.has(keyOf(f.name, f.key)));
  w.querySelector('.nsw-do').classList.toggle('shut', shut('do'));
  w.querySelector('.nsw-do>button').setAttribute('aria-expanded', String(!shut('do')));
  const k = JSON.stringify([N.st, N.on, off, V.shut]);
  if (L.dataset.k === k) return;
  L.dataset.k = k;
  if (!online()) {
    L.innerHTML = N.st === 'nonet' ? `<div class="nse"><p>${LZ('這台電腦還沒有連上網路。', 'This computer is not connected to the Internet.')}</p><button type="button" class="bv" data-o="dial">${LZ('連線到 HiiNet', 'Connect To HiiNet')}</button></div>`
      : `<div class="nse"><p>${N.st === 'err' ? LZ('暫時無法登入 NSM 服務，稍後會自動重試。', 'The NSM service is not available right now. It will retry automatically.') : LZ('正在登入...', 'Signing in...')}</p></div>`;
    return;
  }
  const row = on => f => `<button type="button" class="nsf"${on ? ` data-who="${esc(f.key)}" data-name="${esc(f.name)}"` : ' disabled'} title="${esc(f.name)}">${ico(on ? 'ns' + stat(f) : 'nsoff')}<span>${esc(f.name)}${on && stat(f) !== 'on' ? ` (${LZ(...STAT[stat(f)])})` : ''}</span></button>`;
  const group = (id, name, list, on) => `<button type="button" class="nsh${shut(id) ? ' shut' : ''}" data-shut="${id}" aria-expanded="${!shut(id)}">${ico('nsup')}<span>${name} (${list.length})</span></button>${shut(id) ? '' : list.map(row(on)).join('')}`;
  L.innerHTML = `<button type="button" class="nsf nsmail" data-o="ie">${ico('nsmail')}<span>${LZ('沒有新的電子郵件', 'No new e-mail messages')}</span></button>${group('on', LZ('線上', 'Online'), N.on, 1)}${group('off', LZ('離線', 'Not Online'), off, 0)}`;
}
async function friend(title) {
  if (N.on.length < 2) return N.on[0] || null;
  const L = N.on.slice();
  const v = await D.ask(title, `<div class="nsk">${L.map((f, i) => `<button type="button" class="nsf" data-v="${i}">${ico('ns' + stat(f))}<span>${esc(f.name)}</span></button>`).join('')}</div>`, [['', LZ('取消', 'Cancel')]]);
  return v ? L[+v] : null;
}
async function act(a) {
  if (a.startsWith('st:')) return setStatus(a.slice(3));
  if (a === 'exit') { main().remove(); return G.save(); }
  if (a === 'find') return G.openT('hood');
  if (a === 'paint') return G.openT('paint');
  if (a === 'about') return G.msg(LZ('關於 NSM Messenger', 'About NSM Messenger'), 'Minisoft NSM Messenger<br>Windoms 95');
  if (a === 'tel') return G.msg(LZ('撥打電話', 'Make a Phone Call'), NET.st === 'on' && S.mdm === '56k' ? LZ('電話線正在上網，沒辦法打電話。', 'The phone line is busy with the Internet connection.') : LZ('找不到話筒，沒辦法打電話。', 'No handset was found, so you cannot make a call.'), false, 'error');
  const title = a === 'msg' ? LZ('傳送即時訊息', 'Send an Instant Message') : LZ('傳送圖片', 'Send a Picture'), f = await friend(title);
  if (!f) return;
  const c = chat(f.name, f.key);
  if (a === 'pic') { const p = await D.pick(title, LZ('傳送', 'Send')); if (p) give(c, p); }
}
function closeMenu(w) { w.querySelectorAll('.ptd').forEach(d => d.remove()); w.querySelectorAll('.mon').forEach(b => b.classList.remove('mon', 'on')); }
function menu(w, b, items) {
  const was = b.classList.contains('mon'), wb = w.querySelector('.wb');
  closeMenu(w);
  if (was) return;
  b.classList.add('mon', 'on');
  const r = b.getBoundingClientRect(), q = wb.getBoundingClientRect(), z = q.width / wb.offsetWidth || 1, d = document.createElement('div');
  d.className = 'ptd';
  d.innerHTML = items.map(i => i ? `<button type="button" data-na="${i[0]}"${/^(msg|pic)$/.test(i[0]) && !N.on.length ? ' disabled' : ''}${i[0] === 'st:' + V.st ? ' class="ck"' : ''}>${LZ(i[1], i[2])}</button>` : '<hr>').join('');
  wb.appendChild(d);
  d.style.left = Math.max(0, Math.min((r.left - q.left) / z, wb.clientWidth - d.offsetWidth)) + 'px';
  d.style.top = (r.bottom - q.top) / z + 'px';
}
addEventListener('pointerdown', e => { const w = main(); if (w && !e.target.closest('.mon,.ptd')) closeMenu(w); }, true);
function open() {
  const had = main(), w = G.win('nsm', APP, `<div class="ptm">${MENUS.map(([k, z, e]) => `<button type="button" data-nm="${k}">${LZ(z, e)}</button>`).join('')}</div>
<div class="nsp"><div class="nsm-me"><button type="button" class="nsm-av" data-nm="st" aria-label="${LZ('變更狀態', 'Change status')}"></button><div><small>${LZ('我的狀態：', 'My Status:')}</small><p><b></b> <i></i></p></div></div><div class="nsline"></div>
<div class="nsl"></div><div class="nsw-do"><button type="button" data-shut="do">${ico('nsdn')}<span>${LZ('我想要...', 'I want to...')}</span></button><div>${WANT.map(([a, i, z, e]) => `<button type="button" class="nsf" data-na="${a}">${ico(i)}<span>${LZ(z, e)}</span></button>`).join('')}</div></div></div>
<div class="nsad">${B.banner ? `<img src="${B.banner}" alt="NSM Messenger">` : 'NSM Messenger'}<div class="nsline"></div></div>`, 'nsw');
  if (!had) {
    w.dataset.noi18n = '';
    if (B.water) w.querySelector('.nsl').style.backgroundImage = `url(${B.water})`;
    const lo = document.getElementById('scr').classList.contains('lo');
    w.style.left = lo ? '376px' : '530px';
    w.style.top = lo ? '2px' : '16px';
    w.querySelector('.wt b').insertAdjacentHTML('beforebegin', ico('nsm'));
    w.addEventListener('click', e => {
      const at = q => e.target.closest(q), f = at('[data-who]'), m = at('[data-nm]'), a = at('[data-na]'), h = at('[data-shut]');
      if (m) return menu(w, m, m.dataset.nm === 'st' ? MENUS[0][3].slice(0, 3) : MENUS.find(x => x[0] === m.dataset.nm)[3]);
      if (a) { closeMenu(w); return act(a.dataset.na); }
      if (h) { const k = h.dataset.shut; V.shut = V.shut.includes(k) ? V.shut.filter(x => x !== k) : [...V.shut, k]; keepUi(); return draw(); }
      if (f) chat(f.dataset.name, f.dataset.who);
    });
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
  const w = c.w = G.win('nsc' + c.no, LZ(`${esc(name)} - 交談`, `${esc(name)} - Conversation`), `<div class="nsp"><div class="nst">${ico('nson')}<div><small>${LZ('收件者：', 'To:')}</small><b>${esc(name)}</b></div></div><div class="nsline"></div><div class="nsg" role="log" tabindex="0"></div><div class="nsb"><button type="button" class="nsf" data-ns="file">${ico('nspic')}<span>${LZ('傳送圖片', 'Send a Picture')}</span></button></div></div><form class="nsi"><input type="text" maxlength="${MAX}" aria-label="${LZ('訊息', 'Message')}"><button class="bv">${LZ('傳送', 'Send')}</button></form><div class="d9s"></div>`, 'nsx');
  w.dataset.noi18n = '';
  w.dataset.nsm = k;
  w.querySelector('.wt b').insertAdjacentHTML('beforebegin', ico('nsm'));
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
  const peer = online() && N.on.find(f => f.name === c.name && f.key === c.key), here = !!peer, last = c.lines.filter(l => l.who === 'peer').pop();
  const av = here ? 'ns' + stat(peer) : 'nsoff', t = c.w.querySelector('.nst');
  if (t.dataset.av !== av) { t.dataset.av = av; t.querySelector('.i').outerHTML = ico(av); }
  c.w.querySelector('.d9s').textContent = !online() ? LZ('你目前沒有連線。', 'You are not connected.') : !here ? LZ(`${c.name} 已離線。`, `${c.name} is offline.`) : last ? LZ(`最後收到訊息：${time(last.t)}`, `Last message received at ${time(last.t)}.`) : LZ(...STAT[stat(peer)]);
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
