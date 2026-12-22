window.PRINTER_DESIGN = (() => {
const PI = Math.PI;

function mkHelpers(G) {
  const T3 = G.THREE || window.THREE;
  const LIN = c => new T3.Color(c).convertSRGBToLinear();
  const V = G.V || ((x, y, z) => new T3.Vector3(x, y, z));
  const grp = G.grp || ((x, y, z, p) => { const g = new T3.Group(); g.position.set(x, y, z); if (p) p.add(g); return g; });
  const sm = G.sm || ((o, i) => new T3.MeshStandardMaterial(Object.assign({ metalness: 0, envMapIntensity: 0.4 }, o, i || {})));
  const mat = G.mat || (c => {
    const k = new T3.Color(c), l = {};
    k.getHSL(l);
    const metal = l.s < 0.14 && l.l > 0.4 && l.l < 0.8;
    return new T3.MeshStandardMaterial({ color: LIN(c), roughness: metal ? 0.42 : 0.58, metalness: metal ? 0.55 : 0, envMapIntensity: metal ? 1.2 : 0.6 });
  });
  const tmat = G.tmat || (t => new T3.MeshStandardMaterial({ map: t, roughness: t.kr ? 0.93 : 0.6, metalness: 0, envMapIntensity: t.kr ? 0.2 : 0.6 }));
  const M = m => typeof m === 'string' ? mat(m) : m;
  const T2 = G.T2 || ((w, h, f, fy = true) => {
    const c = document.createElement('canvas');
    c.width = w * 4;
    c.height = h * 4;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.scale(4, 4);
    f(g, w, h);
    const t = new T3.CanvasTexture(c);
    t.encoding = T3.sRGBEncoding;
    t.magFilter = T3.LinearFilter;
    t.minFilter = T3.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 16;
    t.flipY = fy;
    return t;
  });
  const bx = G.bx || ((w, h, d, m, x, y, z, p) => {
    const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), M(m));
    o.position.set(x, y, z);
    p.add(o);
    return o;
  });
  const bxF = G.bxF || ((w, h, d, col, faces, x, y, z, p) => bx(w, h, d, ['px', 'nx', 'py', 'ny', 'pz', 'nz'].map(k => faces[k] ? tmat(faces[k]) : mat(col)), x, y, z, p));
  const cy = G.cy || ((r, h, m, x, y, z, p, ax = 'y', r2 = r, seg = 12) => {
    const o = new T3.Mesh(new T3.CylinderGeometry(r, r2, h, seg), M(m));
    if (ax === 'z') o.rotation.x = PI / 2;
    if (ax === 'x') o.rotation.z = PI / 2;
    o.position.set(x, y, z);
    p.add(o);
    return o;
  });
  const bmat = c => {
    const m = new T3.MeshBasicMaterial({ toneMapped: false });
    m.color.set(c).convertSRGBToLinear();
    return m;
  };
  const F = (x, c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  const TX = (x, s, a, b, sz, c, al = 'left', wt = 'bold', fam = 'monospace') => {
    x.font = `${wt} ${sz}px ${fam}`;
    x.fillStyle = c;
    x.textAlign = al;
    x.textBaseline = 'alphabetic';
    x.fillText(s, a, b);
  };
  const bevel = (x, w, h, l, d) => { F(x, l, 0, 0, w, 1); F(x, l, 0, 0, 1, h); F(x, d, w - 1, 0, 1, h); F(x, d, 0, h - 1, w, 1); };
  return { T3, LIN, V, grp, sm, mat, tmat, M, T2, bx, bxF, cy, bmat, F, TX, bevel };
}

function srng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PAPER_RATIO = 11 / 9.5;
const PAPER_BARS = 11;
const PAPER_HOLES = 22;

function drawContinuousPaper(x, W, HT, opts = {}) {
  const sheetPx = opts.sheetPx || W * PAPER_RATIO;
  const barStep = sheetPx / PAPER_BARS;
  const barH = barStep * 0.5;
  const holeStep = sheetPx / PAPER_HOLES;
  const phase = opts.phase || 0;
  const holeFill = opts.holeFill || '#47443e';
  const rimFill = opts.rimFill || '#b9b4a8';
  const barColor = opts.barColor || 'rgba(176,204,182,0.25)';

  x.fillStyle = '#f4f2ea';
  x.fillRect(0, 0, W, HT);

  if (opts.grain !== false) {
    const R = srng(opts.seed || 0x19998001);
    const n = Math.min(900, Math.round((W * HT) / 360));
    const gsz = Math.max(1, W / 256);
    for (let i = 0; i < n; i++) {
      x.fillStyle = R() < 0.5 ? 'rgba(180,175,160,0.08)' : 'rgba(255,255,252,0.12)';
      x.fillRect(R() * W, R() * HT, gsz, gsz);
    }
  }

  if (!opts.back) {
    const bx0 = W * 0.072;
    const bw = W - bx0 * 2;
    x.fillStyle = barColor;
    const k0 = Math.floor(-phase / barStep) - 1;
    const k1 = Math.ceil((HT - phase) / barStep) + 1;
    for (let k = k0; k <= k1; k++) {
      const y = phase + k * barStep;
      if (y + barH > 0 && y < HT) x.fillRect(bx0, y, bw, barH);
    }
  }

  x.strokeStyle = 'rgba(150,145,134,0.48)';
  x.lineWidth = Math.max(0.35, W * 0.0022);
  x.setLineDash([Math.max(1, W * 0.008), Math.max(1, W * 0.008)]);
  [W * 0.06, W * 0.94].forEach(px => {
    x.beginPath();
    x.moveTo(px, 0);
    x.lineTo(px, HT);
    x.stroke();
  });

  if (opts.hPerf !== false) {
    x.strokeStyle = 'rgba(150,145,134,0.52)';
    x.lineWidth = Math.max(0.4, W * 0.0026);
    x.setLineDash([Math.max(1.2, W * 0.012), Math.max(1, W * 0.01)]);
    const p0 = Math.floor(-phase / sheetPx) - 1;
    const p1 = Math.ceil((HT - phase) / sheetPx) + 1;
    for (let k = p0; k <= p1; k++) {
      const py = phase + k * sheetPx;
      if (py >= -1 && py <= HT + 1) {
        const yy = Math.max(0.5, Math.min(HT - 0.5, py));
        x.beginPath();
        x.moveTo(0, yy);
        x.lineTo(W, yy);
        x.stroke();
      }
    }
  }
  x.setLineDash([]);

  const hxL = W * 0.03;
  const hxR = W * 0.97;
  const rRim = W * 0.0115;
  const rHole = W * 0.0085;
  const h0 = Math.floor((-phase - holeStep) / holeStep);
  const h1 = Math.ceil((HT - phase + holeStep) / holeStep);
  for (let k = h0; k <= h1; k++) {
    const y = phase + (k + 0.5) * holeStep;
    if (y < -rRim || y > HT + rRim) continue;
    [hxL, hxR].forEach(px => {
      x.fillStyle = rimFill;
      x.beginPath();
      x.arc(px, y, rRim, 0, PI * 2);
      x.fill();
      x.fillStyle = holeFill;
      x.beginPath();
      x.arc(px, y, rHole, 0, PI * 2);
      x.fill();
    });
  }
}

function makeFeedTexture(G) {
  const H = mkHelpers(G);
  const W = 512;
  const HT = Math.round(W * PAPER_RATIO);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = HT;
  const x = c.getContext('2d');
  drawContinuousPaper(x, W, HT, { sheetPx: HT, phase: 0, seed: 0x19998002 });
  const t = new H.T3.CanvasTexture(c);
  t.encoding = H.T3.sRGBEncoding;
  t.wrapT = H.T3.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

function makePaperTexture(H, printCanvas, progress, archLen) {
  const W = 512;
  const sheetPx = Math.round(W * PAPER_RATIO);
  const HT = Math.round(W * ((archLen || 2.64) / 2.02));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = HT;
  const x = c.getContext('2d');
  drawContinuousPaper(x, W, HT, { sheetPx, phase: 0, seed: 0x19998001 });

  if (printCanvas) {
    const p = Math.max(0, Math.min(1, progress == null ? 1 : progress));
    const drawW = W - 96;
    const drawH = Math.min(Math.round(HT * 0.40), Math.round(drawW * (printCanvas.height / printCanvas.width)));
    const visH = Math.round(drawH * p);
    const destY = Math.round(HT * 0.56);
    if (visH > 0) {
      x.save();
      x.imageSmoothingEnabled = false;
      x.globalAlpha = 0.90;
      x.drawImage(printCanvas, 0, 0, printCanvas.width, Math.max(1, Math.round(printCanvas.height * p)), 48, destY, drawW, visH);
      x.restore();
    }
  }

  const t = new H.T3.CanvasTexture(c);
  t.encoding = H.T3.sRGBEncoding;
  t.anisotropy = 8;
  return { tex: t, canvas: c, ctx: x };
}

function makeCurvedPaperMesh(H, paperMat) {
  const segs = 40;
  const width = 2.02;
  const curve = new H.T3.CatmullRomCurve3([
    H.V(0, 0.93, -0.275),
    H.V(0, 1.22, -0.58),
    H.V(0, 1.58, -0.74),
    H.V(0, 1.94, -0.88),
    H.V(0, 2.04, -0.99),
    H.V(0, 1.90, -1.11),
    H.V(0, 1.42, -1.21),
    H.V(0, 0.80, -1.28)
  ]);
  const length = curve.getLength();
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const q = curve.getPointAt(u);
    pos.push(-width / 2, q.y, q.z, width / 2, q.y, q.z);
    uv.push(0, u, 1, u);
    if (i) {
      const b = 2 * (i - 1), a = 2 * i;
      idx.push(b, a, b + 1, b + 1, a, a + 1);
    }
  }
  const g = new H.T3.BufferGeometry();
  g.setAttribute('position', new H.T3.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new H.T3.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new H.T3.Mesh(g, paperMat);
  m.castShadow = true;
  m.receiveShadow = true;
  const endP = curve.getPointAt(1);
  const endT = curve.getTangentAt(1);
  return { mesh: m, length, endP, endT };
}

function buildPrinter(G, opts = {}) {
  const H = mkHelpers(G);
  const { T3, LIN, grp, sm, mat, tmat, T2, bx, bxF, cy, bmat, F, TX, bevel } = H;
  const root = new T3.Group();
  root.name = 'printer';

  const BEIGE = '#e3dcc8';
  const BEIGE2 = '#d7cfb8';
  const BEIGE3 = '#c5bca2';
  const DARK = '#242629';
  const METAL = '#9da3a8';

  const footMat = mat('#2a2824');
  [[-1.35, -0.95], [1.35, -0.95], [-1.35, 0.95], [1.35, 0.95]].forEach(([fx, fz]) => {
    cy(0.11, 0.05, footMat, fx, 0.025, fz, root, 'y', 0.12, 12);
  });

  const frontT = T2(192, 48, x => {
    F(x, BEIGE, 0, 0, 192, 48);
    bevel(x, 192, 48, '#f0ead8', '#bfb79f');
    F(x, '#b8b098', 0, 18, 192, 2);
    F(x, '#f2ecdc', 0, 20, 192, 1);
    F(x, '#cfc7b0', 4, 2, 184, 1);
  });

  const topDeckT = T2(184, 96, x => {
    F(x, BEIGE, 0, 0, 184, 96);
    bevel(x, 184, 96, '#f2ecdc', '#bfb79f');
    F(x, '#cfc7b0', 14, 12, 124, 3);
    TX(x, 'EPSOM', 24, 72, 11, '#262b30', 'left', '900', 'Arial,sans-serif');
    TX(x, 'LX-800', 76, 72, 9.5, '#68645a', 'left', '700', 'Arial,sans-serif');
    F(x, '#b8b098', 24, 75, 84, 1);
    for (let i = 0; i < 9; i++) {
      F(x, '#afa790', 12 + i * 5, 16, 2.4, 28);
    }
  });

  const rearT = T2(192, 52, x => {
    F(x, BEIGE2, 0, 0, 192, 52);
    bevel(x, 192, 52, '#e6dfcc', '#aba38c');
    for (let i = 0; i < 14; i++) F(x, '#968f7b', 14 + i * 4, 8, 2, 18);
    F(x, '#eee7d2', 12, 30, 56, 17);
    F(x, '#2a2a28', 12, 30, 56, 1);
    TX(x, 'EPSOM LX-800', 40, 36.5, 4.2, '#222', 'center');
    TX(x, '110V~ 60Hz 45W', 40, 41.5, 3.4, '#333', 'center');
    TX(x, 'SN 99-8001216', 40, 45.8, 3.2, '#444', 'center');
  });

  bxF(3.12, 0.44, 2.26, BEIGE, { pz: frontT, nz: rearT }, 0, 0.26, 0.02, root);
  bx(3.16, 0.04, 2.30, BEIGE3, 0, 0.48, 0.02, root);
  bx(3.12, 0.24, 2.22, BEIGE, 0, 0.62, 0.0, root);

  const frontSlope = bxF(2.38, 0.14, 0.92, BEIGE, { py: topDeckT }, -0.22, 0.77, 0.64, root);
  frontSlope.rotation.x = 0.11;

  bx(0.56, 0.22, 1.06, BEIGE, 1.24, 0.78, 0.56, root);

  const leftWall = bx(0.30, 0.44, 0.92, BEIGE2, -1.36, 0.92, -0.02, root);
  leftWall.rotation.x = 0.08;
  const rightWall = bx(0.28, 0.44, 0.92, BEIGE2, 1.18, 0.92, -0.02, root);
  rightWall.rotation.x = 0.08;

  bx(0.22, 0.12, 0.36, DARK, -1.52, 0.44, 0.52, root);
  const pwrSw = bx(0.06, 0.10, 0.14, '#141517', -1.58, 0.44, 0.52, root);
  pwrSw.rotation.z = 0.18;

  const knobG = grp(1.62, 0.76, -0.02, root);
  cy(0.18, 0.12, BEIGE2, 0, 0, 0, knobG, 'x', 0.16, 18);
  cy(0.11, 0.15, BEIGE3, 0.02, 0, 0, knobG, 'x', 0.11, 16);
  for (let i = 0; i < 12; i++) {
    const a = i * PI / 6;
    bx(0.11, 0.022, 0.022, '#bdb59d', 0, Math.cos(a) * 0.168, Math.sin(a) * 0.168, knobG);
  }

  const standT = T2(128, 72, x => {
    F(x, '#ded6c0', 0, 0, 128, 72);
    bevel(x, 128, 72, '#eee8d4', '#bab29a');
    for (let i = 0; i < 28; i++) {
      F(x, i % 2 ? '#d2cab2' : '#e6dfcb', 10 + i * 3.9, 6, 1.8, 60);
    }
  });
  const standG = grp(-0.08, 0.88, -0.58, root);
  standG.rotation.x = -0.34;
  bxF(2.28, 1.12, 0.06, '#ded6c0', { pz: standT, nz: standT }, 0, 0.54, 0, standG);
  bx(0.08, 1.14, 0.14, BEIGE2, -1.12, 0.54, 0.04, standG);
  bx(0.08, 1.14, 0.14, BEIGE2, 1.12, 0.54, 0.04, standG);

  bx(2.34, 0.24, 0.88, '#1d1f22', -0.08, 0.76, -0.06, root);
  cy(0.13, 2.26, '#3b3e42', -0.08, 0.88, -0.14, root, 'x', 0.13, 18);
  cy(0.026, 2.28, METAL, -0.08, 0.86, 0.14, root, 'x', 0.026, 10);

  [-1.02, 0.86].forEach(tx => {
    const tr = grp(tx, 0.94, -0.14, root);
    bx(0.22, 0.26, 0.34, '#1b1d20', 0, 0, 0, tr);
    cy(0.155, 0.07, '#272a2e', 0, 0.02, 0, tr, 'x', 0.155, 14);
    for (let k = 0; k < 10; k++) {
      const a = k * PI / 5;
      bx(0.02, 0.03, 0.02, '#e2dcc8', 0, 0.02 + Math.cos(a) * 0.165, Math.sin(a) * 0.165, tr);
    }
    bx(0.05, 0.16, 0.08, '#9aa0a6', 0, 0.14, -0.12, tr);
  });

  const printHead = grp(-0.68, 0.90, 0.14, root);
  bx(0.28, 0.20, 0.24, '#2c3035', 0, 0, 0, printHead);
  bx(0.22, 0.06, 0.18, METAL, 0, 0.11, -0.02, printHead);
  for (let i = 0; i < 5; i++) {
    bx(0.018, 0.08, 0.18, '#666b70', -0.08 + i * 0.04, 0.11, -0.02, printHead);
  }
  bx(0.08, 0.08, 0.14, '#151618', 0, -0.01, -0.14, printHead);

  const coverG = grp(-0.08, 1.04, -0.02, root);
  const coverTex = T2(180, 40, x => {
    x.clearRect(0, 0, 180, 40);
    x.fillStyle = 'rgba(34,36,40,0.48)';
    x.fillRect(0, 0, 180, 40);
    for (let i = 0; i <= 18; i++) {
      const px = 8 + i * 9;
      x.fillStyle = 'rgba(20,22,25,0.55)';
      x.fillRect(px, 0, 2, 40);
      x.fillStyle = 'rgba(235,235,230,0.45)';
      x.fillRect(px + 2, 28, 1, 10);
    }
    x.fillStyle = 'rgba(240,240,235,0.28)';
    x.fillRect(0, 0, 180, 2);
    x.fillStyle = 'rgba(18,19,22,0.75)';
    x.fillRect(0, 36, 180, 4);
  });
  const coverMat = sm({
    color: LIN('#34373c'),
    map: coverTex,
    transparent: true,
    opacity: 0.72,
    roughness: 0.18,
    metalness: 0.05,
    envMapIntensity: 1.1,
    side: T3.DoubleSide
  });
  const coverMesh = new T3.Mesh(new T3.BoxGeometry(2.26, 0.04, 0.56), coverMat);
  coverMesh.position.set(0, -0.06, 0.24);
  coverMesh.rotation.x = 0.28;
  coverG.add(coverMesh);

  const panelT = T2(64, 132, x => {
    F(x, '#cbc3ac', 0, 0, 64, 132);
    bevel(x, 64, 132, '#e8e2ce', '#9d9580');
    F(x, '#383a3e', 5, 5, 54, 38);
    TX(x, 'POWER', 22, 16, 5.5, '#d8dcd8');
    TX(x, 'READY', 22, 27, 5.5, '#d8dcd8');
    TX(x, 'PAPER OUT', 22, 38, 5, '#d8dcd8');

    F(x, '#4c7cc2', 6, 48, 52, 24);
    bevel(x, 52, 24, '#7aa4e0', '#2e5288');
    TX(x, 'ON LINE', 32, 62, 6.2, '#f4f8ff', 'center');

    F(x, '#e2dcc8', 6, 77, 52, 23);
    F(x, '#2d3034', 6, 77, 52, 1);
    F(x, '#2d3034', 6, 99, 52, 1);
    F(x, '#2d3034', 6, 77, 1, 23);
    F(x, '#2d3034', 57, 77, 1, 23);
    TX(x, 'FORM FEED', 32, 91, 5.4, '#2a2d30', 'center');

    F(x, '#e2dcc8', 6, 104, 52, 23);
    F(x, '#2d3034', 6, 104, 52, 1);
    F(x, '#2d3034', 6, 126, 52, 1);
    F(x, '#2d3034', 6, 104, 1, 23);
    F(x, '#2d3034', 57, 104, 1, 23);
    TX(x, 'LINE FEED', 32, 118, 5.4, '#2a2d30', 'center');
  });
  const panelPlate = new T3.Mesh(new T3.PlaneGeometry(0.46, 0.94), tmat(panelT));
  panelPlate.position.set(1.25, 0.896, 0.56);
  panelPlate.rotation.x = -PI / 2;
  root.add(panelPlate);

  const ledPower = cy(0.018, 0.015, bmat('#2a402a'), 1.11, 0.905, 0.19, root, 'y', 0.018, 10);
  const ledReady = cy(0.018, 0.015, bmat('#2a402a'), 1.11, 0.905, 0.27, root, 'y', 0.018, 10);
  const ledPaper = cy(0.018, 0.015, bmat('#48221e'), 1.11, 0.905, 0.35, root, 'y', 0.018, 10);

  const acT = T2(36, 28, x => {
    F(x, BEIGE2, 0, 0, 36, 28);
    F(x, '#1d1e20', 4, 4, 28, 20);
    F(x, '#0c0d0e', 7, 7, 22, 14);
    F(x, '#c8ced4', 10, 12, 2.5, 6);
    F(x, '#c8ced4', 23.5, 12, 2.5, 6);
    F(x, '#c8ced4', 16.8, 8, 2.4, 5);
  });
  bxF(0.03, 0.24, 0.32, BEIGE2, { nx: acT }, -1.57, 0.30, -0.78, root);

  const lptT = T2(64, 24, x => {
    F(x, '#b8bdc2', 0, 0, 64, 24);
    F(x, '#191b1e', 8, 4, 48, 16);
    F(x, '#d4af37', 12, 9, 40, 2);
    F(x, '#d4af37', 12, 13, 40, 2);
    F(x, '#868b90', 2, 6, 4, 12);
    F(x, '#868b90', 58, 6, 4, 12);
  });
  bxF(0.05, 0.22, 0.62, METAL, { nx: lptT }, -1.575, 0.30, -0.16, root);
  [-0.48, 0.16].forEach(cz0 => {
    bx(0.06, 0.16, 0.022, '#d0d4d8', -1.6, 0.30, cz0, root);
  });

  const paperState = { loaded: opts.paperLoaded !== false, canvas: null, progress: 0 };
  const paperMat = sm({ roughness: 0.9, metalness: 0, envMapIntensity: 0.15, side: T3.DoubleSide });
  const paperG = grp(-0.08, 0, 0, root);

  const archInfo = makeCurvedPaperMesh(H, paperMat);
  let paperData = makePaperTexture(H, null, 0, archInfo.length);
  paperMat.map = paperData.tex;
  paperMat.needsUpdate = true;

  const platenTex = makeFeedTexture(G);
  const platenMat = sm({ map: platenTex, roughness: 0.9, metalness: 0, envMapIntensity: 0.15, side: T3.DoubleSide });
  const platenGeo = new T3.CylinderGeometry(0.145, 0.145, 2.02, 20, 1, true, -PI * 0.35, PI * 1.15);
  const puv = platenGeo.attributes.uv;
  for (let i = 0; i < puv.count; i++) {
    const u0 = puv.getX(i), v0 = puv.getY(i);
    puv.setXY(i, v0, u0 * 0.25);
  }
  const platenSheet = new T3.Mesh(platenGeo, platenMat);
  platenSheet.rotation.z = PI / 2;
  platenSheet.position.set(0, 0.88, -0.14);
  paperG.add(platenSheet);

  paperG.add(archInfo.mesh);
  paperG.visible = paperState.loaded;

  function redrawPaper() {
    const next = makePaperTexture(H, paperState.canvas, paperState.progress, archInfo.length);
    paperMat.map.dispose();
    paperMat.map = next.tex;
    paperMat.needsUpdate = true;
    paperData = next;
  }

  function setPaper(loaded) {
    paperState.loaded = !!loaded;
    paperG.visible = paperState.loaded;
    setPaperOut(!paperState.loaded);
  }

  function setPower(on) {
    ledPower.material.color.set(on ? '#44ff55' : '#2a402a').convertSRGBToLinear();
    pwrSw.rotation.z = on ? -0.18 : 0.18;
  }

  function setReady(on) {
    ledReady.material.color.set(on ? '#44ff55' : '#2a402a').convertSRGBToLinear();
  }

  function setPaperOut(on) {
    ledPaper.material.color.set(on ? '#ff3a28' : '#48221e').convertSRGBToLinear();
  }

  function setHeadX(norm) {
    const t = Math.max(0, Math.min(1, norm));
    printHead.position.x = -0.86 + t * 1.56;
  }

  function setPrintCanvas(canvas, progress = 1) {
    paperState.canvas = canvas;
    paperState.progress = progress;
    redrawPaper();
  }

  function advancePaper(progress) {
    paperState.progress = Math.max(0, Math.min(1, progress));
    redrawPaper();
    knobG.rotation.x = progress * PI * 6;
  }

  function setCoverOpen(t) {
    coverG.rotation.x = -Math.max(0, Math.min(1, t)) * 1.15;
  }

  if (opts.power) setPower(true);
  if (opts.ready) setReady(true);
  setPaperOut(!paperState.loaded);

  root.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      if (opts.act) o.userData.act = opts.act;
    }
  });

  return {
    group: root,
    printHead,
    paperG,
    coverG,
    knobG,
    leds: { power: ledPower, ready: ledReady, paperOut: ledPaper },
    ports: {
      acin: { p: H.V(-1.59, 0.30, -0.78), n: H.V(-1, 0, 0) },
      lpt: { p: H.V(-1.6, 0.30, -0.16), n: H.V(-1, 0, 0) }
    },
    paperExit: {
      p: H.V(-0.08, archInfo.endP.y, archInfo.endP.z),
      t: archInfo.endT.clone(),
      width: 2.02
    },
    setPaper,
    setPower,
    setReady,
    setPaperOut,
    setHeadX,
    setPrintCanvas,
    advancePaper,
    setCoverOpen
  };
}

