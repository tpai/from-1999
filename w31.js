window.W31 = (() => {
const G = window.__G, A = window.W31A, W31G = window.W31G;
if (!G || !A || !W31G) return undefined;
const { S, $, LZ, esc, THREE: T3 } = { ...G, THREE: window.THREE };
const scr = $('#scr'), crt = $('#crt'), kk = $('#kk'), bar = $('#crtbar');
const IDS = [...'123456789ABCD'], USED = IDS, LAST = 12, TEXT_LAST = 8, HELLO = 'D';
const num = l => IDS.indexOf(l) + 1;
const diskName = l => `Windoms 3.1 Chinese Edition Disk #${l}`;
const FILES = ['GDI.EXE', 'ARRAY30.SET', 'A15.TBL', 'CFFONT.FOD', 'MINGLI16.FON', 'MINGLI.TT1', 'MINGLI.TT2', 'MINGLI.FOT', 'CALC.EXE', 'SOL.EXE', 'APPS.INF', 'PROGMAN.HLP', 'DRIVERS.INF', 'FONTS.INF'];
const PCT = [0, 10, 23, 36, 49, 62, 75, 88, 100];
const COPYING = { 9: LZ('小算盤', 'Abacus'), 10: LZ('接龍', 'Solitaire'), 11: LZ('應用程式設定', 'Application Settings'), 12: LZ('程式管理員', 'Program Manager') };
const PRINTERS = [LZ('未接有印表機', 'No Printer Attached'), 'Generic / Text Only', 'TEACUP DotMatrix-24'];
const BGS = ['#FFFFFF', '#008080', '#F4F1E6'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const USER = 'GOODGUY', COMP = 'RETRO';
const st = () => S.w31 || (S.w31 = { open: false, seen: false, inst: false, ph: 'none', dk: 1, fd: null, bg: 0, at: 'dos', drv: 'C' });
const pending = () => !!S.w31 && !['none', 'fin'].includes(S.w31.ph);

document.head.insertAdjacentHTML('beforeend', `<style id="w31-css">
@font-face{font-family:W31U;src:url(data:font/woff2;base64,${A.font}) format("woff2");font-display:block}
#scr .w3{position:absolute;inset:0;width:640px;height:480px;overflow:hidden;background:#000;color:#000;font:16px/18px W31U,"PMingLiU","Noto Sans TC",monospace;-webkit-font-smoothing:none;cursor:default;user-select:none;-webkit-user-select:none;touch-action:manipulation}
#scr .w3 *{box-sizing:border-box}
#scr .w3 button,#scr .w3 input{font:inherit;color:inherit;margin:0;border-radius:0;appearance:none;-webkit-appearance:none}
#scr .w3 pre{margin:0;width:640px;height:400px;font:inherit;line-height:16px;white-space:pre;transform:scaleY(1.2);transform-origin:0 0;color:#C0C0C0}
#scr .w3 pre.tx{background:#0000AA;color:#CCCCCC}
#scr .w3 pre b{font-weight:400;color:#FFFFFF}
#scr .w3 pre i{font-style:normal;color:#FFFF55}
#scr .w3 pre u{text-decoration:none;background:#AAAAAA;color:#000000}
#scr .w3 pre s{text-decoration:none;animation:w3c 1s steps(1) infinite}
@keyframes w3c{50%{opacity:0}}
#scr .w3.gs{background:linear-gradient(#0000FF,#000055)}
#scr .w3 .ban{position:absolute;left:14px;top:10px;font:italic 700 30px/34px "Times New Roman",Times,serif;color:#FFFFFF;text-shadow:2px 2px #000000;-webkit-font-smoothing:auto}
#scr .w3 .d{position:absolute;background:#FFFFFF;border:1px solid #000000;box-shadow:0 0 0 3px #C0C0C0,0 0 0 4px #000000;display:flex;flex-direction:column}
#scr .w3 .d>.t{flex:none;display:flex;align-items:stretch;height:20px;background:#000080;color:#FFFFFF;border-bottom:1px solid #000000}
#scr .w3 .d>.t>span{flex:1;text-align:center;line-height:19px;white-space:nowrap;overflow:hidden}
#scr .w3 .d>.t>button{flex:none;width:20px;height:19px;padding:0;border:0;background:#C0C0C0;color:#000000;position:relative;cursor:default}
#scr .w3 .d>.t>.sy{border-right:1px solid #000000}
#scr .w3 .d>.t>.sy::after{content:"";position:absolute;left:4px;top:8px;width:12px;height:4px;background:#FFFFFF;border:1px solid #000000;box-shadow:1px 1px #808080}
#scr .w3 .d>.t>.mn{border-left:1px solid #000000;box-shadow:inset 1px 1px #FFFFFF,inset -1px -1px #808080}
#scr .w3 .d>.t>.mn::after{content:"";position:absolute;left:6px;top:8px;border:4px solid transparent;border-top-color:#000000;border-bottom:0}
#scr .w3 .d>.c{flex:1;min-height:0;padding:14px 16px;background:#FFFFFF}
#scr .w3 .d.g>.c{background:#C0C0C0}
#scr .w3 p{margin:0 0 10px}
#scr .w3 .bt{min-width:88px;height:28px;padding:0 9px;border:1px solid #000000;background:#C0C0C0;color:#000000;box-shadow:inset 1px 1px #FFFFFF,inset 2px 2px #FFFFFF,inset -1px -1px #808080,inset -2px -2px #808080;white-space:nowrap;cursor:default}
#scr .w3 .bt.def{outline:1px solid #000000}
#scr .w3 .bt:active{box-shadow:inset 1px 1px #808080;padding:1px 8px 0 10px}
#scr .w3 .bt:focus-visible{outline:2px solid #000000}
#scr .w3 .bs{display:flex;justify-content:center;gap:10px;flex-wrap:wrap}
#scr .w3 .f{display:grid;grid-template-columns:auto 1fr;gap:8px 10px;align-items:center;margin:4px 0 16px}
#scr .w3 .li{border:1px solid #000000;background:#FFFFFF;margin:0 0 14px}
#scr .w3 .li button{display:block;width:100%;height:20px;padding:0 6px;border:0;background:none;text-align:left;cursor:default}
#scr .w3 .li button:disabled{color:#808080}
#scr .w3 .li button.on{background:#000080;color:#FFFFFF}
#scr .w3 .pb3{position:relative;height:24px;border:1px solid #000000;background:#FFFFFF;margin:6px 0 14px;text-align:center;line-height:22px;overflow:hidden}
#scr .w3 .pb3 i{position:absolute;inset:0 auto 0 0;background:#0000AA;animation:none}
#scr .w3 .pb3 span{position:relative;color:#FFFFFF;mix-blend-mode:difference}
#scr .w3 .nv{position:absolute;display:flex;gap:14px;background:#FFFFFF;border:1px solid #000000;padding:12px 14px}
#scr .w3 .x{display:inline-block;flex:none;width:32px;height:32px;background:url(${A.icons}) 0 0/128px 128px no-repeat}
#scr .w3 .x.l{width:48px;height:48px;background-size:192px 192px}
#scr .w3 .ov{position:absolute;inset:0;z-index:50}
#scr .w3 .rw{display:flex;gap:14px;align-items:flex-start}
#scr .w3 .bg3{display:flex;align-items:center;gap:10px;height:52px;min-width:210px;padding:0 12px}
#scr .w3 .bg3:active{padding:1px 11px 0 13px}
#scr .w3.sp{background:#000000;display:flex;align-items:center;justify-content:center}
#scr .w3 .spb{width:420px;height:390px;background:#2098B8;border:3px solid #C0C0C0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#FFFFFF;text-shadow:2px 2px #000000}
#scr .w3 .spb img{width:192px;height:auto;margin-bottom:22px;image-rendering:pixelated}
#scr .w3 .spb b{font:900 46px/50px "Arial Black",Arial,sans-serif;letter-spacing:2px;-webkit-font-smoothing:auto}
#scr .w3 .spb span{margin-top:8px}
#scr .w3.pm{background:#C0C0C0}
#scr .w3 .d.wn>.t>span{padding:0 6px}
#scr .w3 .pm0{left:8px;top:8px;width:624px;height:464px}
#scr .w3 .mu{flex:none;display:flex;height:22px;border-bottom:1px solid #000000;background:#FFFFFF;position:relative;z-index:20}
#scr .w3 .mu>button{height:21px;padding:0 10px;border:0;background:none;cursor:default}
#scr .w3 .mu>button.on{background:#000080;color:#FFFFFF}
#scr .w3 .dd{position:absolute;z-index:30;top:21px;background:#FFFFFF;border:1px solid #000000;min-width:210px}
#scr .w3 .dd button{display:block;width:100%;height:24px;padding:0 14px;border:0;background:none;text-align:left;white-space:nowrap;cursor:default}
#scr .w3 .dd button:hover,#scr .w3 .dd button:focus-visible{background:#000080;color:#FFFFFF;outline:0}
#scr .w3 .dd hr{height:1px;border:0;margin:2px 0;background:#000000}
#scr .w3 .mdi{position:relative;flex:1;min-height:0;overflow:hidden}
#scr .w3 .gi{position:absolute;bottom:6px;width:116px}
#scr .w3 .ic3{display:flex;flex-direction:column;align-items:center;gap:4px;padding:3px 0;border:0;background:none;width:104px;min-height:72px;cursor:default;touch-action:manipulation}
#scr .w3 .ic3 span:last-child{padding:0 3px;text-align:center;line-height:17px;background:#FFFFFF;color:#000000}
#scr .w3 .ic3.on span:last-child{background:#000080;color:#FFFFFF}
#scr .w3 .ic3:focus{outline:0}
#scr .w3 .gr{display:flex;flex-wrap:wrap;align-content:flex-start;gap:4px 2px;padding:8px 6px!important;overflow:hidden}
#scr .w3 .d.wn:not(.on)>.t{background:#FFFFFF;color:#000000}
#scr .w3 .two{display:grid;grid-template-columns:150px 1fr;gap:0;border:1px solid #000000;height:180px;margin-bottom:12px}
#scr .w3 .two>div{overflow:auto;padding:4px}
#scr .w3 .two>div+div{border-left:1px solid #000000}
#scr .w3 .two button{display:block;width:100%;height:22px;border:0;background:none;text-align:left;padding:0 5px;white-space:pre;cursor:default}
#scr .w3 .two button.on{background:#000080;color:#FFFFFF}
#scr .w3 .inf{flex:none;width:34px;height:34px;border:2px solid #000000;border-radius:50%;background:#FFFFFF;color:#0000AA;text-align:center;font:italic 700 25px/29px "Times New Roman",Times,serif}
#scr .w3 ::-webkit-scrollbar{width:17px}
#scr .w3 ::-webkit-scrollbar-track{background:#C0C0C0;border-left:1px solid #000000}
#scr .w3 ::-webkit-scrollbar-thumb{background:#C0C0C0;border:1px solid #000000;box-shadow:inset 1px 1px #FFFFFF,inset -1px -1px #808080}
#scr .w3 .rd{height:190px;overflow:auto;touch-action:pan-y;border:1px solid #000000;padding:8px;margin-bottom:12px;white-space:pre-wrap}
#hand .card.dn:not(#_):not(#__)::after{content:"✓";position:absolute;right:3px;top:1px;font:700 15px/16px "Comic Sans MS","Bradley Hand",cursive;color:#4A4A52;transform:rotate(-8deg);pointer-events:none}
#kk [data-cmd]{font-family:inherit}
@media (prefers-reduced-motion:reduce){#scr .w3 pre s{animation:none}}
#scr .dh-msg{position:absolute;left:170px;top:170px;width:300px;padding:10px 12px;background:#0000AA;color:#FFFFFF;border:2px solid #FFFFFF;box-shadow:6px 6px 0 #000;font:bold 12px/16px "Courier New",monospace;white-space:pre-line;z-index:20}
#scr .dh-msg b{display:block;color:#FFFF55;margin-bottom:6px}
</style>`);

const BUF = {}, VOL = { fdread: .45, w3bead: .5, w3right: .5, w3eat: .5, w3miss: .5, w3dragon: .7, fdin: .5, fdout: .5 };
let loading = null;
function load() {
  if (!G.ac) return Promise.resolve();
  return loading || (loading = Promise.all(Object.entries(A.snd).map(([k, b]) => G.ac.decodeAudioData(Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer).then(x => { BUF[k] = x; }).catch(() => {}))));
}
function start(id, loop) {
  if (!BUF[id] || !G.ac) return null;
  const s = G.ac.createBufferSource(), g = G.ac.createGain();
  s.buffer = BUF[id]; s.loop = !!loop; s.connect(g); const v = VOL[id] || 1, t = G.ac.currentTime; if (loop) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); } else g.gain.value = v;
  g.connect(G.mg); s.start(0, loop ? Math.random() * s.buffer.duration : 0);
  return { stop() { try { g.gain.setTargetAtTime(0, G.ac.currentTime, .02); s.stop(G.ac.currentTime + .12); } catch (_) {} } };
}
const snd = id => { load().then(() => start(id)); };
const voice = id => { load().then(() => { if (G.SO()) G.viaSpk(() => start(id)); }); };
const quiet = () => S.mode === 'w31' && !!S.w31 && S.w31.at === 'setup';
let reading = null;
function read(on) {
  if (on && !reading) { const me = reading = { h: null }; load().then(() => { if (reading === me) me.h = start('fdread', true); }); }
  if (!on && reading) { if (reading.h) reading.h.stop(); reading = null; }
}

const mats = {};
function labelTex(l) {
  if (l === HELLO) return window.PRINTER_DESIGN.drHelloLabelTex(G);
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8;
  x.drawImage(A.im.label, 0, 0, 256, 256);
  const f = '"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif';
  const w = (s, y, z, col, b = 700) => { x.font = `${b} ${z}px ${f}`; x.fillStyle = col; x.fillText(s, 14, y, 228); };
  w('Minisoft®', 41, 25, '#FFFFFF');
  w('Windoms™', 88, 25, '#222428'); w('3.1 中文版', 115, 22, '#222428');
  w(`磁片 #${l}`, 186, 46, '#1B4F9C', 900);
  w(l === '1' ? '開機暨安裝程式 / Boot & Setup' : '安裝檔案 / Setup Files', 214, 14, '#222428');
  w('Chinese Edition (3.5" 1.44MB)', 236, 13, '#555555', 400);
  return t;
}
const meshes = {};
function mesh(id) {
  const l = id[2]; if (meshes[l]) return meshes[l];
  const g = new T3.Group(), body = l === '1' ? '#1F3A60' : l === HELLO ? '#203C2C' : '#222428';
  G.bx(.62, .022, .65, body, 0, 0, 0, g);
  G.bx(.3, .026, .2, '#B8BDC4', .03, 0, -.22, g); G.bx(.08, .028, .14, body, .09, 0, -.22, g);
  G.bx(.05, .026, .05, '#E5E0D0', -.26, 0, .28, g);
  const p = new T3.Mesh(new T3.PlaneGeometry(.52, .4), G.tmat(mats[l] || (mats[l] = labelTex(l))));
  p.rotation.x = -G.PI / 2; p.position.set(0, .0125, .11); g.add(p);
  return meshes[l] = g;
}
let boxG = null, fb = null;
const stack = {};
function makeBox() {
  fb = window.PRINTER_DESIGN.buildFloppyBox(G, { ids: IDS, act: 'w31box', makeDiskMesh: l => { const g = new T3.Group(), m = mesh('fd' + l).clone(); m.rotation.x = G.PI / 2; g.add(m); stack[l] = m; return g; } });
  boxG = fb.group; boxG.position.set(6.85, .006, 1.35); boxG.rotation.y = -.18;
  boxG.visible = false; G.scene.add(boxG); shut(); sync();
}
const shut = () => { const o = S.w31 && S.w31.open ? 1 : 0; fb.setKeyTurn(o); fb.setLid(o); };
function sync() { const w = S.w31; IDS.forEach(l => { if (stack[l]) stack[l].visible = !(w && (w.open || w.fd === l)); }); }
const showBox = () => { if (boxG) boxG.visible = !!(S.w31 && S.w31.seen); };

USED.forEach(l => { G.IT['fd' + l] = [l === HELLO ? LZ('Dr. Hello 安裝片', 'Dr. Hello Disk') : LZ(`磁片 #${l}`, `Disk #${l}`), 'fslot']; G.REQ['fd' + l] = () => G.mounted('fdd') && !S.fdIn; });
const ready = Promise.all(['label'].map(k => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = A[k]; (A.im = A.im || {})[k] = i; }))).then(() => {
  makeBox(); showBox();
  G.cardShot(USED.map(l => { const o = mesh('fd' + l).clone(); o.rotation.set(.35, -.12, 0); return [o, 'fd' + l]; }));
  document.querySelectorAll('#hand .card[data-id^="fd"]').forEach(e => { const i = e.querySelector('img'), id = e.dataset.id; if (i && G.ART[id]) i.src = G.ART[id]; });
  G.render();
});

