window.MOUSE = (() => {
const PI = Math.PI;
const HW = 0.23, HL = 0.375, RIM = 0.06, FLOOR = 0.006;
const HOLE_Z = 0.13, BALL_R = 0.075, BALL_Y = 0.068, SLOT_R = 0.118, WELL_R = 0.092, CAP_R = 0.115, CAP_IN = 0.047;
const TW = 250, TL = 400, PX = 500;
const BLOBS = 240, WEAR = 1 / 250000;
let D = null;

const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const outline = a => {
  const c = Math.cos(a), s = Math.sin(a), e = s < 0 ? 2 / 5.5 : 2 / 2.2;
  const t = Math.sign(s) * Math.abs(s) ** e;
  return [Math.sign(c) * Math.abs(c) ** e * HW * (t < 0 ? 1 - 0.13 * t * t : 1 - 0.1 * t), t * HL];
};
const SEAM = -0.2, FINGERS = [-0.135, 0, 0.135];
const crest = z => 0.2 - 0.62 * (z - 0.06) ** 2;
const scoop = (x, z) => FINGERS.reduce((d, f) => d + 0.015 * Math.exp(-(((x - f) / 0.042) ** 2) - ((z + 0.29) / 0.05) ** 2), 0);

function skin(T, rows, seg, at) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i < seg; i++) {
    const [x, y, z] = at(i / seg * PI * 2, j / rows);
    pos.push(x, y, z);
    uv.push(0.5 + x * PX / TW, 0.5 - z * PX / TL);
    if (!j) continue;
    const n = (i + 1) % seg, a = (j - 1) * seg + i, b = (j - 1) * seg + n, c = j * seg + i, d = j * seg + n;
    idx.push(a, c, b, b, c, d);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function paintTop(x) {
  const X = v => TW / 2 + v * PX, Z = v => TL / 2 + v * PX;
  x.imageSmoothingEnabled = true;
  x.fillStyle = '#c4bca2';
  x.fillRect(0, 0, TW, TL);
  FINGERS.forEach(f => {
    const cx = X(f), cz = Z(-0.265), g = x.createRadialGradient(cx, cz, 2, cx, cz, 34);
    g.addColorStop(0, 'rgba(112,105,88,.2)'); g.addColorStop(1, 'rgba(112,105,88,0)');
    x.fillStyle = g; x.fillRect(cx - 34, cz - 34, 68, 68);
  });
  const seam = o => { x.beginPath(); x.moveTo(X(-0.25), Z(SEAM + 0.022) + o); x.quadraticCurveTo(X(0), Z(SEAM - 0.022) + o, X(0.25), Z(SEAM + 0.022) + o); x.stroke(); };
  const gap = (s, o) => { x.beginPath(); x.moveTo(X(s * 0.052) + o, 0); x.lineTo(X(s * 0.068) + o, Z(SEAM + 0.001)); x.stroke(); };
  x.strokeStyle = '#f7f4ea'; x.lineWidth = 1.4; seam(1.7); [-1, 1].forEach(s => gap(s, 2));
  x.strokeStyle = '#3d3b35'; x.lineWidth = 2; seam(0); x.lineWidth = 2.7; [-1, 1].forEach(s => gap(s, 0));
  const ink = '#24262c', mx = X(0), my = Z(-0.115);
  x.fillStyle = ink; x.strokeStyle = ink; x.lineCap = 'round';
  x.beginPath(); x.ellipse(mx - 3, my, 10, 11, 0, 0, PI * 2); x.fill();
  x.fillStyle = '#c4bca2'; x.beginPath(); x.ellipse(mx + 3.5, my - 0.5, 7.5, 6.5, 0, 0, PI * 2); x.fill();
  x.lineWidth = 2; x.beginPath(); x.moveTo(mx - 1, my + 1); x.quadraticCurveTo(mx + 3, my - 3.5, mx + 7, my + 1); x.stroke();
  [[-6, -9, 0, -13], [12, -5, 17, -8], [13, 1, 19, 1], [12, 6, 17, 9]].slice(1).forEach(([a, b, c, d]) => { x.beginPath(); x.moveTo(mx + a, my + b); x.lineTo(mx + c, my + d); x.stroke(); });
  x.fillStyle = ink; x.font = '600 14.5px "Gill Sans","Trebuchet MS",Arial,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('Lagitech', X(0), Z(-0.069));
}

function paintBase(x) {
  const X = v => TW / 2 + v * PX, Z = v => TL / 2 + v * PX;
  x.imageSmoothingEnabled = true;
  x.fillStyle = '#b3ab93';
  x.fillRect(0, 0, TW, TL);
  const panel = (o, c) => {
    x.strokeStyle = c; x.lineWidth = 1.2; x.beginPath();
    x.moveTo(X(-0.15), Z(-0.27) + o); x.quadraticCurveTo(X(0), Z(-0.36) + o, X(0.15), Z(-0.27) + o);
    x.quadraticCurveTo(X(0.18), Z(-0.12) + o, X(0.13), Z(-0.01) + o);
    x.lineTo(X(-0.13), Z(-0.01) + o); x.quadraticCurveTo(X(-0.18), Z(-0.12) + o, X(-0.15), Z(-0.27) + o); x.stroke();
  };
  panel(1.2, '#dedbd0'); panel(0, '#8f8b80');
  x.fillStyle = '#f7f6f1'; x.fillRect(X(-0.095), Z(-0.225), 95, 37);
  x.strokeStyle = '#c4c0b4'; x.lineWidth = 0.6; x.strokeRect(X(-0.095), Z(-0.225), 95, 37);
  x.fillStyle = '#26282c'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  x.font = 'bold 8.2px monospace'; x.fillText('MODEL M-LAG48', X(-0.087), Z(-0.203), 80);
  x.font = 'bold 7px monospace'; x.fillText('S/N 19990999', X(-0.087), Z(-0.185), 62);
  x.fillRect(X(-0.087), Z(-0.178), 79, 10);
  x.fillStyle = '#f7f6f1'; x.textAlign = 'center'; x.font = 'bold 7px monospace'; x.fillText('LAGITECH INC.', X(-0.008), Z(-0.163), 72);
  x.fillStyle = '#a5a196'; x.font = 'bold 8px monospace';
  ['DC5V  100mA', 'PS/2 COMPATIBLE', 'MADE IN 1999'].forEach((t, i) => x.fillText(t, X(0), Z(-0.105 + i * 0.027)));
  x.strokeStyle = '#918d82'; x.lineWidth = 2; x.beginPath(); x.arc(X(0), Z(HOLE_Z), (SLOT_R + 0.012) * PX, 0, PI * 2); x.stroke();
  x.strokeStyle = '#f6f4ec'; x.lineWidth = 1; x.beginPath(); x.arc(X(0), Z(HOLE_Z), (SLOT_R + 0.016) * PX, 0, PI * 2); x.stroke();
}

function paintCap(x) {
  x.imageSmoothingEnabled = true;
  x.fillStyle = '#b8b29f'; x.fillRect(0, 0, 100, 100);
  x.save(); x.translate(50, 50);
  [0, PI].forEach(r => {
    x.save(); x.rotate(r); x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 47, -PI * 0.75, -PI * 0.25); x.closePath(); x.clip();
    for (let y = -47; y < 0; y += 3) { x.fillStyle = '#8e8a80'; x.fillRect(-50, y, 100, 1.1); x.fillStyle = '#f2f0e8'; x.fillRect(-50, y + 1.1, 100, 0.8); }
    x.restore();
  });
  x.strokeStyle = '#f4f2ea'; x.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; x.beginPath(); x.moveTo(Math.cos(a) * 20, Math.sin(a) * 20); x.lineTo(Math.cos(a) * 48, Math.sin(a) * 48); x.stroke(); }
  [0, PI].forEach(r => {
    x.save(); x.rotate(r); x.translate(34, 0);
    x.beginPath(); x.moveTo(0, -13); x.lineTo(8, -4); x.lineTo(4, -4); x.lineTo(3, 13); x.lineTo(-5, 13); x.lineTo(-4, -4); x.lineTo(-8, -4); x.closePath();
    x.fillStyle = '#f7f5ee'; x.fill(); x.strokeStyle = '#98958a'; x.lineWidth = 1.1; x.stroke(); x.restore();
  });
  x.restore();
}