function drHelloLabelTex(G) {
  const H = mkHelpers(G);
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#f2ede0';
  x.fillRect(0, 0, 256, 256);

  const g = x.createLinearGradient(0, 0, 256, 56);
  g.addColorStop(0, '#0a2288');
  g.addColorStop(1, '#0b7c4a');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 62);

  x.fillStyle = '#55ffff';
  x.font = 'italic 900 32px Georgia,serif';
  x.fillText('Dr. Hello IV', 18, 43);
  x.fillStyle = '#ffff55';
  x.font = 'bold 12px monospace';
  x.fillText('MEDIA CYBERNETIX', 18, 56);

  x.fillStyle = '#1d2228';
  x.font = 'bold 20px "PingFang TC","Microsoft JhengHei",sans-serif';
  x.fillText('M-DOS 繪圖軟體', 16, 102);

  x.fillStyle = '#b42424';
  x.font = '900 44px "PingFang TC","Microsoft JhengHei",sans-serif';
  x.fillText('磁片 #D', 16, 166);

  x.fillStyle = '#2a2e34';
  x.font = 'bold 14px monospace';
  x.fillText('INSTALL.EXE / HELLO.EXE', 16, 198);
  x.fillStyle = '#5a5f66';
  x.font = '13px monospace';
  x.fillText('VGA 16-COLOR  3.5" 1.44MB', 16, 224);

  for (let i = 0; i < 8; i++) {
    const cols = ['#0000AA', '#00AA00', '#00AAAA', '#AA0000', '#AA00AA', '#AA5500', '#55FFFF', '#FFFF55'];
    x.fillStyle = cols[i];
    x.fillRect(16 + i * 28, 236, 24, 10);
  }

  const t = new H.T3.CanvasTexture(c);
  t.encoding = H.T3.sRGBEncoding;
  t.anisotropy = 8;
  return t;
}