const cards = () => S.w31 && S.w31.open ? USED.filter(l => l !== S.w31.fd).map(l => 'fd' + l) : [];
const doneDisk = l => pending() && num(l) < S.w31.dk;
function marks() {
  document.querySelectorAll('#hand .card[data-id^="fd"]').forEach(e => e.classList.toggle('dn', /^fd[1-9A-C]$/.test(e.dataset.id) && doneDisk(e.dataset.id[2])));
  if (grab) { grab.visible = S.fdIn && G.curN() === 'root'; G.Z.fslot.scale.set(...(G.curN() === 'root' ? [1.3, 1.8, 1] : [1, 1, 1])); }
}
function seen() { st().seen = true; S.w31.at = 'dos'; S.w31.drv = 'C'; showBox(); }
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const tween = (d, f) => new Promise(r => { const t0 = performance.now(), s = () => { const e = Math.min(1, (performance.now() - t0) / d); f(e); if (e < 1) requestAnimationFrame(s); else r(); }; s(); });
const ease = e => e < .5 ? 2 * e * e : 1 - 2 * (1 - e) * (1 - e);
async function lid(open) {
  const a = open ? 0 : 1, b = 1 - a;
  if (open) { G.nz(.05, 3800, 1.2, .12); G.tone(2600, .02, 'square', .015); await tween(220, e => fb.setKeyTurn(a + (b - a) * ease(e))); G.nz(.06, 2400, 1, .18); }
  G.nz(.16, 900, .8, .3); G.nz(.08, 2600, 1, .2, .06); await tween(460, e => fb.setLid(a + (b - a) * ease(e)));
  if (!open) { G.nz(.08, 1200, 1, .25); await tween(200, e => fb.setKeyTurn(a + (b - a) * ease(e))); G.nz(.05, 3800, 1.2, .12); G.tone(2600, .02, 'square', .015); }
}
const actor = l => { const m = mesh('fd' + l).clone(); m.traverse(o => { o.userData = { drag: 1, noPick: 1 }; }); return m; };
const spot = o => { o.updateWorldMatrix(true, false); return { p: o.getWorldPosition(new T3.Vector3()), q: o.getWorldQuaternion(new T3.Quaternion()), s: 1 }; };
const tilt = new T3.Quaternion().setFromEuler(new T3.Euler(.95, -.35, 0));
function onCard(r) {
  const h = G.hand.getBoundingClientRect(), x = Math.max(h.left + 20, Math.min(h.right - 20, r.left + r.width / 2)), d = 4;
  G.setNdc(x, r.top + r.height * .42);
  return { p: G.rc.ray.at(d, new T3.Vector3()), q: G.cam.quaternion.clone().multiply(tilt), s: r.width * .78 * 2 * Math.tan(G.cam.fov * G.PI / 360) * d / G.cv.clientHeight / .75 };
}
async function fly(m, from, to, d, lift) {
  if (!m.parent) G.scene.add(m);
  const c = new T3.Vector3(), a = new T3.Vector3();
  await tween(d, t => {
    const e = ease(t), A = from(), B = to(); c.copy(A.p).lerp(B.p, .25); c.y += lift;
    a.copy(A.p).lerp(c, e); m.position.copy(c).lerp(B.p, e).sub(a).multiplyScalar(e).add(a);
    m.quaternion.copy(A.q).slerp(B.q, e); m.scale.setScalar(A.s + (B.s - A.s) * e);
  });
  G.scene.remove(m);
}
const cardOf = l => G.hand.querySelector(`[data-id="fd${l}"]`);
const landed = l => { S.landing.delete('fd' + l); G.layoutHand(); const e = cardOf(l); if (e) { const r = e.getBoundingClientRect(); G.burst(r.left + r.width / 2, r.top + 12, 6, G.GOLD, .5); } G.nz(.04, 2400, 1, .16); };
let moving = false;
async function box() {
  if (moving) return; const w = st(), L = USED.filter(l => l !== w.fd); load();
  if (still() || !fb) { w.open = !w.open; S.sel = null; if (fb) { shut(); sync(); } G.nz(.18, 700, .8, .45); G.save(); G.renderTray(); G.render(); return; }
  moving = true;
  try {
    if (!w.open) {
      await lid(true);
      w.open = true; L.forEach(l => S.landing.add('fd' + l)); G.save(); G.renderTray();
      await Promise.all(L.map(async (l, i) => {
        await sleep(i * 85); const from = spot(stack[l]); stack[l].visible = false; G.nz(.05, 1500, 1.4, .16);
        await fly(actor(l), () => from, () => { const e = cardOf(l); return e ? onCard(e.getBoundingClientRect()) : from; }, 620, 1.5); landed(l);
      }));
    } else {
      const R = L.map(l => { const e = cardOf(l); return e && e.getBoundingClientRect(); });
      w.open = false; S.sel = null; G.save(); G.renderTray(); G.nz(.1, 2200, 1, .2);
      await Promise.all(L.map(async (l, i) => {
        const n = L.length - 1 - i; await sleep(n * 45); const to = spot(stack[l]);
        if (R[i]) await fly(actor(l), () => onCard(R[i]), () => to, 480, 1.1); stack[l].visible = true; G.nz(.04, 1300, 1.4, .14);
      }));
      await lid(false);
    }
  } finally { L.forEach(l => { S.landing.delete('fd' + l); }); shut(); sync(); G.layoutHand(); moving = false; }
}
const slotZ = G.flop.position.z, REST = slotZ + .08 - .325;
let slide = 0, grab = G.bx(1.02, .3, .2, new T3.MeshBasicMaterial({ visible: false }), 0, G.flop.position.y - .04, slotZ + .02, G.flop.parent); grab.userData.act = 'fdeject'; grab.visible = false;
async function slideDisk(l, out) {
  const me = ++slide, f = G.flop, m = actor(l), a = out ? 0 : .66, b = out ? .66 : 0;
  f.scale.setScalar(.001); m.position.set(f.position.x, f.position.y, REST + a); f.parent.add(m);
  await tween(out ? 250 : 300, e => { m.position.z = REST + a + (b - a) * (out ? 1 - (1 - e) * (1 - e) : ease(e)); });
  if (!out && me === slide) f.scale.setScalar(1); return m;
}
function insert(l) {
  if (S.fdIn || !G.mounted('fdd')) return false;
  const c = cardOf(l), r = c && !c.classList.contains('out') ? c.getBoundingClientRect() : null;
  st().fd = l; S.fdIn = true; S.sel = null;
  G.save(); G.renderTray(); G.render();
  if (still()) snd('fdin');
  else (async () => {
    if (r) {
      G.flop.scale.setScalar(.001); const g = new T3.Object3D(); g.position.set(G.flop.position.x, G.flop.position.y, REST + .66); G.flop.parent.add(g); const to = spot(g); g.parent.remove(g);
      await fly(actor(l), () => onCard(r), () => to, 360, .5);
    }
    if (!S.fdIn || S.w31.fd !== l) { G.flop.scale.setScalar(1); return; }
    snd('fdin'); const m = await slideDisk(l, false); m.parent.remove(m);
  })();
  return true;
}
let leaving = null;
function out() {
  snd('fdout'); const l = S.w31 && S.w31.fd; leaving = null; if (!l || still()) return;
  leaving = slideDisk(l, true);
}
function ejected() {
  const w = S.w31, l = w && w.fd, v = leaving; leaving = null; if (w) w.fd = null; G.flop.scale.setScalar(1); if (!l || !v) return;
  if (w.open) S.landing.add('fd' + l);
  v.then(async m => {
    const from = spot(m); m.parent.remove(m); const e = cardOf(l);
    const to = w.open && e ? () => { const c = cardOf(l); return c ? onCard(c.getBoundingClientRect()) : from; } : () => spot(stack[l]);
    await fly(m, () => from, to, 420, .35); if (w.open) landed(l); else sync();
  });
}
function restored() { const w = S.w31; if (!w) return; if (!USED.includes(w.fd)) w.fd = null; S.fdIn = !!w.fd && G.mounted('fdd'); if (!S.fdIn) w.fd = null; if (fb) { shut(); sync(); } showBox(); }