function build(P) {
  const T = P.THREE, { grp, sm, tmat, T2 } = P;
  const lin = c => new T.Color(c).convertSRGBToLinear();
  const pl = (c, o) => sm({ color: lin(c), roughness: 0.55, envMapIntensity: 0.5, ...o });
  const add = (g, m, p, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.userData.noFix = 1; p.add(o); return o; };
  const group = new T.Group(), rig = grp(0, 0.1, 0, group), body = grp(0, -0.1, 0, rig);
  const shell = tmat(T2(TW, TL, paintTop)), low = pl('#b3ab93');
  add(skin(T, 48, 120, (a, k) => {
    const s = Math.sin(k * PI / 2), [ox, oz] = outline(-a), z = oz * s;
    const x = ox * s, k2 = (1 - s ** 3.4) ** 0.5;
    return [x, RIM + (crest(z) - RIM - scoop(x, z)) * k2, z];
  }), shell, body);
  add(skin(T, 6, 72, (a, k) => {
    const [ox, oz] = outline(-a), f = 0.992 - 0.08 * k * k;
    return [ox * f, RIM * (1 - k) + FLOOR * k, oz * f];
  }), low, body);

  const shape = new T.Shape(), hole = new T.Path();
  for (let i = 0; i <= 72; i++) { const [x, z] = outline(i / 72 * PI * 2); shape[i ? 'lineTo' : 'moveTo'](x * 0.913, z * 0.913); }
  hole.absarc(0, HOLE_Z, SLOT_R, 0, PI * 2, true);
  shape.holes.push(hole);
  const plate = new T.ShapeGeometry(shape, 48), pp = plate.attributes.position, pu = plate.attributes.uv;
  for (let i = 0; i < pp.count; i++) pu.setXY(i, 0.5 - pp.getX(i) * PX / TW, 0.5 - pp.getY(i) * PX / TL);
  plate.rotateX(PI / 2);
  add(plate, tmat(T2(TW, TL, paintBase)), body, 0, FLOOR, 0);
  const foot = pl('#d8d2b8', { roughness: 0.35 });
  [[-0.135, -0.28], [0.135, -0.28], [-0.095, 0.283], [0.095, 0.283]].forEach(([x, z]) => add(new T.CylinderGeometry(0.029, 0.027, 0.008, 24), foot, body, x, 0.003, z));
  const steel = pl('#a9adb2', { roughness: 0.3, metalness: 0.75, envMapIntensity: 1.1 }), dark = pl('#3a3b3e');
  add(new T.CylinderGeometry(0.021, 0.021, 0.003, 20), dark, body, 0, 0.0055, 0.305);
  add(new T.CylinderGeometry(0.016, 0.016, 0.003, 20), steel, body, 0, 0.004, 0.305);
  [0, PI / 2].forEach(r => { add(new T.BoxGeometry(0.02, 0.001, 0.004), dark, body, 0, 0.0022, 0.305).rotation.y = r; });

  const well = grp(0, 0, HOLE_Z, body), tube = (r, h, y, c) => add(new T.CylinderGeometry(r, r, h, 40, 1, true), pl(c, { side: T.BackSide }), well, 0, y, 0);
  tube(SLOT_R, 0.016, FLOOR + 0.008, '#6f6c64');
  add(new T.RingGeometry(WELL_R, SLOT_R, 48).rotateX(PI / 2), pl('#cfccc1'), well, 0, FLOOR + 0.016, 0);
  tube(WELL_R, 0.12, FLOOR + 0.076, '#77787a');
  add(new T.CircleGeometry(WELL_R, 40).rotateX(PI / 2), pl('#55575a'), well, 0, FLOOR + 0.136, 0);
  [-1, 1].forEach(s => add(new T.BoxGeometry(0.022, 0.004, 0.034), pl('#f1eee4'), well, s * (WELL_R + 0.012), FLOOR + 0.0145, 0));
  const cradle = pl('#a7a8a8');
  add(new T.TorusGeometry(0.058, 0.011, 10, 36).rotateX(PI / 2), cradle, well, 0, 0.125, 0);
  add(new T.CylinderGeometry(0.014, 0.014, 0.02, 20), cradle, well, 0, 0.128, 0);
  add(new T.CylinderGeometry(0.007, 0.007, 0.004, 14), dark, well, 0, 0.117, 0);
  const lintG = seed => {
    const g = new T.CylinderGeometry(0.0145, 0.0145, 0.03, 14, 5), p = g.attributes.position, R = rng(seed);
    for (let i = 0; i < p.count; i++) { const k = 0.82 + R() * 0.4; p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); }
    g.computeVertexNormals();
    return g;
  };
  const fluff = pl('#4d4940', { roughness: 1, envMapIntensity: 0.1 });
  const lints = [[-0.07, 0, 0, 0.12], [0, -0.07, PI / 2, 0.12], [0.05, 0.05, -PI / 4, 0.036]].map(([x, z, r, len], i) => {
    const g = grp(x, BALL_Y - 0.012, z, well);
    g.rotation.y = r;
    add(new T.CylinderGeometry(0.0085, 0.0085, len, 16).rotateX(PI / 2), i < 2 ? steel : pl('#e9e7e0'), g);
    if (i < 2) [-1, 1].forEach(s => add(new T.CylinderGeometry(0.013, 0.013, 0.012, 16).rotateX(PI / 2), dark, g, 0, 0, s * 0.04));
    return add(lintG(97 + i * 31).rotateX(PI / 2), fluff, g);
  });

  const cap = grp(0, FLOOR, HOLE_Z, body), capM = pl('#b8b29f');
  const face = new T.RingGeometry(CAP_IN, CAP_R, 56, 1), fu = face.attributes.uv;
  for (let i = 0; i < fu.count; i++) fu.setXY(i, 1 - fu.getX(i), 1 - fu.getY(i));
  add(face.rotateX(PI / 2), tmat(T2(100, 100, paintCap)), cap);
  add(new T.RingGeometry(CAP_IN, CAP_R, 56, 1).rotateX(-PI / 2), capM, cap, 0, 0.013, 0);
  add(new T.CylinderGeometry(CAP_R, CAP_R, 0.013, 56, 1, true), capM, cap, 0, 0.0065, 0);
  add(new T.CylinderGeometry(CAP_IN, CAP_IN, 0.013, 40, 1, true), pl('#bcb9ae', { side: T.BackSide }), cap, 0, 0.0065, 0);

  const ball = grp(0, BALL_Y, HOLE_Z, body);
  add(new T.SphereGeometry(BALL_R, 40, 28), pl('#575441', { roughness: 0.82, envMapIntensity: 0.25 }), ball);
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 512;
  const dirtT = new T.CanvasTexture(cv);
  dirtT.encoding = T.sRGBEncoding;
  const dirt = add(new T.SphereGeometry(BALL_R * 1.004, 40, 28), sm({ map: dirtT, transparent: true, roughness: 1, envMapIntensity: 0.1 }), ball);

  const wire = pl('#c2baa0');
  add(new T.CylinderGeometry(0.03, 0.038, 0.06, 18).rotateX(-PI / 2), wire, body, 0, 0.055, -0.385);
  const tail = add(new T.TubeGeometry(new T.CatmullRomCurve3([[0, 0.055, -0.38], [0.005, 0.055, -0.6], [0.04, 0.055, -0.85], [0.02, 0.055, -1.2], [-0.05, 0.055, -1.7]].map(p => new T.Vector3(...p))), 40, 0.026, 12), wire, body);
  tail.visible = false;

  const R = rng(1999), blobs = [...Array(BLOBS)].map(() => {
    const y = R() * 2 - 1, a = R() * PI * 2, r = Math.sqrt(1 - y * y);
    return { d: new T.Vector3(-Math.cos(a) * r, y, Math.sin(a) * r), u: a / (PI * 2), v: Math.acos(y) / PI, s: Math.max(0.12, r), r: 14 + R() * 26, t: R() * PI, c: R(), hp: 0 };
  });
  D = { T, group, rig, body, cap, ball, dirt, dirtT, cv, lints, tail, blobs, lint: [0, 0, 0] };
  group.traverse(o => { if (o.isMesh) o.userData.act = 'mouse'; });
  setDirt(1, 1);
  return group;
}