function makeSimpleFloppyMesh(H, label, isDrHello, customTex) {
  const g = new H.T3.Group();
  const body = isDrHello ? '#203c2c' : label === '1' ? '#1f3a60' : '#222428';
  H.bx(0.62, 0.65, 0.022, body, 0, 0, 0, g);
  H.bx(0.28, 0.20, 0.026, '#b8bdc4', 0.03, 0.22, 0, g);
  H.bx(0.08, 0.14, 0.028, body, 0.09, 0.22, 0, g);
  H.bx(0.05, 0.05, 0.026, '#e5e0d0', -0.25, -0.26, 0, g);

  let tex = customTex;
  if (!tex) {
    if (isDrHello) {
      tex = drHelloLabelTex({ THREE: H.T3 });
    } else {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const x = c.getContext('2d');
      x.fillStyle = '#f2ede0';
      x.fillRect(0, 0, 128, 128);
      x.fillStyle = '#1b4f9c';
      x.fillRect(0, 0, 128, 28);
      x.fillStyle = '#ffffff';
      x.font = 'bold 13px sans-serif';
      x.fillText('Minisoft', 8, 19);
      x.fillStyle = '#222428';
      x.font = 'bold 14px sans-serif';
      x.fillText('Windoms 3.1', 8, 52);
      x.fillStyle = '#1b4f9c';
      x.font = '900 28px sans-serif';
      x.fillText('#' + label, 8, 92);
      x.fillStyle = '#555';
      x.font = '10px monospace';
      x.fillText('3.5" 1.44MB', 8, 114);
      tex = new H.T3.CanvasTexture(c);
      tex.encoding = H.T3.sRGBEncoding;
    }
  }
  const p = new H.T3.Mesh(new H.T3.PlaneGeometry(0.50, 0.38), H.tmat(tex));
  p.position.set(0, -0.11, 0.0125);
  g.add(p);
  return g;
}

