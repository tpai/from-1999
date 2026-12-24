window.VGA_PLUG = (() => {
const PI = Math.PI, SIZE = [0.46, 0.17, 0.28], BLUE = '#1f4fa3';
const EXTRA = ['#163a7c', '#83898f'];
const SX = 0.181, TRAVEL = 0.034, TWISTS = 5, TWIST = 210, REST = 70;
const M = { blue: 0, metal: 1, black: 2, gold: 4, groove: 10, dent: 11 };

const extrude = (T, s, depth, bevel = 0, seg = 5) => new T.ExtrudeGeometry(s, { depth: depth - bevel * 2, curveSegments: seg, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2 }).translate(0, 0, bevel);
const cylinder = (T, r, l, r2 = r, n = 20) => new T.CylinderGeometry(r, r2, l, n).rotateX(PI / 2);

function screwParts(T) {
  const F = SIZE[2] / 2, L = [], put = (g, m, z) => L.push(['g', g.translate(0, 0, z), m]);
  const knurl = new T.Shape(), n = 18;
  for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * PI * 2, r = i % 4 < 2 ? 0.038 : 0.0335; knurl[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  put(extrude(T, knurl, 0.112), M.blue, -0.15);
  put(new T.BoxGeometry(0.066, 0.012, 0.003), M.groove, -0.1505);
  put(cylinder(T, 0.0125, 0.062), M.metal, F + 0.03);
  [0, 1, 2, 3, 4].forEach(i => put(cylinder(T, 0.0155, 0.004), M.metal, F + 0.018 + i * 0.0095));
  return L;
}

function mount(T, plug, geometry, tag) {
  return [-SX, SX].map(x => { const s = new T.Mesh(geometry, plug.material); s.position.x = x; Object.assign(s.userData, tag); plug.add(s); return s; });
}

function pose(screws, i, k) {
  screws[i].position.z = -TRAVEL * (1 - k);
  screws[i].rotation.z = k * TWISTS * PI * 0.8;
}

function tighten(screws, ms, onTwist, last) {
  const step = TWIST + REST, one = step * TWISTS;
  screws.forEach((s, i) => {
    const t = Math.max(0, Math.min(one, ms - i * one)), n = Math.min(TWISTS, Math.floor(t / step)), u = n === TWISTS ? 0 : Math.min(1, (t - n * step) / TWIST);
    pose(screws, i, (n + u * u * (3 - 2 * u)) / TWISTS);
  });
  const twist = Math.min(TWISTS * 2 - 1, Math.floor(Math.max(0, ms) / step));
  if (ms >= 0 && twist !== last) onTwist(twist % TWISTS === TWISTS - 1);
  return { twist: ms < 0 ? last : twist, done: ms >= one * 2 };
}

function parts(T) {
  const L = [], [W, H, D] = SIZE, F = D / 2;
  const put = (g, m, x = 0, y = 0, z = 0) => L.push(['g', g.translate(x, y, z), m]);
  const rr = (P, w, h, r) => {
    const a = w / 2, b = h / 2;
    P.moveTo(-a + r, -b); P.lineTo(a - r, -b); P.quadraticCurveTo(a, -b, a, -b + r); P.lineTo(a, b - r); P.quadraticCurveTo(a, b, a - r, b);
    P.lineTo(-a + r, b); P.quadraticCurveTo(-a, b, -a, b - r); P.lineTo(-a, -b + r); P.quadraticCurveTo(-a, -b, -a + r, -b);
    return P;
  };
  const soft = (pts, r, P) => {
    pts.forEach((p, i) => {
      const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
      const to = q => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(r / l, 0.5); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
      const s = to(a), e = to(b);
      if (i) P.lineTo(...s); else P.moveTo(...s);
      P.quadraticCurveTo(p[0], p[1], ...e);
    });
    P.closePath();
    return P;
  };
  const ext = (...a) => extrude(T, ...a), rod = (...a) => cylinder(T, ...a);

  put(ext(rr(new T.Shape(), W, H, 0.022), 0.034, 0.005), M.blue, 0, 0, F - 0.034);
  put(ext(rr(new T.Shape(), W - 0.026, H - 0.026, 0.014), 0.004), M.metal, 0, 0, F - 0.001);

  const hood = [[-0.142, F - 0.03], [-0.142, 0.0], [-0.066, -0.108], [0.066, -0.108], [0.142, 0.0], [0.142, F - 0.03]];
  const hh = 0.132;
  put(ext(soft(hood, 0.022, new T.Shape()), hh, 0.012).rotateX(PI / 2), M.blue, 0, hh / 2, 0);
  put(rod(0.05, 0.075, 0.058), M.blue, 0, 0, -0.135);

  [1, -1].forEach(s => {
    const y = s * (hh / 2 + 0.0008);
    [0, 1, 2, 3].forEach(i => put(new T.BoxGeometry(0.108 + i * 0.018, 0.003, 0.0055), M.groove, 0, y, -0.076 + i * 0.022));
    [[0.084, 0.052, 0.012], [0.05, 0.026, 0.008]].forEach(([w, h, r]) => {
      const o = rr(new T.Shape(), w, h, r);
      o.holes.push(rr(new T.Path(), w - 0.009, h - 0.009, r * 0.7));
      put(ext(o, 0.003).rotateX(PI / 2), M.groove, 0, y + 0.0015, 0.05);
    });
  });

  [-SX, SX].forEach(x => {
    put(rod(0.043, 0.118, 0.043, 24), M.blue, x, 0, F - 0.03 - 0.059);
  });

  const d = (k, P) => soft([[-0.118 + k, 0.046 - k], [0.118 - k, 0.046 - k], [0.101 - k, -0.046 + k], [-0.101 + k, -0.046 + k]], 0.024, P);
  put(ext(d(-0.007, new T.Shape()), 0.008), M.metal, 0, 0, F + 0.002);
  const shell = d(0, new T.Shape());
  shell.holes.push(d(0.006, new T.Path()));
  put(ext(shell, 0.062), M.metal, 0, 0, F + 0.004);
  put(ext(d(0.005, new T.Shape()), 0.004), M.black, 0, 0, F + 0.009);
  [-0.052, 0, 0.052].forEach(x => [1, -1].forEach(s => put(new T.BoxGeometry(0.022, 0.002, 0.018), M.dent, x, s * 0.0462, F + 0.036)));
  [[0.022, 0.009], [0, -0.009], [-0.022, 0.009]].forEach(([y, o]) => { for (let i = 0; i < 5; i++) put(rod(0.0042, 0.042, 0.0042, 8), M.gold, (i - 2) * 0.036 + o, y, F + 0.032); });
  return L;
}
return { SIZE, BLUE, EXTRA, parts, screwParts, mount, pose, tighten };
})();