function paintDirt() {
  const x = D.cv.getContext('2d'), W = D.cv.width, H = D.cv.height;
  x.clearRect(0, 0, W, H);
  D.blobs.forEach(b => {
    if (b.hp <= 0) return;
    [-W, 0, W].forEach(o => {
      x.save(); x.translate(b.u * W + o, b.v * H); x.scale(1 / b.s, 1); x.rotate(b.t);
      x.globalAlpha = Math.min(1, b.hp);
      if (b.c < 0.8) {
        const r = b.r * 1.7, g = x.createRadialGradient(0, 0, 0, 0, 0, r), c = b.c < 0.45 ? '34,30,24' : '58,50,38';
        g.addColorStop(0, `rgba(${c},.78)`); g.addColorStop(0.45, `rgba(${c},.5)`); g.addColorStop(1, `rgba(${c},0)`);
        x.scale(1, 0.75); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2);
      } else { x.strokeStyle = 'rgba(190,182,164,.7)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-b.r, 0); x.quadraticCurveTo(0, b.r * 0.9, b.r, -b.r * 0.3); x.stroke(); }
      x.restore();
    });
  });
  D.dirtT.needsUpdate = true;
  D.dirt.visible = D.blobs.some(b => b.hp > 0);
}
function showLint() { D.lints.forEach((m, i) => { const k = D.lint[i]; m.visible = k > 0.03; m.scale.set(0.62 + 0.38 * k, 0.62 + 0.38 * k, 0.4 + 0.6 * k); }); }
function setDirt(b, l) {
  D.blobs.forEach((q, i) => { q.hp = i < Math.round(b * BLOBS) ? 1 : 0; });
  D.lint = [l, l, l];
  paintDirt(); showLint();
}

