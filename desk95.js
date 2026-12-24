window.DESK95 = (() => {
const G = window.__G, { S, LZ, esc, ico, WI } = G, A = window.D95A || {};
const scr = document.getElementById('scr'), KEY = '1999-desk-v1', ROOM = 2e6;
const PNG = /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/;
const img = k => `<image href="${A[k]}" width="16" height="16" style="image-rendering:auto"/>`;
if (A.bmp) Object.assign(WI, { bin: img('bin'), binf: img('binf'), dbmp: img('bmp') });
else { WI.binf = WI.bin; WI.dbmp = WI.bmp; }

let D = read(), drag = null, skip = false, asks = 0, picked = new Set();

function read() {
  const o = { pos: {}, files: [], bin: [] };
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null'), ok = f => f && typeof f.id === 'string' && typeof f.name === 'string' && PNG.test(f.u);
    if (d && d.v === 1) {
      o.files = (d.files || []).filter(ok);
      o.bin = (d.bin || []).filter(ok);
      for (const [k, p] of Object.entries(d.pos || {})) if (Array.isArray(p) && p.every(Number.isFinite)) o.pos[k] = p;
    }
  } catch (_) {}
  return o;
}
const pack = () => JSON.stringify({ v: 1, ...D });
function write() {
  try { localStorage.setItem(KEY, pack()); return true; } catch (_) { return false; }
}
function change(f) {
  const old = pack();
  f();
  if (pack().length <= Math.max(ROOM, old.length) && write()) return true;
  D = JSON.parse(old);
  return false;
}
const full = () => G.msg(LZ('磁碟空間不足', 'Disk Full'), LZ('磁碟空間不足，無法儲存檔案。請把不要的圖片丟到資源回收筒，再清空資源回收筒。', 'There is not enough disk space. Move pictures you do not need to the Recycle Bin, then empty it.'), false, 'error');
const room = n => pack().length + n + 200 <= ROOM;

const list = () => D.files.slice();
const get = id => D.files.find(f => f.id === id);
const byName = n => D.files.find(f => f.name.toLowerCase() === n.toLowerCase());
const clean = n => {
  const s = [...String(n).replace(/[\\/:*?"<>|\x00-\x1f]/g, '').trim().replace(/(\.bmp)+$/i, '')].slice(0, 32).join('').trim();
  return s ? s + '.bmp' : '';
};
function unique(n) {
  const base = (clean(n) || LZ('未命名', 'Untitled') + '.bmp').slice(0, -4);
  for (let i = 1; ; i++) { const s = base + (i > 1 ? ` (${i})` : '') + '.bmp'; if (!byName(s)) return s; }
}
function add(name, u) {
  const f = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: unique(name), u };
  if (!change(() => D.files.push(f))) { full(); return null; }
  icons();
  return f;
}
function update(id, u) {
  if (change(() => { get(id).u = u; })) return true;
  full();
  return false;
}
function toss(id) {
  const f = get(id);
  if (!f) return;
  change(() => { D.files = D.files.filter(x => x !== f); D.bin.push(f); delete D.pos['df:' + id]; });
  icons();
  binDraw();
}
function restore(ids) {
  change(() => {
    for (const f of D.bin.filter(x => ids.has(x.id))) { f.name = unique(f.name); D.files.push(f); }
    D.bin = D.bin.filter(x => !ids.has(x.id));
  });
  icons();
  binDraw();
}

const box = () => document.querySelector('#dt .ics');
function icons() {
  const B = box();
  if (!B) return;
  B.querySelectorAll('[data-o^="df:"]').forEach(b => { if (!get(b.dataset.o.slice(3))) b.remove(); });
  for (const f of D.files) {
    let b = B.querySelector(`[data-o="df:${f.id}"]`);
    if (!b) {
      B.insertAdjacentHTML('beforeend', `<button class="ic" data-o="df:${f.id}" data-noi18n>${ico('dbmp')}<span></span></button>`);
      b = B.lastElementChild;
    }
    b.lastElementChild.textContent = f.name;
  }
  const bin = B.querySelector('[data-o="bin"] .i');
  if (bin) bin.outerHTML = ico(D.bin.length ? 'binf' : 'bin');
  layout();
}
function layout() {
  const B = box();
  if (!B || drag) return;
  const W = B.clientWidth, H = B.clientHeight, put = [], wait = [];
  const over = (x, y, w, h) => put.find(p => x < p.x + p.w && x + w > p.x && y < p.y + p.h && y + h > p.y);
  const set = (b, x, y) => { b.style.left = x + 'px'; b.style.top = y + 'px'; put.push({ x, y, w: b.offsetWidth, h: b.offsetHeight }); };
  for (const b of B.children) {
    const p = D.pos[b.dataset.o], w = b.offsetWidth, h = b.offsetHeight;
    if (!p) { wait.push(b); continue; }
    const x = Math.max(0, Math.min(p[0], W - w)), y = Math.max(0, Math.min(p[1], H - h));
    if ((x !== p[0] || y !== p[1]) && over(x, y, w, h)) wait.push(b);
    else set(b, x, y);
  }
  next: for (const b of wait) {
    const w = b.offsetWidth, h = b.offsetHeight;
    for (let x = 8; x + w <= W; x += w + 6) {
      for (let y = 12; y + h <= H;) {
        const q = over(x, y, w, h);
        if (!q) { set(b, x, y); continue next; }
        y = q.y + q.h + 6;
      }
    }
    set(b, Math.max(0, W - w), Math.max(0, H - h));
  }
}
let seen = null;
const ro = new ResizeObserver(layout);
function mount() {
  const B = box();
  if (!B) return;
  if (seen !== B) { ro.disconnect(); ro.observe(B); ro.observe(B.firstElementChild); seen = B; }
  drag = null;
  icons();
}

scr.addEventListener('pointerdown', e => {
  const b = e.target.closest('.ics .ic');
  if (!b || e.button || S.hung || drag) return;
  const r = b.getBoundingClientRect();
  drag = { b, id: e.pointerId, x: e.clientX, y: e.clientY, l: b.offsetLeft, t: b.offsetTop, z: r.width / b.offsetWidth || 1, on: false };
});
addEventListener('pointermove', e => {
  const d = drag;
  if (!d || e.pointerId !== d.id) return;
  if (!d.b.isConnected) { drag = null; return; }
  const dx = e.clientX - d.x, dy = e.clientY - d.y;
  if (!d.on) {
    if (Math.hypot(dx, dy) < 6) return;
    d.on = true;
    d.b.classList.add('drg');
    try { d.b.setPointerCapture(d.id); } catch (_) {}
  }
  const B = d.b.parentElement;
  d.b.style.left = Math.max(0, Math.min(B.clientWidth - d.b.offsetWidth, d.l + dx / d.z)) + 'px';
  d.b.style.top = Math.max(0, Math.min(B.clientHeight - d.b.offsetHeight, d.t + dy / d.z)) + 'px';
});
function drop(e, ok) {
  const d = drag;
  if (!d || e.pointerId !== d.id) return;
  drag = null;
  if (!d.on) return;
  d.b.classList.remove('drg');
  skip = true;
  setTimeout(() => { skip = false; });
  if (!d.b.isConnected) return;
  const back = () => { d.b.style.left = d.l + 'px'; d.b.style.top = d.t + 'px'; };
  if (!ok) return back();
  const at = document.elementsFromPoint(e.clientX, e.clientY).find(x => !d.b.contains(x)), hit = s => at && at.closest(s);
  const file = d.b.dataset.o.startsWith('df:') ? d.b.dataset.o.slice(3) : null, chat = hit('#dt > .w[data-nsm]');
  if (hit('.ic[data-o="bin"], #w-bin')) { back(); if (file) toss(file); return; }
  if (chat) { back(); if (file) window.NSM.drop(chat, file); return; }
  if (hit('#dt > .w')) return back();
  change(() => { for (const b of box().children) D.pos[b.dataset.o] = [b.offsetLeft, b.offsetTop]; });
}
addEventListener('pointerup', e => drop(e, true));
addEventListener('pointercancel', e => drop(e, false));
scr.addEventListener('click', e => { if (skip) { skip = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
scr.addEventListener('keydown', e => {
  const b = e.target.closest('.ics .ic[data-o^="df:"]');
  if (e.key !== 'Delete' || !b || !G.kbOK() || S.hung) return;
  e.preventDefault();
  e.stopPropagation();
  toss(b.dataset.o.slice(3));
});
addEventListener('storage', e => { if (e.key === KEY) { D = read(); icons(); binDraw(); } });

function ask(title, body, btns, init) {
  return new Promise(done => {
    const w = G.win('ask' + ++asks, esc(title), `${body}<div class="ok">${btns.map(([v, t]) => `<button class="bv" data-v="${v}">${t}</button>`).join('')}</div>`, 'dlg d9dlg');
    w.dataset.noi18n = '';
    const cover = document.createElement('div');
    cover.className = 'blk';
    cover.style.zIndex = w.style.zIndex;
    w.before(cover);
    const end = v => { cover.remove(); w.remove(); done(v); };
    w.addEventListener('click', e => {
      const b = e.target.closest('[data-v],[data-x]');
      if (!b) return;
      e.stopPropagation();
      if (b.dataset.v === undefined) return end(null);
      const v = w.check ? w.check(b.dataset.v) : b.dataset.v;
      if (v !== undefined) end(v);
    });
    w.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(null); }
      else if (e.key === 'Enter' && e.target.tagName === 'INPUT' && !e.isComposing && G.kbOK()) { e.preventDefault(); e.stopPropagation(); w.querySelector('.ok [data-v]').click(); }
    });
    if (init) init(w);
    else w.querySelector('.ok [data-v]').focus({ preventScroll: true });
  });
}
const quiz = (title, text, btns) => { G.dlgSfx('question'); return ask(title, `<div class="mg"><span class="mi">?</span><p>${esc(text)}</p></div>`, btns); };
const YN = () => [['y', LZ('是', 'Yes')], ['n', LZ('否', 'No')]];

function pick(title, ok) {
  if (!D.files.length) { G.msg(title, LZ('桌面上沒有失意畫家的圖片。', 'There are no Sad Painter pictures on the desktop.'), false, 'info'); return Promise.resolve(null); }
  return ask(title, `<div class="fg d9pick">${D.files.map(f => `<button class="fi" data-f="${f.id}" aria-pressed="false"><img src="${f.u}" alt=""><span>${esc(f.name)}</span></button>`).join('')}</div>`, [['ok', ok], ['', LZ('取消', 'Cancel')]], w => {
    let sel = null;
    const go = w.querySelector('[data-v="ok"]');
    go.disabled = true;
    w.addEventListener('click', e => {
      const b = e.target.closest('[data-f]');
      if (!b) return;
      sel = b.dataset.f;
      go.disabled = false;
      w.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    });
    w.check = v => v ? get(sel) || null : null;
  });
}

function binDraw() {
  const w = document.getElementById('w-bin');
  if (!w) return;
  picked = new Set([...picked].filter(id => D.bin.some(f => f.id === id)));
  w.querySelector('.fg').innerHTML = D.bin.length ? D.bin.map(f => `<button class="fi" data-b="${f.id}" aria-pressed="${picked.has(f.id)}">${ico('dbmp')}<span>${esc(f.name)}</span></button>`).join('') : `<span class="emp">${LZ('資源回收筒是空的。', 'The Recycle Bin is empty.')}</span>`;
  w.querySelector('[data-bin="empty"]').disabled = !D.bin.length;
  w.querySelector('[data-bin="back"]').disabled = !picked.size;
  w.querySelector('.d9s').textContent = LZ(`${D.bin.length} 個物件`, `${D.bin.length} object(s)`);
}
function binWin() {
  const had = document.getElementById('w-bin'), w = G.win('bin', LZ('資源回收筒', 'Recycle Bin'), `<div class="d9b"><button class="bv" data-bin="empty">${LZ('清空資源回收筒', 'Empty Recycle Bin')}</button><button class="bv" data-bin="back">${LZ('還原', 'Restore')}</button></div><div class="fg"></div><div class="d9s"></div>`);
  if (!had) {
    w.dataset.noi18n = '';
    picked.clear();
    w.addEventListener('click', async e => {
      const f = e.target.closest('[data-b]'), b = e.target.closest('[data-bin]');
      if (f) { const id = f.dataset.b; if (!picked.delete(id)) picked.add(id); binDraw(); w.querySelector(`[data-b="${id}"]`).focus({ preventScroll: true }); return; }
      if (!b) return;
      if (b.dataset.bin === 'back') return restore(new Set(picked));
      const ids = new Set(D.bin.map(x => x.id));
      if (await quiz(LZ('確認刪除檔案', 'Confirm File Delete'), LZ(`確定要永久刪除這 ${ids.size} 個檔案嗎？`, `Permanently delete ${ids.size} file(s)?`), YN()) !== 'y') return;
      change(() => { D.bin = D.bin.filter(x => !ids.has(x.id)); });
      icons();
      binDraw();
    });
  }
  binDraw();
  return w;
}

return { KEY, PNG, mount, list, get, byName, clean, unique, add, update, toss, room, full, ask, quiz, pick, YN, binWin };
})();
