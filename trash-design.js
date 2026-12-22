window.TRASH_DESIGN = (() => {
const PI = Math.PI;

function mkHelpers(G) {
  const T3 = (G && G.THREE) || window.THREE;
  const LIN = c => new T3.Color(c).convertSRGBToLinear();
  const V = (G && G.V) || ((x, y, z) => new T3.Vector3(x, y, z));
  const grp = (G && G.grp) || ((x, y, z, p) => { const g = new T3.Group(); g.position.set(x, y, z); if (p) p.add(g); return g; });
  const sm = (G && G.sm) || ((o, i) => new T3.MeshStandardMaterial(Object.assign({ metalness: 0, envMapIntensity: 0.4 }, o, i || {})));
  const mat = (G && G.mat) || (c => {
    const k = new T3.Color(c), l = {};
    k.getHSL(l);
    const metal = l.s < 0.14 && l.l > 0.4 && l.l < 0.8;
    return new T3.MeshStandardMaterial({ color: LIN(c), roughness: metal ? 0.42 : 0.58, metalness: metal ? 0.55 : 0, envMapIntensity: metal ? 1.2 : 0.6 });
  });
  const tmat = (G && G.tmat) || (t => new T3.MeshStandardMaterial({ map: t, roughness: t.kr ? 0.93 : 0.6, metalness: 0, envMapIntensity: t.kr ? 0.2 : 0.6 }));
  const T2 = (G && G.T2) || ((w, h, f, fy = true) => {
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
  return { T3, LIN, V, grp, sm, mat, tmat, T2 };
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

let cachedPaperBallTex = null;

function makePaperBallTex(H) {
  if (cachedPaperBallTex) return cachedPaperBallTex;
  const t = H.T2(128, 128, (x, w, h) => {
    x.fillStyle = '#efeae0';
    x.fillRect(0, 0, w, h);

    const R = srng(0x1999A701);
    for (let i = 0; i < 480; i++) {
      x.fillStyle = R() < 0.5 ? 'rgba(165,156,138,0.12)' : 'rgba(255,253,246,0.16)';
      x.fillRect(R() * w, R() * h, 1.3, 1.3);
    }

    for (let y = 3; y < h; y += 16) {
      x.fillStyle = 'rgba(148,198,162,0.48)';
      x.fillRect(14, y, w - 28, 8);
    }

    for (let i = 0; i < 6; i++) {
      const ly = 12 + i * 20;
      x.fillStyle = 'rgba(65,68,74,0.14)';
      x.fillRect(22, ly, 42 + ((i * 19) % 36), 1.4);
      x.fillRect(22, ly + 4, 28 + ((i * 23) % 44), 1.1);
    }

    x.strokeStyle = 'rgba(144,138,126,0.52)';
    x.lineWidth = 0.7;
    x.setLineDash([2.5, 2.5]);
    [12.5, w - 12.5].forEach(px => {
      x.beginPath();
      x.moveTo(px, 0);
      x.lineTo(px, h);
      x.stroke();
    });
    x.setLineDash([]);

    for (let y = 6; y < h; y += 11) {
      [6, w - 6].forEach(px => {
        x.fillStyle = '#b6b0a2';
        x.beginPath();
        x.arc(px, y, 2.3, 0, PI * 2);
        x.fill();
        x.fillStyle = '#43403a';
        x.beginPath();
        x.arc(px, y, 1.65, 0, PI * 2);
        x.fill();
      });
    }

    x.strokeStyle = 'rgba(116,108,92,0.18)';
    x.lineWidth = 0.9;
    for (let i = 0; i < 14; i++) {
      x.beginPath();
      x.moveTo(R() * w, R() * h);
      x.lineTo(R() * w, R() * h);
      x.stroke();
    }
  });
  t.wrapS = H.T3.RepeatWrapping;
  t.wrapT = H.T3.RepeatWrapping;
  cachedPaperBallTex = t;
  return t;
}

function buildPaperBall(G, opts = {}) {
  const H = mkHelpers(G);
  const { T3, sm } = H;
  const root = new T3.Group();
  root.name = 'paperBall';

  const radius = opts.radius || 0.52;
  const seed = opts.seed != null ? opts.seed : 0x1999B001;
  const R = srng(seed);

  const sx = 0.86 + R() * 0.28;
  const sy = 0.78 + R() * 0.26;
  const sz = 0.86 + R() * 0.28;

  const dents = [];
  for (let i = 0; i < 5; i++) {
    const a = R() * PI * 2;
    const b = Math.acos(2 * R() - 1);
    dents.push([
      Math.sin(b) * Math.cos(a),
      Math.cos(b),
      Math.sin(b) * Math.sin(a),
      0.22 + R() * 0.14,
      3.5 + R() * 3.0
    ]);
  }

  const peaks = [];
  for (let i = 0; i < 5; i++) {
    const a = R() * PI * 2;
    const b = Math.acos(2 * R() - 1);
    peaks.push([
      Math.sin(b) * Math.cos(a),
      Math.cos(b),
      Math.sin(b) * Math.sin(a),
      0.16 + R() * 0.14,
      4.5 + R() * 3.5
    ]);
  }

  const creases = [];
  for (let i = 0; i < 4; i++) {
    const a = R() * PI * 2;
    const b = Math.acos(2 * R() - 1);
    creases.push([
      Math.sin(b) * Math.cos(a),
      Math.cos(b),
      Math.sin(b) * Math.sin(a),
      (R() - 0.5) * 0.5,
      0.14 + R() * 0.08
    ]);
  }

  const baseGeo = new T3.IcosahedronGeometry(radius, 2);
  const posAttr = baseGeo.attributes.position;
  const cache = new Map();

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const key = Math.round(vx * 1000) + ',' + Math.round(vy * 1000) + ',' + Math.round(vz * 1000);
    let p = cache.get(key);
    if (!p) {
      const len = Math.hypot(vx, vy, vz) || 1;
      const nx = vx / len;
      const ny = vy / len;
      const nz = vz / len;
      let disp = 0.94;

      for (let k = 0; k < dents.length; k++) {
        const d = dents[k];
        const dot = nx * d[0] + ny * d[1] + nz * d[2];
        if (dot > 0.2) {
          disp -= d[3] * Math.pow((dot - 0.2) / 0.8, 1.7);
        }
      }

      for (let k = 0; k < peaks.length; k++) {
        const pk = peaks[k];
        const dot = nx * pk[0] + ny * pk[1] + nz * pk[2];
        if (dot > 0.35) {
          disp += pk[3] * Math.pow((dot - 0.35) / 0.65, 2.0);
        }
      }

      for (let k = 0; k < creases.length; k++) {
        const cr = creases[k];
        const dist = Math.abs(nx * cr[0] + ny * cr[1] + nz * cr[2] - cr[3]);
        if (dist < 0.24) {
          disp -= cr[4] * (1 - dist / 0.24);
        }
      }

      disp = Math.max(0.56, Math.min(1.12, disp));
      p = [vx * disp * sx, vy * disp * sy, vz * disp * sz];
      cache.set(key, p);
    }
    posAttr.setXYZ(i, p[0], p[1], p[2]);
  }

  const geo = baseGeo.index ? baseGeo.toNonIndexed() : baseGeo;
  if (geo !== baseGeo) baseGeo.dispose();

  const pArr = geo.attributes.position.array;
  const uvArr = new Float32Array((pArr.length / 3) * 2);
  const scaleUV = 0.42 / radius;

  for (let i = 0; i < pArr.length; i += 9) {
    const ax = pArr[i], ay = pArr[i + 1], az = pArr[i + 2];
    const bx = pArr[i + 3], by = pArr[i + 4], bz = pArr[i + 5];
    const cx = pArr[i + 6], cy = pArr[i + 7], cz = pArr[i + 8];

    const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
    const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
    const nx = Math.abs(e1y * e2z - e1z * e2y);
    const ny = Math.abs(e1z * e2x - e1x * e2z);
    const nz = Math.abs(e1x * e2y - e1y * e2x);

    const vi = (i / 3) * 2;
    const verts = [[ax, ay, az], [bx, by, bz], [cx, cy, cz]];
    for (let k = 0; k < 3; k++) {
      const [px, py, pz] = verts[k];
      let u, v;
      if (nx >= ny && nx >= nz) {
        u = pz * scaleUV + 0.52;
        v = py * scaleUV + 0.5;
      } else if (ny >= nx && ny >= nz) {
        u = px * scaleUV + 0.52;
        v = pz * scaleUV + 0.5;
      } else {
        u = px * scaleUV + 0.52;
        v = py * scaleUV + 0.5;
      }
      uvArr[vi + k * 2] = u;
      uvArr[vi + k * 2 + 1] = v;
    }
  }

  geo.setAttribute('uv', new T3.BufferAttribute(uvArr, 2));
  geo.computeVertexNormals();

  const paperTex = makePaperBallTex(H);
  const paperMat = sm({
    map: paperTex,
    roughness: 0.94,
    metalness: 0,
    envMapIntensity: 0.14,
    side: T3.DoubleSide
  });

  const core = new T3.Mesh(geo, paperMat);
  root.add(core);

  for (let i = 0; i < 6; i++) {
    const theta = (i / 6) * PI * 2 + (R() - 0.5) * 0.7;
    const phi = 0.4 + R() * (PI - 0.8);
    const dx = Math.sin(phi) * Math.cos(theta);
    const dy = Math.cos(phi);
    const dz = Math.sin(phi) * Math.sin(theta);

    const fw = radius * (0.44 + R() * 0.24);
    const fh = radius * (0.36 + R() * 0.22);
    const bend = fh * (0.24 + R() * 0.16);
    const skew = fw * (R() - 0.5) * 0.48;
    const flapGeo = new T3.BufferGeometry();
    const fPos = new Float32Array([
      -fw * 0.45, -fh * 0.08, 0,
      fw * 0.45, -fh * 0.08, 0,
      -fw * 0.34 + skew * 0.4, fh * 0.52, bend,
      fw * 0.36 + skew * 0.4, fh * 0.48, bend * 0.8,
      skew * 0.8, fh, -bend * 0.35
    ]);
    const isEdge = i % 2 === 0;
    const u0 = isEdge ? 0.0 : 0.20;
    const u1 = isEdge ? 0.26 : 0.80;
    const fUv = new Float32Array([
      u0, 0.05,
      u1, 0.05,
      u0, 0.52,
      u1, 0.52,
      (u0 + u1) * 0.5, 0.95
    ]);
    flapGeo.setAttribute('position', new T3.BufferAttribute(fPos, 3));
    flapGeo.setAttribute('uv', new T3.BufferAttribute(fUv, 2));
    flapGeo.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
    const fNonIdx = flapGeo.toNonIndexed();
    flapGeo.dispose();
    fNonIdx.computeVertexNormals();

    const flap = new T3.Mesh(fNonIdx, paperMat);
    flap.position.set(dx * radius * 0.50 * sx, dy * radius * 0.50 * sy, dz * radius * 0.50 * sz);
    flap.lookAt(dx * 3, dy * 3, dz * 3);
    flap.rotateX(0.65 + R() * 0.55);
    flap.rotateZ((R() - 0.5) * 2.2);
    root.add(flap);
  }

  root.rotation.set(R() * PI * 2, R() * PI * 2, R() * PI * 2);

  root.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      if (opts.act) o.userData.act = opts.act;
    }
  });

  return root;
}

function makeTrashBinProfile(H, rBot, rTop, rLip, wall, baseT) {
  const pts = [];
  const tags = [];
  const push = (r, y, tag) => {
    pts.push({ r, y });
    tags.push(tag);
  };

  const rAt = (y, offset) => rBot + (y / H) * (rTop - rBot) + offset;
  const ringYs = [H * 0.21, H * 0.41, H * 0.61, H * 0.80];

  push(0, 0, 'bot');
  push(rBot - 0.055, 0, 'bot');
  push(rBot - 0.02, 0.012, 'bot');
  push(rBot, 0.045, 'out');

  for (let i = 0; i < ringYs.length; i++) {
    const ry = ringYs[i];
    push(rAt(ry - 0.024, 0), ry - 0.024, 'out');
    push(rAt(ry, 0.008), ry, 'outRing');
    push(rAt(ry + 0.024, 0), ry + 0.024, 'out');
  }

  push(rTop, H - 0.085, 'out');
  push(rTop + 0.024, H - 0.054, 'lip');
  push(rLip, H - 0.030, 'lip');
  push(rLip + 0.007, H - 0.011, 'lip');
  push(rLip - 0.014, H, 'lip');
  push(rTop - wall * 0.35, H, 'lip');
  push(rTop - wall, H - 0.018, 'in');

  for (let i = ringYs.length - 1; i >= 0; i--) {
    const ry = ringYs[i];
    push(rAt(ry + 0.022, -wall), ry + 0.022, 'in');
    push(rAt(ry, -wall + 0.013), ry, 'inRing');
    push(rAt(ry - 0.022, -wall), ry - 0.022, 'in');
  }

  push(rAt(baseT + 0.04, -wall), baseT + 0.04, 'in');
  push(rAt(baseT, -wall - 0.035), baseT, 'inBot');
  push(0, baseT, 'inBot');

  return { pts, tags };
}

function makeTrashBinTex(H, tags) {
  const n = tags.length - 1;
  const t = H.T2(128, 256, (x, w, h) => {
    const R = srng(0x1999E301);

    for (let y = 0; y < h; y++) {
      const v = 1 - y / (h - 1);
      const idx = Math.min(n, Math.max(0, Math.round(v * n)));
      const tag = tags[idx];

      let r = 186, g = 14, b = 12;
      if (tag === 'bot') {
        r = 128; g = 9; b = 8;
      } else if (tag === 'out') {
        const u = Math.max(0, Math.min(1, v / 0.46));
        r = Math.round(164 + u * 26);
        g = Math.round(12 + u * 5);
        b = Math.round(10 + u * 4);
      } else if (tag === 'outRing') {
        r = 180; g = 16; b = 14;
      } else if (tag === 'lip') {
        r = 204; g = 22; b = 18;
      } else if (tag === 'in') {
        const u = Math.max(0, Math.min(1, (v - 0.56) / 0.38));
        r = Math.round(182 - u * 84);
        g = Math.round(15 - u * 9);
        b = Math.round(12 - u * 7);
      } else if (tag === 'inRing') {
        const u = Math.max(0, Math.min(1, (v - 0.56) / 0.38));
        r = Math.round(218 - u * 66);
        g = Math.round(34 - u * 16);
        b = Math.round(28 - u * 13);
      } else if (tag === 'inBot') {
        r = 86; g = 6; b = 5;
      }
      x.fillStyle = `rgb(${r},${g},${b})`;
      x.fillRect(0, y, w, 1.5);
    }

    for (let i = 0; i < 420; i++) {
      x.fillStyle = R() < 0.5 ? 'rgba(255,150,140,0.022)' : 'rgba(40,2,2,0.03)';
      x.fillRect(R() * w, R() * h, 1, 1);
    }
  });
  t.wrapS = H.T3.RepeatWrapping;
  return t;
}

function buildTrashBin(G, opts = {}) {
  const H = mkHelpers(G);
  const { T3, sm } = H;
  const root = new T3.Group();
  root.name = 'trashBin';

  const HT = 2.76;
  const rBot = 0.86;
  const rTop = 1.32;
  const rLip = 1.38;
  const wall = 0.046;
  const baseT = 0.06;

  const { pts, tags } = makeTrashBinProfile(HT, rBot, rTop, rLip, wall, baseT);
  const v2 = pts.map(p => new T3.Vector2(p.r, p.y));
  const latheGeo = new T3.LatheGeometry(v2, 48);
  latheGeo.computeVertexNormals();

  const binTex = makeTrashBinTex(H, tags);
  const binMat = sm({
    map: binTex,
    roughness: 0.32,
    metalness: 0.02,
    envMapIntensity: 0.72
  });

  const binMesh = new T3.Mesh(latheGeo, binMat);
  binMesh.rotation.y = PI;
  root.add(binMesh);

  const slots = [
    { x: -0.28, y: 0.56, z: 0.16, r: 0.50, seed: 0x1999C101 },
    { x: 0.30, y: 0.58, z: 0.12, r: 0.49, seed: 0x1999C102 },
    { x: -0.02, y: 0.62, z: -0.30, r: 0.50, seed: 0x1999C103 },
    { x: -0.26, y: 1.34, z: -0.04, r: 0.53, seed: 0x1999C104 },
    { x: 0.24, y: 1.82, z: 0.08, r: 0.55, seed: 0x1999C105 }
  ];

  const balls = slots.map(s => {
    const b = buildPaperBall(G, { radius: s.r, seed: s.seed, act: opts.act });
    b.position.set(s.x, s.y, s.z);
    b.visible = false;
    root.add(b);
    return b;
  });

  function setCount(n) {
    const c = Math.max(0, Math.min(5, Math.floor(Number(n) || 0)));
    for (let i = 0; i < balls.length; i++) {
      balls[i].visible = i < c;
    }
  }

  setCount(opts.count || 0);

  root.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      if (opts.act) o.userData.act = opts.act;
    }
  });

  return {
    group: root,
    balls,
    setCount
  };
}