let P = null;
const idle = () => ({ run: -1 });
const live = p => p === P && p.run === S.run && S.on && !S.hung && S.mode === 'w31';
function begin(run) { read(false); helloEnd(); P = { run, wait: null, dos: null, stack: [], f3: 0 }; return P; }
const W = async (p, ms) => { await sleep(ms); if (!live(p)) { if (p === P) read(false); throw 0; } };
const go = (p, f) => { f().catch(e => { if (e !== 0) { read(false); throw e; } }); };
function screen(cls, html) { scr.innerHTML = `<div class="w3 ${cls}" data-noi18n>${html}</div>`; return scr.firstElementChild; }
const waitKey = (p, ks) => new Promise(r => { p.wait = { ks, r }; });

const DIRS = {
  C: ['COMMAND  COM', 'CONFIG   SYS', 'AUTOEXEC BAT', 'DOS          <DIR>', 'WINDOMS      <DIR>'],
  A: { 1: ['COMMAND  COM', 'SETUP    EXE', 'SETUP    INF', 'GDI      EX_'], [HELLO]: ['INSTALL  EXE', 'HELLO    EXE', 'HELLO    OVL', 'VGA      DRV', 'EPSOM    PRN', 'README   TXT'] }
};
function dosDraw(p) {
  const d = p.dos, L = d.L.slice(-24).map(esc);
  if (!d.busy) L.push(esc(d.drv + ':\\>' + d.buf) + '<s>_</s>');
  let el = scr.querySelector('.w3.ds pre'); if (!el) el = screen('ds', '<pre></pre>').firstElementChild;
  el.innerHTML = L.slice(-25).join('\n');
}
function dosOpen(p, drv, L) {
  const w = st(); w.at = 'dos'; w.drv = drv; p.dos = { drv, L: L.slice(), buf: '', busy: false }; p.stack = []; p.wait = null;
  if (pending()) p.dos.L.push(`Incomplete Windoms 3.1 setup detected (Waiting for Disk #${IDS[w.dk - 1]}).`, 'Type SETUP to resume.', '');
  dosDraw(p); G.updKeys(); G.render(); G.fit();
}
function dosLine(p, ...L) { p.dos.L.push(...L); dosDraw(p); }
async function dosRun(p) {
  const d = p.dos, w = st(), raw = d.buf, c = raw.trim().toLowerCase().replace(/\.(exe|com)$/, ''); d.busy = true; d.buf = '';
  dosLine(p, `${d.drv}:\\>${raw}`); G.updKeys();
  const back = () => { if (d.L[d.L.length - 1] !== '') d.L.push(''); d.busy = false; dosDraw(p); G.updKeys(); };
  const access = async () => { read(true); await W(p, 700); read(false); if (S.fdIn) return true;  dosLine(p, 'Not ready reading drive A'); return false; };
  if (!c) return back();
  if (c === 'cls') { d.L = []; return back(); }
  if (c === 'ver') { dosLine(p, '', 'M-DOS Version 6.22'); return back(); }
  if (/^[a-z]:$/.test(c)) {
    if (c === 'c:') { d.drv = w.drv = 'C'; return back(); }
    if (c === 'a:') { if (await access()) d.drv = w.drv = 'A'; return back(); }
    dosLine(p, 'Invalid drive specification'); return back();
  }
  if (d.drv === 'A' && !await access()) return back();
  if (c === 'dir') {
    const l = w.fd, L = d.drv === 'C' ? DIRS.C.concat(w.inst ? ['WIN31        <DIR>'] : [], w.hello ? ['DRHELLO      <DIR>'] : []) : DIRS.A[l] || [`DISK${l}        `, FILES[num(l) - 1].replace('.', '  ')];
    dosLine(p, '', ` Volume in drive ${d.drv} is ${d.drv === 'C' ? 'WINDOMS95' : l === HELLO ? 'DR HELLO' : 'WIN31 DISK' + l}`, ` Directory of ${d.drv}:\\`, '', ...L, `        ${L.length} file(s)`); return back();
  }
  if (c === 'setup' && (d.drv === 'A' ? w.fd === '1' : pending())) { p.dos = null; return setup(p); }
  if (c === 'win' && d.drv === 'C' && w.inst) return winStart(p);
  if (c === 'install' && d.drv === 'A' && w.fd === HELLO) {
    dosLine(p, '', 'Dr. Hello IV Setup', 'Copyright (C) 1990 Media Cybernetix', '', 'Installing to C:\\DRHELLO ...');
    for (const f of ['HELLO.EXE', 'HELLO.OVL', 'VGA.DRV', 'EPSOM.PRN']) { read(true); await W(p, 420); read(false); dosLine(p, `  ${f}`); }
    w.hello = true; G.save(); dosLine(p, '', 'Dr. Hello is installed.', 'Type C: and then HELLO to start painting.'); return back();
  }
  if ((c === 'hello' || c === 'drhello') && d.drv === 'C' && w.hello) { dosLine(p, '', 'Loading Dr. Hello IV ...'); await W(p, 700); return helloStart(p); }
  if (c === 'win95' && d.drv === 'C') {
    dosLine(p, '', 'Starting Windoms 95...'); await W(p, 800); P = null; w.at = 'dos'; const run = S.run;
    return G.go95(async ms => { await sleep(ms); if (run !== S.run) throw 0; });
  }
  dosLine(p, 'Bad command or file name'); back();
}

