window.W31G = (() => {
const G = window.__G, A = window.W31A;
if (!G || !A) return undefined;
const { LZ } = G;
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const art = new Image(); art.src = A.game;
const CELL = 96;

document.head.insertAdjacentHTML('beforeend', `<style id="w31-games-css">
#scr .w3 .g3w>.c{padding:8px}
#scr .w3 .g3h{display:flex;align-items:center;gap:10px;height:48px;margin-bottom:6px}
#scr .w3 .g3h>span{white-space:nowrap}
#scr .w3 .g3f{display:flex;align-items:center;gap:10px;height:32px;margin-top:8px}
#scr .w3 .g3f>span{flex:1}
#scr .w3 .g3p{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:3}
#scr .w3 .g3p[hidden]{display:none}
#scr .w3 .g3p>div{background:#FFFFFF;border:1px solid #000000;box-shadow:0 0 0 3px #C0C0C0,0 0 0 4px #000000;padding:14px 20px;text-align:center;max-width:540px}
#scr .w3 .g3p p{margin:0 0 10px}
#scr .w3 .g3p p:last-of-type{margin-bottom:14px}
#scr .w3 .g3v{display:flex;align-items:center;gap:24px}
#scr .w3 .g3l{text-align:left;margin-bottom:12px}
#scr .w3 .g3l>div{display:flex;gap:12px;padding:3px 0}
#scr .w3 .g3l>div>span:first-child{flex:none;width:64px;color:#000080}
#scr .w3 .g3l em{display:inline-block;border:1px solid #000000;background:#FFFFFF;font-style:normal;line-height:18px;padding:0 2px;margin-right:2px}
#scr .w3 .g3l em.r{color:#CC0000}
#scr .w3 .g3p strong{display:block;font:inherit;font-size:32px;line-height:36px;margin-bottom:8px}
#scr .w3 .g3q{flex:1;text-align:center;font-size:32px;line-height:40px;background:#000000;color:#55FF55;height:44px;padding-top:2px}
#scr .w3 .g3q.ok{background:#55FF55;color:#000000}
#scr .w3 .g3t{width:112px}
#scr .w3 .g3t i{display:block;height:10px;border:1px solid #000000;background:linear-gradient(#000080,#000080) 0 0/100% 100% no-repeat}
#scr .w3 .g3a{position:relative;width:604px;height:302px;background:#F4F1E6;border:1px solid #000000}
#scr .w3 .g3r{position:absolute;left:32px;top:12px;width:540px;height:252px;border:8px solid #8A4A1C;box-shadow:0 0 0 1px #000000,inset 0 0 0 1px #000000;background:#E8D8B0}
#scr .w3 .g3r>b{position:absolute;left:0;right:0;top:62px;height:10px;background:#8A4A1C;border:solid #000000;border-width:1px 0}
#scr .w3 .g3r>u{position:absolute;top:0;bottom:0;width:6px;background:#B88A48;border:solid #000000;border-width:0 1px}
#scr .w3 .g3b{position:absolute;width:96px;height:38px;left:0;top:0;background-repeat:no-repeat;transition:transform .07s linear;cursor:pointer;touch-action:none}
#scr .w3 .g3n{position:absolute;top:272px;width:40px;text-align:center;font-size:16px;line-height:24px}
#scr .w3 .g3s{position:relative;width:602px;height:322px;border:1px solid #000000;touch-action:none;overflow:hidden}
#scr .w3 .g3s canvas{display:block;width:600px;height:320px}
#scr .w3 .g3d{width:48px;height:48px;border:1px solid #808080;background:#C0C0C0;box-shadow:inset 1px 1px #808080,inset -1px -1px #FFFFFF;display:flex;align-items:center;justify-content:center;font-size:32px;line-height:32px;color:#808080}
#scr .w3 .g3d canvas{width:46px;height:46px}
#scr .w3 .g3d.on{background:#FFFF99}
#scr .w3 .g3d.now{box-shadow:0 0 0 2px #000080}
#scr .w3 .g3{position:relative}
#scr .w3 .g3y{position:absolute;left:0;top:0;width:96px;height:96px;pointer-events:none;z-index:4}
#scr .w3 .g3y[hidden],#scr .w3 .g3z[hidden]{display:none}
#scr .w3 .g3z{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:5}
#scr .w3 .g3d .g3c{box-sizing:border-box;width:36px;height:46px;border:1px solid #000000;border-radius:3px!important;background:#FFFFFF;color:#000000;text-align:center;font-size:24px;line-height:21px}
#scr .w3 .g3d .g3c.r{color:#CC0000}
@media (prefers-reduced-motion:reduce){#scr .w3 .g3b{transition:none}}
</style>`);

const btn = (k, t, def) => `<button class="bt${def ? ' def' : ''}" type="button" data-g3="${k}">${t}</button>`;
function panel(host, html, g, T) {
  const e = host.querySelector('.g3p'), c = T && window.PEN && PEN.preview(g, T, 112, 176); e.hidden = !html;
  e.innerHTML = html ? c ? `<div class="g3v"><div>${html}</div></div>` : `<div>${html}</div>` : ''; if (c) e.firstChild.prepend(c);
}
const grant = (g, v) => window.PL && PL._aw ? PL._aw.grant(g, v) : null;
function loop(ctx, f) {
  let last = performance.now();
  const run = now => { if (!ctx.alive()) return; const dt = Math.min(100, now - last); last = now; f(dt, ctx.on()); requestAnimationFrame(run); };
  requestAnimationFrame(run);
}
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

function abacus(ctx) {
  const RODS = 5, TIME = 30000, STEP = 104, BW = 96, BH = 38, GAP = 24, DECK = 72;
  const root = ctx.root, w = ctx.st(), val = Array(RODS).fill(0);
  let phase = 'idle', left = TIME, score = 0, ans = null, lock = 0, best = w.cb || 0;
  root.innerHTML = `<div class="g3h"><span class="g3t"><span></span><i></i></span><div class="g3q" aria-live="polite"></div><span class="g3k"></span></div><div class="g3a"><div class="g3r"><b></b></div><div class="g3p"></div></div><div class="g3f"><span>${LZ('上珠一顆是 5，下珠一顆是 1，靠近橫樑才算數。', 'Upper bead = 5, lower bead = 1. Beads count when they touch the beam.')}</span>${btn('zero', LZ('歸零', 'Clear'))}<button class="bt" type="button" data-w="x">${LZ('關閉', 'Close')}</button></div>`;
  const $ = q => root.querySelector(q), rail = $('.g3r'), beads = [], nums = [];
  const sheet = document.createElement('canvas'); sheet.width = BW * 2; sheet.height = BH * 2;
  const paint = () => { const x = sheet.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(art, 0, CELL * 3 + 15, CELL, 66, 0, 0, BW * 2, BH * 2); const u = `url(${sheet.toDataURL()})`; beads.flat().forEach(e => { e.style.backgroundImage = u; e.style.backgroundSize = `${BW}px ${BH}px`; }); };
  for (let r = 0; r < RODS; r++) {
    const x = 4 + r * STEP, rod = document.createElement('u'); rod.style.left = x + BW / 2 - 3 + 'px'; rail.prepend(rod); beads[r] = [];
    for (let i = 0; i < 5; i++) { const e = document.createElement('div'); e.className = 'g3b'; e.style.left = x + 'px'; e.dataset.r = r; e.dataset.i = i; rail.append(e); beads[r].push(e); }
    const n = document.createElement('div'); n.className = 'g3n'; n.style.left = 32 + 8 + x + BW / 2 - 20 + 'px'; $('.g3a').append(n); nums.push(n);
  }
  const read = () => val.reduce((a, d) => a * 10 + d, 0);
  function draw() {
    val.forEach((d, r) => {
      const up = d >= 5, low = d % 5; nums[r].textContent = d;
      beads[r][0].style.transform = `translateY(${up ? GAP : 0}px)`;
      for (let i = 0; i < 4; i++) beads[r][i + 1].style.transform = `translateY(${DECK + i * BH + (i < low ? 0 : GAP)}px)`;
    });
  }
  function hud() {
    $('.g3t span').textContent = LZ('剩 ', 'Time ') + Math.ceil(left / 1000) + LZ(' 秒', ' s'); $('.g3t i').style.backgroundSize = left / TIME * 100 + '% 100%';
    $('.g3k').textContent = LZ(`答對 ${score} 題`, `Correct ${score}`);
  }
  function ask() {
    const old = $('.g3q').textContent; let t;
    do {
      const mul = score >= 8 && Math.random() < .35, hi = score < 3 ? 9 : score < 7 ? 99 : 999, lo = score < 3 ? 1 : score < 7 ? 11 : 101;
      let a = rnd(lo, hi), b = rnd(lo, score < 10 ? Math.min(hi, 99) : hi);
      if (mul) { a = rnd(12, 99); b = rnd(2, 9); ans = a * b; t = `${a} × ${b}`; }
      else if (Math.random() < .4 && a !== b) { if (a < b) [a, b] = [b, a]; ans = a - b; t = `${a} − ${b}`; }
      else { ans = a + b; t = `${a} + ${b}`; }
      t += ' = ?';
    } while (t === old || ans === read());
    $('.g3q').textContent = t;
  }
  const zero = () => { val.fill(0); draw(); };
  function begin() { phase = 'run'; left = TIME; score = 0; lock = 0; zero(); panel(root, ''); ask(); hud(); }
  function end() {
    phase = 'end'; left = 0; hud(); const top = score > best; if (top) { best = w.cb = score; ctx.save(); }
    $('.g3q').classList.remove('ok'); ctx.snd(score ? 'w3right' : 'w3miss');
    panel(root, `<strong>${LZ(`答對 ${score} 題`, `${score} correct`)}</strong><p>${top ? LZ('新紀錄！', 'New record!') : LZ(`最佳紀錄：${best} 題`, `Best: ${best}`)}</p>${btn('go', LZ('再玩一次', 'Play Again'), 1)}`, 'calc', grant('calc', score));
  }
  function tap(e) {
    const b = e.target.closest('.g3b'); if (!b || phase === 'end' || lock > 0) return; e.preventDefault();
    const r = +b.dataset.r, i = +b.dataset.i, d = val[r], up = d >= 5, low = d % 5, nl = i ? low >= i ? i - 1 : i : low;
    val[r] = (i ? up : !up) * 5 + nl; ctx.snd('w3bead'); draw();
    if (phase === 'run' && read() === ans) { score++; lock = 260; hud(); $('.g3q').textContent = $('.g3q').textContent.replace('?', ans); $('.g3q').classList.add('ok'); ctx.snd('w3right'); }
  }
  rail.addEventListener('pointerdown', tap);
  root.addEventListener('click', e => { const b = e.target.closest('[data-g3]'); if (!b) return; if (b.dataset.g3 === 'go') begin(); else if (phase !== 'end' && lock <= 0) { zero(); ctx.snd('w3bead'); } });
  $('.g3q').textContent = LZ('小算盤', 'Abacus');
  panel(root, `<p>${LZ('撥算珠，排出答案。', 'Move the beads to show the answer.')}<br>${LZ('答對會自動換下一題，看 30 秒能答對幾題。', 'The next question comes up as soon as you are right. You have 30 seconds.')}</p>${btn('go', LZ('開始', 'Start'), 1)}`);
  if (art.complete) paint(); else art.addEventListener('load', paint);
  draw(); hud();
  loop(ctx, (dt, on) => {
    if (phase !== 'run' || !on) return;
    left -= dt; if (lock > 0 && (lock -= dt) <= 0) { $('.g3q').classList.remove('ok'); zero(); ask(); }
    if (left <= 0) end(); else hud();
  });
  return { key(k) { if (k === 'Enter' && phase !== 'run') { begin(); return true; } return false; }, dbg: () => ({ phase, left, score, ans, val }) };
}

const SUITS = [['♣', LZ('梅花', 'Club'), 0], ['♦', LZ('方塊', 'Diamond'), 1], ['♥', LZ('紅心', 'Heart'), 1], ['♠', LZ('黑桃', 'Spade'), 0]];
const RANK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const DIR = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
function snake(ctx) {
  const W = 30, H = 16, C = 20, root = ctx.root;
  const PACE = [165, 145, 128, 112], CROWD = [4, 6, 8, 10], GROW = [2, 2, 3, 3];
  let s = 0, n = 1, body = [], dir = [1, 0], queue = [], cards = [], grow = 0, phase = 'ready', acc = 0, t = 0, fx = null, fall = [], prize = null;
  root.innerHTML = `<div class="g3h">${SUITS.map((q, i) => `<div class="g3d" data-d="${i}">${q[0]}</div>`).join('')}</div><div class="g3s"><canvas width="1200" height="640"></canvas><div class="g3p"></div></div><div class="g3f"><span>${LZ('方向鍵或滑動轉彎。P 鍵暫停。', 'Arrow keys or swipe to turn. P pauses.')}</span><button class="bt" type="button" data-w="x">${LZ('關閉', 'Close')}</button></div>`;
  const $ = q => root.querySelector(q), cv = $('canvas'), x = cv.getContext('2d'), host = $('.g3s'), fly = document.createElement('div');
  fly.className = 'g3y'; fly.hidden = true; root.append(fly);
  const sky = document.createElement('canvas'), z = sky.getContext('2d'); sky.className = 'g3z'; sky.hidden = true; root.append(sky);
  const inCard = (c, a, b) => a >= c.x && a < c.x + 2 && b >= c.y && b < c.y + 2;
  const isNext = c => c.s === s && c.r === n;
  function free(m, far) {
    for (let k = 0; k < 240; k++) {
      const a = rnd(1, W - 3), b = rnd(1, H - 3), q = { x: a, y: b };
      if (Math.abs(a - body[0][0]) + Math.abs(b - body[0][1]) < far) continue;
      if (cards.some(c => Math.abs(c.x - a) < 2 + m && Math.abs(c.y - b) < 2 + m) || body.some(([p, r]) => inCard(q, p, r))) continue;
      return q;
    }
    return null;
  }
  function deal() {
    if (!cards.some(isNext)) {
      let q = free(1, 6); while (!q) { if (cards.length) cards.pop(); q = free(0, cards.length ? 5 : 2); if (!q && !cards.length) break; }
      if (q) cards.push({ ...q, s, r: n });
    }
    const pool = []; for (let i = s; i < 4; i++) for (let r = i === s ? n + 1 : 1; r <= 13; r++) if (!cards.some(c => c.s === i && c.r === r)) pool.push([i, r]);
    while (cards.length < CROWD[s] + 1 && pool.length) { const [i, r] = pool.splice(rnd(0, pool.length - 1), 1)[0], q = free(1, 6); if (!q) break; cards.push({ ...q, s: i, r }); }
  }
  function portrait(i) { const c = document.createElement('canvas'); c.width = c.height = CELL; c.getContext('2d').drawImage(art, i * CELL, CELL * 2, CELL, CELL, 0, 0, CELL, CELL); return c; }
  function hud() {
    root.querySelectorAll('.g3d').forEach((e, i) => {
      const q = SUITS[i], fly = fx && fx.s === i, top = fly ? 13 : i === s ? n - 1 : 0, on = i < s && !fly, k = on ? 'd' : String(top); e.classList.toggle('now', i === s);
      if (e.dataset.k === k) return; e.dataset.k = k; e.classList.toggle('on', on);
      if (on) e.replaceChildren(portrait(i)); else e.innerHTML = top ? `<div class="g3c${q[2] ? ' r' : ''}">${RANK[top]}<br>${q[0]}</div>` : q[0];
    });
  }
  function fresh() { s = 0; prize = null; n = 1; body = [[6, 8], [5, 8], [4, 8]]; dir = [1, 0]; queue = []; grow = 0; acc = 0; fx = null; fly.hidden = true; sky.hidden = true; cards = []; deal(); hud(); }
  function teach() {
    phase = 'ready'; const row = (a, b) => `<div><span>${a}</span><span>${b}</span></div>`, mini = (a, i) => `<em class="${SUITS[i][2] ? 'r' : ''}">${a}${SUITS[i][0]}</em>`;
    panel(root, `<div class="g3l">${row(LZ('目標', 'Goal'), LZ('養大四條蛇，讓牠們都變成龍。', 'Raise four snakes and turn them all into dragons.'))}${row(LZ('吃牌', 'Eat'), `${mini('A', 0)}${mini('2', 0)}${mini('3', 0)} … ${mini('K', 0)} ${LZ('由小到大吃同花色，吃到的會放左上角。', 'Same suit, low to high. Eaten cards go to the top left.')}`)}${row(LZ('變龍', 'Dragon'), LZ('吃到 K 就變成龍，下一條蛇直接接著跑。', 'Eat the K to become a dragon. The next snake carries on at once.'))}${row(LZ('順序', 'Order'), `♣ → ♦ → ♥ → ♠ ${LZ('越後面越快、越長、牌越多。', 'Each one is faster, longer and more crowded.')}`)}${row(LZ('吃錯', 'Wrong'), LZ('退一張，前一張要再吃一次。', 'Back one card. Eat the previous card again.'))}${row(LZ('撞到', 'Crash'), LZ('撞到牆或自己，遊戲結束。', 'Hit a wall or yourself and the game is over.'))}${row(LZ('操作', 'Controls'), LZ('方向鍵，或在畫面上滑動。', 'Arrow keys, or swipe on the screen.'))}</div>${btn('go', LZ('開始', 'Start'), 1)}`);
  }
  function over() {
    phase = 'over'; const q = SUITS[s];
    panel(root, `<strong>${LZ('遊戲結束', 'Game Over')}</strong><p>${LZ(`完成 ${s} 條龍，${q[1]}蛇吃到 ${n > 1 ? RANK[n - 1] : '0 張'}。`, `Dragons: ${s}. ${q[1]} Snake reached ${n > 1 ? RANK[n - 1] : 'no cards'}.`)}</p>${btn('go', LZ('再玩一次', 'Play Again'), 1)}`, 'sol', prize);
  }
  function go() { if (phase === 'win' || phase === 'over') { fresh(); phase = 'ready'; } if (phase === 'ready' || phase === 'pause') { phase = 'run'; panel(root, ''); } }
  function pause() { if (phase !== 'run') return; phase = 'pause'; panel(root, `<strong>${LZ('暫停', 'Paused')}</strong>${btn('go', LZ('繼續', 'Continue'), 1)}`); }
  function turn(d) {
    if (!d) return; if (phase === 'ready') { if (d[0] === -1) return; go(); } if (phase !== 'run' || queue.length > 1) return;
    const l = queue[queue.length - 1] || dir; if (l[0] === d[0] || l[1] === d[1]) return; queue.push(d);
  }
  function crash() { phase = 'dead'; t = 0; ctx.snd('w3miss'); }
  function step() {
    if (queue.length) dir = queue.shift();
    const a = body[0][0] + dir[0], b = body[0][1] + dir[1], tail = grow > 0 ? body.length : body.length - 1;
    if (a < 0 || b < 0 || a >= W || b >= H || body.slice(0, tail).some(([p, q]) => p === a && q === b)) return crash();
    body.unshift([a, b]); if (grow > 0) grow--; else body.pop();
    const i = cards.findIndex(c => inCard(c, a, b)); if (i < 0) return;
    const c = cards.splice(i, 1)[0];
    if (c.s === s && c.r === n) {
      n++; grow += GROW[s];
      if (n > 13) {
        fx = { s, t: 0, x: a * C + C / 2, y: b * C + C / 2, old: body.slice(3) }; fly.replaceChildren(portrait(s)); fly.hidden = false; s++; n = 1; grow = 0; prize = grant('sol', s) || prize; body.length = Math.min(3, body.length); ctx.snd('w3dragon');
        if (s > 3) { phase = 'last'; cards = []; hud(); return; }
        cards = [];
      } else ctx.snd('w3eat');
    } else { n = Math.max(1, n - 1); grow = 0; body.length = Math.max(3, body.length - 2); ctx.snd('w3miss'); }
    deal(); hud();
  }
  function card(c) {
    const X = c.x * C + 2, Y = c.y * C + 1; x.fillStyle = '#000000'; x.beginPath(); x.roundRect(X, Y, 36, 38, 4); x.fill(); x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(X + 1, Y + 1, 34, 36, 3); x.fill();
    x.fillStyle = SUITS[c.s][2] ? '#CC0000' : '#000000'; x.textAlign = 'center'; x.font = '24px W31U,monospace'; x.fillText(RANK[c.r], X + 18, Y + 18); x.fillText(SUITS[c.s][0], X + 18, Y + 36);
  }
  function draw() {
    x.setTransform(2, 0, 0, 2, 0, 0); x.imageSmoothingEnabled = true;
    x.fillStyle = '#A6D9A0'; x.fillRect(0, 0, W * C, H * C);
    if (phase === 'win') { fall.forEach(card); roam(); return; }
    cards.forEach(card);
    if (phase === 'dead' && Math.floor(t / 110) % 2) return;
    const k = fx ? Math.min(1, fx.t / 1500) : 0;
    if (fx) for (let i = Math.ceil(fx.old.length * (1 - k * 1.8)) - 1; i >= 0; i--) { const [a, b] = fx.old[i]; x.drawImage(art, fx.s * CELL, CELL, CELL, CELL, a * C - 1, b * C - 1, 22, 22); }
    if (phase !== 'last') for (let i = body.length - 1; i > 0; i--) { const [a, b] = body[i], z = i === body.length - 1 ? 14 : 22; x.drawImage(art, s * CELL, CELL, CELL, CELL, a * C + C / 2 - z / 2, b * C + C / 2 - z / 2, z, z); }
    if (phase !== 'last') { const [a, b] = body[0]; x.save(); x.translate(a * C + C / 2, b * C + C / 2); x.rotate(Math.atan2(dir[1], dir[0])); if (dir[0] < 0) x.scale(1, -1); x.drawImage(art, s * CELL, 0, CELL, CELL, -17, -21, 42, 42); x.restore(); }
    if (fx) { const e = k * k * (3 - 2 * k), z = k < .5 ? 40 + 200 * k : 140 - 184 * (k - .5), X = fx.x + 1, Y = fx.y + 55; fly.style.transform = `translate(${X + (24 + fx.s * 58 - X) * e - 48}px,${Y + (24 - Y) * e - 48}px) scale(${z / 96})`; }
  }
  const heads = [], WAY = [[.00052, .00081, 4.2, 5.2], [.00061, .00047, 2.6, .9], [.00045, .0007, .6, 2.4], [.00057, .00092, 5.6, 3.7]];
  function path(i, u) {
    const [a, b, p, q] = WAY[i], w = root.clientWidth / 2, h = root.clientHeight / 2, k = Math.max(0, Math.min(1, u / 2200)), e = k * k * (3 - 2 * k), X = 24 + i * 58, Y = 24;
    return [X + (w + (w - 54) * Math.sin(u * a + p) - X) * e, Y + (h + (h - 66) * Math.sin(u * b + q) + 9 * Math.sin(u * .0042 + i) - Y) * e];
  }
  function roam() {
    const w = root.clientWidth * 2, h = root.clientHeight * 2, now = still() ? 9000 : t; if (sky.width !== w || sky.height !== h) { sky.width = w; sky.height = h; }
    z.setTransform(2, 0, 0, 2, 0, 0); z.clearRect(0, 0, w, h); z.imageSmoothingEnabled = true;
    for (let i = 0; i < 4; i++) {
      const u = now - i * 450; if (u <= 0) continue;
      const [hx, hy] = path(i, u), seg = []; let px = hx, py = hy, far = 0;
      for (let v = u - 12; v > 0 && seg.length < 26; v -= 12) { const [a, b] = path(i, v); far += Math.hypot(a - px, b - py); px = a; py = b; if (far >= 9) { seg.push([a, b]); far = 0; } }
      for (let j = seg.length - 1; j >= 0; j--) { const d = 32 - j * .9; z.drawImage(art, i * CELL, CELL, CELL, CELL, seg[j][0] - d / 2, seg[j][1] - d / 2, d, d); }
      const [bx, by] = path(i, u - 60), vx = hx - bx, vy = hy - by; z.save(); z.translate(hx, hy); if (vx < 0) z.scale(-1, 1); z.rotate(Math.max(-.8, Math.min(.8, Math.atan2(vy, Math.abs(vx))))); z.drawImage(heads[i] || (heads[i] = portrait(i)), -34, -48, 88, 88); z.restore();
    }
  }
  function win() {
    phase = 'win'; made = 0; sky.hidden = false; t = 0; fall = [];
    panel(root, `<strong>${LZ('四條龍到齊！', 'All four dragons!')}</strong><p>${LZ('梅花龍、方塊龍、紅心龍、黑桃龍都完成了。', 'Club, Diamond, Heart and Spade are complete.')}</p>${btn('go', LZ('再玩一次', 'Play Again'), 1)}`, 'sol', prize);
  }
  let made = 0;
  function cascade(dt) {
    if (still()) return; t += dt; const q = dt / 16;
    if (t / 350 > made && made < 52) { fall.push({ s: made % 4, r: 13 - (made >> 2), x: (made % 4) * 2.9 + .2, y: 0, vx: (Math.random() < .3 ? -1 : 1) * (.06 + Math.random() * .16), vy: 0 }); made++; }
    fall.forEach(c => { c.vy += .03 * q; c.x += c.vx * q; c.y += c.vy * q; if (c.y > H - 2) { c.y = H - 2; c.vy *= -.82; } }); fall = fall.filter(c => c.x > -2 && c.x < W);
  }
  let hold = null;
  host.addEventListener('pointerdown', e => { if (!e.target.closest('button')) hold = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  host.addEventListener('pointermove', e => {
    if (!hold || hold.id !== e.pointerId) return; const a = e.clientX - hold.x, b = e.clientY - hold.y; if (Math.max(Math.abs(a), Math.abs(b)) < 16) return;
    turn(Math.abs(a) > Math.abs(b) ? [Math.sign(a), 0] : [0, Math.sign(b)]); hold.x = e.clientX; hold.y = e.clientY;
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => host.addEventListener(k, () => { hold = null; }));
  root.addEventListener('click', e => { if (e.target.closest('[data-g3="go"]')) go(); });
  const init = () => { fresh(); teach(); }; if (art.complete) init(); else { body = [[6, 8]]; art.addEventListener('load', init); }
  loop(ctx, (dt, on) => {
    if (!on) { pause(); return; }
    if (phase === 'run') { acc += dt; const ms = PACE[s] - n * 2.4; while (acc >= ms && phase === 'run') { acc -= ms; step(); } }
    else if (phase === 'dead') { t += dt; if (t > 900) over(); }
    else if (phase === 'win') cascade(dt);
    if (fx && phase !== 'pause' && (fx.t += dt) > 1500) { fx = null; fly.hidden = true; hud(); if (phase === 'last') win(); }
    draw();
  });
  return {
    key(k) {
      const d = DIR[k] || DIR[k.toLowerCase()]; if (d) { turn(d); return true; }
      if (k === 'Enter') { go(); return true; } if (k === ' ' || k.toLowerCase() === 'p') { if (phase === 'run') pause(); else if (phase === 'pause') go(); return true; } return false;
    },
    dbg: () => ({ s, n, phase, body, cards, dir, W, H, len: body.length, end(k = 4) { s = k; prize = grant('sol', k) || prize; fx = null; if (k < 4) return over(); fly.hidden = true; hud(); win(); } })
  };
}
return { calc: abacus, sol: snake };
})();
