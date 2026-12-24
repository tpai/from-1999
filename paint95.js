window.PAINT95 = (() => {
const G = window.__G, D = window.DESK95, { LZ, esc } = G, A = window.D95A || {};
const W = 440, H = 320, APP = LZ('失意畫家', 'Sad Painter');
const COLORS = ['#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080', '#808040', '#004040', '#0080ff', '#004080', '#4000ff', '#804000',
  '#ffffff', '#c0c0c0', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ffff80', '#00ff80', '#80ffff', '#8080ff', '#ff0080', '#ff8040'];
const TOOLS = [['free', '任意範圍選取', 'Free-Form Select'], ['sel', '選取', 'Select'], ['eraser', '橡皮擦', 'Eraser'], ['fill', '填入色彩', 'Fill With Color'], ['pick', '挑選顏色', 'Pick Color'], ['zoom', '放大鏡', 'Magnifier'], ['pencil', '鉛筆', 'Pencil'], ['brush', '粉刷', 'Brush'], ['spray', '噴槍', 'Airbrush'], ['text', '文字', 'Text'], ['line', '直線', 'Line'], ['curve', '曲線', 'Curve'], ['rect', '矩形', 'Rectangle'], ['poly', '多邊形', 'Polygon'], ['oval', '橢圓', 'Ellipse'], ['round', '圓角矩形', 'Rounded Rectangle']];
const MENUS = [
  ['file', '檔案(F)', 'File', [['new', '開新檔案', 'New'], ['open', '開啟舊檔...', 'Open...'], ['save', '儲存檔案', 'Save'], ['saveas', '另存新檔...', 'Save As...'], 0, ['print', '列印...', 'Print...'], 0, ['exit', '結束', 'Exit']]],
  ['edit', '編輯(E)', 'Edit', [['undo', '復原', 'Undo'], ['redo', '取消復原', 'Repeat'], 0, ['cut', '剪下', 'Cut'], ['copy', '複製', 'Copy'], ['paste', '貼上', 'Paste'], ['del', '清除選取的部分', 'Clear Selection'], ['all', '全選', 'Select All']]],
  ['image', '影像(I)', 'Image', [['fliph', '水平翻轉', 'Flip Horizontal'], ['flipv', '垂直翻轉', 'Flip Vertical'], ['invert', '色彩對換', 'Invert Colors'], ['clear', '清除影像', 'Clear Image']]],
  ['help', '說明(H)', 'Help', [['about', '關於失意畫家', 'About Sad Painter']]]];
const BRUSHES = [['o', 7], ['o', 4], ['o', 1], ['q', 8], ['q', 5], ['q', 2], ['/', 8], ['/', 5], ['/', 2], ['\\', 8], ['\\', 5], ['\\', 2]];
const NAME = LZ('未命名', 'Untitled');
let P = null, clip = null;

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ctxOf = c => { const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; return x; };
const alive = () => P && P.w.isConnected ? P : null;

function dab(g, x, y, kind, n) {
  const o = n >> 1;
  if (kind === 'q' || n < 3) return g.fillRect(x - o, y - o, n, n);
  if (kind === 'o') {
    const r = n / 2;
    for (let i = 0; i < n; i++) {
      const d = i + .5 - r, s = Math.round(Math.sqrt(r * r - d * d));
      g.fillRect(x - o + Math.round(r - s), y - o + i, Math.max(1, s * 2 - (n & 1 && s * 2 > n ? 1 : 0)), 1);
    }
    return;
  }
  for (let i = 0; i < n; i++) g.fillRect(x - o + (kind === '/' ? n - 1 - i : i), y - o + i, 2, 1);
}
function stroke(g, x0, y0, x1, y1, kind, n) {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  for (let e = dx + dy; ;) {
    dab(g, x0, y0, kind, n);
    if (x0 === x1 && y0 === y1) return;
    const t = 2 * e;
    if (t >= dy) { e += dy; x0 += sx; }
    if (t <= dx) { e += dx; y0 += sy; }
  }
}
function path(g, pts, n, closed) {
  for (let i = 1; i < pts.length; i++) stroke(g, ...pts[i - 1], ...pts[i], 'o', n);
  if (closed && pts.length > 1) stroke(g, ...pts[pts.length - 1], ...pts[0], 'o', n);
}
function solid(g, pts) {
  const ys = pts.map(p => p[1]), y1 = Math.min(H, Math.max(...ys));
  for (let y = Math.max(0, Math.min(...ys)); y <= y1; y++) {
    const xs = [], s = y + .01;
    pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if (a[1] > s !== b[1] > s) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); });
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) { const l = Math.ceil(xs[i]), r = Math.floor(xs[i + 1]); if (r >= l) g.fillRect(l, y, r - l + 1, 1); }
  }
}
function outline(tool, a, b) {
  const x0 = Math.min(a[0], b[0]), y0 = Math.min(a[1], b[1]), x1 = Math.max(a[0], b[0]), y1 = Math.max(a[1], b[1]);
  if (tool === 'rect') return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const w = x1 - x0, h = y1 - y0, L = [], arc = (cx, cy, rx, ry, from, to, n) => { for (let i = 0; i <= n; i++) { const t = (from + (to - from) * i / n) * Math.PI / 2; L.push([Math.round(cx + Math.cos(t) * rx), Math.round(cy + Math.sin(t) * ry)]); } };
  if (tool === 'oval') { arc((x0 + x1) / 2, (y0 + y1) / 2, w / 2, h / 2, 0, 4, 96); return L; }
  const r = Math.min(9, w / 2, h / 2);
  arc(x1 - r, y1 - r, r, r, 0, 1, 8); arc(x0 + r, y1 - r, r, r, 1, 2, 8); arc(x0 + r, y0 + r, r, r, 2, 3, 8); arc(x1 - r, y0 + r, r, r, 3, 4, 8);
  return L;
}
const bez = (a, c, d, b) => Array.from({ length: 41 }, (_, i) => { const t = i / 40, u = 1 - t, f = k => Math.round(u * u * u * a[k] + 3 * u * u * t * c[k] + 3 * u * t * t * d[k] + t * t * t * b[k]); return [f(0), f(1)]; });
function flood(g, x, y, hex) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const im = g.getImageData(0, 0, W, H), d = new Uint32Array(im.data.buffer), v = parseInt(hex.slice(1), 16);
  const to = (0xff000000 | (v & 255) << 16 | v & 0xff00 | v >> 16) >>> 0, from = d[y * W + x];
  if (from === to) return;
  const st = [y * W + x];
  while (st.length) {
    let p = st.pop();
    if (d[p] !== from) continue;
    const row = Math.floor(p / W) * W;
    while (p > row && d[p - 1] === from) p--;
    for (let up = 0, dn = 0; p < row + W && d[p] === from; p++) {
      d[p] = to;
      if (p >= W) { if (d[p - W] === from) { if (!up) st.push(p - W); up = 1; } else up = 0; }
      if (p + W < d.length) { if (d[p + W] === from) { if (!dn) st.push(p + W); dn = 1; } else dn = 0; }
    }
  }
  g.putImageData(im, 0, 0);
}

