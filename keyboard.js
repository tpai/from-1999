window.KEYBOARD = (() => {
const W = 3.2, H = 1.14, U = 0.1363, PX = 250;
const LEFT = -W / 2 + 0.053, ROWS = [0.175, 0.175 + U * 1.5, 0.175 + U * 2.5, 0.175 + U * 3.5, 0.175 + U * 4.5, 0.175 + U * 5.5];
const CASE = '#c8bd9b', LIGHT = '#d6c9a2', DARK = '#6a6456', INK = '#16150f', WELL = '#2e2b24';
const NAV = 15.35, PAD = 18.72;

function keys() {
  const L = [], k = (x, r, w, t, dark = false, h = 1, kind = '') => L.push({ x, r, w, h, t, dark, kind });
  k(0, 0, 1.1, 'Esc', true);
  [[2.05, 1, false], [6.55, 5, true], [11, 9, false]].forEach(([x, n, d]) => { for (let i = 0; i < 4; i++) k(x + i, 0, 1, 'F' + (n + i), d); });
  ['Print|Screen', 'Scroll|Lock', 'Pause'].forEach((t, i) => k(NAV + i, 0, 1, t, true));
  ['~|`', '!|1', '@|2', '#|3', '$|4', '%|5', '^|6', '&|7', '*|8', '(|9', ')|0', '_|-', '+|='].forEach((t, i) => k(i, 1, 1, t, false, 1, 'two'));
  k(13, 1, 2, '← Backspace', true);
  k(0, 2, 1.5, 'Tab', true, 1, 'tab');
  [...'QWERTYUIOP'].forEach((t, i) => k(1.5 + i, 2, 1, t, false, 1, 'big'));
  k(11.5, 2, 1, '{|[', false, 1, 'two'); k(12.5, 2, 1, '}|]', false, 1, 'two'); k(13.5, 2, 1.5, '¦|\\', false, 1, 'two');
  k(0, 3, 1.75, 'Caps Lock', true);
  [...'ASDFGHJKL'].forEach((t, i) => k(1.75 + i, 3, 1, t, false, 1, 'big'));
  k(10.75, 3, 1, ':|;', false, 1, 'two'); k(11.75, 3, 1, '"|\'', false, 1, 'two'); k(12.75, 3, 2.25, 'Enter', true, 1, 'enter');
  k(0, 4, 2.25, 'Shift', true, 1, 'shift');
  [...'ZXCVBNM'].forEach((t, i) => k(2.25 + i, 4, 1, t, false, 1, 'big'));
  ['<|,', '>|.', '?|/'].forEach((t, i) => k(9.25 + i, 4, 1, t, false, 1, 'two'));
  k(12.25, 4, 2.75, 'Shift', true, 1, 'shift');
  k(0, 5, 1.5, 'Ctrl', true); k(2.5, 5, 1.5, 'Alt', true); k(4, 5, 7, ''); k(11, 5, 1.5, 'Alt', true); k(13.5, 5, 1.5, 'Ctrl', true);
  ['Insert', 'Home', 'Page|Up'].forEach((t, i) => k(NAV + i, 1, 1, t, true));
  ['Delete', 'End', 'Page|Down'].forEach((t, i) => k(NAV + i, 2, 1, t, true));
  k(NAV + 1, 4, 1, '↑', true, 1, 'arrow'); ['←', '↓', '→'].forEach((t, i) => k(NAV + i, 5, 1, t, true, 1, 'arrow'));
  ['Num|Lock', '/', '*', '-'].forEach((t, i) => k(PAD + i, 1, 1, t, true, 1, i ? 'big' : ''));
  [['7|Home', '8|↑', '9|PgUp'], ['4|←', '5|', '6|→'], ['1|End', '2|↓', '3|PgDn']].forEach((R, r) => R.forEach((t, i) => k(PAD + i, 2 + r, 1, t, false, 1, 'num')));
  k(PAD + 3, 2, 1, '+', true, 2, 'big'); k(PAD + 3, 4, 1, 'Enter', true, 2);
  k(PAD, 5, 2, '0|Ins', false, 1, 'num'); k(PAD + 2, 5, 1, '.|Del', false, 1, 'num');
  return L.map(q => ({ ...q, x0: LEFT + q.x * U, z0: -H / 2 + ROWS[q.r], w: q.w * U, h: q.h * U }));
}

function paint(x, L) {
  const X = v => (v + W / 2) * PX, Z = v => (v + H / 2) * PX;
  x.imageSmoothingEnabled = true;
  x.fillStyle = CASE; x.fillRect(0, 0, W * PX, H * PX);
  const well = (u, r, w, h) => {
    const a = X(LEFT + u * U) - 2.5, b = Z(-H / 2 + ROWS[r]) - 2.5, c = w * U * PX + 5, d = h * U * PX + 5;
    x.fillStyle = '#a39a80'; x.fillRect(a - 1.2, b - 1.2, c + 2.4, d + 2.4);
    x.fillStyle = '#eee6cf'; x.fillRect(a, b, c + 1.8, d + 1.8);
    x.fillStyle = WELL; x.fillRect(a, b, c, d);
  };
  well(0, 0, 1.1, 1); well(2.05, 0, 4, 1); well(6.55, 0, 4, 1); well(11, 0, 4, 1); well(NAV, 0, 3, 1);
  well(0, 1, 15, 4); well(0, 5, 1.5, 1); well(2.5, 5, 10, 1); well(13.5, 5, 1.5, 1);
  well(NAV, 1, 3, 2); well(NAV + 1, 4, 1, 1); well(NAV, 5, 3, 1); well(PAD, 1, 4, 5);
  x.fillStyle = '#a39a80'; x.fillRect(X(LEFT), Z(-H / 2 + ROWS[1]) - 7.5, 15 * U * PX, 1); x.fillStyle = '#efe8d3'; x.fillRect(X(LEFT), Z(-H / 2 + ROWS[1]) - 6.5, 15 * U * PX, 1);

  const px = X(LEFT + PAD * U), pz = Z(-H / 2 + ROWS[0]) + 2, pw = 4 * U * PX, ph = U * PX - 4;
  x.fillStyle = '#8f9484'; x.fillRect(px - 1.5, pz - 1.5, pw + 3, ph + 3);
  x.fillStyle = '#b9bcaa'; x.fillRect(px, pz, pw, ph);
  x.fillStyle = '#d2d2c2'; x.fillRect(px + 5, pz + 5, pw - 10, ph - 10);
  const font = (s, w = 600) => { x.font = `${w} ${s}px "Helvetica Neue",Arial,sans-serif`; };
  x.textBaseline = 'middle'; x.textAlign = 'center';
  [['Num', 1], ['Caps', 0], ['Scroll', 0]].forEach(([t, on], i) => {
    const c = px + pw * (0.25 + i * 0.25);
    x.fillStyle = INK; font(5); x.fillText(t, c, pz + 9.3); x.fillText('Lock', c, pz + 14.3);
    x.fillStyle = '#4c5144'; x.fillRect(c - 4.5, pz + 19.2, 9, 3.6);
    x.fillStyle = on ? '#74e06a' : '#7b8070'; x.fillRect(c - 3.7, pz + 20, 7.4, 2);
  });

  L.forEach(k => {
    const a = X(k.x0) + 1, b = Z(k.z0) + 1, w = k.w * PX - 2, h = k.h * PX - 2;
    x.fillStyle = k.dark ? DARK : LIGHT; x.fillRect(a, b, w, h);
    const l = a + 6.5, t = b + 4.5, [p, q] = k.t.split('|');
    x.fillStyle = INK; x.strokeStyle = INK; x.lineWidth = 0.8; x.textAlign = 'left';
    if (k.kind === 'big') { font(12.18); x.fillText(p, l, t + 6); }
    else if (k.kind === 'two') { font(9.28); x.fillText(p, l + 1, t + 4); x.fillText(q, l + 1, t + 14.5); }
    else if (k.kind === 'num') { font(11.02); x.fillText(p, l, t + 5); font(/[A-Z]/.test(q) ? 6 : 9); x.fillText(q, l, t + 15.5); }
    else if (k.kind === 'arrow') { font(13.92, 600); x.fillText(p, l + 2, t + 9); }
    else if (k.kind === 'shift') {
      x.beginPath(); [[0, 6], [5, 1], [10, 6], [7, 6], [7, 10], [3, 10], [3, 6]].forEach(([m, n], i) => x[i ? 'lineTo' : 'moveTo'](l + m, t + n)); x.closePath(); x.stroke();
      font(7.656); x.fillText(p, l + 13, t + 6);
    } else if (k.kind === 'tab') {
      font(7.656); x.fillText(p, l, t + 8);
      [[4, -1], [12, 1]].forEach(([y, s]) => { const m = l + 25, e = m + s * 6; x.beginPath(); x.moveTo(m - 6, t + y); x.lineTo(m + 6, t + y); x.moveTo(e - s * 3, t + y - 2.5); x.lineTo(e, t + y); x.lineTo(e - s * 3, t + y + 2.5); x.moveTo(e + s * 1.2, t + y - 3); x.lineTo(e + s * 1.2, t + y + 3); x.stroke(); });
    } else if (k.kind === 'enter') {
      font(7.656); x.fillText(p, l, t + 4);
      x.beginPath(); x.moveTo(l + 20, t + 9); x.lineTo(l + 20, t + 15); x.lineTo(l + 3, t + 15); x.moveTo(l + 7, t + 12); x.lineTo(l + 3, t + 15); x.lineTo(l + 7, t + 18); x.stroke();
    } else if (q) { font(6.728); x.fillText(p, l - 1, t + 4); x.fillText(q, l - 1, t + 10.5); }
    else { font(k.w > U * 1.3 ? 7.7 : 6.8); x.fillText(p, l - 1, t + 5); }
  });
}

function caps(T, L) {
  const pos = [], uv = [], nor = [], idx = [], n = new T.Vector3(), e1 = new T.Vector3(), e2 = new T.Vector3();
  L.forEach(k => {
    const g = 0.0055, r = 0.012, y0 = 0.128, hh = 0.075 + [0.016, 0.012, 0.005, 0, 0, 0.004][k.r];
    const ring = (o, back, y) => [[k.x0 + g + o, k.z0 + g + back], [k.x0 + k.w - g - o, k.z0 + g + back], [k.x0 + k.w - g - o, k.z0 + k.h - g - o * 1.15], [k.x0 + g + o, k.z0 + k.h - g - o * 1.15]].map(([x, z]) => new T.Vector3(x, y, z));
    const A = ring(0, 0, y0), B = ring(0.014, 0.008, y0 + hh - r * 0.6), C = ring(0.021, 0.014, y0 + hh);
    const quad = (a, b, c, d) => {
      const s = pos.length / 3; n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a)).normalize();
      [a, b, c, d].forEach(p => { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push((p.x + W / 2) / W, 0.5 - p.z / H); });
      idx.push(s, s + 1, s + 2, s, s + 2, s + 3);
    };
    [[A, B], [B, C]].forEach(([lo, hi]) => { for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(lo[j], lo[i], hi[i], hi[j]); } });
    quad(C[0], C[3], C[2], C[1]);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

function build(P) {
  const T = P.THREE, { grp, tmat, T2, bx } = P, group = new T.Group(), top = grp(0, 0, 0, group), L = keys();
  const m = tmat(T2(W * PX, H * PX, x => paint(x, L)));
  top.rotation.x = 0.055;
  bx(W - 0.05, 0.07, H - 0.04, '#ada27f', 0, 0.036, 0, group).userData.noFix = 1;
  bx(W, 0.09, H, CASE, 0, 0.083, 0, top).userData.noFix = 1;
  const face = new T.Mesh(new T.PlaneGeometry(W - 0.036, H - 0.036), m), u = face.geometry.attributes.uv, p = face.geometry.attributes.position;
  for (let i = 0; i < u.count; i++) u.setXY(i, 0.5 + p.getX(i) / W, 0.5 + p.getY(i) / H);
  face.rotation.x = -Math.PI / 2; face.position.y = 0.1295; top.add(face);
  top.add(new T.Mesh(caps(T, L), m));
  return group;
}
return { build };
})();