function init(G) {
  const { S, $, LZ, V, cam, cv, nz, clack, tick, render, zfEnter, zfExit, zfCam, uiModal, scrPos } = G, T = D.T;
  const rm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ease = u => u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2;
  document.body.insertAdjacentHTML('beforeend', '<div id="mou-ui" role="dialog" aria-modal="true" hidden><button id="mou-back" class="game-button" type="button"><svg viewBox="0 0 14 12" aria-hidden="true"><path d="M13 6H2M6.5 1.5 2 6l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"/></svg><span class="lb"></span></button><div id="mou-nav"><button id="mou-a" class="game-button" type="button"></button><button id="mou-b" class="game-button" type="button"></button></div><div id="mou-live" class="visually-hidden" aria-live="polite"></div></div>');
  const U = $('#mou-ui'), A = $('#mou-a'), B = $('#mou-b'), ray = new T.Raycaster();
  ray.layers.enableAll();
  let on = false, busy = false, tok = 0, modal = null, back = false, open = false, out = false, drag = null, rubT = 0;
  const M = () => S.msd || (S.msd = { b: 1, l: 1 });
  const wide = () => innerWidth > innerHeight;
  const spot = k => {
    const w = wide();
    if (k === 'rig') return open ? (w ? V(-0.33, 0.38, 0) : V(0, 0.38, -0.24)) : V(0, 0.38, 0);
    if (k === 'cap') return w ? V(-0.42, 0.06, HOLE_Z) : V(0.15, 0.06, 0.58);
    return w ? V(-0.64, -0.42, HOLE_Z - 0.02) : V(-0.13, -0.34, 0.5);
  };
  const dirty = () => { const m = M(); return m.b > 0 ? 'ball' : m.l > 0 ? 'lint' : ''; };

  function tween(ms, f) {
    const k = tok, t0 = performance.now(), d = rm() ? 1 : ms;
    return new Promise(r => {
      const go = () => {
        if (k !== tok) return r(false);
        const u = Math.min(1, (performance.now() - t0) / d);
        f(ease(u), u); render();
        u < 1 ? requestAnimationFrame(go) : r(true);
      };
      go();
    });
  }
  const move = (o, to, ms, lift = 0) => { const from = o.position.clone(); return tween(ms, (e, u) => { o.position.lerpVectors(from, to, e); o.position.y -= Math.sin(u * PI) * lift; }); };
  async function run(f) {
    if (busy || !on) return;
    busy = true; texts();
    const k = tok;
    await f();
    if (k === tok) { busy = false; texts(); }
  }

  async function turnTo(b, ms = 520) {
    const { rig } = D, z0 = rig.rotation.z, z1 = b ? PI : 0, y0 = spot('rig').y;
    nz(0.12, 1500, 0.7, 0.16);
    if (await tween(ms, (e, u) => { rig.rotation.z = z0 + (z1 - z0) * e; rig.position.y = y0 + Math.sin(u * PI) * 0.08; })) back = b;
  }
  const flip = () => run(() => turnTo(!back));
  const uncap = () => run(async () => {
    const { cap, rig } = D;
    nz(0.16, 1300, 1.2, 0.22);
    if (!await tween(420, e => { cap.rotation.y = -e * PI / 4; })) return;
    clack(); open = true;
    if (!await move(cap, V(0, -0.08, HOLE_Z), 180)) return;
    await Promise.all([move(rig, spot('rig'), 460), move(cap, spot('cap'), 460, 0.05)]);
  });
  const recap = () => run(async () => {
    const { cap, rig, ball } = D;
    if (out && !await dropBall(ball)) return;
    open = false;
    if (!(await Promise.all([move(rig, spot('rig'), 460), move(cap, V(0, -0.08, HOLE_Z), 460, 0.05)]))[0]) return;
    if (!await move(cap, V(0, FLOOR, HOLE_Z), 160)) return;
    nz(0.16, 1300, 1.2, 0.22);
    if (await tween(420, e => { cap.rotation.y = -(1 - e) * PI / 4; })) clack();
  });
  async function dropBall(ball) {
    if (!await move(ball, V(0, -0.16, HOLE_Z), 420)) return false;
    if (!await move(ball, V(0, BALL_Y, HOLE_Z), 170)) return false;
    out = false; nz(0.05, 420, 1.5, 0.4); tick();
    return true;
  }
  const take = () => run(async () => {
    out = true; nz(0.05, 600, 1.5, 0.3);
    if (await move(D.ball, V(0, -0.16, HOLE_Z), 200)) await move(D.ball, spot('ball'), 420);
  });
  const put = () => run(() => dropBall(D.ball));

  function rubSound() { const n = performance.now(); if (n - rubT < 70) return; rubT = n; nz(0.06, 1500 + Math.random() * 900, 0.8, 0.09); }
  function done(k) {
    const m = M(); m[k] = 0;
    if (k === 'b') { D.blobs.forEach(q => { q.hp = 0; }); paintDirt(); } else { D.lint = [0, 0, 0]; showLint(); }
    tick(); texts(); render();
    $('#mou-live').textContent = k === 'b' ? LZ('滾珠擦乾淨了', 'The ball is clean') : LZ('滾軸刮乾淨了', 'The rollers are clean');
  }
  function roll(dx, dy) {
    const l = Math.hypot(dx, dy);
    if (!l) return;
    const w = new T.Quaternion().setFromAxisAngle(V(dy / l, 0, -dx / l), l), p = D.body.getWorldQuaternion(new T.Quaternion());
    D.ball.quaternion.premultiply(p.clone().invert().multiply(w).multiply(p));
  }
  function wipe(dir, amt) {
    let left = 0;
    D.blobs.forEach(q => { if (q.hp > 0 && q.d.dot(dir) > 0.62) q.hp = Math.max(0, q.hp - amt); left += q.hp; });
    paintDirt();
    M().b = Math.round(left / BLOBS * 100) / 100;
    if (left / BLOBS < 0.1) done('b');
  }
  function scrape(i, amt) {
    if (!(D.lint[i] > 0)) return;
    D.lint[i] = Math.max(0, D.lint[i] - amt); showLint(); rubSound();
    const l = (D.lint[0] + D.lint[1] + D.lint[2]) / 3;
    M().l = Math.round(l * 100) / 100;
    if (l < 0.02) done('l');
  }
  const clean = () => run(async () => {
    const k = dirty();
    if (k === 'ball') {
      const hp = D.blobs.map(q => q.hp); let last = 0, step = 0;
      if (await tween(1300, (e, u) => {
        roll((e - last) * 11, (e - last) * 4); last = e;
        if (u - step > 0.06) { step = u; D.blobs.forEach((q, i) => { q.hp = Math.max(0, Math.min(hp[i], 1.4 * (1 - u) * hp[i])); }); paintDirt(); rubSound(); }
      })) done('b');
    } else if (k === 'lint') {
      const l = D.lint.slice();
      if (await tween(1000, (e, u) => { D.lint = l.map((v, i) => v * Math.max(0, Math.min(1, i + 1 - u * 3))); showLint(); rubSound(); })) done('l');
    }
  });

  function texts() {
    U.setAttribute('aria-label', LZ('滑鼠', 'Mouse'));
    U.querySelector('.lb').textContent = LZ('返回', 'Back');
    const k = dirty();
    A.textContent = out ? LZ('放回滾珠', 'Put ball back') : open ? LZ('裝回底蓋', 'Close cover') : LZ('翻面', 'Flip');
    B.textContent = out ? (k === 'ball' ? LZ('擦滾珠', 'Wipe ball') : k ? LZ('刮滾軸', 'Scrape rollers') : LZ('清乾淨了', 'All clean')) : open ? LZ('取出滾珠', 'Take ball out') : LZ('轉開底蓋', 'Open cover');
    B.hidden = !back;
    [[A, false], [B, out && !k]].forEach(([b, no]) => { b.setAttribute('aria-disabled', String(busy || no)); b.classList.toggle('off', no); });
  }
  A.onclick = () => out ? put() : open ? recap() : flip();
  B.onclick = () => out ? clean() : open ? take() : uncap();
  $('#mou-back').onclick = exit;

  function enter() {
    if (on || busy) return false;
    const { group, rig, tail } = D;
    if (!zfEnter(group, () => { const w = wide(), [t, p] = zfCam(group, [0, 0.42, 0], w ? 1.25 : 0.72, w ? 0.92 : 1.3), d = p.z - t.z; return [t, t.clone().add(V(0, d, d * 0.09))]; })) return false;
    tok++; on = true; back = open = out = false;
    const m = M();
    setDirt(m.b, m.l);
    tail.visible = true; busy = true; texts();
    $('#mou-live').textContent = '';
    U.classList.remove('on'); U.hidden = false;
    modal = uiModal(U, { ret: () => $('#bset'), first: $('#mou-back'), onEsc: exit });
    move(rig, spot('rig'), 600).then(ok => { if (ok) { busy = false; texts(); } });
    setTimeout(() => { if (on) U.classList.add('on'); }, rm() ? 0 : 500);
    return true;
  }
  function exit() {
    if (!on) return;
    on = false; tok++; drag = null;
    U.classList.remove('on'); U.style.cursor = '';
    if (modal) { const m = modal; modal = null; m.close(); }
    setTimeout(() => { if (!on) U.hidden = true; }, rm() ? 0 : 100);
    zfExit();
    const { rig, cap, ball, tail } = D, z = rig.rotation.z, c = cap.rotation.y, undone = open || out;
    busy = true;
    Promise.all([
      move(rig, V(0, 0.1, 0), 560), move(cap, V(0, FLOOR, HOLE_Z), 300), move(ball, V(0, BALL_Y, HOLE_Z), 240),
      tween(560, e => { rig.rotation.z = z * (1 - e); cap.rotation.y = c * (1 - e); })
    ]).then(() => {
      if (on) return;
      tail.visible = false; back = open = out = busy = false; render();
      if (undone) clack(); else tick();
    });
  }

  function aim(e) {
    const r = cv.getBoundingClientRect();
    ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam);
    D.group.updateMatrixWorld(true);
    const L = []; D.group.traverseVisible(o => { if (o.isMesh) L.push(o); });
    const h = ray.intersectObjects(L, false)[0];
    if (!h) return { k: '' };
    const inside = q => { let o = h.object; while (o) { if (o === q) return true; o = o.parent; } return false; };
    if (inside(D.ball)) return { k: 'ball', dir: D.ball.worldToLocal(h.point.clone()).normalize() };
    if (inside(D.cap)) return { k: 'cap' };
    const w = D.body.worldToLocal(h.point.clone());
    if (out && Math.hypot(w.x, w.z - HOLE_Z) < SLOT_R) return { k: 'well' };
    return { k: 'body' };
  }
  const nearLint = e => {
    let best = -1, bd = matchMedia('(pointer:coarse)').matches ? 44 : 32;
    D.lints.forEach((m, i) => { if (!(D.lint[i] > 0)) return; const p = scrPos(m.getWorldPosition(V(0, 0, 0))), d = Math.hypot(p[0] - e.clientX, p[1] - e.clientY); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  const ballPx = () => { const c = D.ball.getWorldPosition(V(0, 0, 0)), a = scrPos(c), b = scrPos(c.clone().add(V(BALL_R, 0, 0))); return Math.max(12, Math.hypot(a[0] - b[0], a[1] - b[1])); };
  U.addEventListener('pointerdown', e => {
    if (drag || e.target !== U || e.button) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, z: D.rig.rotation.z, h: busy ? { k: 'busy' } : aim(e), m: false, tok };
    U.setPointerCapture(e.pointerId);
  });
  U.addEventListener('pointermove', e => {
    const d = drag;
    if (!d) { if (e.pointerType === 'mouse' && on && e.target === U) { const k = busy ? '' : aim(e).k; U.style.cursor = !k ? '' : k === 'ball' && out || k === 'well' || k === 'body' && !open ? 'grab' : k === 'body' ? '' : 'pointer'; } return; }
    if (e.pointerId !== d.id || busy) return;
    if (!d.m && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 6) return;
    d.m = true;
    const dx = e.clientX - d.x, dy = e.clientY - d.y, l = Math.hypot(dx, dy);
    d.x = e.clientX; d.y = e.clientY;
    if (d.h.k === 'ball' && out) {
      const r = ballPx(), a = aim(e);
      roll(dx / r, dy / r);
      if (M().b > 0) { wipe(a.dir || d.h.dir, l / 40); rubSound(); }
      if (a.dir) d.h.dir = a.dir;
    } else if (d.h.k === 'well') {
      const i = nearLint(e);
      if (i >= 0) scrape(i, l / 160);
    } else if (d.h.k === 'body' && !open) D.rig.rotation.z = d.z - (e.clientX - d.x0) * PI / Math.max(240, Math.min(innerWidth, innerHeight) * 0.6);
    render();
  });
  const up = (e, cancel) => {
    const d = drag;
    if (!d || e.pointerId !== d.id) return;
    drag = null;
    if (!on || busy) return;
    if (d.m || cancel) {
      if (d.h.k === 'body' && !open) { const n = Math.round(D.rig.rotation.z / PI), b = !!(Math.abs(n) % 2); run(async () => { D.rig.rotation.z -= (n - (b ? 1 : 0)) * PI; await turnTo(b, 260); }); }
      else texts();
      return;
    }
    const k = d.h.k;
    if (!k) return exit();
    if (k === 'cap') return open ? recap() : uncap();
    if (k === 'ball') return out ? put() : open ? take() : uncap();
    if (k === 'well') return put();
    if (k === 'body' && !open) flip();
  };
  U.addEventListener('pointerup', e => up(e, false));
  U.addEventListener('pointercancel', e => up(e, true));
  U.addEventListener('wheel', e => e.preventDefault(), { passive: false });
  addEventListener('resize', () => { if (on && !busy) { D.rig.position.copy(spot('rig')); if (open) D.cap.position.copy(spot('cap')); if (out) D.ball.position.copy(spot('ball')); render(); } });

  let last = null, sum = 0;
  $('#scr').addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' && last) sum += Math.hypot(e.clientX - last[0], e.clientY - last[1]);
    last = [e.clientX, e.clientY];
    if (sum < 5000) return;
    const m = M(), k = v => Math.min(1, Math.round((v + sum * WEAR) * 100) / 100);
    m.b = k(m.b); m.l = k(m.l); sum = 0;
  }, { passive: true });
  Object.assign(api, { enter, exit, state: () => ({ on, busy, back, open, out, ...M() }) });
}
const api = { build, init, enter: () => false };
return api;
})();