function make(w) {
  const wb = w.querySelector('.wb');
  wb.innerHTML = `<div class="ptm">${MENUS.map(([k, z, e]) => `<button type="button" data-m="${k}">${LZ(z, e)}</button>`).join('')}</div>
<div class="ptb"><div class="ptt"><div class="ptg">${TOOLS.map(([k, z, e], i) => `<button type="button" class="bv" data-t="${k}" title="${LZ(z, e)}" aria-label="${LZ(z, e)}">${A.tools ? `<i style="background-position:${i % 4 / 3 * 100}% ${(i >> 2) / 3 * 100}%"></i>` : LZ(z, e)[0]}</button>`).join('')}</div><div class="pto"></div></div>
<div class="pta"><div class="ptc"><canvas width="${W}" height="${H}"></canvas><canvas width="${W}" height="${H}" class="ov"></canvas></div></div></div>
<div class="ptp"><button type="button" class="ptk" aria-label="${LZ('對換前景與背景色彩', 'Swap colors')}"><i></i><i></i></button><div>${COLORS.map(c => `<button type="button" data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div></div>
<div class="pts"><span></span><span></span></div>`;
  const [cv, ov] = wb.querySelectorAll('canvas');
  if (A.tools) wb.querySelector('.ptg').style.setProperty('--ptt', `url(${A.tools})`);
  P = { w, wb, cv, ov, g: ctxOf(cv), o: ctxOf(ov), tool: 'pencil', prev: 'pencil', fg: '#000000', bg: '#ffffff', eraser: 8, brush: 1, spray: 6, line: 1, shape: 0, clear: false, font: 16, zoom: 1, undo: [], redo: [], file: null, dirty: false, sel: null, op: null, curve: null, poly: null, txt: null };
  blank();
  setTool('pencil');
  colors();
  wb.addEventListener('contextmenu', e => e.preventDefault());
  wb.addEventListener('pointerdown', e => {
    const c = e.target.closest('[data-c]');
    if (!c) return;
    if (P.txt && e.button !== 2) e.preventDefault();
    P[e.button === 2 ? 'bg' : 'fg'] = c.dataset.c;
    colors();
  });
  wb.addEventListener('click', e => {
    const at = s => e.target.closest(s), m = at('[data-m]'), a = at('[data-a]'), t = at('[data-t]'), o = at('[data-op]'), c = at('[data-c]');
    if (c && !e.detail) { P.fg = c.dataset.c; colors(); }
    if (m) return menu(m);
    if (a) { closeMenu(); return run(a.dataset.a); }
    if (t) return setTool(t.dataset.t);
    if (o) { const [k, v] = o.dataset.op.split(':'); P[k] = JSON.parse(v); if (k === 'zoom') zoom(); options(); overlay(); textLook(); return; }
    if (at('.ptk')) { [P.fg, P.bg] = [P.bg, P.fg]; colors(); }
  });
  wb.querySelector('.ptm').addEventListener('pointerover', e => { const m = e.target.closest('[data-m]'); if (m && e.pointerType === 'mouse' && wb.querySelector('.ptd') && !m.classList.contains('on')) menu(m); });
  ov.addEventListener('pointerdown', down);
  ov.addEventListener('pointermove', move);
  ov.addEventListener('pointerup', up);
  ov.addEventListener('pointercancel', up);
  ov.addEventListener('pointerleave', () => { wb.querySelector('.pts').lastChild.textContent = ''; });
  ov.addEventListener('dblclick', () => { if (P.poly) polyEnd(); });
  w.tabIndex = -1;
  w.addEventListener('pointerdown', e => { if (!e.target.closest('button,textarea,input')) w.focus({ preventScroll: true }); });
  w.addEventListener('keydown', keys);
  w.addEventListener('click', e => { if (!e.target.closest('[data-x]')) return; e.stopPropagation(); exit(); });
}
addEventListener('pointerdown', e => { if (alive() && !e.target.closest('.ptm,.ptd')) closeMenu(); }, true);

function closeMenu() { P.wb.querySelectorAll('.ptd').forEach(d => d.remove()); P.wb.querySelectorAll('.ptm .on').forEach(b => b.classList.remove('on')); }
function menu(b) {
  const was = b.classList.contains('on');
  closeMenu();
  if (was) return;
  b.classList.add('on');
  const off = { undo: !P.undo.length, redo: !P.redo.length, cut: !P.sel, copy: !P.sel, del: !P.sel, paste: !clip }, d = document.createElement('div');
  d.className = 'ptd';
  d.style.left = b.offsetLeft + 'px';
  d.style.top = b.offsetTop + b.offsetHeight + 'px';
  d.innerHTML = MENUS.find(m => m[0] === b.dataset.m)[3].map(i => i ? `<button type="button" data-a="${i[0]}"${off[i[0]] ? ' disabled' : ''}>${LZ(i[1], i[2])}</button>` : '<hr>').join('');
  P.wb.appendChild(d);
}
function run(a) {
  if (a === 'new') return fresh();
  if (a === 'open') return openDlg();
  if (a === 'save') return save();
  if (a === 'saveas') return saveAs();
  if (a === 'print') return print();
  if (a === 'exit') return exit();
  if (a === 'about') return G.msg(LZ('關於失意畫家', 'About Sad Painter'), LZ('Minisoft 失意畫家<br>Windoms 95<br><br>畫不好沒關係，至少還印得出來。', 'Minisoft Sad Painter<br>Windoms 95<br><br>It is fine if it is not good. It still prints.'));
  if (a === 'undo' || a === 'redo') return step(a);
  if (a === 'cut') { copy(); return wipe(); }
  if (a === 'copy') return copy();
  if (a === 'paste') return paste();
  if (a === 'del') return wipe();
  if (a === 'all') { setTool('sel'); P.sel = { x: 0, y: 0, w: W, h: H }; return overlay(); }
  if (a === 'clear') { drop(); mark(); P.g.fillStyle = P.bg; P.g.fillRect(0, 0, W, H); return; }
  transform(a);
}
function keys(e) {
  if (e.target.tagName === 'TEXTAREA' || !G.kbOK()) return;
  const k = e.key.toLowerCase(), a = e.ctrlKey || e.metaKey ? { z: e.shiftKey ? 'redo' : 'undo', y: 'redo', x: 'cut', c: 'copy', v: 'paste', a: 'all', s: 'save' }[k] : k === 'delete' || k === 'backspace' ? 'del' : null;
  if (!a) return;
  e.preventDefault();
  e.stopPropagation();
  if (a === 'del' && !P.sel) return;
  if (!e.repeat || a === 'undo' || a === 'redo') run(a);
}

function title() { P.w.querySelector('.wt b').textContent = `${P.file ? P.file.name.replace(/\.bmp$/i, '') : NAME} - ${APP}`; stamp(); }
function stamp() { const p = P; setTimeout(() => { p.w.dataset.o = p.file ? 'df:' + p.file.id : 'paint'; }); }
function status(s) { P.wb.querySelector('.pts').firstChild.textContent = s; }
function colors() {
  const [f, b] = P.wb.querySelectorAll('.ptk i');
  f.style.background = P.fg;
  b.style.background = P.bg;
  textLook();
  overlay();
}
function zoom() { const c = P.wb.querySelector('.ptc'); c.style.width = W * P.zoom + 'px'; c.style.height = H * P.zoom + 'px'; c.style.setProperty('--z', P.zoom); }
function options() {
  const t = P.tool, o = P.wb.querySelector('.pto'), b = (k, v, s, c = '') => `<button type="button" data-op='${k}:${JSON.stringify(v)}' class="${P[k] === v ? 'on ' : ''}${c}">${s}</button>`, box = (w, h, s = '') => `<u style="width:${w}px;height:${h}px;${s}"></u>`;
  const see = () => b('clear', false, LZ('不透明', 'Opaque'), 'wd') + b('clear', true, LZ('透明', 'Clear'), 'wd');
  o.innerHTML = t === 'free' || t === 'sel' ? see()
    : t === 'eraser' ? [4, 6, 8, 10].map(n => b('eraser', n, box(n, n), 'wd')).join('')
    : t === 'zoom' ? [1, 2, 4, 8].map(n => b('zoom', n, n + 'x', 'wd')).join('')
    : t === 'brush' ? BRUSHES.map(([k, n], i) => b('brush', i, k === 'o' ? box(n, n, 'border-radius:50%') : k === 'q' ? box(n, n) : box(2, n + 2, `transform:rotate(${k === '/' ? 45 : -45}deg)`), 'tr')).join('')
    : t === 'spray' ? [6, 10, 16].map(n => b('spray', n, box(n, n, 'border-radius:50%;background:radial-gradient(currentColor 34%,transparent 40%) 0/4px 4px'), 'wd')).join('')
    : t === 'text' ? [12, 16, 24, 36].map(n => b('font', n, n, 'hf')).join('') + see()
    : t === 'line' || t === 'curve' ? [1, 2, 3, 4, 5].map(n => b('line', n, box(32, n), 'wd')).join('')
    : /^(rect|poly|oval|round)$/.test(t) ? [0, 1, 2].map(n => b('shape', n, `<u class="s${n}"></u>`, 'wd')).join('') : '';
}
function setTool(t) {
  drop();
  if (P.tool !== t && P.tool !== 'pick' && P.tool !== 'zoom') P.prev = P.tool;
  P.tool = t;
  P.wb.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === t)));
  options();
  const x = TOOLS.find(i => i[0] === t);
  status(LZ(x[1], x[2]));
}

function mark() {
  P.undo.push(P.g.getImageData(0, 0, W, H));
  if (P.undo.length > 12) P.undo.shift();
  P.redo = [];
  P.dirty = true;
}
function step(a) {
  const [from, to] = a === 'undo' ? [P.undo, P.redo] : [P.redo, P.undo];
  drop();
  const im = from.pop();
  if (!im) return;
  to.push(P.g.getImageData(0, 0, W, H));
  P.g.putImageData(im, 0, 0);
  P.dirty = true;
}
function blank() { P.g.fillStyle = '#ffffff'; P.g.fillRect(0, 0, W, H); P.undo = []; P.redo = []; P.dirty = false; }

function drop() {
  if (P.txt) textEnd();
  if (P.poly) polyEnd();
  if (P.curve) curveEnd();
  const s = P.sel;
  P.sel = null;
  if (s && s.cv) P.g.drawImage(look(s), s.x, s.y);
  overlay();
}
function look(s) {
  if (!P.clear) return s.cv;
  const c = canvas(s.w, s.h), g = ctxOf(c), im = s.cv.getContext('2d').getImageData(0, 0, s.w, s.h), d = im.data, v = parseInt(P.bg.slice(1), 16);
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === v) d[i + 3] = 0;
  g.putImageData(im, 0, 0);
  return c;
}
function lift() {
  const s = P.sel;
  if (s.cv) return;
  mark();
  s.cv = canvas(s.w, s.h);
  const g = ctxOf(s.cv);
  P.g.fillStyle = P.bg;
  if (s.pts) {
    solid(g, s.pts.map(([x, y]) => [x - s.x, y - s.y]));
    path(g, s.pts.map(([x, y]) => [x - s.x, y - s.y]), 1, true);
    g.globalCompositeOperation = 'source-in';
    g.drawImage(P.cv, -s.x, -s.y);
    g.globalCompositeOperation = 'source-over';
    solid(P.g, s.pts);
    path(P.g, s.pts, 1, true);
  } else {
    g.drawImage(P.cv, -s.x, -s.y);
    P.g.fillRect(s.x, s.y, s.w, s.h);
  }
}
function copy() {
  const s = P.sel;
  if (!s) return;
  lift();
  clip = canvas(s.w, s.h);
  ctxOf(clip).drawImage(s.cv, 0, 0);
  overlay();
}
function wipe() {
  if (!P.sel) return;
  lift();
  P.sel = null;
  overlay();
}
function paste() {
  if (!clip) return;
  setTool('sel');
  mark();
  const c = canvas(clip.width, clip.height);
  ctxOf(c).drawImage(clip, 0, 0);
  P.sel = { x: 0, y: 0, w: c.width, h: c.height, cv: c };
  overlay();
}
function transform(a) {
  if (P.sel) lift();
  else { drop(); mark(); }
  const s = P.sel, src = s ? s.cv : P.cv, w = src.width, h = src.height, c = canvas(w, h), g = ctxOf(c);
  if (a === 'invert') {
    const im = src.getContext('2d').getImageData(0, 0, w, h), d = im.data;
    for (let i = 0; i < d.length; i += 4) { d[i] = 255 - d[i]; d[i + 1] = 255 - d[i + 1]; d[i + 2] = 255 - d[i + 2]; }
    g.putImageData(im, 0, 0);
  } else {
    g.setTransform(a === 'fliph' ? -1 : 1, 0, 0, a === 'flipv' ? -1 : 1, a === 'fliph' ? w : 0, a === 'flipv' ? h : 0);
    g.drawImage(src, 0, 0);
  }
  if (s) s.cv = c;
  else P.g.drawImage(c, 0, 0);
  overlay();
}

function dashes(g, pts) {
  let n = 0;
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length], L = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let k = 0; k < L; k++) { g.fillStyle = (n++ >> 2) & 1 ? '#ffffff' : '#000000'; g.fillRect(Math.round(a[0] + (b[0] - a[0]) * k / L), Math.round(a[1] + (b[1] - a[1]) * k / L), 1, 1); }
  });
}
const frame = s => [[s.x, s.y], [s.x + s.w - 1, s.y], [s.x + s.w - 1, s.y + s.h - 1], [s.x, s.y + s.h - 1]];
function figure(g, pts, col, closed) {
  if (P.shape === 0) { g.fillStyle = col[0]; return path(g, pts, P.line, closed); }
  g.fillStyle = col[P.shape === 1 ? 1 : 0];
  if (closed) { solid(g, pts); path(g, pts, 1, true); }
  if (P.shape === 1 || !closed) { g.fillStyle = col[0]; path(g, pts, P.line, closed); }
}
function overlay() {
  const g = P.o, s = P.sel, q = P.op;
  g.clearRect(0, 0, W, H);
  if (s) { if (s.cv) g.drawImage(look(s), s.x, s.y); dashes(g, s.pts && !s.cv ? s.pts : frame(s)); }
  if (P.curve) { g.fillStyle = P.curve.col[0]; path(g, curvePts(), P.line); }
  if (P.poly) figure(g, q && q.k === 'poly' ? [...P.poly.pts, q.b] : P.poly.pts, P.poly.col, false);
  if (!q) return;
  if (q.k === 'sel' || q.k === 'text') dashes(g, frame(rectOf(q)));
  if (q.k === 'free') { g.fillStyle = '#000000'; path(g, q.pts, 1); }
  if (q.k === 'line') { g.fillStyle = q.col[0]; path(g, [q.a, q.b], P.line); }
  if (q.k === 'shape') figure(g, outline(P.tool, q.a, q.b), q.col, true);
}
function rectOf(q) {
  const c = (v, m) => Math.max(0, Math.min(m - 1, v)), x0 = c(Math.min(q.a[0], q.b[0]), W), y0 = c(Math.min(q.a[1], q.b[1]), H);
  return { x: x0, y: y0, w: c(Math.max(q.a[0], q.b[0]), W) - x0 + 1, h: c(Math.max(q.a[1], q.b[1]), H) - y0 + 1 };
}
const curvePts = () => { const c = P.curve; return bez(c.a, c.c1 || c.a, c.c2 || c.c1 || c.b, c.b); };
function curveEnd() { const pts = curvePts(), col = P.curve.col; P.curve = null; mark(); P.g.fillStyle = col[0]; path(P.g, pts, P.line); overlay(); }
function polyEnd() {
  const { pts, col } = P.poly;
  P.poly = null;
  P.op = null;
  mark();
  figure(P.g, pts, col, pts.length > 2);
  overlay();
}

function textStart(q) {
  const r = rectOf(q), t = document.createElement('textarea');
  t.wrap = 'off';
  t.spellcheck = false;
  t.maxLength = 300;
  t.setAttribute('aria-label', LZ('文字', 'Text'));
  if (r.w < 24) r.w = Math.min(160, W - r.x);
  P.txt = { t, x: r.x, y: r.y };
  t.style.left = `calc(${r.x}px * var(--z,1))`;
  t.style.top = `calc(${r.y}px * var(--z,1))`;
  P.txt.w = r.w;
  P.txt.h = r.h;
  P.wb.querySelector('.ptc').appendChild(t);
  t.addEventListener('beforeinput', e => { if (!G.kbOK()) e.preventDefault(); });
  t.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); P.txt = null; t.remove(); } });
  textLook();
  setTimeout(() => t.focus({ preventScroll: true }));
}
const face = n => `${n}px Tahoma,Arial,"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif`;
function textLook() {
  const x = P.txt;
  if (!x) return;
  x.t.style.font = face(P.font * P.zoom);
  x.t.style.lineHeight = 1.25;
  x.t.style.color = P.fg;
  x.t.style.background = P.clear ? 'transparent' : P.bg;
  x.t.style.width = x.w * P.zoom + 'px';
  x.t.style.height = Math.max(x.h, P.font * 1.25 + 2) * P.zoom + 'px';
}
function textEnd() {
  const { t, x, y, w, h } = P.txt, L = t.value.split('\n'), lh = P.font * 1.25;
  P.txt = null;
  t.remove();
  if (!t.value.trim()) return;
  mark();
  const c = canvas(W, H), g = ctxOf(c);
  g.font = face(P.font);
  g.textBaseline = 'middle';
  g.fillStyle = P.fg;
  L.forEach((s, i) => g.fillText(s, x, y + lh * (i + .5)));
  if (!P.clear) { P.g.fillStyle = P.bg; P.g.fillRect(x, y, Math.max(w, ...L.map(s => Math.ceil(g.measureText(s).width))), Math.max(h, Math.ceil(lh * L.length))); }
  const im = g.getImageData(0, 0, W, H), d = im.data, v = parseInt(P.fg.slice(1), 16);
  for (let i = 0; i < d.length; i += 4) { const on = d[i + 3] > 110; d[i] = v >> 16; d[i + 1] = v >> 8 & 255; d[i + 2] = v & 255; d[i + 3] = on ? 255 : 0; }
  g.putImageData(im, 0, 0);
  P.g.drawImage(c, 0, 0);
}

function at(e) { const r = P.ov.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) * W / r.width), Math.floor((e.clientY - r.top) * H / r.height)]; }
const inside = (s, p) => s && p[0] >= s.x && p[0] < s.x + s.w && p[1] >= s.y && p[1] < s.y + s.h;
function puff(q) {
  P.g.fillStyle = q.col[0];
  for (let i = 0; i < 9; i++) { const t = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * P.spray; P.g.fillRect(Math.round(q.b[0] + Math.cos(t) * r), Math.round(q.b[1] + Math.sin(t) * r), 1, 1); }
}
function draw(q, a, b) {
  const t = P.tool, g = P.g, k = BRUSHES[P.brush];
  g.fillStyle = t === 'eraser' ? P.bg : q.col[0];
  stroke(g, ...a, ...b, t === 'brush' ? k[0] : 'q', t === 'brush' ? k[1] : t === 'eraser' ? P.eraser : 1);
}
function down(e) {
  if (P.op || e.button === 1) return;
  e.preventDefault();
  P.w.focus({ preventScroll: true });
  const p = at(e), t = P.tool, col = e.button === 2 ? [P.bg, P.fg] : [P.fg, P.bg], q = { id: e.pointerId, a: p, b: p, col, k: t };
  if (P.txt) { drop(); return; }
  if (t === 'fill') { mark(); flood(P.g, ...p, col[0]); return; }
  if (t === 'pick') {
    const d = P.g.getImageData(...p, 1, 1).data;
    P[e.button === 2 ? 'bg' : 'fg'] = '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('');
    colors();
    return setTool(P.prev);
  }
  if (t === 'zoom') {
    const n = P.zoom > 1 ? 1 : 4, s = P.wb.querySelector('.pta');
    P.zoom = n;
    zoom();
    options();
    s.scrollLeft = p[0] * n - s.clientWidth / 2;
    s.scrollTop = p[1] * n - s.clientHeight / 2;
    return;
  }
  if (t === 'sel' || t === 'free') {
    if (inside(P.sel, p)) { lift(); q.k = 'move'; q.o = [P.sel.x, P.sel.y]; }
    else { drop(); if (t === 'free') q.pts = [p]; }
  } else if (t === 'pencil' || t === 'brush' || t === 'eraser') { mark(); q.k = 'draw'; draw(q, p, p); }
  else if (t === 'spray') { mark(); puff(q); q.tm = setInterval(() => { if (P.op === q && P.w.isConnected) puff(q); else clearInterval(q.tm); }, 25); }
  else if (t === 'curve') { q.k = P.curve ? 'bend' : 'line'; if (P.curve) bend(p); }
  else if (t === 'poly') { if (!P.poly) P.poly = { pts: [p], col }; }
  else if (t !== 'line' && t !== 'text') q.k = 'shape';
  P.op = q;
  try { P.ov.setPointerCapture(e.pointerId); } catch (_) {}
  overlay();
}
function bend(p) { const c = P.curve; if (c.n) c.c2 = p; else c.c1 = p; }
function move(e) {
  const p = at(e), q = P.op, S = P.wb.querySelector('.pts').lastChild;
  S.textContent = `${p[0]},${p[1]}`;
  if (!q || e.pointerId !== q.id) return;
  const o = q.b;
  q.b = p;
  if (q.k === 'draw') {
    let a = o;
    for (const c of e.getCoalescedEvents ? e.getCoalescedEvents() : []) { const b = at(c); draw(q, a, b); a = b; }
    return draw(q, a, p);
  }
  if (q.k === 'spray') return puff(q);
  if (q.k === 'move') { P.sel.x = q.o[0] + p[0] - q.a[0]; P.sel.y = q.o[1] + p[1] - q.a[1]; }
  if (q.k === 'free') q.pts.push([Math.max(0, Math.min(W - 1, p[0])), Math.max(0, Math.min(H - 1, p[1]))]);
  if (q.k === 'bend') bend(p);
  if (e.shiftKey && /^(line|shape|poly)$/.test(q.k)) {
    const a = q.k === 'poly' ? P.poly.pts[P.poly.pts.length - 1] : q.a, dx = p[0] - a[0], dy = p[1] - a[1], m = Math.max(Math.abs(dx), Math.abs(dy));
    if (q.k === 'shape') q.b = [a[0] + Math.sign(dx) * m, a[1] + Math.sign(dy) * m];
    else { const an = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, r = Math.hypot(dx, dy); q.b = [Math.round(a[0] + Math.cos(an) * r), Math.round(a[1] + Math.sin(an) * r)]; }
  }
  if (/^(sel|line|shape|text)$/.test(q.k)) S.textContent += `  ${Math.abs(q.b[0] - q.a[0]) + 1}x${Math.abs(q.b[1] - q.a[1]) + 1}`;
  overlay();
}
function up(e) {
  const q = P.op;
  if (!q || e.pointerId !== q.id) return;
  P.op = null;
  clearInterval(q.tm);
  if (q.k === 'sel') { const r = rectOf(q); if (r.w > 1 && r.h > 1) P.sel = r; }
  if (q.k === 'free' && q.pts.length > 3) {
    const xs = q.pts.map(p => p[0]), ys = q.pts.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys);
    P.sel = { x, y, w: Math.max(...xs) - x + 1, h: Math.max(...ys) - y + 1, pts: q.pts };
  }
  if (q.k === 'text') textStart(q);
  if (q.k === 'line') {
    if (P.tool === 'curve') { if (q.a[0] !== q.b[0] || q.a[1] !== q.b[1]) P.curve = { a: q.a, b: q.b, col: q.col, n: 0 }; }
    else { mark(); P.g.fillStyle = q.col[0]; path(P.g, [q.a, q.b], P.line); }
  }
  if (q.k === 'bend' && P.curve && ++P.curve.n > 1) curveEnd();
  if (q.k === 'shape') { mark(); figure(P.g, outline(P.tool, q.a, q.b), q.col, true); }
  if (q.k === 'poly' && P.poly) {
    const L = P.poly.pts, l = L[L.length - 1];
    if (L.length > 2 && Math.hypot(q.b[0] - L[0][0], q.b[1] - L[0][1]) < 6) return polyEnd();
    if (l[0] !== q.b[0] || l[1] !== q.b[1]) L.push(q.b);
  }
  overlay();
}