function buildFloppyBox(G, opts = {}) {
  const H = mkHelpers(G);
  const { T3, LIN, grp, sm, mat, bx, cy } = H;
  const root = new T3.Group();
  root.name = 'floppyBox';

  const BEIGE = '#d6d0be';
  const BEIGE2 = '#c5bfb0';
  const DARK = '#232528';
  const CHROME = sm({ color: LIN('#d8dde2'), roughness: 0.22, metalness: 0.88, envMapIntensity: 1.4 });
  const SMOKE = sm({
    color: LIN('#5c5852'),
    transparent: true,
    opacity: 0.44,
    roughness: 0.14,
    metalness: 0.08,
    envMapIntensity: 1.2,
    depthWrite: false,
    side: T3.DoubleSide
  });

  const W = 0.84, D = 1.44;

  bx(W - 0.08, 0.05, D - 0.14, BEIGE2, 0, 0.025, -0.02, root);
  bx(W, 0.08, D, BEIGE, 0, 0.08, 0, root);

  const sideShape = new T3.Shape();
  sideShape.moveTo(-D / 2, 0.10);
  sideShape.lineTo(D / 2, 0.10);
  sideShape.lineTo(D / 2, 0.18);
  sideShape.lineTo(D / 2 - 0.16, 0.18);
  sideShape.lineTo(D / 2 - 0.34, 0.46);
  sideShape.lineTo(-D / 2 + 0.26, 0.46);
  sideShape.lineTo(-D / 2 + 0.12, 0.34);
  sideShape.lineTo(-D / 2, 0.38);
  sideShape.closePath();

  const sideGeo = new T3.ExtrudeGeometry(sideShape, { depth: 0.036, bevelEnabled: false });
  [-1, 1].forEach(sd => {
    const m = new T3.Mesh(sideGeo, mat(BEIGE));
    m.rotation.y = -PI / 2;
    m.position.set(sd < 0 ? -W / 2 + 0.036 : W / 2, 0, 0);
    root.add(m);
  });

  bx(W - 0.04, 0.30, 0.04, BEIGE, 0, 0.25, -D / 2 + 0.02, root);
  bx(W - 0.04, 0.09, 0.04, BEIGE, 0, 0.145, D / 2 - 0.02, root);
  bx(W - 0.08, 0.02, D - 0.08, BEIGE2, 0, 0.12, 0, root);

  [-1, 1].forEach(sd => {
    cy(0.036, 0.05, DARK, sd * (W / 2 + 0.012), 0.36, -D / 2 + 0.11, root, 'x', 0.036, 12);
  });

  const ids = opts.ids || ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D'];
  const slots = {};
  const n = ids.length;
  for (let i = 0; i < n; i++) {
    const l = ids[i];
    const z = D / 2 - 0.26 - i * ((D - 0.44) / Math.max(1, n - 1));
    const slotG = grp(0, 0.43, z, root);
    slotG.rotation.x = -0.22;
    let dkMesh;
    if (opts.makeDiskMesh) {
      dkMesh = opts.makeDiskMesh(l);
    } else {
      dkMesh = makeSimpleFloppyMesh(H, l, l === 'D');
    }
    slotG.add(dkMesh);
    slots[l] = { group: slotG, mesh: dkMesh };
    if (i === 4 || i === 9) {
      const div = bx(W - 0.12, 0.56, 0.012, BEIGE2, 0, 0.40, z - 0.042, root);
      div.rotation.x = -0.22;
    }
  }

  const lidG = grp(0, 0.36, -D / 2 + 0.11, root);

  const lidTopZ = 0.0;
  const lidBackZ = -0.11;
  const lidKneeZ = D - 0.40;
  const lidFrontZ = D - 0.16;
  const lidTopY = 0.46;
  const lidFrontY = -0.18;

  const topPanel = new T3.Mesh(new T3.BoxGeometry(W + 0.02, 0.024, lidKneeZ - lidBackZ), SMOKE);
  topPanel.position.set(0, lidTopY, (lidBackZ + lidKneeZ) / 2);
  lidG.add(topPanel);

  const backPanel = new T3.Mesh(new T3.BoxGeometry(W + 0.02, 0.44, 0.024), SMOKE);
  backPanel.position.set(0, lidTopY - 0.22, lidBackZ);
  lidG.add(backPanel);

  const slopeDx = lidFrontZ - lidKneeZ;
  const slopeDy = lidTopY - lidFrontY;
  const slopeLen = Math.hypot(slopeDx, slopeDy);
  const slopeAng = Math.atan2(slopeDx, slopeDy);

  const frontSlope = new T3.Mesh(new T3.BoxGeometry(W + 0.02, slopeLen, 0.024), SMOKE);
  frontSlope.position.set(0, (lidTopY + lidFrontY) / 2, (lidKneeZ + lidFrontZ) / 2);
  frontSlope.rotation.x = -slopeAng;
  lidG.add(frontSlope);

  [-0.14, 0.14].forEach(rx => {
    const rib = new T3.Mesh(new T3.BoxGeometry(0.018, slopeLen * 0.52, 0.036), SMOKE);
    rib.position.set(rx, lidFrontY + slopeDy * 0.26, lidFrontZ - slopeDx * 0.26 + 0.015);
    rib.rotation.x = -slopeAng;
    lidG.add(rib);
  });

  const lidSideShape = new T3.Shape();
  lidSideShape.moveTo(lidBackZ, 0.02);
  lidSideShape.lineTo(lidBackZ, lidTopY);
  lidSideShape.lineTo(lidKneeZ, lidTopY);
  lidSideShape.lineTo(lidFrontZ, lidFrontY);
  lidSideShape.lineTo(lidKneeZ - 0.06, lidFrontY + 0.02);
  lidSideShape.lineTo(lidKneeZ - 0.22, 0.10);
  lidSideShape.lineTo(lidTopZ + 0.16, 0.10);
  lidSideShape.lineTo(0, -0.02);
  lidSideShape.closePath();

  const lidSideGeo = new T3.ExtrudeGeometry(lidSideShape, { depth: 0.02, bevelEnabled: false });
  [-1, 1].forEach(sd => {
    const m = new T3.Mesh(lidSideGeo, SMOKE);
    m.rotation.y = -PI / 2;
    m.position.set(sd < 0 ? -W / 2 + 0.01 : W / 2 + 0.01, 0, 0);
    lidG.add(m);
  });

  const lockG = grp(0, lidFrontY + slopeDy * 0.20, lidFrontZ - slopeDx * 0.20 + 0.025, lidG);
  lockG.rotation.x = -slopeAng;

  cy(0.068, 0.04, CHROME, 0, 0, 0, lockG, 'z', 0.074, 18);
  cy(0.048, 0.055, CHROME, 0, 0, 0.018, lockG, 'z', 0.048, 16);
  bx(0.014, 0.055, 0.02, '#141517', 0, 0, 0.042, lockG);

  const keyG = grp(0, 0, 0.055, lockG);
  bx(0.012, 0.036, 0.05, CHROME, 0, 0, 0.015, keyG);
  const keyHead = new T3.Mesh(new T3.CylinderGeometry(0.052, 0.052, 0.012, 16), CHROME);
  keyHead.rotation.z = PI / 2;
  keyHead.position.set(0, 0, 0.075);
  keyG.add(keyHead);

  const ring = new T3.Mesh(new T3.TorusGeometry(0.055, 0.008, 8, 20), CHROME);
  ring.position.set(0, -0.045, 0.115);
  ring.rotation.y = 0.5;
  keyG.add(ring);

  const spareKey = grp(0.015, -0.145, 0.115, keyG);
  spareKey.rotation.z = 0.08;
  spareKey.rotation.x = slopeAng;
  cy(0.038, 0.01, CHROME, 0, 0.04, 0, spareKey, 'z', 0.038, 14);
  bx(0.024, 0.13, 0.01, CHROME, 0, -0.055, 0, spareKey);
  bx(0.014, 0.02, 0.01, CHROME, 0.016, -0.07, 0, spareKey);
  bx(0.014, 0.018, 0.01, CHROME, 0.016, -0.10, 0, spareKey);

  function setLid(t) {
    const clamped = Math.max(0, Math.min(1, t));
    lidG.rotation.x = -clamped * 1.45;
  }

  function setKeyTurn(t) {
    const clamped = Math.max(0, Math.min(1, t));
    keyG.rotation.z = -clamped * (PI / 2);
  }

  function setDiskVisible(label, vis) {
    if (slots[label]) slots[label].group.visible = !!vis;
  }

  root.traverse(o => {
    if (o.isMesh) {
      o.castShadow = o.material !== SMOKE;
      o.receiveShadow = true;
      if (opts.act) o.userData.act = opts.act;
    }
  });

  return {
    group: root,
    lidG,
    lockG,
    keyG,
    slots,
    setLid,
    setKeyTurn,
    setDiskVisible
  };
}

