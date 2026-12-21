window.DR_HELLO = (() => {
const EGA = [
  '#000000', '#0000AA', '#00AA00', '#00AAAA',
  '#AA0000', '#AA00AA', '#AA5500', '#AAAAAA',
  '#555555', '#5555FF', '#55FF55', '#55FFFF',
  '#FF5555', '#FF55FF', '#FFFF55', '#FFFFFF'
];

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

const TOOLS = [
  { id: 'clear', label: 'Clear' },
  { id: 'fcircle', label: 'Filled Circle' },
  { id: 'pick', label: 'Eyedropper' },
  { id: 'print', label: 'Print' },
  { id: 'text', label: 'Text' },
  { id: 'cut', label: 'Clear Area' },
  { id: 'bucket', label: 'Fill' },
  { id: 'spray', label: 'Airbrush' },
  { id: 'pencil', label: 'Pencil' },
  { id: 'eraser', label: 'Eraser' },
  { id: 'line', label: 'Line' },
  { id: 'undo', label: 'Undo' },
  { id: 'dither', label: 'Pattern Brush' },
  { id: 'grid', label: 'Grid' },
  { id: 'circle', label: 'Circle' },
  { id: 'rect', label: 'Rectangle' }
];

const CSS_ID = 'dr-hello-css';
function ensureCss() {
  if (document.getElementById(CSS_ID)) return;
  document.head.insertAdjacentHTML('beforeend', `<style id="${CSS_ID}">
.dh-root{position:relative;width:640px;height:480px;background:#000;color:#fff;font-family:"Courier New",Consolas,monospace;user-select:none;overflow:hidden;box-sizing:border-box;image-rendering:pixelated}
.dh-root *{box-sizing:border-box}
.dh-tools{position:absolute;left:1px;top:1px;width:40px;display:grid;grid-template-columns:19px 19px;gap:1px;background:#fff;border:1px solid #fff}
.dh-tbtn{width:19px;height:19px;padding:0;margin:0;border:0;background:#000;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}
.dh-tbtn.on{background:#fff;color:#000}
.dh-tbtn:hover{outline:1px solid #55ffff;z-index:2}
.dh-tbtn svg{width:17px;height:17px;display:block;shape-rendering:crispEdges}
.dh-cvwrap{position:absolute;left:43px;top:1px;width:596px;height:436px;border:1px solid #fff;background:#000}
.dh-cvwrap canvas{display:block;width:594px;height:434px;cursor:crosshair;image-rendering:pixelated}
.dh-grid{position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(to right,rgba(255,255,255,.18) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.18) 1px,transparent 1px);background-size:16px 16px;display:none}
.dh-grid.on{display:block}
.dh-cur{position:absolute;left:1px;bottom:1px;width:40px;height:20px;display:grid;grid-template-columns:19px 19px;gap:1px;background:#fff;border:1px solid #fff}
.dh-cur-ic{background:#000;display:flex;align-items:center;justify-content:center}
.dh-cur-ic svg{width:16px;height:16px}
.dh-cur-fg{width:19px;height:18px;border:0;cursor:pointer}
.dh-bot{position:absolute;left:46px;right:1px;bottom:1px;height:40px;display:flex;align-items:stretch;gap:8px}
.dh-lines{width:81px;display:grid;grid-template-columns:repeat(4,19px);grid-template-rows:19px 19px;gap:1px;background:#fff;border:1px solid #fff}
.dh-lbtn{padding:0;border:0;background:#000;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}
.dh-lbtn.on{background:#fff;color:#000}
.dh-lbtn svg{width:17px;height:17px;display:block;shape-rendering:crispEdges}
.dh-palwrap{width:166px;border:1px solid #fff;background:#000;display:flex;flex-direction:column;justify-content:space-between;padding:2px}
.dh-pal{display:grid;grid-template-columns:repeat(16,1fr);height:16px;gap:0;border:1px solid #888}
.dh-sw{border:0;padding:0;margin:0;cursor:pointer;position:relative}
.dh-sw.fg::after{content:"";position:absolute;inset:0;border:1px solid #fff;box-shadow:inset 0 0 0 1px #000}
.dh-pats{display:flex;gap:3px;height:17px;align-items:center}
.dh-pat{width:19px;height:16px;border:1px solid #fff;background:#000;color:#fff;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center}
.dh-pat.on{background:#fff;color:#000}
.dh-pat svg{width:15px;height:12px;shape-rendering:crispEdges}
.dh-act{display:flex;flex-direction:column;justify-content:space-between;gap:2px}
.dh-abtn{height:19px;padding:0 7px;border:1px solid #fff;background:#000;color:#55ffff;font:bold 11px/17px "Courier New",monospace;cursor:pointer;letter-spacing:0.5px}
.dh-abtn:hover{background:#55ffff;color:#000}
.dh-abtn.exit{color:#ffff55}
.dh-abtn.exit:hover{background:#ffff55;color:#000}
.dh-stat{margin-left:auto;width:96px;border:1px solid #fff;background:#000;display:flex;flex-direction:column;justify-content:space-between;font-size:11px;font-weight:bold;line-height:17px}
.dh-coord{display:flex;justify-content:space-between;padding:0 6px;border-bottom:1px solid #fff;letter-spacing:1px}
.dh-nums{display:grid;grid-template-columns:1fr 1fr 1fr;text-align:center}
.dh-nums span{border-right:1px solid #fff}
.dh-nums span:last-child{border-right:0}
.dh-txtbar{position:absolute;left:50px;top:8px;background:#000;border:1px solid #fff;padding:4px 6px;display:none;align-items:center;gap:6px;z-index:10;font-size:12px}
.dh-txtbar.on{display:flex}
.dh-txtbar input{width:160px;background:#0000aa;color:#ffff55;border:1px solid #fff;font:bold 12px "Courier New",monospace;padding:2px 4px;outline:0}
.dh-txtbar button{background:#fff;color:#000;border:0;font:bold 11px monospace;padding:2px 6px;cursor:pointer}
</style>`);
}

function toolSvg(id) {
  const S = p => `<svg viewBox="0 0 17 17" fill="currentColor">${p}</svg>`;
  switch (id) {
    case 'clear': return S('<path d="M2 2h2l4.5 4.5L13 2h2v2l-4.5 4.5L15 13v2h-2l-4.5-4.5L4 15H2v-2l4.5-4.5L2 4z"/>');
    case 'fcircle': return S('<circle cx="8.5" cy="8.5" r="5.5"/>');
    case 'pick': return S('<rect x="3" y="3" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="7" y="7" width="3" height="3"/>');
    case 'print': return S('<rect x="4" y="2" width="9" height="4" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="2" y="6" width="13" height="6" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="4" y="10" width="9" height="5" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="6" y="12" width="5" height="1"/>');
    case 'text': return S('<text x="8.5" y="13.5" text-anchor="middle" font-size="13" font-weight="bold" font-family="Georgia,serif">A</text>');
    case 'cut': return S('<circle cx="5" cy="12" r="2" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="12" cy="12" r="2" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M5 3l6 8M12 3L6 11" stroke="currentColor" stroke-width="1.3"/>');
    case 'bucket': return S('<path d="M4 7h9v7H4z" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M5 7c0-3 7-3 7 0" fill="none" stroke="currentColor" stroke-width="1.2"/><text x="8.5" y="13" text-anchor="middle" font-size="7" font-weight="bold">P</text>');
    case 'spray': return S('<rect x="7" y="3" width="3" height="2"/><rect x="6" y="6" width="1" height="1"/><rect x="10" y="6" width="1" height="1"/><rect x="5" y="9" width="1" height="1"/><rect x="8" y="9" width="1" height="1"/><rect x="11" y="9" width="1" height="1"/><rect x="4" y="12" width="1" height="1"/><rect x="7" y="12" width="1" height="1"/><rect x="10" y="12" width="1" height="1"/><rect x="13" y="12" width="1" height="1"/>');
    case 'pencil': return S('<path d="M7 2h3v9l-1.5 3.5L7 11z" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="7" y="10" width="3" height="1"/>');
    case 'eraser': return S('<path d="M3 10l6-6h5v4l-6 6H3z" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M3 10h5v4"/>');
    case 'line': return S('<path d="M3 13h10V4" fill="none" stroke="currentColor" stroke-width="1.5"/>');
    case 'undo': return S('<path d="M12 13a4.5 4.5 0 1 0-7-5.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M3 4v4h4z"/>');
    case 'dither': return S('<rect x="3" y="3" width="3" height="3"/><rect x="9" y="3" width="3" height="3"/><rect x="6" y="6" width="3" height="3"/><rect x="3" y="9" width="3" height="3"/><rect x="9" y="9" width="3" height="3"/>');
    case 'grid': return S('<rect x="3" y="4" width="11" height="9" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M7 4v9M11 4v9M3 8.5h11" stroke="currentColor" stroke-width="1"/>');
    case 'circle': return S('<circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.4"/>');
    case 'rect': return S('<rect x="3" y="3" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.4"/>');
    default: return S('');
  }
}

function drawSplash(canvas) {
  const w = canvas.width, h = canvas.height;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;

  for (let y = 0; y < h; y++) {
    const t = y / (h - 1);
    const thresh = t * 16;
    for (let x = 0; x < w; x++) {
      const b = BAYER4[y & 3][x & 3];
      const isGreen = thresh > b;
      const idx = (y * w + x) * 4;
      if (isGreen) {
        d[idx] = 0;
        d[idx + 1] = 170;
        d[idx + 2] = 0;
      } else {
        d[idx] = 0;
        d[idx + 1] = 0;
        d[idx + 2] = 170;
      }
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 900 94px Georgia,"Times New Roman",serif';
  ctx.translate(w / 2, h * 0.45);
  ctx.scale(0.82, 1.32);
  ctx.fillStyle = '#FFFF55';
  ctx.fillText('Dr. Hello IV', 5, 4);
  ctx.fillStyle = '#55FFFF';
  ctx.fillText('Dr. Hello IV', 0, 0);
  ctx.restore();
}

function toMonochrome(srcCanvas, targetW = 384, targetH = 280) {
  const out = document.createElement('canvas');
  out.width = targetW;
  out.height = targetH;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(srcCanvas, 0, 0, targetW, targetH);

  const img = ctx.getImageData(0, 0, targetW, targetH);
  const d = img.data;
  const lum = new Float32Array(targetW * targetH);
  for (let i = 0; i < lum.length; i++) {
    const k = i * 4;
    lum[i] = 0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2];
  }

  for (let y = 0; y < targetH; y++) {
    for (let x = 0; x < targetW; x++) {
      const idx = y * targetW + x;
      const oldV = lum[idx];
      const newV = oldV < 138 ? 0 : 255;
      lum[idx] = newV;
      const err = oldV - newV;
      if (x + 1 < targetW) lum[idx + 1] += err * 7 / 16;
      if (y + 1 < targetH) {
        if (x > 0) lum[idx + targetW - 1] += err * 3 / 16;
        lum[idx + targetW] += err * 5 / 16;
        if (x + 1 < targetW) lum[idx + targetW + 1] += err * 1 / 16;
      }
    }
  }

  for (let i = 0; i < lum.length; i++) {
    const k = i * 4;
    const ink = lum[i] < 128;
    d[k] = ink ? 24 : 255;
    d[k + 1] = ink ? 26 : 255;
    d[k + 2] = ink ? 32 : 255;
    d[k + 3] = ink ? 255 : 0;
  }
  ctx.putImageData(img, 0, 0);
  return out;
}

function rowDensities(monoCanvas, bands = 14) {
  const w = monoCanvas.width, h = monoCanvas.height;
  const d = monoCanvas.getContext('2d').getImageData(0, 0, w, h).data;
  const out = [];
  const bh = h / bands;
  for (let b = 0; b < bands; b++) {
    const y0 = Math.floor(b * bh), y1 = Math.min(h, Math.floor((b + 1) * bh));
    let hit = 0, tot = 0;
    for (let y = y0; y < y1; y++) {
      for (let x = 0; x < w; x++) {
        tot++;
        if (d[(y * w + x) * 4 + 3] > 128) hit++;
      }
    }
    out.push(tot ? Math.min(1, (hit / tot) * 2.2) : 0);
  }
  return out;
}

function mount(container, opts = {}) {
  ensureCss();
  const root = document.createElement('div');
  root.className = 'dh-root';
  root.innerHTML = `
    <div class="dh-tools">${TOOLS.map(t => `<button type="button" class="dh-tbtn${t.id === 'pencil' ? ' on' : ''}" data-tool="${t.id}" title="${t.label}">${toolSvg(t.id)}</button>`).join('')}</div>
    <div class="dh-cvwrap">
      <canvas width="594" height="434"></canvas>
      <div class="dh-grid"></div>
      <div class="dh-txtbar"><span>TEXT:</span><input type="text" maxlength="28" value="HELLO 1999"><button type="button" data-ok="1">OK</button></div>
    </div>
    <div class="dh-cur">
      <div class="dh-cur-ic">${toolSvg('pencil')}</div>
      <div class="dh-cur-fg" style="background:${EGA[15]}" title="FG / BG"></div>
    </div>
    <div class="dh-bot">
      <div class="dh-lines">
        <button type="button" class="dh-lbtn on" data-sz="1"><svg viewBox="0 0 17 17"><rect x="2" y="8" width="13" height="1" fill="currentColor"/></svg></button>
        <button type="button" class="dh-lbtn" data-sz="3"><svg viewBox="0 0 17 17"><rect x="2" y="7" width="13" height="3" fill="currentColor"/></svg></button>
        <button type="button" class="dh-lbtn" data-sz="6"><svg viewBox="0 0 17 17"><rect x="2" y="6" width="13" height="5" fill="currentColor"/></svg></button>
        <button type="button" class="dh-lbtn" data-sz="10"><svg viewBox="0 0 17 17"><rect x="2" y="4" width="13" height="8" fill="currentColor"/></svg></button>
        <button type="button" class="dh-lbtn on" data-sty="solid"><svg viewBox="0 0 17 17"><rect x="2" y="8" width="13" height="2" fill="currentColor"/></svg></button>
        <button type="button" class="dh-lbtn" data-sty="dash"><svg viewBox="0 0 17 17"><rect x="2" y="8" width="4" height="2" fill="currentColor"/><rect x="8" y="8" width="4" height="2" fill="currentColor"/><rect x="14" y="8" width="1" height="2" fill="currentColor"/></svg></button>
        <button type="button" class="dh-lbtn" data-sty="dot"><svg viewBox="0 0 17 17"><rect x="2" y="8" width="2" height="2" fill="currentColor"/><rect x="6" y="8" width="2" height="2" fill="currentColor"/><rect x="10" y="8" width="2" height="2" fill="currentColor"/><rect x="14" y="8" width="2" height="2" fill="currentColor"/></svg></button>
        <button type="button" class="dh-lbtn" data-sty="rake"><svg viewBox="0 0 17 17"><rect x="4" y="4" width="9" height="4" fill="currentColor"/><rect x="4" y="8" width="1" height="5" fill="currentColor"/><rect x="7" y="8" width="1" height="5" fill="currentColor"/><rect x="10" y="8" width="1" height="5" fill="currentColor"/><rect x="12" y="8" width="1" height="5" fill="currentColor"/></svg></button>
      </div>
      <div class="dh-palwrap">
        <div class="dh-pal">${EGA.map((c, i) => `<button type="button" class="dh-sw${i === 15 ? ' fg' : ''}" data-c="${i}" style="background:${c}"></button>`).join('')}</div>
        <div class="dh-pats">
          <button type="button" class="dh-pat on" data-pat="0"><svg viewBox="0 0 15 12"><rect x="1" y="1" width="13" height="10" fill="currentColor"/></svg></button>
          <button type="button" class="dh-pat" data-pat="1"><svg viewBox="0 0 15 12"><rect x="1" y="6" width="13" height="5" fill="currentColor"/></svg></button>
          <button type="button" class="dh-pat" data-pat="2"><svg viewBox="0 0 15 12"><rect x="1" y="2" width="13" height="2" fill="currentColor"/><rect x="1" y="6" width="13" height="2" fill="currentColor"/><rect x="1" y="10" width="13" height="1" fill="currentColor"/></svg></button>
          <button type="button" class="dh-pat" data-pat="3"><svg viewBox="0 0 15 12"><path d="M1 1l13 10M14 1L1 11" stroke="currentColor" stroke-width="1.3"/></svg></button>
          <button type="button" class="dh-pat" data-pat="4"><svg viewBox="0 0 15 12"><path d="M2 10Q7 2 13 2M5 10Q9 5 13 5M8 10Q11 8 13 8" fill="none" stroke="currentColor" stroke-width="1.2"/></svg></button>
        </div>
      </div>
      <div class="dh-act">
        <button type="button" class="dh-abtn" data-act="print">PRINT</button>
        <button type="button" class="dh-abtn exit" data-act="exit">ESC:EXIT</button>
      </div>
      <div class="dh-stat">
        <div class="dh-coord"><span data-cx>320</span><span data-cy>240</span></div>
        <div class="dh-nums"><span data-fg>15</span><span data-bg>0</span><span data-sz>1</span></div>
      </div>
    </div>`;
  container.innerHTML = '';
  container.appendChild(root);

  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const gridEl = root.querySelector('.dh-grid');
  const curIc = root.querySelector('.dh-cur-ic');
  const curFg = root.querySelector('.dh-cur-fg');
  const txtBar = root.querySelector('.dh-txtbar');
  const txtIn = txtBar.querySelector('input');
  const cxEl = root.querySelector('[data-cx]');
  const cyEl = root.querySelector('[data-cy]');
  const fgEl = root.querySelector('.dh-nums [data-fg]');
  const bgEl = root.querySelector('.dh-nums [data-bg]');
  const szEl = root.querySelector('.dh-nums [data-sz]');

  const state = {
    tool: 'pencil',
    fg: 15,
    bg: 0,
    sz: 3,
    sty: 'solid',
    pat: 0,
    grid: false,
    drawing: false,
    x0: 0,
    y0: 0,
    lx: 0,
    ly: 0,
    snap: null,
    undoStack: [],
    textPt: null
  };

  drawSplash(canvas);

  function pushUndo() {
    state.undoStack.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (state.undoStack.length > 16) state.undoStack.shift();
  }

  function setFg(i) {
    state.fg = i;
    curFg.style.background = EGA[i];
    fgEl.textContent = String(i);
    root.querySelectorAll('.dh-sw').forEach(b => b.classList.toggle('fg', +b.dataset.c === i));
  }

  function setBg(i) {
    state.bg = i;
    bgEl.textContent = String(i);
  }

  function setSize(sz) {
    state.sz = sz;
    szEl.textContent = String(sz);
    root.querySelectorAll('[data-sz]').forEach(b => b.classList.toggle('on', +b.dataset.sz === sz));
  }

  function setTool(id) {
    if (id === 'clear') {
      pushUndo();
      ctx.fillStyle = EGA[state.bg];
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      return;
    }
    if (id === 'undo') {
      const prev = state.undoStack.pop();
      if (prev) ctx.putImageData(prev, 0, 0);
      return;
    }
    if (id === 'grid') {
      state.grid = !state.grid;
      gridEl.classList.toggle('on', state.grid);
      root.querySelector('[data-tool="grid"]').classList.toggle('on', state.grid);
      return;
    }
    if (id === 'print') {
      triggerPrint();
      return;
    }
    state.tool = id;
    txtBar.classList.remove('on');
    root.querySelectorAll('.dh-tbtn').forEach(b => {
      if (b.dataset.tool !== 'grid') b.classList.toggle('on', b.dataset.tool === id);
    });
    curIc.innerHTML = toolSvg(id);
  }

  function triggerPrint() {
    if (opts.onPrint) {
      const mono = toMonochrome(canvas);
      opts.onPrint(mono, canvas, rowDensities(mono));
    }
  }

  function plotDot(x, y, r, col, pat) {
    ctx.fillStyle = col;
    const h = Math.max(1, r);
    const x0 = Math.round(x - h / 2), y0 = Math.round(y - h / 2);
    if (!pat) {
      ctx.fillRect(x0, y0, h, h);
      return;
    }
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < h; dx++) {
        const px = x0 + dx, py = y0 + dy;
        if (((px + py) & 1) === 0) ctx.fillRect(px, py, 1, 1);
      }
    }
  }

  function drawLinePx(x0, y0, x1, y1, r, col, sty, pat) {
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy, step = 0;
    while (true) {
      const draw = sty === 'solid' || (sty === 'dash' && (step % 10) < 6) || (sty === 'dot' && (step % 6) < 2) || sty === 'rake';
      if (draw) {
        if (sty === 'rake') {
          for (let k = -2; k <= 2; k += 2) plotDot(x0 + k * 2, y0, Math.max(1, Math.floor(r / 2)), col, pat);
        } else {
          plotDot(x0, y0, r, col, pat);
        }
      }
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
      step++;
    }
  }

  function floodFill(sx, sy, fillHex) {
    const w = canvas.width, h = canvas.height;
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const k0 = (sy * w + sx) * 4;
    const tr = d[k0], tg = d[k0 + 1], tb = d[k0 + 2];
    const fr = parseInt(fillHex.slice(1, 3), 16);
    const fg = parseInt(fillHex.slice(3, 5), 16);
    const fb = parseInt(fillHex.slice(5, 7), 16);
    if (tr === fr && tg === fg && tb === fb) return;
    const st = [sx, sy];
    const vis = new Uint8Array(w * h);
    while (st.length) {
      const y = st.pop(), x = st.pop();
      if (x < 0 || x >= w || y < 0 || y >= h) continue;
      const p = y * w + x;
      if (vis[p]) continue;
      const k = p * 4;
      if (d[k] !== tr || d[k + 1] !== tg || d[k + 2] !== tb) continue;
      vis[p] = 1;
      d[k] = fr; d[k + 1] = fg; d[k + 2] = fb; d[k + 3] = 255;
      st.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
    }
    ctx.putImageData(img, 0, 0);
  }

  function ptOf(e) {
    const r = canvas.getBoundingClientRect();
    return [
      Math.max(0, Math.min(canvas.width - 1, Math.round((e.clientX - r.left) * canvas.width / r.width))),
      Math.max(0, Math.min(canvas.height - 1, Math.round((e.clientY - r.top) * canvas.height / r.height)))
    ];
  }

  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    const [x, y] = ptOf(e);
    cxEl.textContent = String(x);
    cyEl.textContent = String(y);
    const col = e.button === 2 ? EGA[state.bg] : EGA[state.fg];

    if (state.tool === 'pick') {
      const p = ctx.getImageData(x, y, 1, 1).data;
      let best = 15, bd = 1e9;
      EGA.forEach((h, i) => {
        const dr = p[0] - parseInt(h.slice(1, 3), 16);
        const dg = p[1] - parseInt(h.slice(3, 5), 16);
        const db = p[2] - parseInt(h.slice(5, 7), 16);
        const dd = dr * dr + dg * dg + db * db;
        if (dd < bd) { bd = dd; best = i; }
      });
      setFg(best);
      return;
    }

    if (state.tool === 'bucket') {
      pushUndo();
      floodFill(x, y, col);
      return;
    }

    if (state.tool === 'text') {
      state.textPt = [x, y];
      txtBar.classList.add('on');
      txtIn.focus();
      txtIn.select();
      return;
    }

    pushUndo();
    state.drawing = true;
    state.x0 = state.lx = x;
    state.y0 = state.ly = y;
    state.snap = ctx.getImageData(0, 0, canvas.width, canvas.height);

    if (state.tool === 'pencil' || state.tool === 'dither') {
      plotDot(x, y, state.sz, col, state.tool === 'dither' || state.pat > 0);
    } else if (state.tool === 'eraser') {
      plotDot(x, y, Math.max(8, state.sz * 2), EGA[state.bg], false);
    } else if (state.tool === 'spray') {
      for (let i = 0; i < 14; i++) {
        const a = Math.random() * Math.PI * 2, rad = Math.random() * (6 + state.sz * 2);
        plotDot(x + Math.cos(a) * rad, y + Math.sin(a) * rad, 1, col, false);
      }
    }
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  });

  canvas.addEventListener('pointermove', e => {
    const [x, y] = ptOf(e);
    cxEl.textContent = String(x);
    cyEl.textContent = String(y);
    if (!state.drawing) return;
    const col = EGA[state.fg];
    if (state.tool === 'pencil' || state.tool === 'dither') {
      drawLinePx(state.lx, state.ly, x, y, state.sz, col, state.sty, state.tool === 'dither' || state.pat > 0);
      state.lx = x; state.ly = y;
    } else if (state.tool === 'eraser') {
      drawLinePx(state.lx, state.ly, x, y, Math.max(8, state.sz * 2), EGA[state.bg], 'solid', false);
      state.lx = x; state.ly = y;
    } else if (state.tool === 'spray') {
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2, rad = Math.random() * (6 + state.sz * 2);
        plotDot(x + Math.cos(a) * rad, y + Math.sin(a) * rad, 1, col, false);
      }
      state.lx = x; state.ly = y;
    } else if (state.tool === 'line') {
      ctx.putImageData(state.snap, 0, 0);
      drawLinePx(state.x0, state.y0, x, y, state.sz, col, state.sty, state.pat > 0);
    } else if (state.tool === 'rect' || state.tool === 'cut') {
      ctx.putImageData(state.snap, 0, 0);
      const rx = Math.min(state.x0, x), ry = Math.min(state.y0, y), rw = Math.abs(x - state.x0), rh = Math.abs(y - state.y0);
      if (state.tool === 'cut') {
        ctx.fillStyle = EGA[state.bg];
        ctx.fillRect(rx, ry, rw, rh);
      } else {
        ctx.strokeStyle = col;
        ctx.lineWidth = Math.max(1, state.sz);
        ctx.strokeRect(rx + 0.5, ry + 0.5, rw, rh);
      }
    } else if (state.tool === 'circle' || state.tool === 'fcircle') {
      ctx.putImageData(state.snap, 0, 0);
      const rad = Math.hypot(x - state.x0, y - state.y0);
      ctx.beginPath();
      ctx.arc(state.x0, state.y0, rad, 0, Math.PI * 2);
      if (state.tool === 'fcircle') {
        ctx.fillStyle = col;
        ctx.fill();
      } else {
        ctx.strokeStyle = col;
        ctx.lineWidth = Math.max(1, state.sz);
        ctx.stroke();
      }
    }
  });

  function endDraw() {
    state.drawing = false;
    state.snap = null;
  }
  canvas.addEventListener('pointerup', endDraw);
  canvas.addEventListener('pointercancel', endDraw);
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  function commitText() {
    if (!state.textPt) return;
    pushUndo();
    const [x, y] = state.textPt;
    ctx.save();
    ctx.fillStyle = EGA[state.fg];
    ctx.font = `bold ${14 + state.sz * 3}px "Courier New",monospace`;
    ctx.textBaseline = 'top';
    ctx.fillText(txtIn.value || '', x, y);
    ctx.restore();
    txtBar.classList.remove('on');
    state.textPt = null;
  }
  txtBar.querySelector('[data-ok]').addEventListener('click', commitText);
  txtIn.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); commitText(); }
    if (e.key === 'Escape') { e.preventDefault(); txtBar.classList.remove('on'); state.textPt = null; }
  });

  root.addEventListener('click', e => {
    const t = e.target.closest('[data-tool]');
    if (t) { setTool(t.dataset.tool); return; }
    const sz = e.target.closest('[data-sz]');
    if (sz) { setSize(+sz.dataset.sz); return; }
    const sty = e.target.closest('[data-sty]');
    if (sty) {
      state.sty = sty.dataset.sty;
      root.querySelectorAll('[data-sty]').forEach(b => b.classList.toggle('on', b.dataset.sty === state.sty));
      return;
    }
    const pat = e.target.closest('[data-pat]');
    if (pat) {
      state.pat = +pat.dataset.pat;
      root.querySelectorAll('[data-pat]').forEach(b => b.classList.toggle('on', +b.dataset.pat === state.pat));
      return;
    }
    const sw = e.target.closest('[data-c]');
    if (sw) { setFg(+sw.dataset.c); return; }
    const act = e.target.closest('[data-act]');
    if (act) {
      if (act.dataset.act === 'print') triggerPrint();
      if (act.dataset.act === 'exit' && opts.onExit) opts.onExit();
    }
  });

  root.addEventListener('contextmenu', e => {
    const sw = e.target.closest('[data-c]');
    if (sw) { e.preventDefault(); setBg(+sw.dataset.c); }
  });

  function onKey(e) {
    if (e.key === 'Escape' && !txtBar.classList.contains('on') && opts.onExit) {
      e.preventDefault();
      opts.onExit();
    }
  }
  window.addEventListener('keydown', onKey);

  setSize(3);

  return {
    root,
    canvas,
    toMonochrome: (w, h) => toMonochrome(canvas, w, h),
    rowDensities: (bands) => rowDensities(toMonochrome(canvas), bands),
    drawSplash: () => drawSplash(canvas),
    clear: () => setTool('clear'),
    destroy() {
      window.removeEventListener('keydown', onKey);
      root.remove();
    }
  };
}

return { EGA, mount, drawSplash, toMonochrome, rowDensities };
})();