function helloStart(p) {
  const w = st(); d0(p); w.at = 'dos'; w.drv = 'C';
  p.hello = window.DR_HELLO.mount(scr, { onPrint: m => { if (p === P && p.hello) helloPrint(p, m); }, onExit: () => { if (p === P && p.hello) helloExit(p); } });
  G.updKeys(); G.render(); G.fit();
}
function d0(p) { p.dos = null; p.stack = []; p.wait = null; }
function helloEnd() { if (P && P.hello) { P.hello.destroy(); P.hello = null; } }
function helloExit(p) { helloEnd(); dosOpen(p, 'C', []); }
function helloMsg(p, t, s) {
  const r = p.hello && p.hello.root; if (!r) return;
  const old = r.querySelector('.dh-msg'); if (old) old.remove();
  const e = document.createElement('div'); e.className = 'dh-msg'; e.innerHTML = `<b>${esc(t)}</b>${esc(s)}`; r.append(e);
  const off = () => { e.remove(); removeEventListener('pointerdown', off, true); };
  setTimeout(() => addEventListener('pointerdown', off, true), 0); setTimeout(off, 3200);
}
function helloPrint(p, m) {
  const r = G.prPrint ? G.prPrint(m) : 'off';
  G.tone(300, .02, 'square', .02);
  if (r === true) return helloMsg(p, 'PRINT', 'Sending picture to LPT1 ...');
  helloMsg(p, 'Printer not ready', r === 'busy' ? 'The printer is still printing.' : r === 'paper' ? 'Out of paper.\nLoad paper and try again.' : 'Check that the printer is plugged in,\nturned on and connected to LPT1.');
}
addEventListener('keydown', e => {
  const p = P; if (e.key !== 'Escape' || !p || !p.hello || !typing() || e.target.tagName === 'INPUT') return;
  e.preventDefault(); e.stopImmediatePropagation(); helloExit(p);
}, true);