function makeKraftTex(H, w, h, drawFn, seed = 0x1999C001) {
  const R = srng(seed);
  const t = H.T2(w, h, x => {
    H.F(x, '#c49a64', 0, 0, w, h);
    for (let i = 0; i < w * h * 0.25; i++) {
      x.fillStyle = R() < 0.5 ? 'rgba(92,61,30,0.07)' : 'rgba(249,221,177,0.08)';
      x.fillRect(R() * w, R() * h, 0.4 + R() * 0.6, 0.3 + R() * 0.3);
    }
    for (let i = 0; i < h * 0.6; i++) {
      x.fillStyle = R() < 0.6 ? 'rgba(105,69,35,0.065)' : 'rgba(255,226,181,0.07)';
      x.fillRect(R() * w, R() * h, 3 + R() * 11, 0.3);
    }
    if (drawFn) drawFn(x, w, h);
    x.fillStyle = 'rgba(76,48,24,0.18)';
    x.fillRect(0, 0, w, 0.8);
    x.fillRect(0, h - 0.8, w, 0.8);
    x.fillRect(0, 0, 0.8, h);
    x.fillRect(w - 0.8, 0, 0.8, h);
  });
  t.kr = 1;
  return t;
}

function buildPaperPack(G, opts = {}) {
  const H = mkHelpers(G);
  const { T3, T2, bxF, F } = H;
  const W = opts.width || 1.212;
  const HT = opts.height || 0.45;
  const D = opts.depth || 1.403;

  const sideT = T2(96, 36, x => {
    F(x, '#efece2', 0, 0, 96, 36);
    for (let y = 0; y < 36; y += 2) {
      F(x, y % 4 === 0 ? '#dcd7ca' : '#f6f3ea', 0, y, 96, 1);
    }
  });

  const topC = document.createElement('canvas');
  topC.width = 512;
  topC.height = Math.round(512 * (D / W));
  drawContinuousPaper(topC.getContext('2d'), topC.width, topC.height, {
    sheetPx: 512 * PAPER_RATIO,
    phase: 0,
    holeFill: '#848076',
    rimFill: '#c2bdb0',
    hPerf: false,
    seed: 0x19998003
  });
  const topT = new T3.CanvasTexture(topC);
  topT.encoding = T3.sRGBEncoding;
  topT.anisotropy = 8;

  const g = new T3.Group();
  bxF(W, HT, D, '#efece2', { px: sideT, nx: sideT, pz: sideT, nz: sideT, py: topT, ny: topT }, 0, HT / 2, 0, g);
  g.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return g;
}

