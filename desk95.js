window.DESK95 = (() => {
const G = window.__G, { S, LZ, esc, ico, WI } = G, A = window.D95A || {};
const scr = document.getElementById('scr'), KEY = '1999-desk-v1', ROOM = 2e6;
const PNG = /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/;
const img = k => `<image href="${A[k]}" width="16" height="16" style="image-rendering:auto"/>`;
if (A.bmp) Object.assign(WI, { bin: img('bin'), binf: img('binf'), dbmp: img('bmp') });
else { WI.binf = WI.bin; WI.dbmp = WI.bmp; }

let D = read(), drag = null, skip = false, asks = 0, picked = new Set();

function read() {
  const o = { order: [], files: [], bin: [] };
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null'), ok = f => f && typeof f.id === 'string' && typeof f.name === 'string' && PNG.test(f.u);
    if (d && d.v === 1) {
      o.files = (d.files || []).filter(ok);
      o.bin = (d.bin || []).filter(ok);
      if (Array.isArray(d.order)) o.order = d.order.filter(k => typeof k === 'string');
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
  if (change(() => { get(id).u = u; })) { viewDraw(id); return true; }
  full();
  return false;
}
function toss(id) {
  const f = get(id);
  if (!f) return;
  change(() => { D.files = D.files.filter(x => x !== f); D.bin.push({ ...f, at: Date.now() }); D.order = D.order.filter(k => k !== 'df:' + id); });
  icons();
  binDraw();
  viewDraw(id);
}
function restore(ids) {
  change(() => {
    for (const f of D.bin.filter(x => ids.has(x.id))) { f.name = unique(f.name); delete f.at; D.files.push(f); }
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
  const rank = b => { const i = D.order.indexOf(b.dataset.o); return i < 0 ? Infinity : i; }, now = [...B.children], want = now.slice().sort((a, b) => rank(a) === rank(b) ? 0 : rank(a) - rank(b));
  if (!drag && want.some((b, i) => b !== now[i])) B.append(...want);
  layout();
}
function grid(B) {
  const L = [...B.children], w = Math.max(...L.map(b => b.offsetWidth)), h = Math.max(...L.map(b => b.offsetHeight)), H = B.clientHeight;
  const rows = Math.max(1, Math.floor(H / h)), dy = Math.min(h + 6, H / rows), dx = w + 6, top = Math.min(12, H - rows * dy);
  return { rows, dx, dy, top, left: 8 };
}
function layout() {
  const B = box();
  if (!B || drag) return;
  const g = grid(B);
  [...B.children].forEach((b, i) => {
    b.style.left = g.left + Math.floor(i / g.rows) * g.dx + 'px';
    b.style.top = g.top + i % g.rows * g.dy + 'px';
  });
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
  const B = box(), g = grid(B), col = Math.round((d.b.offsetLeft - g.left) / g.dx), row = Math.round((d.b.offsetTop - g.top) / g.dy);
  layout();
  if (!ok) return;
  const at = document.elementsFromPoint(e.clientX, e.clientY).find(x => !d.b.contains(x)), hit = s => at && at.closest(s);
  const file = d.b.dataset.o.startsWith('df:') ? d.b.dataset.o.slice(3) : null, chat = hit('#dt > .w[data-nsm]');
  if (file && hit('.ic[data-o="bin"], #w-bin')) return toss(file);
  if (file && chat) return window.NSM.drop(chat, file);
  if (hit('#dt > .w')) return;
  const rest = [...B.children].filter(b => b !== d.b), i = Math.max(0, col) * g.rows + Math.max(0, Math.min(g.rows - 1, row));
  B.insertBefore(d.b, rest[i] || null);
  layout();
  change(() => { D.order = [...B.children].map(b => b.dataset.o); });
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
addEventListener('storage', e => { if (e.key === KEY) { D = read(); icons(); binDraw(); viewEls().forEach(w => viewDraw(w.id.slice(5))); } });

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

function closeMenu(w) { w.querySelectorAll('.ptd').forEach(d => d.remove()); w.querySelectorAll('.mon').forEach(b => b.classList.remove('mon', 'on')); }
function menu(w, b, html) {
  const was = b.classList.contains('mon'), wb = w.querySelector('.wb');
  closeMenu(w);
  if (was) return;
  b.classList.add('mon', 'on');
  const r = b.getBoundingClientRect(), q = wb.getBoundingClientRect(), z = q.width / wb.offsetWidth || 1, d = document.createElement('div');
  d.className = 'ptd';
  d.innerHTML = html;
  wb.appendChild(d);
  d.style.left = Math.max(0, Math.min((r.left - q.left) / z, wb.clientWidth - d.offsetWidth)) + 'px';
  d.style.top = (r.bottom - q.top) / z + 'px';
}

const size = f => { const b = f.u.slice(f.u.indexOf(',') + 1); return b.length / 4 * 3 - (b.endsWith('==') ? 2 : b.endsWith('=') ? 1 : 0); };
const bytes = n => n < 1024 ? LZ(`${n} 個位元組`, `${n} bytes`) : n < 1048576 ? `${Math.ceil(n / 1024)}KB` : `${(n / 1048576).toFixed(1)}MB`;
const when = t => {
  if (!Number.isFinite(t)) return '';
  const d = new Date(t), h = d.getHours(), c = `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
  return LZ(`1999/${d.getMonth() + 1}/${d.getDate()} ${h < 12 ? '上午' : '下午'} ${c}`, `${d.getMonth() + 1}/${d.getDate()}/99 ${c} ${h < 12 ? 'AM' : 'PM'}`);
};
const COLS = [
  ['name', '名稱', 'Name', f => f.name, f => f.name.toLowerCase()],
  ['from', '原始位置', 'Original Location', () => LZ('C:\\WINDOMS\\桌面', 'C:\\WINDOMS\\Desktop'), () => 0],
  ['at', '刪除日期', 'Date Deleted', f => when(f.at), f => f.at || 0],
  ['type', '類型', 'Type', () => LZ('點陣圖影像', 'Bitmap Image'), () => 0],
  ['size', '大小', 'Size', f => bytes(size(f)), size]];
const BINM = [
  ['file', '檔案(F)', 'File', [['empty', '清空資源回收筒', 'Empty Recycle Bin'], 0, ['back', '還原', 'Restore'], ['del', '刪除', 'Delete'], 0, ['close', '關閉', 'Close']]],
  ['edit', '編輯(E)', 'Edit', [['all', '全選', 'Select All'], ['flip', '反向選擇', 'Invert Selection']]],
  ['view', '檢視(V)', 'View', COLS.map(([k, z, e]) => ['by:' + k, `依${z}排列`, `by ${e}`])],
  ['help', '說明(H)', 'Help', [['about', '關於資源回收筒', 'About Recycle Bin']]]];
let sort = ['name', 1], last = null;
const binWinEl = () => document.getElementById('w-bin');
function binList() {
  const key = COLS.find(c => c[0] === sort[0])[4], cmp = (a, b) => typeof a === 'string' ? a.localeCompare(b, 'zh-Hant') : a - b;
  return D.bin.slice().sort((a, b) => cmp(key(a), key(b)) * sort[1]);
}
function sortBy(k) { sort = [k, sort[0] === k ? -sort[1] : 1]; binDraw(); }
function binDraw() {
  const w = binWinEl();
  if (!w) return;
  picked = new Set([...picked].filter(id => D.bin.some(f => f.id === id)));
  w.querySelector('.d9rs').innerHTML = binList().map(f => `<button type="button" class="d9r" data-b="${f.id}" aria-pressed="${picked.has(f.id)}">${COLS.map((c, i) => `<span>${i ? '' : ico('dbmp')}<em>${esc(c[3](f))}</em></span>`).join('')}</button>`).join('');
  w.querySelectorAll('[data-by]').forEach(b => { if (b.dataset.by === sort[0]) b.dataset.dir = sort[1]; else delete b.dataset.dir; });
  const L = picked.size ? D.bin.filter(f => picked.has(f.id)) : D.bin, n = L.length, st = w.querySelectorAll('.d9st span');
  st[0].textContent = picked.size ? LZ(`已選取 ${n} 個物件`, `${n} object(s) selected`) : LZ(`${n} 個物件`, `${n} object(s)`);
  st[1].textContent = bytes(L.reduce((t, f) => t + size(f), 0));
  document.querySelectorAll('#w-bin .wt>.i, #tbw [data-tw="w-bin"] .i').forEach(i => { i.outerHTML = ico(D.bin.length ? 'binf' : 'bin'); });
}
function choose(id, e) {
  const L = binList().map(f => f.id), a = L.indexOf(last), b = L.indexOf(id);
  if (e.shiftKey && a >= 0) picked = new Set(L.slice(Math.min(a, b), Math.max(a, b) + 1));
  else {
    if (e.ctrlKey || e.metaKey || e.pointerType === 'touch') { if (!picked.delete(id)) picked.add(id); }
    else picked = new Set([id]);
    last = id;
  }
  binDraw();
  binWinEl().querySelector(`[data-b="${id}"]`).focus({ preventScroll: true });
}
async function shred(ids) {
  if (!ids.size) return;
  if (await quiz(LZ('確認刪除檔案', 'Confirm File Delete'), LZ(`確定要永久刪除這 ${ids.size} 個檔案嗎？`, `Permanently delete ${ids.size} file(s)?`), YN()) !== 'y') return;
  change(() => { D.bin = D.bin.filter(x => !ids.has(x.id)); });
  icons();
  binDraw();
}
function binAct(a) {
  if (a.startsWith('by:')) return sortBy(a.slice(3));
  if (a === 'empty') return shred(new Set(D.bin.map(f => f.id)));
  if (a === 'del') return shred(new Set(picked));
  if (a === 'back') return restore(new Set(picked));
  if (a === 'close') { binWinEl().remove(); return G.save(); }
  if (a === 'about') return G.msg(LZ('關於資源回收筒', 'About Recycle Bin'), LZ('Minisoft 資源回收筒<br>Windoms 95', 'Minisoft Recycle Bin<br>Windoms 95'), false, 'info');
  picked = new Set(D.bin.filter(f => a === 'all' || !picked.has(f.id)).map(f => f.id));
  binDraw();
}
const binOff = k => k === 'empty' || k === 'all' || k === 'flip' ? !D.bin.length : (k === 'back' || k === 'del') && !picked.size;
addEventListener('pointerdown', e => { const w = binWinEl(); if (w && !e.target.closest('.mon,.ptd')) closeMenu(w); }, true);
function binWin() {
  const had = binWinEl(), w = G.win('bin', LZ('資源回收筒', 'Recycle Bin'), `<div class="ptm">${BINM.map(([k, z, e]) => `<button type="button" data-bm="${k}">${LZ(z, e)}</button>`).join('')}</div>
<div class="d9t"><div class="d9h">${COLS.map(([k, z, e]) => `<button type="button" data-by="${k}"><em>${LZ(z, e)}</em></button>`).join('')}<i></i></div><div class="d9rs"></div></div>
<div class="d9st"><span role="status"></span><span></span></div>`, 'd9w');
  if (!had) {
    w.dataset.noi18n = '';
    picked.clear();
    w.style.left = '120px';
    w.style.top = '40px';
    w.addEventListener('click', e => {
      const at = q => e.target.closest(q), m = at('[data-bm]'), a = at('[data-na]'), h = at('[data-by]'), f = at('[data-b]');
      if (m) return menu(w, m, BINM.find(x => x[0] === m.dataset.bm)[3].map(i => i ? `<button type="button" data-na="${i[0]}"${binOff(i[0]) ? ' disabled' : ''}${i[0] === 'by:' + sort[0] ? ' class="ck"' : ''}>${LZ(i[1], i[2])}</button>` : '<hr>').join(''));
      if (a) { closeMenu(w); return binAct(a.dataset.na); }
      if (h) return sortBy(h.dataset.by);
      if (f) return choose(f.dataset.b, e);
      if (at('.d9t') && picked.size) { picked.clear(); binDraw(); }
    });
    w.addEventListener('keydown', e => {
      if (!G.kbOK() || S.hung || !e.target.closest('.d9t')) return;
      if (e.key === 'Delete') { e.preventDefault(); e.stopPropagation(); binAct('del'); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') { e.preventDefault(); binAct('all'); }
    });
  }
  binDraw();
  return w;
}

const VWM = [
  ['file', '檔案(F)', 'File', [['edit', '用失意畫家編輯', 'Edit in Sad Painter'], 0, ['close', '關閉', 'Close']]],
  ['view', '檢視(V)', 'View', [['z:1', '實際大小', 'Actual Size'], ['z:2', '放大 200%', 'Zoom 200%'], ['z:0', '符合視窗大小', 'Fit to Window']]],
  ['help', '說明(H)', 'Help', [['about', '關於點陣圖檢視器', 'About Bitmap Viewer']]]];
const viewEls = () => document.querySelectorAll('#dt > .bvw');
function viewDraw(id) {
  const w = document.getElementById('w-bv-' + id), f = get(id);
  if (!w) return;
  if (!f) { w.remove(); return; }
  const img = w.querySelector('.bvp img'), z = +w.dataset.z;
  w.querySelector('.wt b').textContent = f.name;
  if (img.getAttribute('src') !== f.u) img.src = f.u;
  w.querySelector('.bvp').classList.toggle('fit', !z);
  img.style.width = z ? img.naturalWidth * z + 'px' : '';
  img.style.height = z ? img.naturalHeight * z + 'px' : '';
}
function viewAct(w, id, a) {
  if (a === 'edit') return window.PAINT95.openFile(id);
  if (a === 'close') { w.remove(); return G.save(); }
  if (a === 'about') return G.msg(LZ('關於點陣圖檢視器', 'About Bitmap Viewer'), LZ('Minisoft 點陣圖檢視器<br>Windoms 95', 'Minisoft Bitmap Viewer<br>Windoms 95'), false, 'info');
  w.dataset.z = a.slice(2);
  viewDraw(id);
}
function view(id) {
  const f = get(id);
  if (!f) return;
  const had = document.getElementById('w-bv-' + id), w = G.win('bv-' + id, esc(f.name), `<div class="ptm">${VWM.map(([k, z, e]) => `<button type="button" data-vm="${k}">${LZ(z, e)}</button>`).join('')}</div><div class="bvp"><img alt=""></div>`, 'bvw');
  if (!had) {
    w.dataset.noi18n = '';
    w.dataset.o = 'df:' + id;
    w.dataset.z = '1';
    const n = viewEls().length - 1;
    w.style.left = 90 + n % 6 * 24 + 'px';
    w.style.top = 20 + n % 6 * 24 + 'px';
    w.querySelector('.bvp img').onload = () => viewDraw(id);
    w.addEventListener('click', e => {
      const m = e.target.closest('[data-vm]'), a = e.target.closest('[data-va]');
      if (m) return menu(w, m, VWM.find(x => x[0] === m.dataset.vm)[3].map(i => i ? `<button type="button" data-va="${i[0]}"${i[0] === 'z:' + w.dataset.z ? ' class="ck"' : ''}>${LZ(i[1], i[2])}</button>` : '<hr>').join(''));
      if (a) { closeMenu(w); viewAct(w, id, a.dataset.va); }
    });
  }
  viewDraw(id);
  return w;
}
addEventListener('pointerdown', e => { if (!e.target.closest('.mon,.ptd')) viewEls().forEach(closeMenu); }, true);

return { KEY, PNG, mount, list, get, byName, clean, unique, add, update, toss, room, full, ask, quiz, pick, YN, binWin, menu, closeMenu, view };
})();