const crumpleCache = new Map();

function makeCrumpleModel(seed, w, h) {
  const s = (seed | 0) || 1;
  const key = s + '|' + w + '|' + h;
  const cached = crumpleCache.get(key);
  if (cached) return cached;

  const R = srng((s ^ 0x9E3779B9) >>> 0);
  const cols = 8, rows = 9;
  const nxCount = cols + 1, nyCount = rows + 1;
  const verts = [];

  const folds = [];
  const foldCount = 5;
  for (let i = 0; i < foldCount; i++) {
    const ang = (i / foldCount) * PI + (R() - 0.5) * 0.55;
    const fx = Math.cos(ang), fy = Math.sin(ang);
    const ox = (R() - 0.5) * 0.68, oy = (R() - 0.5) * 0.68;
    folds.push({
      fx, fy,
      off: ox * fx + oy * fy,
      sign: i % 2 === 0 ? 1 : -1,
      amp: 0.28 + R() * 0.24,
      width: 0.24 + R() * 0.22
    });
  }

  const pockets = [];
  for (let i = 0; i < 9; i++) {
    pockets.push({
      x: (R() - 0.5) * 0.94,
      y: (R() - 0.5) * 0.94,
      r: 0.14 + R() * 0.20,
      amp: (i % 2 === 0 ? 1 : -1) * (0.20 + R() * 0.22)
    });
  }

  const corners = [
    { x: -0.5, y: -0.5, lift: R() < 0.78 ? 0.16 + R() * 0.24 : 0.02, rad: 0.26 + R() * 0.16 },
    { x: 0.5, y: -0.5, lift: R() < 0.78 ? 0.16 + R() * 0.24 : 0.02, rad: 0.26 + R() * 0.16 },
    { x: -0.5, y: 0.5, lift: R() < 0.78 ? 0.16 + R() * 0.24 : 0.02, rad: 0.26 + R() * 0.16 },
    { x: 0.5, y: 0.5, lift: R() < 0.78 ? 0.16 + R() * 0.24 : 0.02, rad: 0.26 + R() * 0.16 }
  ];

  const targetH = 0.072 + R() * 0.018;
  const edgePhase = R() * PI * 2;
  const noiseSeed = (s ^ 0x5BD1E995) >>> 0;

  for (let iy = 0; iy < nyCount; iy++) {
    for (let ix = 0; ix < nxCount; ix++) {
      let u = ix / cols - 0.5;
      let v = iy / rows - 0.5;
      const onX = ix === 0 || ix === cols;
      const onY = iy === 0 || iy === rows;
      if (!onX) u += (R() - 0.5) * (0.82 / cols);
      if (!onY) v += (R() - 0.5) * (0.82 / rows);

      let z = 0;
      for (let k = 0; k < folds.length; k++) {
        const f = folds[k];
        const d = Math.abs(u * f.fx + v * f.fy - f.off);
        if (d < f.width) {
          z += f.sign * f.amp * (1 - d / f.width);
        }
      }
      for (let k = 0; k < pockets.length; k++) {
        const p = pockets[k];
        const d = Math.hypot(u - p.x, v - p.y);
        if (d < p.r) {
          const t = 1 - d / p.r;
          z += p.amp * t * t;
        }
      }
      z += (R() - 0.5) * 0.22;

      for (let k = 0; k < 4; k++) {
        const c = corners[k];
        const d = Math.hypot(u - c.x, v - c.y);
        if (d < c.rad) {
          const t = 1 - d / c.rad;
          z += c.lift * t * t;
        }
      }

      verts.push({ u, v, z, x: 0, y: 0, zn: 0 });
    }
  }

  let lo = 1e9, hi = -1e9;
  for (let i = 0; i < verts.length; i++) {
    if (verts[i].z < lo) lo = verts[i].z;
    if (verts[i].z > hi) hi = verts[i].z;
  }
  const span = Math.max(0.05, hi - lo);
  const scaleZ = targetH / span;

  for (let i = 0; i < verts.length; i++) {
    const vt = verts[i];
    const zn = (vt.z - lo) / span;
    vt.zn = zn;
    vt.z = (vt.z - lo) * scaleZ;
    const ex = Math.abs(vt.u) * 2;
    const ey = Math.abs(vt.v) * 2;
    const waveX = Math.sin(vt.v * 11 + edgePhase) * 0.0055 * ex * ex;
    const waveY = Math.cos(vt.u * 10 - edgePhase) * 0.0055 * ey * ey;
    const shrink = 0.978 - 0.012 * (1 - zn);
    vt.x = (vt.u * shrink + waveX) * w;
    vt.y = (vt.v * shrink + waveY) * h;
  }

  const tris = [];
  for (let iy = 0; iy < rows; iy++) {
    for (let ix = 0; ix < cols; ix++) {
      const a = iy * nxCount + ix;
      const b = a + 1;
      const c = a + nxCount;
      const d = c + 1;
      if (R() < 0.5) {
        tris.push([a, b, d]);
        tris.push([a, d, c]);
      } else {
        tris.push([a, b, c]);
        tris.push([b, d, c]);
      }
    }
  }

  const faceNormals = [];
  const vertTris = Array.from({ length: verts.length }, () => []);
  const edgeMap = new Map();

  for (let ti = 0; ti < tris.length; ti++) {
    const [i0, i1, i2] = tris[ti];
    const v0 = verts[i0], v1 = verts[i1], v2 = verts[i2];
    const e1x = v1.x - v0.x, e1y = v1.y - v0.y, e1z = v1.z - v0.z;
    const e2x = v2.x - v0.x, e2y = v2.y - v0.y, e2z = v2.z - v0.z;
    let nx = e1y * e2z - e1z * e2y;
    let ny = e1z * e2x - e1x * e2z;
    let nz = e1x * e2y - e1y * e2x;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    faceNormals.push([nx, ny, nz]);
    vertTris[i0].push(ti);
    vertTris[i1].push(ti);
    vertTris[i2].push(ti);

    const pairs = [[i0, i1, i2], [i1, i2, i0], [i2, i0, i1]];
    for (let k = 0; k < 3; k++) {
      const p0 = pairs[k][0], p1 = pairs[k][1], opp = pairs[k][2];
      const ek = p0 < p1 ? p0 + ',' + p1 : p1 + ',' + p0;
      const entry = edgeMap.get(ek);
      if (!entry) {
        edgeMap.set(ek, { a: p0, b: p1, t0: ti, o0: opp, t1: -1, o1: -1 });
      } else {
        entry.t1 = ti;
        entry.o1 = opp;
      }
    }
  }

  const edges = [];
  edgeMap.forEach(e => {
    if (e.t1 < 0) return;
    const n0 = faceNormals[e.t0];
    const n1 = faceNormals[e.t1];
    const dot = Math.max(-1, Math.min(1, n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2]));
    const sharp = Math.sqrt(Math.max(0, 1 - dot));
    if (sharp < 0.13) return;
    const va = verts[e.a], vb = verts[e.b], vo0 = verts[e.o0], vo1 = verts[e.o1];
    const midZ = 0.5 * (va.z + vb.z);
    const oppZ = 0.5 * (vo0.z + vo1.z);
    const sign = midZ >= oppZ ? 1 : -1;
    edges.push({ a: e.a, b: e.b, sharp, sign });
  });

  const model = { w, h, maxH: (hi - lo) * scaleZ, verts, tris, faceNormals, vertTris, edges, noiseSeed };
  if (crumpleCache.size >= 24) {
    crumpleCache.delete(crumpleCache.keys().next().value);
  }
  crumpleCache.set(key, model);
  return model;
}

