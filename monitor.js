window.MONITOR = (() => {
const PI = Math.PI, W = 3.6, Y0 = 0.3, Y1 = 3.4, H = Y1 - Y0, FZ = 0.71, PX = 80;
const HOLE = { x: 1.71, b: 0.77, t: 3.17 }, GLASS = { x: 1.43, b: 0.9, t: 3.06, z: 0.55 };
const C = '#cdc4aa', SIDE = '#c7bea4', DARK = '#8d8570', INK = '#4b483f';
const BACK = { z: -2.06, x: 1.24, b: 0.66, t: 2.56 };
const PORT_Y = 0.43, PORT_Z = -1.86;

function birds(x, a, b, s) {
  const bird = (dx, dy, k, body, wing, head) => {
    x.save(); x.translate(a + dx * s, b + dy * s); x.scale(s * k, s * k);
    x.fillStyle = wing; x.beginPath(); x.ellipse(0.12, 0.1, 0.34, 0.62, 0.2, 0, PI * 2); x.fill();
    x.fillStyle = body; x.beginPath(); x.ellipse(-0.1, 0.06, 0.27, 0.5, 0.12, 0, PI * 2); x.fill();
    x.fillStyle = head; x.beginPath(); x.arc(-0.06, -0.52, 0.25, 0, PI * 2); x.fill();
    x.fillStyle = '#e9b23a'; x.beginPath(); x.moveTo(-0.28, -0.58); x.lineTo(-0.52, -0.46); x.lineTo(-0.26, -0.4); x.fill();
    x.fillStyle = '#1b1b1b'; x.beginPath(); x.arc(-0.12, -0.56, 0.05, 0, PI * 2); x.fill();
    x.restore();
  };
  bird(-0.95, 0.05, 0.92, '#e6b32e', '#2c4fa0', '#c8402c');
  bird(0.95, 0.05, 0.92, '#e6b32e', '#2c4fa0', '#c8402c');
  bird(0, 0, 1.05, '#7a4aa3', '#2f7f63', '#2c4fa0');
  x.fillStyle = '#5a4632'; x.fillRect(a - 1.65 * s, b + 0.68 * s, 3.3 * s, 0.13 * s);
}

function paintFront(x) {
  const X = v => (v + W / 2) * PX, Y = v => (Y1 - v) * PX;
  x.imageSmoothingEnabled = true;
  x.fillStyle = C; x.fillRect(0, 0, W * PX, H * PX);
  birds(x, X(-1.2), Y(3.285), 5);
  x.textBaseline = 'middle'; x.textAlign = 'center';
  x.font = 'italic 600 7px Georgia,"Times New Roman",serif'; x.fillStyle = '#77725f'; x.fillText('E17', X(1.45), Y(3.285));
  x.font = '700 12.5px "Times New Roman",Times,serif'; x.fillStyle = '#5b5a5c'; x.fillText('VueSonic', X(-1.12), Y(0.6));
  const arc = (y, dip) => { x.moveTo(X(-1.4), Y(y)); x.quadraticCurveTo(X(0.1), Y(y - dip), X(1.42), Y(y + 0.03)); };
  x.beginPath(); arc(0.455, -0.03); x.quadraticCurveTo(X(0.1), Y(0.37), X(-1.4), Y(0.455)); x.closePath();
  const g = x.createLinearGradient(0, Y(0.52), 0, Y(0.38)); g.addColorStop(0, '#a59c82'); g.addColorStop(0.5, '#d9d1b9'); g.addColorStop(1, '#ebe4cf');
  x.fillStyle = g; x.fill();
  x.strokeStyle = 'rgba(90,82,62,.55)'; x.lineWidth = 0.7; x.beginPath(); arc(0.455, -0.03); x.stroke();
  x.fillStyle = INK; x.strokeStyle = INK; x.font = '700 5px Arial,sans-serif';
  BTN.forEach((b, i) => x.fillText(i % 2 ? '+' : '−', X(b), Y(0.355)));
  const sun = X((BTN[0] + BTN[1]) / 2), con = X((BTN[2] + BTN[3]) / 2), iy = Y(0.6);
  x.beginPath(); x.arc(sun, iy, 1.4, 0, PI * 2); x.fill();
  x.lineWidth = 0.7; for (let i = 0; i < 8; i++) { const a = i * PI / 4; x.beginPath(); x.moveTo(sun + Math.cos(a) * 2.2, iy + Math.sin(a) * 2.2); x.lineTo(sun + Math.cos(a) * 3.3, iy + Math.sin(a) * 3.3); x.stroke(); }
  x.beginPath(); x.arc(con, iy, 2.5, 0, PI * 2); x.stroke(); x.beginPath(); x.arc(con, iy, 2.5, -PI / 2, PI / 2); x.fill();
  const px = X(1.06), py = Y(0.6); x.lineWidth = 0.8; x.beginPath(); x.arc(px, py, 2.3, -PI * 0.3, PI * 1.3); x.stroke(); x.beginPath(); x.moveTo(px, py - 3.2); x.lineTo(px, py); x.stroke();
}
const BTN = [0, 0.17, 0.34, 0.51];

function paintBack(x) {
  const w = BACK.x * 2 * 100, h = (BACK.t - BACK.b) * 100;
  x.imageSmoothingEnabled = true;
  x.fillStyle = SIDE; x.fillRect(0, 0, w, h);
  for (let y = 9; y < 76; y += 6) { x.fillStyle = '#4c473a'; x.fillRect(12, y, w - 24, 2.6); x.fillStyle = '#e9e2cd'; x.fillRect(12, y + 2.6, w - 24, 0.9); }
  x.fillStyle = '#9a927b'; x.fillRect(8, 81, w - 16, 48); x.fillStyle = '#c0b79d'; x.fillRect(9, 82, w - 17, 47);
  x.font = '700 48px "Times New Roman",Times,serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  [['#6f6853', -0.9, -0.9], ['#f0ead8', 1, 1], ['#b3aa8f', 0, 0]].forEach(([c, a, b]) => { x.fillStyle = c; x.fillText('VueSonic', w / 2 + a, 121 + b, w - 30); });
  x.fillStyle = '#948b73'; x.fillRect(11, 133, w - 22, 51); x.fillStyle = '#e4dfd0'; x.fillRect(12, 134, w - 24, 49);
  x.fillStyle = '#6a6655'; [72, 194].forEach(a => x.fillRect(a, 134, 0.6, 49));
  const t = (s, a, b, z, f = '500', q = 'Arial,sans-serif') => { x.font = `${f} ${z}px ${q}`; x.fillText(s, a, b); }, se = '"Times New Roman",Times,serif';
  x.fillStyle = '#26251f'; x.textAlign = 'left';
  t('VueSonic E17', 16, 143, 7.6, '700', se); t('VueSonic Corporation', 16, 165, 5.2, '600', se); t('1999 Basement Rd.', 16, 171, 4.4, '500', se); t('MADE IN TAIWAN', 16, 179, 4.6);
  t('Model No: VUSC1999-17', 76, 142, 5.6); t('S/N  E170019991216', 76, 150, 5.2); t("MANUF.  JUNE'1999", 76, 158, 5.2);
  t('100-240 V~ 2.0A', 153, 142, 5); t('50-60Hz', 153, 148.5, 5);
  let s = 77; for (let a = 152; a < 188; ) { s = s * 16807 % 2147483647; const q = 0.5 + s % 3 * 0.4; x.fillRect(a, 152, q, 7); a += q + 0.7 + s % 2 * 0.5; }
  t('CAUTION: HIGH VOLTAGE INSIDE. DO NOT REMOVE THE COVER.', 76, 168, 3.6); t('No user serviceable parts. Staring too long may cause', 76, 173.5, 3.6); t('glasses, late homework and an angry mother.', 76, 179, 3.6);
  x.font = '700 12px Arial,sans-serif'; x.fillText('FC', 200, 150); x.fillText('CE', 218, 150); x.lineWidth = 0.9; x.strokeStyle = '#26251f'; x.strokeRect(200, 157, 12, 9); x.beginPath(); x.arc(224, 161.5, 5, 0, PI * 2); x.stroke(); t('UL', 220.6, 163.6, 5, '700'); t('TCO', 201.6, 163.6, 4.4, '700');
}
const slats = (c, n) => x => { x.fillStyle = c; x.fillRect(0, 0, 100, 60); for (let i = 0; i < n; i++) { const y = (i + 0.3) * 60 / n; x.fillStyle = '#575140'; x.fillRect(0, y, 100, 60 / n * 0.38); x.fillStyle = '#e8e1cc'; x.fillRect(0, y + 60 / n * 0.38, 100, 60 / n * 0.14); } };

function ring(hw, b, t, r) {
  const P = [];
  [[hw - r, t - r, 0], [-hw + r, t - r, 1], [-hw + r, b + r, 2], [hw - r, b + r, 3]].forEach(([cx, cy, q]) => {
    for (let i = 0; i <= 6; i++) { const a = (q + i / 6) * PI / 2, c = Math.cos(a), s = Math.sin(a); P.push([cx + c * r, cy + s * r, c, s]); }
  });
  return P;
}
function loft(T, S) {
  const pos = [], nor = [], idx = [];
  for (let k = 1; k < S.length; k++) {
    const [z0, ...a] = S[k - 1], [z1, ...b] = S[k], A = ring(...a), B = ring(...b), o = pos.length / 3, n = A.length;
    [[A, z0], [B, z1]].forEach(([R, z]) => R.forEach((p, i) => {
      const nz = -(p[2] * (B[i][0] - A[i][0]) + p[3] * (B[i][1] - A[i][1])) / (z1 - z0), l = Math.hypot(1, nz);
      pos.push(p[0], p[1], z); nor.push(p[2] / l, p[3] / l, nz / l);
    }));
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(o + i, o + n + i, o + j, o + j, o + n + i, o + n + j); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2));
  g.setIndex(idx);
  return g;
}
function quads(T, L) {
  const pos = [], uv = [], idx = [];
  L.forEach((q, i) => { q.forEach((p, k) => { pos.push(...p); uv.push(k === 1 || k === 2 ? 1 : 0, k > 1 ? 1 : 0); }); idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function build(P) {
  const T = P.THREE, { bx, bxF, cy, mat, tmat, T2, bmat } = P, group = new T.Group(), M = c => mat(c);
  const add = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, typeof m === 'string' ? M(m) : m); o.position.set(x, y, z); group.add(o); return o; };
  const fix = o => { o.userData.noFix = 1; return o; };

  const face = new T.Shape(), r = 0.05, hw = W / 2;
  face.moveTo(-hw + r, Y0); face.lineTo(hw - r, Y0); face.quadraticCurveTo(hw, Y0, hw, Y0 + r); face.lineTo(hw, Y1 - r); face.quadraticCurveTo(hw, Y1, hw - r, Y1); face.lineTo(-hw + r, Y1); face.quadraticCurveTo(-hw, Y1, -hw, Y1 - r); face.lineTo(-hw, Y0 + r); face.quadraticCurveTo(-hw, Y0, -hw + r, Y0);
  const hole = new T.Path(); hole.moveTo(-HOLE.x, HOLE.b); hole.lineTo(-HOLE.x, HOLE.t); hole.lineTo(HOLE.x, HOLE.t); hole.lineTo(HOLE.x, HOLE.b); hole.lineTo(-HOLE.x, HOLE.b); face.holes.push(hole);
  const fg = new T.ShapeGeometry(face, 6), fp = fg.attributes.position, fu = fg.attributes.uv;
  for (let i = 0; i < fp.count; i++) fu.setXY(i, fp.getX(i) / W + 0.5, (fp.getY(i) - Y0) / H);
  add(fg, tmat(T2(W * PX, H * PX, paintFront)), 0, 0, FZ);

  const o = [[-HOLE.x, HOLE.b, FZ], [HOLE.x, HOLE.b, FZ], [HOLE.x, HOLE.t, FZ], [-HOLE.x, HOLE.t, FZ]], n = [[-GLASS.x, GLASS.b, GLASS.z], [GLASS.x, GLASS.b, GLASS.z], [GLASS.x, GLASS.t, GLASS.z], [-GLASS.x, GLASS.t, GLASS.z]];
  add(quads(T, [0, 1, 2, 3].map(i => { const j = (i + 1) % 4; return [o[i], o[j], n[j], n[i]]; })), C);
  add(new T.PlaneGeometry(GLASS.x * 2, GLASS.t - GLASS.b), '#15181a', 0, (GLASS.t + GLASS.b) / 2, GLASS.z);

  add(loft(T, [[FZ, hw, Y0, Y1, 0.05], [0.44, hw - 0.01, Y0 + 0.005, Y1 - 0.005, 0.06]]), C);
  add(loft(T, [[0.441, hw - 0.01, Y0 + 0.005, Y1 - 0.005, 0.06], [0.44, hw - 0.035, Y0 + 0.03, Y1 - 0.03, 0.06], [0.411, hw - 0.035, Y0 + 0.03, Y1 - 0.03, 0.06], [0.41, hw - 0.02, Y0 + 0.01, Y1 - 0.02, 0.07]]), DARK);
  add(loft(T, [[0.41, hw - 0.02, Y0 + 0.01, Y1 - 0.02, 0.07], [0.05, hw - 0.05, Y0 + 0.04, Y1 - 0.05, 0.09], [-0.25, 1.68, 0.47, 3.16, 0.1], [-0.6, 1.594, 0.6, 3.045, 0.095], [-1.1, 1.47, 0.67, 2.88, 0.09], [-1.6, 1.366, 0.66, 2.728, 0.075], [BACK.z, BACK.x + 0.03, BACK.b - 0.03, BACK.t + 0.03, 0.06]]), SIDE);
  const dome = new T.Shape(); dome.absellipse(0, 0, 1.64, 0.92, 0, PI, false); dome.lineTo(1.64, 0);
  add(new T.ExtrudeGeometry(dome, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 40 }).rotateX(-PI / 2), SIDE, 0, 2.9, 0.06);

  const topY = z => 3.16 + (z + 0.25) / -0.85 * -0.28, topQ = (z, x) => [x, (z > -1.1 ? topY(z) : 2.88 + (z + 1.1) / (BACK.z + 1.1) * (BACK.t + 0.03 - 2.88)) + 0.004, z];
  const vent = tmat(T2(100, 60, slats(SIDE, 20)));
  add(quads(T, [[topQ(-1.99, 1.12), topQ(-1.99, -1.12), topQ(-1.1, -1.32), topQ(-1.1, 1.32)]]), vent);

  const back = new T.PlaneGeometry(BACK.x * 2 + 0.06, BACK.t - BACK.b + 0.06);
  back.rotateY(PI); add(back, tmat(T2(BACK.x * 200, (BACK.t - BACK.b) * 100, paintBack)), 0, (BACK.t + BACK.b) / 2, BACK.z);

  const side = tmat(T2(100, 60, slats('#bcb399', 7)));
  fix(bx(2.0, 0.5, 1.75, [side, side, M(SIDE), M(SIDE), M(SIDE), M('#b9b097')], 0, 0.42, -0.98, group));
  fix(cy(0.62, 0.12, SIDE, 0, 0.2, -0.1, group, 'y', 0.75, 40));
  const foot = fix(cy(1.02, 0.07, C, 0, 0.085, -0.05, group, 'y', 1.1, 56)), rim = fix(cy(1.1, 0.05, SIDE, 0, 0.025, -0.05, group, 'y', 1.1, 56));
  foot.scale.z = rim.scale.z = 0.86;

  [-1, 1].forEach(s => { const h = add(new T.CircleGeometry(0.05, 28), '#2c2a24', s * 1.736, 2.72, -0.03); h.rotation.y = s * (PI / 2 + 0.23); h.scale.x = 1.7; });

  const key = T2(16, 7, x => { x.fillStyle = '#d6cdb4'; x.fillRect(0, 0, 16, 7); x.fillStyle = '#efe9d6'; x.fillRect(0, 0, 16, 1); x.fillStyle = '#9b927a'; x.fillRect(0, 6, 16, 1); x.fillRect(15, 0, 1, 7); });
  const hit = new T.MeshBasicMaterial({ visible: false });
  const press = (x, y, w, act) => { const b = fix(bxF(w, 0.07, 0.035, '#d6cdb4', { pz: key }, x, y, FZ + 0.012, group)); b.userData.act = act; fix(bx(Math.max(w + 0.01, 0.165), 0.2, 0.06, hit, x, y, FZ + 0.04, group)).userData.act = act; return b; };
  const buttons = BTN.map((x, i) => press(x, 0.468 + i * 0.002, 0.145, 'mb' + i)), power = press(1.06, 0.482, 0.19, 'mpwr');
  const led = fix(bx(0.06, 0.028, 0.014, bmat('#334433'), 0.86, 0.478, FZ + 0.006, group));
  const st = T2(30, 18, x => { x.fillStyle = '#8f98b8'; x.fillRect(0, 0, 30, 18); x.fillStyle = '#b9c0d6'; x.fillRect(1, 1, 28, 16); x.fillStyle = '#26418f'; x.font = '700 4.6px Arial,sans-serif'; x.textAlign = 'center'; x.fillText('ENERGY', 15, 6.4); x.fillText('NAPPER', 15, 11); x.fillStyle = '#e9ecf4'; x.fillRect(9, 12.4, 12, 3.4); });
  add(new T.PlaneGeometry(0.27, 0.16), tmat(st), 1.5, 0.45, FZ + 0.003);
  return { group, led, power, buttons };
}
function curve(T) {
  const g = new T.PlaneGeometry(2.85, 2.15, 20, 16), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.075 * (1 - (p.getX(i) / 1.425) ** 2) * (1 - 0.35 * (p.getY(i) / 1.075) ** 2) + 0.02 * (1 - (p.getY(i) / 1.075) ** 2));
  return g;
}
const PORTS = { pow: [0.42, PORT_Y, PORT_Z], vga: [-0.3, PORT_Y, PORT_Z] };
return { build, curve, PORTS, GLASS_Z: GLASS.z + 0.006 };
})();