async function keep() {
  drop();
  if (!P.dirty) return true;
  const v = await D.quiz(APP, LZ(`是否要將變更儲存到「${P.file ? P.file.name : NAME}」？`, `Save changes to ${P.file ? P.file.name : NAME}?`), [...D.YN(), ['c', LZ('取消', 'Cancel')]]);
  if (!alive() || !v || v === 'c') return false;
  return v === 'n' || save();
}
async function fresh() { if (await keep()) { blank(); P.file = null; title(); } }
async function exit() { const p = P; if (await keep()) { p.w.remove(); if (P === p) P = null; G.save(); } }
async function save() {
  drop();
  if (!P.file || !D.get(P.file.id)) return saveAs();
  if (!D.update(P.file.id, P.cv.toDataURL())) return false;
  P.dirty = false;
  return true;
}
async function saveAs() {
  drop();
  const first = P.file ? P.file.name : D.unique(NAME);
  for (let name = first; ;) {
    let v = null;
    const r = await D.ask(LZ('另存新檔', 'Save As'), `<div class="d9f"><span>${LZ('儲存於：', 'Save in:')}</span><b>${LZ('桌面', 'Desktop')}</b><label for="pt-n">${LZ('檔案名稱：', 'File name:')}</label><input id="pt-n" type="text" maxlength="36"><span>${LZ('存檔類型：', 'Save as type:')}</span><b>${LZ('256 色點陣圖 (*.bmp)', '256 Color Bitmap (*.bmp)')}</b></div>`, [['ok', LZ('儲存', 'Save')], ['', LZ('取消', 'Cancel')]], w => {
      const i = w.querySelector('input');
      G.kbGate(i);
      i.value = name;
      w.check = k => { if (!k) return null; v = D.clean(i.value); if (v) return 'ok'; i.focus(); };
      i.focus({ preventScroll: true });
      i.select();
    });
    if (!r || !alive()) return false;
    const old = D.byName(v);
    if (old && (!P.file || old.id !== P.file.id)) {
      const y = await D.quiz(LZ('另存新檔', 'Save As'), LZ(`${v} 已經存在。要取代它嗎？`, `${v} already exists. Do you want to replace it?`), D.YN());
      if (!alive()) return false;
      if (y !== 'y') { name = v; continue; }
    }
    const u = P.cv.toDataURL(), f = old && D.get(old.id) ? D.update(old.id, u) && old : D.add(v, u);
    if (!f) return false;
    P.file = { id: f.id, name: f.name };
    P.dirty = false;
    title();
    G.save();
    return true;
  }
}
function load(f) {
  const p = P, m = new Image();
  m.onload = () => { if (P !== p) return; drop(); blank(); P.g.drawImage(m, 0, 0); P.file = { id: f.id, name: f.name }; title(); };
  m.src = f.u;
}
async function openDlg() {
  if (!await keep()) return;
  const f = await D.pick(LZ('開啟舊檔', 'Open'), LZ('開啟', 'Open'));
  if (f && alive()) load(f);
}
function print() {
  drop();
  const r = G.prPrint(window.DR_HELLO.toMonochrome(P.cv));
  if (r === true) return status(LZ('正在列印到 LPT1...', 'Printing to LPT1...'));
  G.msg(APP, r === 'busy' ? LZ('印表機正在列印另一份文件。', 'The printer is still printing.') : r === 'paper' ? LZ('印表機缺紙。請裝紙後再試一次。', 'The printer is out of paper. Load paper and try again.') : LZ('印表機沒有回應。請檢查印表機的電源，以及接到 LPT1 的傳輸線。', 'The printer is not responding. Check its power and the cable to LPT1.'), false, 'error');
}

function open() {
  const had = alive(), w = G.win('paint', APP, '', 'ptw');
  if (!had) {
    w.dataset.noi18n = '';
    w.style.left = '124px';
    w.style.top = '14px';
    make(w);
    title();
  } else stamp();
  return w;
}
function openFile(id) {
  const f = D.get(id);
  if (!f) return;
  const w = open();
  if (!P.file || P.file.id !== id) keep().then(ok => { if (ok && alive()) load(f); });
  return w;
}
return { W, H, open, openFile };
})();