function buildPaperBox(G, opts = {}) {
  const H = mkHelpers(G);
  const { T3, grp, bxF, F, TX } = H;
  const root = new T3.Group();
  root.name = 'paperBox';

  const W = 1.56, HT = 1.28, D = 1.37, T = 0.05;
  const STACK_H = 1.14;
  const STACK_Y0 = T + 0.006;
  const INK = 'rgba(34,34,58,0.9)';
  const RED = 'rgba(172,44,36,0.82)';
  const TC = '"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';

  const drawFront = (x, w, h) => {
    F(x, INK, 10, 12, w - 20, 2.2);
    F(x, INK, 10, h - 14, w - 20, 2.2);

    x.save();
    x.fillStyle = INK;
    x.font = `900 13px ${TC}`;
    x.textAlign = 'center';
    x.fillText('電腦報表紙', w / 2, 34);
    x.font = 'bold 5.2px monospace';
    x.fillText('CONTINUOUS COMPUTER PAPER', w / 2, 44.5);
    x.restore();

    F(x, RED, 18, 52, w - 36, 12);
    x.save();
    x.fillStyle = '#f2d9b4';
    x.font = `700 5.8px ${TC}`;
    x.textAlign = 'center';
    x.fillText('9½" × 11"  1P 中一刀  2000張', w / 2, 60.4);
    x.restore();

    for (let i = 0; i < 6; i++) {
      x.fillStyle = INK;
      x.beginPath();
      x.arc(13.5, 22 + i * 10.5, 1.7, 0, PI * 2);
      x.arc(w - 13.5, 22 + i * 10.5, 1.7, 0, PI * 2);
      x.fill();
    }

    TX(x, 'OIL PAPER CO., LTD.  TAIWAN', w / 2, h - 19, 4.4, INK, 'center');
  };

  const drawSide = (x, w, h) => {
    x.save();
    x.fillStyle = INK;
    x.font = `900 10px ${TC}`;
    x.textAlign = 'center';
    x.fillText('油記紙業・報表紙', w / 2, 38);
    x.font = 'bold 5.8px monospace';
    x.fillText('80 COL  1-PLY  WHITE', w / 2, 50);
    x.strokeStyle = INK;
    x.lineWidth = 1;
    x.strokeRect(12, 58, w - 24, 15);
    x.font = 'bold 4.8px monospace';
    x.fillText('KEEP DRY  HANDLE WITH CARE', w / 2, 67.8);
    x.restore();
  };

  const frontT = makeKraftTex(H, 118, 96, drawFront, 0x1999D001);
  const sideT = makeKraftTex(H, 104, 96, drawSide, 0x1999D002);
  const plainT = makeKraftTex(H, 64, 64, null, 0x1999D003);
  const innerT = makeKraftTex(H, 64, 64, x => { F(x, 'rgba(70,45,20,0.12)', 0, 0, 64, 64); }, 0x1999D004);

  bxF(W, T, D, '#c49a64', { py: innerT, ny: plainT }, 0, T / 2, 0, root);
  bxF(W, HT, T, '#c49a64', { pz: frontT, nz: innerT, py: plainT }, 0, HT / 2, D / 2 - T / 2, root);
  bxF(W, HT, T, '#c49a64', { nz: frontT, pz: innerT, py: plainT }, 0, HT / 2, -D / 2 + T / 2, root);
  bxF(T, HT, D - T * 2, '#c49a64', { px: sideT, nx: innerT, py: plainT }, W / 2 - T / 2, HT / 2, 0, root);
  bxF(T, HT, D - T * 2, '#c49a64', { nx: sideT, px: innerT, py: plainT }, -W / 2 + T / 2, HT / 2, 0, root);

  const paperStack = buildPaperPack(G, { width: 1.212, height: STACK_H, depth: 1.403 });
  paperStack.rotation.y = PI / 2;
  paperStack.position.set(0, STACK_Y0, 0);
  root.add(paperStack);

  const flapL = grp(-W / 2 + T / 2, HT, 0, root);
  const flapR = grp(W / 2 - T / 2, HT, 0, root);
  const flapF = grp(0, HT, D / 2 - T / 2, root);
  const flapB = grp(0, HT, -D / 2 + T / 2, root);

  bxF(W * 0.48, 0.035, D - 0.08, '#c49a64', { py: plainT, ny: innerT }, W * 0.24, 0, 0, flapL);
  bxF(W * 0.48, 0.035, D - 0.08, '#c49a64', { py: plainT, ny: innerT }, -W * 0.24, 0, 0, flapR);
  bxF(W - 0.08, 0.035, D * 0.46, '#c49a64', { py: plainT, ny: innerT }, 0, 0, -D * 0.23, flapF);
  bxF(W - 0.08, 0.035, D * 0.46, '#c49a64', { py: plainT, ny: innerT }, 0, 0, D * 0.23, flapB);

  function setOpen(open) {
    const k = open ? 1 : 0;
    flapL.rotation.z = k * 2.15;
    flapR.rotation.z = -k * 2.15;
    flapF.rotation.x = k * 1.95;
    flapB.rotation.x = -k * 1.95;
  }

  let curLevel = 1;
  function setPaperLevel(level) {
    const lv = Math.max(0, Math.min(1, level));
    curLevel = lv;
    paperStack.visible = lv > 0.02;
    paperStack.scale.y = Math.max(0.05, lv);
  }

  function getPaperTopY(level) {
    const lv = level == null ? curLevel : Math.max(0.05, Math.min(1, level));
    return STACK_Y0 + STACK_H * lv;
  }

  setOpen(opts.open !== false);

  root.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      if (opts.act) o.userData.act = opts.act;
    }
  });

  return {
    group: root,
    paperStack,
    flaps: { left: flapL, right: flapR, front: flapF, back: flapB },
    setOpen,
    setPaperLevel,
    getPaperTopY
  };
}