function crumpleSheet(G, opts = {}) {
  const H = mkHelpers(G);
  const { T3 } = H;
  const seed = opts.seed != null ? opts.seed : 1;
  const w = opts.w || 1.21;
  const h = opts.h || 1.4;
  const model = makeCrumpleModel(seed, w, h);

  function buildGeometry() {
    const { verts, tris, faceNormals, vertTris, maxH } = model;
    const triCount = tris.length;
    const posArr = new Float32Array(triCount * 9);
    const normArr = new Float32Array(triCount * 9);
    const uvArr = new Float32Array(triCount * 6);
    const smoothCos = 0.965;

    for (let ti = 0; ti < triCount; ti++) {
      const tri = tris[ti];
      const fn = faceNormals[ti];
      for (let k = 0; k < 3; k++) {
        const vi = tri[k];
        const vt = verts[vi];
        const pi = ti * 9 + k * 3;
        posArr[pi] = vt.x;
        posArr[pi + 1] = vt.y;
        posArr[pi + 2] = vt.z;

        let nx = fn[0], ny = fn[1], nz = fn[2];
        const adj = vertTris[vi];
        for (let j = 0; j < adj.length; j++) {
          const ati = adj[j];
          if (ati === ti) continue;
          const an = faceNormals[ati];
          const d = fn[0] * an[0] + fn[1] * an[1] + fn[2] * an[2];
          if (d > smoothCos) {
            const wt = (d - smoothCos) / (1 - smoothCos);
            nx += an[0] * wt;
            ny += an[1] * wt;
            nz += an[2] * wt;
          }
        }
        const nl = Math.hypot(nx, ny, nz) || 1;
        normArr[pi] = nx / nl;
        normArr[pi + 1] = ny / nl;
        normArr[pi + 2] = nz / nl;

        const ui = ti * 6 + k * 2;
        uvArr[ui] = vt.u + 0.5;
        uvArr[ui + 1] = vt.v + 0.5;
      }
    }

    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.BufferAttribute(posArr, 3));
    geo.setAttribute('normal', new T3.BufferAttribute(normArr, 3));
    geo.setAttribute('uv', new T3.BufferAttribute(uvArr, 2));
    geo.userData.h = maxH;
    return geo;
  }

  function paint(ctx, cw, ch) {
    const { verts, tris, faceNormals, edges, noiseSeed } = model;
    const lx = 0.52, ly = -0.44, lz = 0.73;
    const toX = u => (u + 0.5) * cw;
    const toY = v => (0.5 - v) * ch;

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    ctx.globalCompositeOperation = 'multiply';
    for (let ti = 0; ti < tris.length; ti++) {
      const [i0, i1, i2] = tris[ti];
      const v0 = verts[i0], v1 = verts[i1], v2 = verts[i2];
      const fn = faceNormals[ti];

      const sx = fn[0] * 2.35, sy = fn[1] * 2.35, sz = fn[2];
      const sl = Math.hypot(sx, sy, sz) || 1;
      const ndl = (sx * lx + sy * ly + sz * lz) / sl;

      const shade = Math.max(0, Math.min(1, (0.90 - ndl) * 1.45));
      const baseDark = shade * 0.24;

      const pts = [v0, v1, v2].sort((a, b) => b.zn - a.zn);
      const hiV = pts[0], loV = pts[2];
      const dHi = Math.max(0, Math.min(0.32, baseDark + (1 - hiV.zn) * (1 - hiV.zn) * 0.095));
      const dLo = Math.max(0, Math.min(0.32, baseDark + (1 - loV.zn) * (1 - loV.zn) * 0.095));

      const toRgb = d => `rgb(${Math.round(255 * (1 - d * 0.85))},${Math.round(255 * (1 - d * 0.94))},${Math.round(255 * (1 - d * 1.12))})`;
      const hx = toX(hiV.u), hy = toY(hiV.v);
      const lox = toX(loV.u), loy = toY(loV.v);
      const midCol = toRgb((dHi + dLo) * 0.5);

      let fill = midCol;
      if (Math.hypot(hx - lox, hy - loy) > 0.5) {
        const grd = ctx.createLinearGradient(hx, hy, lox, loy);
        grd.addColorStop(0, toRgb(dHi));
        grd.addColorStop(1, toRgb(dLo));
        fill = grd;
      }

      const x0 = toX(v0.u), y0 = toY(v0.v);
      const x1 = toX(v1.u), y1 = toY(v1.v);
      const x2 = toX(v2.u), y2 = toY(v2.v);

      ctx.fillStyle = fill;
      ctx.strokeStyle = midCol;
      ctx.lineWidth = 0.24;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.globalCompositeOperation = 'source-over';
    for (let ti = 0; ti < tris.length; ti++) {
      const [i0, i1, i2] = tris[ti];
      const v0 = verts[i0], v1 = verts[i1], v2 = verts[i2];
      const fn = faceNormals[ti];
      const sx = fn[0] * 2.35, sy = fn[1] * 2.35, sz = fn[2];
      const sl = Math.hypot(sx, sy, sz) || 1;
      const ndl = (sx * lx + sy * ly + sz * lz) / sl;
      if (ndl <= 0.84) continue;

      const lift = Math.min(0.18, (ndl - 0.84) * 1.05);
      ctx.fillStyle = `rgba(255,253,246,${lift.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(toX(v0.u), toY(v0.v));
      ctx.lineTo(toX(v1.u), toY(v1.v));
      ctx.lineTo(toX(v2.u), toY(v2.v));
      ctx.closePath();
      ctx.fill();
    }

    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      const va = verts[e.a], vb = verts[e.b];
      const x0 = toX(va.u), y0 = toY(va.v);
      const x1 = toX(vb.u), y1 = toY(vb.v);
      const k = Math.min(1, (e.sharp - 0.13) / 0.28);
      if (k <= 0) continue;

      const dx = x1 - x0, dy = y1 - y0;
      const el = Math.hypot(dx, dy) || 1;
      let ox = -dy / el, oy = dx / el;

      if (e.sign > 0) {
        const aHi = 0.12 + k * 0.24;
        ctx.strokeStyle = `rgba(255,254,248,${aHi.toFixed(3)})`;
        ctx.lineWidth = 0.24 + k * 0.20;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();

        if (ox * lx - oy * ly > 0) { ox = -ox; oy = -oy; }
        const aSh = 0.03 + k * 0.075;
        ctx.strokeStyle = `rgba(88,78,62,${aSh.toFixed(3)})`;
        ctx.lineWidth = 0.75 + k * 0.65;
        ctx.beginPath();
        ctx.moveTo(x0 + ox * 0.55, y0 + oy * 0.55);
        ctx.lineTo(x1 + ox * 0.55, y1 + oy * 0.55);
        ctx.stroke();
      } else {
        const aSh = 0.045 + k * 0.11;
        ctx.strokeStyle = `rgba(82,73,58,${aSh.toFixed(3)})`;
        ctx.lineWidth = 0.70 + k * 0.60;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();

        if (ox * lx - oy * ly < 0) { ox = -ox; oy = -oy; }
        const aHi = 0.05 + k * 0.10;
        ctx.strokeStyle = `rgba(255,253,246,${aHi.toFixed(3)})`;
        ctx.lineWidth = 0.24 + k * 0.16;
        ctx.beginPath();
        ctx.moveTo(x0 + ox * 0.45, y0 + oy * 0.45);
        ctx.lineTo(x1 + ox * 0.45, y1 + oy * 0.45);
        ctx.stroke();
      }
    }

    const R = srng(noiseSeed);
    for (let i = 0; i < 240; i++) {
      const gx = R() * cw, gy = R() * ch;
      ctx.fillStyle = R() < 0.5 ? 'rgba(110,100,82,0.035)' : 'rgba(255,253,246,0.045)';
      ctx.fillRect(gx, gy, 0.9, 0.9);
    }

    ctx.restore();
  }

  return {
    get geometry() {
      return buildGeometry();
    },
    paint
  };
}

return {
  buildTrashBin,
  buildPaperBall,
  crumpleSheet
};
})();