const COLS = 80, pad = (s, n = COLS) => (s + ' '.repeat(n)).slice(0, n), mid = s => ' '.repeat(Math.max(0, (COLS - s.length) >> 1)) + s;
function text(body, status, right = '', note = '') {
  const L = ['', '<b> Windoms Setup</b>', `<b> ${'═'.repeat(15)}</b>`, '', ...body.map(l => l.startsWith('<') ? l : esc(l))];
  while (L.length < 24) L.push(''); if (note) L[22] = `<i>  ${esc(note)}</i>`;
  const s = '  ' + status; L.push(`<u>${esc(pad(pad(s, COLS - right.length - 2) + right))}</u>`);
  let el = scr.querySelector('.w3.ts pre'); if (!el) el = screen('ts', '<pre class="tx"></pre>').firstElementChild;
  el.innerHTML = L.join('\n');
}
async function textQuit(p) {
  text(['', '', '   Are you sure you want to quit Setup?', '', '   Windoms 3.1 is not installed yet.', '', '     • To continue Setup, press ENTER.', '     • To quit Setup, press F3.'], 'ENTER=Continue  F3=Exit');
  const k = await waitKey(p, ['Enter', 'F3']); if (!live(p)) throw 0; return k === 'F3';
}
async function welcome(p) {
  for (;;) {
    text(['   Welcome to Setup.', '', '   The Setup program for Windoms 3.1 prepares Windoms', '   to run on your computer.', '', '     • To learn more about Windoms Setup before continuing, press F1.', '     • To set up Windoms now, press ENTER.', '     • To quit Setup without installing Windoms, press F3.'], 'ENTER=Continue  F3=Exit  F1=Help');
    const k = await waitKey(p, ['Enter', 'F1', 'F3']); if (!live(p)) throw 0;
    if (k === 'Enter') return true;
    if (k === 'F3') { if (await textQuit(p)) return false; continue; }
    text(['   Windoms Setup Help', '', '   Setup copies Windoms 3.1 from floppy disks to your hard disk.', '   It asks for each disk by its label. When it does:', '', '     1. Eject the disk that is in drive A:.', '     2. Insert the disk Setup asks for.', '     3. Press ENTER.', '', '   Windoms 95 and its files are not changed.', '   If you stop halfway, Setup remembers the next disk.'], 'ENTER=Return');
    await waitKey(p, ['Enter', 'F1', 'F3']); if (!live(p)) throw 0;
  }
}
async function textAsk(p, n) {
  const l = IDS[n - 1]; let note = '';
  for (;;) {
    text(['', '', mid('Please insert the disk labeled'), '', `<b>${mid(diskName(l))}</b>`, '', mid('into Drive A:'), '', '', mid('• Press Enter when ready.')], 'ENTER=Continue  F3=Exit', n > 1 ? FILES[n - 2] : '', note);
    const k = await waitKey(p, ['Enter', 'F3']); if (!live(p)) throw 0;
    if (k === 'F3') { if (await textQuit(p)) return false; note = ''; continue; }
    if (await fetchDisk(p, l)) return true;
    note = S.fdIn ? `Incorrect disk (Found Disk #${S.w31.fd}). Please insert Disk #${l}.` : `Drive A: is not ready. Insert Disk #${l} and press Enter.`;
  }
}
async function fetchDisk(p, l) {
  if (S.fdIn && S.w31.fd === l && !S.fdBusy) return true;
  read(true); await W(p, 650); read(false); return false;
}
async function copy(p, n, draw) {
  const l = IDS[n - 1]; p.f3 = 0; let f = 0; read(true);
  while (f < 1) {
    draw(f); await W(p, 80); f += 80 / 2500;
    if (p.f3) { p.f3 = 0; read(false); return 'f3'; }
    if (!S.fdIn || S.fdBusy || S.w31.fd !== l) { read(false); return 'out'; }
  }
  draw(1); read(false); await W(p, 120); return 'ok';
}
function textCopy(n, f) {
  const pc = Math.round(PCT[n - 1] + (PCT[n] - PCT[n - 1]) * f), w = 48, on = Math.round(pc / 100 * w);
  text(['   Please wait while Setup copies files to your hard disk.', '     • To quit Setup without installing Windoms, press F3.', '', '   For more information on setting up and using Windoms version 3.1,', '   see your Windoms documentation.', '', '', `<b>${mid('┌' + '─'.repeat(54) + '┐')}</b>`, `<b>${mid('│ Setup is copying files...' + ' '.repeat(28) + '│')}</b>`, `<b>${mid('│' + pad(' '.repeat(25) + pc + '%', 54) + '│')}</b>`, `<b>${' '.repeat(12)}│  [</b><i>${'█'.repeat(on)}</i><b>${' '.repeat(w - on)}]  │</b>`, `<b>${mid('└' + '─'.repeat(54) + '┘')}</b>`], 'F3=Exit', 'Copying : ' + FILES[n - 1]);
}
function quit(p) { const w = st(); w.ph = 'none'; w.dk = 1; marks(); G.save(); dosOpen(p, 'A', []); }
function phase(ph, dk) { const w = st(); w.ph = ph; if (dk) w.dk = dk; marks(); G.updKeys(); G.save(); }

async function setup(p) {
  const w = st(); w.at = 'setup'; p.dos = null; G.updKeys(); G.save();
  if (w.ph === 'none' || w.ph === 'fin' && w.inst && p.again) {
    if (!await welcome(p)) return quit(p);
    text(['', '   Please wait while Setup checks your system for', '   configuration information.'], 'Please Wait ...'); read(true); await W(p, 1500); read(false);
    phase('text', 1);
  }
  if (w.ph === 'text') {
    let ask = !(w.dk === 1 && w.fd === '1');
    while (w.dk <= TEXT_LAST) {
      if (ask && !await textAsk(p, w.dk)) return quit(p);
      const r = await copy(p, w.dk, f => textCopy(w.dk, f));
      if (r === 'f3') { if (await textQuit(p)) return quit(p); ask = false; if (!S.fdIn || w.fd !== IDS[w.dk - 1]) ask = true; continue; }
      ask = true; if (r === 'ok') phase('text', w.dk + 1);
    }
    phase('user'); screen('', ''); await W(p, 700);
  }
  if (w.ph === 'user') { if (!await userInfo(p)) return quit(p); phase('gcopy', 9); }
  if (w.ph === 'gcopy') {
    while (w.dk <= LAST) {
      if (!await guiAsk(p, w.dk)) return quit(p);
      const r = await guiCopy(p, w.dk); if (r === 'quit') return quit(p);
      if (r === 'ok') phase('gcopy', w.dk + 1);
    }
    phase('printer');
  }
  if (w.ph === 'printer') { if (!await printer(p)) return quit(p); w.inst = true; phase('fin'); }
  if (w.ph === 'apps' || w.ph === 'tut') { w.inst = true; phase('fin'); }
  if (w.ph === 'fin') {
    const r = await finish(p); phase('none', 1);
    if (r === 'boot') { w.at = 'dos'; w.drv = 'C'; return G.heatReset(); }
    dosOpen(p, 'C', ['Type WIN to start Windoms 3.1.', '']);
  }
}

const B = (id, t, def) => `<button class="bt${def ? ' def' : ''}" type="button" data-w="${id}">${t}</button>`;
const dlg = (t, body, o = {}) => `<div class="d ${o.c || ''}" style="left:${(640 - (o.w || 460)) / 2}px;top:${o.y || 110}px;width:${o.w || 460}px">${t ? `<div class="t"><span>${t}</span></div>` : ''}<div class="c">${body}</div></div>`;
const gui = html => screen('gs', `<div class="ban">Windoms Setup</div>${html}`);
const X = (i, l) => `<span class="x${l ? ' l' : ''}" style="background-position:-${(i % 4) * (l ? 48 : 32)}px -${(i >> 2) * (l ? 48 : 32)}px"></span>`;
const unfocus = () => { const a = document.activeElement; if (a && a !== document.body && a.tagName !== 'INPUT' && scr.contains(a)) a.blur(); };
async function pick(p, el) {
  unfocus();
  const id = await new Promise(r => p.stack.push({ el, r }));
  if (!live(p)) throw 0; return id;
}
function choose(p, id) { const m = p.stack.pop(); if (m) { if (!quiet()) G.tick(); m.r(id); } }
async function pop(p, t, body, btns = B('ok', LZ('確定', 'OK'), 1), o = {}) {
  const e = document.createElement('div'); e.className = 'ov'; e.innerHTML = dlg(t, `${body}<div class="bs">${btns}</div>`, { w: 380, y: 160, ...o });
  scr.querySelector('.w3').append(e); if (!quiet()) voice('w31ding'); const r = await pick(p, e); e.remove(); return r;
}
const guiQuit = p => pop(p, LZ('結束 Windoms 設定程式', 'Exit Windoms Setup'), `<p>${LZ('確定要結束 Windoms 設定程式嗎？', 'Are you sure you want to quit Setup?')}</p>`, B('ok', LZ('確定', 'OK')) + B('no', LZ('取消', 'Cancel'), 1)).then(r => r === 'ok');
const HELP = LZ('輔助說明(H)', 'Help'), CONT = LZ('繼續(O)', 'Continue'), EXIT = LZ('結束設定(X)', 'Exit Setup');
const guiHelp = (p, t) => pop(p, LZ('輔助說明', 'Help'), `<p>${t}</p>`);
const SETUP_T = LZ('Windoms 設定程式', 'Windoms Setup');

