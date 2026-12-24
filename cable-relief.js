window.CABLE_RELIEF = (() => {
const STEP = 0.045, CELL = 0.16, GAP = 1.1, RAMP = 0.3, HOLD = 0.14, WALL = -3.2, PASSES = 12;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = u => u * u * (3 - 2 * u);
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const len = a => Math.sqrt(dot(a, a));
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const unit = a => { const l = len(a) || 1; return { x: a.x / l, y: a.y / l, z: a.z / l }; };
const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });

function resample(P) {
  const out = [P[0].clone()];
  for (let i = 1; i < P.length; i++) {
    const n = Math.max(1, Math.round(P[i].distanceTo(P[i - 1]) / STEP));
    for (let k = 1; k <= n; k++) out.push(P[i - 1].clone().lerp(P[i], k / n));
  }
  return out;
}

const cell = (a, b) => (a + 512) * 1024 + b + 512;

function index(P) {
  const map = new Map();
  for (let i = 0; i + 1 < P.length; i++) {
    const k = cell(Math.floor(P[i].x / CELL), Math.floor(P[i].z / CELL)), a = map.get(k);
    if (a) a.push(i); else map.set(k, [i]);
  }
  return map;
}

function hits(P, r, other) {
  const Q = other.pts, R = (r + other.r) * GAP, out = [];
  for (let i = 1; i < P.length - 1; i++) {
    const p = P[i], cx = Math.floor(p.x / CELL), cz = Math.floor(p.z / CELL);
    let j0 = -1, u0 = 0, bd = R * R * 0.97;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
      const L = other.map.get(cell(cx + a, cz + b));
      if (!L) continue;
      for (let n = 0; n < L.length; n++) {
        const q = Q[L[n]], dy = p.y - q.y;
        if (dy > CELL || dy < -CELL) continue;
        const e = Q[L[n] + 1], ex = e.x - q.x, ey = e.y - q.y, ez = e.z - q.z, dx = p.x - q.x, dz = p.z - q.z;
        const u = clamp((dx * ex + dy * ey + dz * ez) / (ex * ex + ey * ey + ez * ez || 1e-9), 0, 1);
        const x = dx - ex * u, y = dy - ey * u, z = dz - ez * u, m = x * x + y * y + z * z;
        if (m < bd) { bd = m; j0 = L[n]; u0 = u; }
      }
    }
    if (j0 < 0) continue;
    const e = sub(Q[j0 + 1], Q[j0]), d = sub(p, Q[j0]);
    out.push({ i, off: { x: d.x - e.x * u0, y: d.y - e.y * u0, z: d.z - e.z * u0 }, m: Math.sqrt(bd), t: unit(e) });
  }
  return { out, R };
}

function push(P, S, r, other) {
  const { out, R } = hits(P, r, other);
  if (!out.length) return false;
  const total = S[S.length - 1], runs = [];
  out.forEach(h => { const g = runs[runs.length - 1]; if (g && h.i - g[g.length - 1].i < 4) g.push(h); else runs.push([h]); });
  runs.forEach(g => {
    const c = g.reduce((a, b) => b.m < a.m ? b : a), own = unit(sub(P[c.i + 1], P[c.i - 1]));
    let n = cross(own, c.t);
    if (len(n) > 0.35) n = unit(n);
    else { n = { x: -own.x * own.y, y: 1 - own.y * own.y, z: -own.z * own.y }; if (len(n) < 0.3) n = { x: 0, y: 0, z: 1 }; n = unit(n); }
    if (Math.abs(n.y) > 0.3 ? n.y < 0 : Math.abs(c.off.x * n.x + c.off.z * n.z) > R * 0.25 ? dot(c.off, n) < 0 : n.z < 0) n = { x: -n.x, y: -n.y, z: -n.z };
    if (other.out && Math.abs(n.y) <= 0.3) { const o = other.out, d = dot(n, o); if (Math.abs(d) > 0.4) n = d < 0 ? { x: -n.x, y: -n.y, z: -n.z } : n; }
    if (P[c.i].z + n.z * R < WALL + r) n = { x: 0, y: 1, z: 0 };
    const need = g.map(h => { const d = dot(h.off, n); return { s: S[h.i], v: Math.min(R * 1.6, Math.sqrt(Math.max(0, R * R - h.m * h.m + d * d)) - d) }; });
    const lo = need[0].s - RAMP, hi = need[need.length - 1].s + RAMP;
    for (let j = 1, from = 0; j < P.length - 1; j++) {
      if (S[j] < lo || S[j] > hi) continue;
      let v = 0;
      while (from < need.length && need[from].s < S[j] - RAMP) from++;
      for (let k = from; k < need.length && need[k].s < S[j] + RAMP; k++) v = Math.max(v, need[k].v * smooth(Math.min(1, (1 - Math.abs(S[j] - need[k].s) / RAMP) * 1.15)));
      v *= smooth(Math.min(1, S[j] / HOLD, (total - S[j]) / HOLD));
      P[j].x += n.x * v; P[j].y += n.y * v; P[j].z += n.z * v;
    }
  });
  return true;
}

const lay = (pts, r, out) => ({ pts, r, out, map: index(pts) });
const bar = (a, b, r, out) => lay(resample([a, b]), r, out);

function resolve(pts, r, others) {
  const P = resample(pts);
  for (let it = 0; it < PASSES; it++) {
    const S = [0];
    for (let i = 1; i < P.length; i++) S.push(S[i - 1] + P[i].distanceTo(P[i - 1]));
    let moved = false;
    others.forEach(o => { if (push(P, S, r, o)) moved = true; });
    for (let i = 3; i < P.length - 3; i++) { P[i].y = Math.max(P[i].y, r + 0.004); P[i].z = Math.max(P[i].z, WALL + r); }
    if (!moved) break;
  }
  return P;
}
return { resolve, lay, bar };
})();