function buildStrip4(G, opts = {}) {
  const H = mkHelpers(G);
  const { T3, LIN, bxF, bx, T2, F, TX, bevel } = H;
  const root = new T3.Group();
  root.name = 'strip4';

  const stT = T2(72, 17, x => {
    F(x, '#e8e4da', 0, 0, 72, 17);
    bevel(x, 72, 17, '#f8f4ea', '#c8c4ba');
    [20, 34, 48, 62].forEach(a => {
      F(x, '#c8c4ba', a - 4, 4, 8, 9);
      F(x, '#2a2a2a', a - 2, 6, 1, 3);
      F(x, '#2a2a2a', a + 1, 6, 1, 3);
      F(x, '#2a2a2a', a - 1, 10, 2, 1);
    });
    TX(x, '4', 6, 15, 3, '#999');
  }, false);

  bxF(1.78, 0.16, 0.42, '#e8e4da', { py: stT }, 0, 0.08, 0, root);
  const lampMat = new T3.MeshStandardMaterial({ color: LIN(opts.live ? '#ff4a30' : '#5a2a22'), roughness: 0.35 });
  const lamp = bx(0.18, 0.08, 0.14, lampMat, -0.73, 0.18, 0, root);
  bx(0.12, 0.10, 0.10, '#e8e4da', -0.90, 0.08, 0, root);

  return {
    group: root,
    lamp,
    ports: [
      { id: 'p-strip0', p: H.V(-0.39, 0.17, 0) },
      { id: 'p-strip', p: H.V(-0.04, 0.17, 0) },
      { id: 'p-strip2', p: H.V(0.31, 0.17, 0) },
      { id: 'p-strip3', p: H.V(0.66, 0.17, 0) }
    ],
    setLive(on) {
      lampMat.color.set(on ? '#ff4a30' : '#5a2a22').convertSRGBToLinear();
    }
  };
}