async function userInfo(p) {
  const el = gui(dlg(SETUP_T, `<p>${LZ('Windoms 將以下列資訊登記。請選取「繼續」，或按 ENTER。', 'Windoms will be registered with the information below. Choose Continue or press ENTER.')}</p><div class="f"><span>${LZ('姓名：', 'Name:')}</span><span>${USER}</span><span>${LZ('公司名稱：', 'Company:')}</span><span>${COMP}</span></div><div class="bs">${B('ok', CONT, 1)}${B('x', EXIT)}${B('h', HELP)}</div>`, { w: 480, y: 100 }));
  for (;;) {
    const r = await pick(p, el);
    if (r === 'ok') return true;
    if (r === 'x' && await guiQuit(p)) return false;
    if (r === 'h') await guiHelp(p, LZ('姓名會顯示在「關於程式管理員」。', 'The name is shown in About Program Manager.'));
  }
}
async function guiAsk(p, n) {
  const l = IDS[n - 1];
  const el = gui(dlg(SETUP_T, `${LZ(`<p>請插入貼有標籤的磁片</p><p>${diskName(l)}</p><p>至磁碟機 A:</p><p>準備好以後請按 ENTER 或選取「繼續」。</p>`, `<p>Please insert the disk labeled:</p><p>${diskName(l)}</p><p>into Drive A:.</p><p>Press ENTER or choose Continue when ready.</p>`)}<div class="bs">${B('ok', CONT, 1)}${B('x', LZ('結束(X)', 'Exit'))}${B('h', HELP)}</div>`, { w: 440, y: 120 }));
  for (;;) {
    const r = await pick(p, el);
    if (r === 'x') { if (await guiQuit(p)) return false; continue; }
    if (r === 'h') { await guiHelp(p, LZ('先退出磁碟機裡的磁片，再插入指定編號的磁片。', 'Eject the disk in the drive, then insert the disk with the requested label.')); continue; }
    if (await fetchDisk(p, l)) return true;
    await pop(p, SETUP_T, `<p>${S.fdIn ? LZ(`這不是正確的磁片。請插入貼有「Windoms 3.1 中文版 磁片 #${l}」標籤的磁片。`, `Incorrect disk. Please insert "${diskName(l)}".`) : LZ('無法讀取磁碟機 A:。請確定已將磁片插入磁碟機並關好槽門。', 'Drive A: is not ready. Make sure a disk is inserted.')}</p>`);
  }
}
async function guiCopy(p, n) {
  const el = gui(dlg(SETUP_T, `<div>${LZ('複製', 'Copying')} ${COPYING[n]}</div><div>${LZ('檔案', 'File')}: ${FILES[n - 1]}</div><div class="pb3"><i></i><span></span></div><div class="bs">${B('x', EXIT)}</div>`, { w: 440, y: 76 }) + `<div class="nv" style="left:70px;top:284px;width:500px">${X(12, 1)}<div>${LZ('歡迎使用 Windoms 3.1 中文版!<br>- 如果您第一次使用 Windoms，請參閱入門指南的「Windoms 簡介」部份。<br>- 如果您以前使用過 Windoms，請參閱入門指南的「本版新特色」部份。', 'Welcome to Windoms 3.1 (Traditional Chinese Edition)!<br>- If you are new to Windoms, see "Introducing Windoms" in the Getting Started guide.<br>- If you have used Windoms before, see "What\'s New" in the Getting Started guide.')}</div></div>`);
  const i = el.querySelector('.pb3 i'), s = el.querySelector('.pb3 span');
  p.stack.push({ el, r: () => { p.f3 = 1; } });
  for (;;) {
    const r = await copy(p, n, f => { const pc = Math.round((n - 9 + f) / 4 * 100); i.style.width = pc + '%'; s.textContent = pc + '%'; });
    if (r !== 'f3') { p.stack = []; return r; }
    p.stack = []; if (await guiQuit(p)) return 'quit';
    if (!S.fdIn || S.w31.fd !== IDS[n - 1]) return 'out';
    p.stack.push({ el, r: () => { p.f3 = 1; } });
  }
}
async function printer(p) {
  const el = gui(dlg(LZ('印表機安裝', 'Printer Installation'), `<p>${LZ('請選取要安裝的印表機：', 'Select the printer to install:')}</p><div class="li">${PRINTERS.map((t, i) => `<button type="button" disabled${i ? '' : ' class="on"'}>${t}</button>`).join('')}</div><div class="bs">${B('ok', CONT, 1)}${B('h', HELP)}${B('x', EXIT)}</div>`, { w: 500, y: 110 }));
  for (;;) {
    const r = await pick(p, el);
    if (r === 'ok') return true;
    if (r === 'x' && await guiQuit(p)) return false;
    if (r === 'h') await guiHelp(p, LZ('這台電腦沒有接印表機，直接選「繼續」。', 'No printer is connected to this computer. Choose Continue.'));
  }
}
async function finish(p) {
  const el = gui(dlg(LZ('結束 Windoms 設定程式', 'Exit Windoms Setup'), `<p>${LZ('Windoms 3.1 現在已經安裝完畢。請從磁碟機把磁片抽出。選擇「返回 M-DOS」可立即於 C:\\&gt; 輸入 WIN 啟動 Windoms 3.1；若選擇「重新開機」，電腦將從 C 槽進入 Windoms 95。', 'Windoms 3.1 is now set up. Please remove any disks from your floppy drives. Choose "Return to M-DOS" to type WIN at C:\\&gt; and start Windoms 3.1, or choose "Restart" to boot into Windoms 95.')}</p><div class="bs"><button class="bt bg3 def" type="button" data-w="dos">${X(15)}${LZ('返回 M-DOS (D)', 'Return to M-DOS')}</button><button class="bt bg3" type="button" data-w="boot">${X(14)}${LZ('重新開機(R)', 'Restart')}</button></div>`, { w: 500, y: 110 }));
  return pick(p, el);
}

const APP = {
  file: [LZ('檔案管理員', 'File Manager'), 0], ctrl: [LZ('控制台', 'Control Panel'), 1], prn: [LZ('列印管理員', 'Print Manager'), 2],
  dos: [LZ('M-DOS 模式', 'M-DOS Prompt'), 4], set: [LZ('Windoms 設定程式', 'Windoms Setup'), 5],
  calc: [LZ('小算盤', 'Abacus'), 9], sol: [LZ('接龍', 'Solitaire'), 10]
};
const GROUPS = () => [
  ['main', LZ('主群組', 'Main'), ['file', 'ctrl', 'prn', 'dos', 'set'], 456, 208],
  ['game', LZ('遊樂場', 'Games'), ['calc', 'sol'], 260, 124]
];
async function winStart(p) {
  const w = st(); dosLine(p, '', 'QuickDrive Disk Cache loaded.', 'Sound Boaster 16 audio driver loaded.'); G.seek(6); await W(p, 900);
  w.at = 'win'; p.dos = null; G.updKeys(); G.fit();
  screen('sp', `<div class="spb"><img alt="" src="${A.emblem}"><b>WINDOMS</b><span>Version 3.1</span><span>${LZ('中文版', 'Traditional Chinese Edition')}</span></div>`); G.render(); G.seek(10); await W(p, 2000);
  voice('w31chime'); progman(p);
}
function progman(p) {
  const w = st(); w.at = 'win'; G.updKeys();
  const el = screen('pm', `<div class="d wn on pm0" data-top><div class="t"><button class="sy" type="button" data-a="exit" aria-label="${LZ('關閉', 'Close')}"></button><span>${LZ('程式管理員', 'Program Manager')}</span></div><div class="mu">${[['f', LZ('檔案(F)', 'File')], ['o', LZ('選項(O)', 'Options')], ['w', LZ('視窗(W)', 'Window')], ['h', LZ('輔助說明(H)', 'Help')]].map(([k, t]) => `<button type="button" data-m="${k}">${t}</button>`).join('')}</div><div class="mdi"></div></div>`);
  p.pm = { el, open: ['main'], sel: null, clk: null, z: 5, pos: {} }; p.stack = []; mdi(p); G.render(); G.save(); G.fit();
}
const icon3 = (k, t, i, a) => `<button class="ic3" type="button" data-i="${a}:${k}">${X(i)}<span>${t}</span></button>`;
function mdi(p) {
  const m = p.pm, box3 = m.el.querySelector('.mdi'); box3.style.background = BGS[st().bg]; let html = '', x = 4;
  GROUPS().forEach(([k, t, L, w, h], i) => {
    if (m.open.includes(k)) { const [a, b] = m.pos[k] || (m.pos[k] = k === 'main' ? [14, 12] : [60 + i * 34, 30 + i * 26]); html += `<div class="d wn${m.open[m.open.length - 1] === k ? ' on' : ''}" data-g="${k}" style="left:${a}px;top:${b}px;width:${w}px;height:${h}px;z-index:${m.open.indexOf(k) + 1}"><div class="t"><button class="sy" type="button" data-a="min" aria-label="${LZ('縮小', 'Minimize')}"></button><span>${t}</span><button class="mn" type="button" data-a="min" aria-label="${LZ('縮小', 'Minimize')}"></button></div><div class="c gr">${L.map(q => icon3(q, APP[q][0], APP[q][1], 'a')).join('')}</div></div>`; }
    else { html += `<div class="gi" style="left:${x}px">${icon3(k, t, 8, 'g')}</div>`; x += 121; }
  });
  box3.innerHTML = html; if (m.sel) { const e = box3.querySelector(`[data-i="${m.sel}"]`); if (e) e.classList.add('on'); else m.sel = null; }
}
function front(p, k) { const m = p.pm; m.open = m.open.filter(q => q !== k).concat(k); mdi(p); }
function menu(p, k) {
  const m = p.pm, mu = m.el.querySelector('.mu'), was = m.menu; m.menu = null; mu.querySelectorAll('.dd').forEach(e => e.remove()); mu.querySelectorAll('.on').forEach(e => e.classList.remove('on'));
  if (!k || was === k) return; m.menu = k; const b = mu.querySelector(`[data-m="${k}"]`); b.classList.add('on');
  const it = (a, t) => `<button type="button" data-a="${a}">${t}</button>`;
  const H = { f: it('open', LZ('開啟(O)', 'Open')) + '<hr>' + it('exit', LZ('離開系統 (X)', 'Exit Windoms')), o: it('tidy', LZ('自動排列(A)', 'Auto Arrange')), w: it('tidy', LZ('重疊排列(C)', 'Cascade')) + '<hr>' + GROUPS().map(([g, t], i) => it('grp:' + g, `${i + 1} ${t}`)).join(''), h: it('about', LZ('關於程式管理員(A)...', 'About Program Manager...')) }[k];
  mu.insertAdjacentHTML('beforeend', `<div class="dd" style="left:${b.offsetLeft}px">${H}</div>`);
}
async function action(p, a) {
  const m = p.pm; menu(p, null);
  if (a === 'open') { if (m.sel) openIcon(p, m.sel); return; }
  if (a === 'exit') return leave(p);
  if (a === 'tidy') { m.pos = {}; mdi(p); return; }
  if (a.startsWith('grp:')) return front(p, a.slice(4));
  if (a === 'about') {
    const w = st();
    return pop(p, LZ('關於程式管理員', 'About Program Manager'), `<div class="rw"><img alt="" src="${A.emblem}" style="width:48px;height:auto"><div><p>${LZ('Minisoft Windoms 程式管理員', 'Minisoft Windoms Program Manager')}<br>Version 3.1</p><p>${LZ('本產品授權給：', 'This product is licensed to:')}<br>${USER}<br>${COMP}</p><p>${LZ('386 增強模式<br>可用記憶體: 112,878 KB 可用<br>系統資源: 86% 可用', '386 Enhanced Mode<br>Memory: 112,878 KB Free<br>System Resources: 86% Free')}</p></div></div>`, undefined, { y: 110 });
  }
}
async function leave(p) {
  const r = await pop(p, LZ('離開系統', 'Exit Windoms'), `<p>${LZ('這樣將會離開 Windoms 3.1 系統', 'This will end your Windoms 3.1 session.')}</p>`, B('ok', LZ('確定', 'OK'), 1) + B('no', LZ('取消', 'Cancel')));
  if (r === 'ok') { p.pm = null; dosOpen(p, 'C', []); G.save(); }
}
function openIcon(p, id) { G.tick(); const [t, k] = id.split(':'); p.pm.sel = id; if (t === 'g') return front(p, k); launch(p, k); }
async function play(p, k) {
  const e = document.createElement('div'); e.className = 'ov'; e.innerHTML = dlg(APP[k][0], '<div class="g3"></div>', { w: 622, y: 14, c: 'g3w' }); scr.querySelector('.w3').append(e);
  p.game = W31G[k]({ root: e.querySelector('.g3'), snd: voice, st, save: G.save, alive: () => e.isConnected && live(p), on: () => S.zoom && !G.man && !G.MODALS.length && !document.hidden });
  const r = await pick(p, e); p.game = null; e.remove(); G.render(); return r;
}
async function launch(p, k) {
  const w = st(), t = APP[k][0], say = (s, o) => pop(p, t, `<p>${s}</p>`, undefined, o);
  if (k === 'dos') return leave(p);
  if (k === 'prn') return say(LZ(`目前狀態：${PRINTERS[0]}。`, `Status: ${PRINTERS[0]}.`));
  if (k === 'set') return say(LZ('顯示卡：VGA 640×480 16 色<br>滑鼠：TEACUP 雙鍵相容滑鼠<br>模式：386 增強模式', 'Display: VGA 640×480 16 colors<br>Mouse: TEACUP 2-button compatible mouse<br>Mode: 386 Enhanced'));
  if (W31G[k]) return play(p, k);
  if (k === 'ctrl') {
    const names = [LZ('純白', 'White'), LZ('復古青', 'Teal'), LZ('米黃', 'Cream')];
    const q = pop(p, t, `<p>${LZ('程式管理員背景色：', 'Program Manager background:')}</p><div class="li">${names.map(n => `<button type="button">${n}</button>`).join('')}</div><p>${LZ('系統字型：GNU Unifont 16pt', 'System font: GNU Unifont 16pt')}</p><div class="li" style="padding:8px">${LZ('中文版 ABC abc 0123456789', 'ABCDEFG abcdefg 0123456789')}</div>`, undefined, { y: 90 });
    const b = [...scr.querySelectorAll('.ov .li button')]; b.forEach((e, i) => { e.classList.toggle('on', i === w.bg); e.onclick = () => { w.bg = i; b.forEach((z, j) => z.classList.toggle('on', j === i)); p.pm.el.querySelector('.mdi').style.background = BGS[i]; G.save(); }; });
    return q;
  }
  if (k === 'file') {
    const D = { 'C:\\WIN31': [['WIN.COM', 50904], ['SOL.EXE', 180688], ['CALC.EXE', 43072], ['PROGMAN.EXE', 115312], ['MINGLI.TTF', 4218880]], 'C:\\DOS': [['COMMAND.COM', 54645], ['HIMEM.SYS', 29136]], 'A:\\': S.fdIn && w.fd ? [[FILES[num(w.fd) - 1], 1228800]] : null };
    const q = pop(p, t, `<div class="two"><div>${Object.keys(D).map((n, i) => `<button type="button"${i ? '' : ' class="on"'}>${n}</button>`).join('')}</div><div class="fl"></div></div>`, undefined, { w: 500, y: 80 });
    const b = [...scr.querySelectorAll('.ov .two>div:first-child button')], fl = scr.querySelector('.ov .fl'), show = n => { fl.innerHTML = D[n] ? D[n].map(([f, z]) => `<div style="display:flex;justify-content:space-between"><span>${f}</span><span>${z.toLocaleString('en-US')}</span></div>`).join('') : LZ('磁碟機 A: 沒有磁片。', 'There is no disk in drive A:.'); };
    b.forEach(e => { e.onclick = () => { b.forEach(z => z.classList.toggle('on', z === e)); show(e.textContent); }; }); show('C:\\WIN31'); return q;
  }
}

scr.addEventListener('click', e => {
  const p = P; if (S.mode !== 'w31' || !p || !live(p)) return; if (e.detail) unfocus();
  const top = p.stack[p.stack.length - 1], w = e.target.closest('[data-w]');
  if (top) { if (w && top.el.contains(w)) { e.stopPropagation(); choose(p, w.dataset.w); } return; }
  if (!p.pm) return; const m = p.pm;
  if (m.drag && m.drag.mv) { m.drag = null; return; }
  const mb = e.target.closest('[data-m]'); if (mb) return menu(p, mb.dataset.m);
  const a = e.target.closest('[data-a]');
  if (a) { const g = a.closest('[data-g]'); if (a.dataset.a === 'min' && g) { m.open = m.open.filter(q => q !== g.dataset.g); mdi(p); return; } action(p, a.dataset.a); return; }
  if (m.menu) menu(p, null);
  const g = e.target.closest('[data-g]'); if (g && m.open[m.open.length - 1] !== g.dataset.g) front(p, g.dataset.g);
  const i = e.target.closest('[data-i]') || document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#scr [data-i]'); if (!i) { if (m.sel) { m.sel = null; mdi(p); } return; }
  const id = i.dataset.i, n = performance.now();
  if (m.clk && m.clk.id === id && n - m.clk.t < 600) { m.clk = null; openIcon(p, id); return; }
  m.clk = { id, t: n }; m.sel = id; m.el.querySelectorAll('.ic3').forEach(q => q.classList.toggle('on', q.dataset.i === id));
});
scr.addEventListener('pointerdown', e => {
  const p = P; if (S.mode !== 'w31' || !p || !p.pm || p.stack.length || !live(p)) return; const g = e.target.closest('[data-g]'); p.pm.drag = null;
  if (!g || !e.target.closest('.t') || e.target.closest('button')) return;
  const k = g.dataset.g, [a, b] = p.pm.pos[k]; p.pm.drag = { k, g, x: e.clientX, y: e.clientY, a, b, z: scr.querySelector('.w3').getBoundingClientRect().width / 640, id: e.pointerId, mv: false, on: true };
});
addEventListener('pointermove', e => {
  const p = P, d = p && p.pm && p.pm.drag; if (!d || !d.on || d.id !== e.pointerId) return; const dx = (e.clientX - d.x) / d.z, dy = (e.clientY - d.y) / d.z;
  if (!d.mv && Math.hypot(dx, dy) < 4) return; d.mv = true; const q = p.pm.pos[d.k] = [Math.max(-80, Math.min(560, d.a + dx)), Math.max(0, Math.min(380, d.b + dy))]; d.g.style.left = q[0] + 'px'; d.g.style.top = q[1] + 'px';
});
addEventListener('pointerup', () => { const d = P && P.pm && P.pm.drag; if (d) { d.on = false; setTimeout(() => { if (P && P.pm && P.pm.drag === d) P.pm.drag = null; }, 0); } });

function key(k) {
  const p = P; if (!p || !live(p)) return;
  if (p.wait && p.wait.ks.includes(k)) { const r = p.wait.r; p.wait = null; r(k); return; }
  if (p.game) { p.game.key(k); return; }
  if (p.hello) return;
  if (p.dos) { if (k === 'Enter' && !p.dos.busy) go(p, () => dosRun(p)); return; }
  const top = p.stack[p.stack.length - 1];
  if (top) { if (k === 'Enter') { const d = top.el.querySelector('.def[data-w]'); if (d) choose(p, d.dataset.w); } else if (k === 'F3') { if (top.el.querySelector('[data-w="x"]')) choose(p, 'x'); } return; }
  if (p.pm) { if (k === 'Enter' && p.pm.sel) openIcon(p, p.pm.sel); return; }
  if (k === 'F3') p.f3 = 1;
}
const typing = () => S.on && !S.hung && S.mode === 'w31' && S.zoom && G.kbOK() && !G.man && !G.MODALS.length;
addEventListener('keydown', e => {
  if (!typing() || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return; const p = P; if (!p) return;
  if (e.target.tagName === 'INPUT') { if (e.key === 'Enter' && e.target.closest('#scr')) { e.preventDefault(); key('Enter'); } return; }
  if (p.game) { if (e.key.length === 1 || e.key.startsWith('Arrow')) { if (p.game.key(e.key)) e.preventDefault(); } return; }
  if (e.key === 'F3') { e.preventDefault(); if (!quiet()) G.tone(300, .02, 'square', .02); key('F3'); return; }
  if (!p.dos || p.dos.busy || e.target.closest && e.target.closest('button,[role=button]')) return;
  if (e.key === 'Backspace') { e.preventDefault(); p.dos.buf = p.dos.buf.slice(0, -1); } else if (e.key.length === 1 && e.key >= ' ' && e.key <= '~' && p.dos.buf.length < 60) { e.preventDefault(); p.dos.buf += e.key; } else return;
  G.tone(300, .015, 'square', .012); dosDraw(p);
});
kk.insertAdjacentHTML('beforeend', ['F3'].map(k => ` <button class="k" data-w3 data-key3="${k}" hidden>${k}</button>`).join('') + ['setup', 'install', 'A:', 'C:', 'win', 'hello', 'win95'].map(c => ` <button class="k" data-w3 data-cmd="${c}" hidden>${c}</button>`).join(''));
bar.addEventListener('click', e => {
  const b = e.target.closest('button'); if (b && e.detail) b.blur(); if (!b || !typing()) return;
  if (b.dataset.key3) return key(b.dataset.key3);
  if (b.dataset.cmd && P && P.dos && !P.dos.busy) { P.dos.buf = b.dataset.cmd; dosDraw(P); G.tone(300, .02, 'square', .02); go(P, () => dosRun(P)); }
});
function chips() {
  const on = S.mode === 'w31', w = S.w31, d = on && P && P.dos && !P.dos.busy ? P.dos : null, show = {};
  if (d) { if (d.drv === 'A') { show['C:'] = 1; if (w.fd === '1') show.setup = 1; if (w.fd === HELLO) show.install = 1; } else { show.win95 = 1; show['A:'] = 1; if (w.inst) show.win = 1; if (w.hello) show.hello = 1; if (pending()) show.setup = 1; } }
  kk.querySelectorAll('[data-cmd]').forEach(b => { b.hidden = !show[b.dataset.cmd]; });
  kk.querySelector('[data-key3]').hidden = !(on && w && w.at === 'setup');
  kk.querySelectorAll('[data-key]').forEach(b => { b.hidden = on && (['Del', 'F10'].includes(b.dataset.key) || b.dataset.key === 'F1' && !(w && w.at === 'setup' && w.ph === 'none')); });
}
const keys = () => !!S.w31 && S.w31.at !== 'win';

function enter(run, f) { const p = begin(run); S.mode = 'w31'; S.wait = null; st(); scr.innerHTML = ''; G.updKeys(); if (S.zoom) G.fit(); go(p, () => f(p)); }
function startA(run) {
  enter(run, async p => {
    const w = st(), L = ['Starting Minisoft M-DOS 6.22...']; w.at = 'dos'; w.drv = 'A'; load();
    p.dos = { drv: 'A', L, buf: '', busy: true }; dosDraw(p); G.render(); read(true); await W(p, 900);
    dosLine(p, '', 'HIMEM is testing extended memory...'); await W(p, 900); L[2] += 'done.'; dosLine(p, 'C:\\> (Mounted as Windoms 95 Host Drive)', ''); await W(p, 500); read(false);
    if (w.inst && !pending()) L.push('Windoms 3.1 is installed. Type C: then WIN to start.', '');
    dosOpen(p, 'A', L);
  });
}
function toWin() {
  G.heatReset(); const run = ++S.run;
  setTimeout(() => { if (S.on && run === S.run) enter(run, p => { S.w31.at = 'dos'; S.w31.drv = 'C'; p.dos = { drv: 'C', L: ['C:\\WINDOMS>win'], buf: '', busy: true }; return winStart(p); }); }, 500);
}
function toDos(cmd) {
  G.heatReset(); const run = ++S.run;
  setTimeout(() => { if (S.on && run === S.run) enter(run, p => { const w = st(); w.at = 'dos'; w.drv = 'C'; dosOpen(p, 'C', []); p.dos.buf = cmd; return dosRun(p); }); }, 500);
}
const dosCmd = c => c === 'a:' || (c === 'hello' || c === 'drhello') && !!S.w31 && !!S.w31.hello;
function resume(run) {
  enter(run, async p => { const w = st(); if (w.at === 'setup') return setup(p); if (w.at === 'win' && w.inst) return progman(p); dosOpen(p, w.drv === 'A' && w.fd === '1' ? 'A' : 'C', []); });
}
function mini(F) {
  const w = S.w31, at = w && w.at;
  if (P && P.hello) { F('#000000', 0, 0, 128, 96); F('#ffffff', 0, 0, 9, 88); F('#ffffff', 9, 0, 1, 88); F('#0000aa', 18, 20, 40, 24); F('#ff5555', 60, 40, 30, 30); F('#ffff55', 30, 54, 26, 12); for (let i = 0; i < 16; i++) F(['#000', '#00a', '#0a0', '#0aa', '#a00', '#a0a', '#a50', '#aaa', '#555', '#55f', '#5f5', '#5ff', '#f55', '#f5f', '#ff5', '#fff'][i], 12 + i * 4, 90, 4, 5); return; }
  if (at === 'win') { F('#c0c0c0', 0, 0, 128, 96); F('#ffffff', 2, 2, 124, 92); F('#000080', 2, 2, 124, 5); F('#000000', 6, 16, 90, 44); F('#ffffff', 7, 17, 88, 42); F('#000080', 7, 17, 88, 4); for (let i = 0; i < 8; i++) F(['#c8b878', '#c0c0c0', '#8a5a2a', '#2878e8'][i % 4], 12 + (i % 4) * 21, 26 + (i >> 2) * 17, 8, 8); for (let i = 0; i < 4; i++) F('#2878e8', 8 + i * 24, 78, 8, 8); return; }
  if (at === 'setup' && ['none', 'text'].includes(w.ph)) { F('#0000aa', 0, 0, 128, 96); F('#ffffff', 4, 5, 26, 2); for (let i = 0; i < 5; i++) F('#cccccc', 8, 16 + i * 6, 60 + (i * 23) % 40, 2); F('#ffff55', 24, 66, 8 + w.dk * 8, 5); F('#aaaaaa', 0, 91, 128, 5); return; }
  if (at === 'setup') { for (let i = 0; i < 12; i++) F(`rgb(0,0,${255 - i * 15})`, 0, i * 8, 128, 8); F('#000000', 21, 25, 86, 44); F('#ffffff', 22, 26, 84, 42); F('#000080', 22, 26, 84, 5); for (let i = 0; i < 3; i++) F('#555555', 28, 36 + i * 5, 60, 2); F('#c0c0c0', 50, 56, 28, 7); return; }
  F('#000000', 0, 0, 128, 96); for (let i = 0; i < 4; i++) F('#c0c0c0', 4, 6 + i * 7, 70 - i * 17, 2);
}
load();
const api = { cards, marks, mesh, insert, box, ejected, restored, seen, snd, out, boots: () => !!S.w31 && S.w31.fd === '1', start: startA, keys, chips, key, mini, resume, toWin, toDos, dosCmd, installed: () => !!S.w31 && S.w31.inst, ready };
if (location.hash === '#dev') api.dbg = () => P;
return api;
})();