function createPrinterSfx(G) {
  let activeJob = null;

  function ctxAndOut() {
    const ac = (G && G.ac) || window.__printerAC || null;
    if (!ac) return null;
    const out = (G && G.mg) || ac.destination;
    return { ac, out };
  }

  function makeNoise(ac) {
    if (ac._prtNoise) return ac._prtNoise;
    const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = b.getChannelData(0);
    let q = 0x19998000;
    for (let i = 0; i < d.length; i++) {
      q = (Math.imul(q, 1664525) + 1013904223) >>> 0;
      d[i] = q / 2147483648 - 1;
    }
    return ac._prtNoise = b;
  }

  function burstNoise(ac, out, t, dur, freq, q, gainVal) {
    const s = ac.createBufferSource();
    s.buffer = makeNoise(ac);
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freq, t);
    bp.Q.setValueAtTime(q, t);
    const g = ac.createGain();
    g.gain.setValueAtTime(Math.max(0.0001, gainVal), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp);
    bp.connect(g);
    g.connect(out);
    s.start(t, (t * 0.73) % 1.4);
    s.stop(t + dur + 0.02);
  }

  function stepperSweep(ac, out, t, dur, f0, f1, vol) {
    const o = ac.createOscillator();
    const o2 = ac.createOscillator();
    const lp = ac.createBiquadFilter();
    const g = ac.createGain();
    o.type = 'sawtooth';
    o2.type = 'square';
    o.frequency.setValueAtTime(f0, t);
    o.frequency.linearRampToValueAtTime(f1, t + dur);
    o2.frequency.setValueAtTime(f0 * 2.02, t);
    o2.frequency.linearRampToValueAtTime(f1 * 2.02, t + dur);
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(900, t);
    lp.Q.setValueAtTime(1.4, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.setValueAtTime(vol, t + Math.max(0.02, dur - 0.02));
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(lp);
    o2.connect(lp);
    lp.connect(g);
    g.connect(out);
    o.start(t);
    o2.start(t);
    o.stop(t + dur + 0.02);
    o2.stop(t + dur + 0.02);
  }

  function powerOn() {
    const io = ctxAndOut();
    if (!io) return;
    const { ac, out } = io;
    const t = ac.currentTime + 0.01;
    burstNoise(ac, out, t, 0.035, 1800, 2.2, 0.35);
    stepperSweep(ac, out, t + 0.09, 0.24, 340, 420, 0.045);
    burstNoise(ac, out, t + 0.34, 0.045, 760, 1.8, 0.28);
    stepperSweep(ac, out, t + 0.40, 0.16, 460, 320, 0.04);
    burstNoise(ac, out, t + 0.58, 0.03, 1400, 2.5, 0.22);
  }

  function paperFeed(lines = 3) {
    const io = ctxAndOut();
    if (!io) return;
    const { ac, out } = io;
    const t = ac.currentTime + 0.01;
    const dur = Math.min(0.65, 0.09 + lines * 0.055);
    stepperSweep(ac, out, t, dur, 220, 290, 0.055);
    burstNoise(ac, out, t, dur, 1650, 0.9, 0.08);
    burstNoise(ac, out, t + dur * 0.3, dur * 0.6, 3200, 1.2, 0.045);
  }

  function printLine(density = 0.65, duration = 0.52) {
    const io = ctxAndOut();
    if (!io) return;
    const { ac, out } = io;
    const t0 = ac.currentTime + 0.005;
    const d = Math.max(0.08, Math.min(1, density));

    stepperSweep(ac, out, t0, duration, 370, 395, 0.032);

    const osc = ac.createOscillator();
    const mod = ac.createOscillator();
    const modG = ac.createGain();
    const bp = ac.createBiquadFilter();
    const env = ac.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1180 + d * 420, t0);
    mod.type = 'square';
    mod.frequency.setValueAtTime(92 + d * 68, t0);
    modG.gain.setValueAtTime(420 + d * 280, t0);
    mod.connect(modG);
    modG.connect(osc.frequency);

    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2250, t0);
    bp.Q.setValueAtTime(1.6, t0);

    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.11 * (0.55 + 0.45 * d), t0 + 0.012);

    const steps = Math.max(6, Math.floor(duration / 0.045));
    const R = srng((Math.floor(t0 * 1000) ^ 0x51a3) >>> 0);
    for (let i = 0; i < steps; i++) {
      const st = t0 + (i / steps) * duration;
      const on = R() < (0.35 + d * 0.62);
      env.gain.setValueAtTime(on ? 0.11 * (0.5 + R() * 0.5) : 0.012, st);
      if (on) {
        burstNoise(ac, out, st, 0.022, 2600 + R() * 1400, 2.2, 0.14 * d);
      }
    }
    env.gain.linearRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(bp);
    bp.connect(env);
    env.connect(out);
    osc.start(t0);
    mod.start(t0);
    osc.stop(t0 + duration + 0.02);
    mod.stop(t0 + duration + 0.02);

    stepperSweep(ac, out, t0 + duration + 0.015, 0.095, 250, 310, 0.048);
    burstNoise(ac, out, t0 + duration + 0.02, 0.075, 1850, 1.1, 0.055);
  }

  function tearOff() {
    const io = ctxAndOut();
    if (!io) return;
    const { ac, out } = io;
    const t = ac.currentTime + 0.01;
    for (let i = 0; i < 8; i++) {
      burstNoise(ac, out, t + i * 0.032, 0.04, 2400 + i * 240, 1.3, 0.11);
    }
  }

  function stopPrint() {
    if (activeJob) {
      activeJob.cancelled = true;
      clearTimeout(activeJob.timer);
      activeJob = null;
    }
  }

  function startPrintJob(rows, opts = {}) {
    stopPrint();
    const list = Array.isArray(rows) && rows.length ? rows : [0.7, 0.85, 0.6, 0.9, 0.75, 0.5, 0.8, 0.65, 0.55, 0.4];
    const lineMs = opts.lineMs || 520;
    const job = { cancelled: false, timer: null, idx: 0 };
    activeJob = job;

    function step() {
      if (job.cancelled) return;
      if (job.idx >= list.length) {
        paperFeed(4);
        if (opts.onProgress) opts.onProgress(1, list.length, list.length);
        if (opts.onDone) opts.onDone();
        activeJob = null;
        return;
      }
      const density = list[job.idx];
      const dir = job.idx % 2 === 0 ? 1 : -1;
      if (density > 0.03) {
        printLine(density, (lineMs - 90) / 1000);
      } else {
        paperFeed(1);
      }
      if (opts.onLine) opts.onLine(job.idx, list.length, dir, density);
      if (opts.onProgress) opts.onProgress((job.idx + 1) / list.length, job.idx + 1, list.length);
      job.idx++;
      job.timer = setTimeout(step, lineMs);
    }

    paperFeed(2);
    job.timer = setTimeout(step, 260);
    return { stop: stopPrint };
  }

  return { powerOn, paperFeed, printLine, tearOff, startPrintJob, stopPrint };
}

return {
  buildPrinter,
  buildFloppyBox,
  buildPaperBox,
  buildPaperPack,
  buildStrip4,
  drHelloLabelTex,
  createPrinterSfx,
  drawContinuousPaper,
  makeFeedTexture,
  PAPER_RATIO
};
})();
