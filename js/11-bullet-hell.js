'use strict';
// Part of MOHAMED REDA // PORTFOLIO.EXE. Files share one global scope and are
// loaded in order by index.html. See README.md > Project structure.

/* =======================================================================
   9. BULLET-HELL ENGINE (box, SOULs, patterns)
   ======================================================================= */
let AW = 560;
const AH = 220;
const HR = 6;          // heart hitbox radius
const SHIELD_R = 24;   // green-soul block distance
const GRACE = 34;      // frames before a pattern starts spawning
const A = {
  box: { x: 280, y: 110, w: 552, h: 212 }, target: { x: 280, y: 110, w: 200, h: 140 },
  soul: 'red', heart: { x: 280, y: 110, vx: 0, vy: 0, onGround: false, invuln: 0 },
  shieldDir: 'up', bullets: [], fx: [], frame: 0, pattern: null, state: {}, endT: -1,
  shake: 0, flash: 0, shatterT: 0, shards: []
};

function resizeArena() {
  const r = dodgeCanvas.getBoundingClientRect();
  if (r.width > 0 && r.height > 0) AW = clamp(Math.round(AH * r.width / r.height), 300, 900);
  dodgeCanvas.width = AW;
  dodgeCanvas.height = AH;
}
const fullBox = () => ({ x: AW / 2, y: AH / 2, w: AW - 4, h: AH - 4 });
function edges(bx) { return { L: bx.x - bx.w / 2, R: bx.x + bx.w / 2, T: bx.y - bx.h / 2, Bt: bx.y + bx.h / 2, cx: bx.x, cy: bx.y, w: bx.w, h: bx.h }; }
const box = () => edges(A.target);
function setBoxTarget(w, h) { A.target.w = Math.min(w, AW - 16); A.target.h = Math.min(h, AH - 16); A.target.x = AW / 2; A.target.y = AH / 2; }
const ev = (f, n) => f % Math.max(4, Math.round(n)) === 0;

function addB(o) {
  const b = Object.assign({ x: 0, y: 0, vx: 0, vy: 0, r: 8, shape: 'circle', warn: 0, life: 900 }, o);
  A.bullets.push(b);
  return b;
}
function fx(x, y, color, n = 6, sp = 2, life = 24) {
  for (let i = 0; i < n; i++) A.fx.push({ x, y, vx: rand(-sp, sp), vy: rand(-sp, sp), life: rand(life * 0.6, life), max: life, color, size: rand(2, 3.5) });
}
function fxText(x, y, text, color) { A.fx.push({ x, y, vx: 0, vy: -0.6, life: 50, max: 50, color, text }); }

// ---- shared spawners used by several patterns ----
const DIRANG = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
function spawnArrow(from, sp, yellow) {
  const S = A.state;
  const startDist = (from === 'left' || from === 'right') ? Math.min(AW / 2 + 10, 280) : AH / 2 + 14;
  const arrive = A.frame + (startDist - SHIELD_R) / sp + (yellow ? 18 : 0);
  if (S.lastArrive && arrive < S.lastArrive + 15) return false;
  S.lastArrive = arrive;
  addB({ kind: 'arrow', shape: 'none', noclip: true, from, yellow, sp, dist: startDist, ang: DIRANG[from], spin: 0, life: 9999, update: arrowUpdate });
  return true;
}
function arrowUpdate(b) {
  const cx = A.box.x, cy = A.box.y;
  if (b.spin > 0) { b.spin--; b.ang += Math.PI / 16; }
  else {
    b.dist -= b.sp;
    if (b.yellow && !b.flipped && b.dist < 66) { b.flipped = true; b.spin = 16; b.from = OPP[b.from]; }
  }
  b.x = cx + Math.cos(b.ang) * b.dist;
  b.y = cy + Math.sin(b.ang) * b.dist;
  if (b.spin > 0) return;
  if (b.dist <= SHIELD_R && A.shieldDir === b.from) {
    b.life = 0; SFX.block(); fx(b.x, b.y, '#00e5ff', 8, 2.5);
    battle.tp = Math.min(100, battle.tp + 2); updateBattleBars();
  } else if (b.dist <= 8) { b.life = 0; hurtHeart(); }
}
function spawnLaser(vertical, pos, d) {
  const B = box();
  SFX.warn();
  return addB({
    kind: 'laser', shape: 'rect', vert: vertical,
    x: vertical ? pos : B.cx, y: vertical ? B.cy : pos,
    w: vertical ? 18 : B.w + 40, h: vertical ? B.h + 40 : 18,
    warn: Math.round(46 - 12 * d), active: 18, life: 9999,
    update(b) {
      if (b.warn > 0) return;
      if (!b.fired) { b.fired = true; SFX.laser(); A.shake = 5; }
      b.active--;
      if (b.active <= 0) b.life = 0;
    }
  });
}
function spawnRing(d) {
  const B = box();
  addB({
    kind: 'ring', shape: 'custom', x: B.cx, y: B.cy, cx: B.cx, cy: B.cy, rad: Math.max(B.w, B.h) * 0.75,
    gap: rand(0, TAU), gw: 1.0 - 0.22 * d, rot: d > 0.45 ? rand(-0.013, 0.013) : 0, speed: 1.2 + 0.8 * d, life: 9999,
    update(b) { b.rad -= b.speed; b.gap += b.rot; if (b.rad < 14) b.life = 0; },
    dist(b, hx, hy) {
      const dd = Math.hypot(hx - b.cx, hy - b.cy);
      const a = Math.atan2(hy - b.cy, hx - b.cx);
      if (Math.abs(angDiff(a, b.gap)) < b.gw / 2) return 99;
      return Math.abs(dd - b.rad) - 3;
    }
  });
}
function spawnAimedError(d) {
  const B = box();
  let x, y, tries = 0;
  do {
    const side = randi(0, 3);
    if (side === 0) { x = rand(B.L + 8, B.R - 8); y = B.T + 8; }
    else if (side === 1) { x = rand(B.L + 8, B.R - 8); y = B.Bt - 8; }
    else if (side === 2) { x = B.L + 8; y = rand(B.T + 8, B.Bt - 8); }
    else { x = B.R - 8; y = rand(B.T + 8, B.Bt - 8); }
    tries++;
  } while (Math.hypot(x - A.heart.x, y - A.heart.y) < 55 && tries < 8);
  addB({
    kind: 'err', x, y, r: 7, warn: 30, sp: 2.5 + 1.6 * d,
    update(b) {
      if (b.warn > 0) { b.tx = A.heart.x; b.ty = A.heart.y; return; }
      if (!b.launched) { b.launched = true; const a = Math.atan2(b.ty - b.y, b.tx - b.x); b.vx = Math.cos(a) * b.sp; b.vy = Math.sin(a) * b.sp; }
      b.x += b.vx; b.y += b.vy;
    }
  });
}
function spawnFloorThing(kind, d, minH = 16, maxH = 30) {
  const B = box();
  const h = rand(minH, maxH);
  const fromR = Math.random() < 0.5;
  addB({ kind, shape: 'rect', w: 12, h, x: fromR ? B.R + 10 : B.L - 10, y: B.Bt - h / 2 - 2, vx: (fromR ? -1 : 1) * (2.7 + d) });
}

// ---- attack patterns ----
const PATTERNS = {
  /* PIZZA OUJDA (red soul) */
  rain: { soul: 'red', box: [300, 150], dur: 380, taunt: 'PEPPERONI PRECIPITATION!',
    tick(f, d, k) {
      const B = box();
      if (ev(f, (15 - 6 * d) * k)) addB({ kind: 'pepperoni', x: rand(B.L + 8, B.R - 8), y: B.T - 12, vy: rand(1.5, 2.4) + d * 1.2, r: 8, ph: rand(0, TAU),
        update(b) { b.x += Math.sin(A.frame / 18 + b.ph) * 0.7; b.y += b.vy; } });
      if (ev(f, 70 * k)) addB({ kind: 'price', shape: 'rect', w: 36, h: 12, x: clamp(A.heart.x + rand(-20, 20), B.L + 18, B.R - 18), y: B.T - 12, vy: 3.4 + d, warn: 0 });
    } },
  tickets: { soul: 'red', box: [380, 150], dur: 420, taunt: 'ORDERS ARE PILING UP!',
    tick(f, d, k) {
      const B = box();
      if (ev(f, (60 - 16 * d) * k)) {
        const fromRight = d < 0.3 || Math.random() < 0.7;
        const gap = 50 - 10 * d;
        const gy = rand(B.T + gap / 2 + 6, B.Bt - gap / 2 - 6);
        const sp = (2.4 + 1.4 * d) * (fromRight ? -1 : 1);
        for (let y = B.T + 6; y < B.Bt; y += 16) {
          if (Math.abs(y - gy) < gap / 2) continue;
          addB({ kind: 'ticket', shape: 'rect', w: 28, h: 12, x: fromRight ? B.R + 20 : B.L - 20, y, vx: sp });
        }
      }
    } },
  spin: { soul: 'red', box: [210, 190], dur: 430, start: [0, 64], taunt: 'WATCH ME SPIN THE DOUGH!',
    init(S) { S.ang = rand(0, TAU); },
    tick(f, d, k, S) {
      const B = box();
      if (f === 1) {
        const arms = d > 0.5 ? 4 : 3;
        for (let a = 0; a < arms; a++) for (let i = 0; i < 6; i++) addB({ kind: 'pepperoni', r: 8, arm: a, ri: i, arms, warn: 56, life: 9999,
          update(b) { const ang = S.ang + b.arm * TAU / b.arms; const rr = 30 + b.ri * 22; b.x = B.cx + Math.cos(ang) * rr; b.y = B.cy + Math.sin(ang) * rr; } });
        addB({ kind: 'pizzaCore', x: B.cx, y: B.cy, r: 15, life: 9999, warn: 56 });
      }
      if (f > 56) S.ang += (0.016 + 0.014 * d) * (f < 250 ? 1 : -1);
      if (f > 80 && ev(f, (54 - 16 * d) * k)) {
        const cs = [[B.L + 6, B.T + 6], [B.R - 6, B.T + 6], [B.L + 6, B.Bt - 6], [B.R - 6, B.Bt - 6]];
        const c = pick(cs);
        const a = Math.atan2(A.heart.y - c[1], A.heart.x - c[0]);
        addB({ kind: 'price', shape: 'rect', w: 30, h: 10, x: c[0], y: c[1], vx: Math.cos(a) * 2.3, vy: Math.sin(a) * 2.3, warn: 20 });
      }
    } },
  rush: { soul: 'red', box: [400, 160], dur: 420, taunt: 'DRIVERS! PRENDRE!',
    tick(f, d, k) {
      const B = box();
      const lanes = 4, lh = B.h / lanes;
      if (ev(f, (64 - 18 * d) * k)) {
        const count = d > 0.5 && Math.random() < 0.5 ? 2 : 1;
        const used = new Set();
        for (let n = 0; n < count; n++) {
          let lane; do lane = randi(0, lanes - 1); while (used.has(lane));
          used.add(lane);
          const y = B.T + lh * (lane + 0.5);
          const dir = Math.random() < 0.5 ? 1 : -1;
          addB({ kind: 'scooter', shape: 'rect', w: 44, h: lh - 10, x: dir > 0 ? B.L - 40 : B.R + 40, y, dir, laneY: y, laneH: lh, warn: 42, life: 9999,
            update(b) { if (b.warn > 0) return; b.x += b.dir * (8.5 + 3 * d); if (b.x < B.L - 80 || b.x > B.R + 80) b.life = 0; } });
        }
        SFX.warn();
      }
      if (ev(f, (32 - 8 * d) * k)) addB({ kind: 'pepperoni', r: 7, x: rand(B.L + 8, B.R - 8), y: B.T - 10, vy: 1.6 + d });
    } },
  reload: { soul: 'red', box: [320, 160], dur: 460, taunt: 'FULL. PAGE. RELOAD!!!',
    tick(f, d, k, S) {
      if (f === 1 || f === 230) { A.flash = 14; SFX.glitch(); }
      PATTERNS.rain.tick(f, d, k * 1.5, S);
      PATTERNS.rush.tick(f, d, k * 1.35, S);
    } },

  /* ITISALAT */
  cables: { soul: 'blue', box: [400, 130], dur: 420, taunt: 'Please mind the fiber cables.',
    tick(f, d, k) {
      const B = box();
      if (ev(f, (54 - 14 * d) * k)) {
        const sp = 3 + 1.4 * d;
        if (d < 0.25 || Math.random() < 0.68) {
          const h = rand(18, 38 + 8 * d);
          addB({ kind: 'cable', shape: 'rect', w: 12, h, x: B.R + 10, y: B.Bt - h / 2 - 2, vx: -sp });
        } else {
          const h = B.h - 36;
          addB({ kind: 'cable', shape: 'rect', w: 12, h, top: true, x: B.R + 10, y: B.T + h / 2 + 2, vx: -sp });
        }
        if (d > 0.5 && Math.random() < 0.3) { const h = rand(16, 28); addB({ kind: 'cable', shape: 'rect', w: 12, h, x: B.L - 10, y: B.Bt - h / 2 - 2, vx: sp * 0.8 }); }
      }
    } },
  rings: { soul: 'red', box: [240, 180], dur: 440, taunt: 'Broadcasting on all frequencies.',
    tick(f, d, k) {
      const B = box();
      if (f === 1) addB({ kind: 'routerIcon', harmless: true, x: B.cx, y: B.cy, life: 9999 });
      if (ev(f, (80 - 22 * d) * k)) spawnRing(d);
    } },
  lasers: { soul: 'red', box: [380, 170], dur: 420, taunt: 'Dispatching technicians to your coordinates.',
    tick(f, d, k) {
      const B = box();
      if (ev(f, (48 - 14 * d) * k)) {
        const vertical = Math.random() < 0.5;
        const aim = Math.random() < 0.6;
        if (vertical) spawnLaser(true, aim ? clamp(A.heart.x + rand(-16, 16), B.L + 10, B.R - 10) : rand(B.L + 10, B.R - 10), d);
        else spawnLaser(false, aim ? clamp(A.heart.y + rand(-12, 12), B.T + 10, B.Bt - 10) : rand(B.T + 10, B.Bt - 10), d);
        if (d > 0.5 && Math.random() < 0.4) spawnLaser(!vertical, vertical ? rand(B.T + 10, B.Bt - 10) : rand(B.L + 10, B.R - 10), d);
      }
    } },
  throttle: { soul: 'blue', box: [400, 140], dur: 440, taunt: 'Your bandwidth is being throttled.',
    tick(f, d, k) {
      setBoxTarget(400 - Math.min(1, f / 300) * 210, 140);
      const B = box();
      if (ev(f, (26 - 8 * d) * k)) addB({ kind: 'phone', shape: 'rect', w: 12, h: 20, x: rand(B.L + 8, B.R - 8), y: B.T - 14, vy: 2.2 + 1.2 * d + rand(0, 1) });
      if (ev(f, (88 - 20 * d) * k)) spawnFloorThing('cable', d);
    } },
  overload: { soul: 'red', box: [300, 180], dur: 460, taunt: '5G. 6G. 7G. UNLIMITED G.',
    tick(f, d, k, S) {
      if (f === 1) A.flash = 10;
      PATTERNS.lasers.tick(f, d, k * 1.55, S);
      if (ev(f, (100 - 25 * d) * k)) spawnRing(d * 0.8);
    } },

  /* SYS // THIS PORTFOLIO */
  arrows: { soul: 'green', box: [80, 80], dur: 480, taunt: 'Code review! Block the bad commits!',
    tick(f, d, k) {
      if (ev(f, (42 - 15 * d) * k)) {
        const yellow = d > 0.3 && Math.random() < 0.22 + 0.25 * d;
        spawnArrow(pick(['up', 'down', 'left', 'right']), 1.9 + 1.5 * d + rand(0, 0.4), yellow);
      }
    } },
  tunnel: { soul: 'red', box: [420, 170], dur: 440, start: [-150, 0], taunt: 'Resolve this merge conflict. Carefully.',
    init(S) { S.ph = rand(0, TAU); },
    tick(f, d, k, S) {
      const B = box();
      if (ev(f, 12)) {
        const gap = 64 - 14 * d;
        const amp = B.h / 2 - gap / 2 - 8;
        const gy = B.cy + Math.sin(f * 0.021 * (1 + d * 0.5) + S.ph) * amp * Math.min(1, f / 90);
        const sp = 2.8 + 0.6 * d;
        const topH = gy - gap / 2 - B.T, botH = B.Bt - (gy + gap / 2);
        if (topH > 0) addB({ kind: 'conflict', label: '<<<', shape: 'rect', w: 34, h: topH, x: B.R + 18, y: B.T + topH / 2, vx: -sp });
        if (botH > 0) addB({ kind: 'conflict', label: '>>>', shape: 'rect', w: 34, h: botH, x: B.R + 18, y: B.Bt - botH / 2, vx: -sp });
      }
      if (d > 0.45 && ev(f, (90 - 20 * d) * k) && f > 60) addB({ kind: 'err', r: 6, x: B.R + 10, y: rand(B.T + 20, B.Bt - 20), vx: -(4 + d) });
    } },
  errors: { soul: 'red', box: [300, 170], dur: 420, taunt: 'Uncaught TypeError: you.',
    tick(f, d, k) {
      const B = box();
      if (ev(f, (30 - 10 * d) * k)) spawnAimedError(d);
      if (d > 0.25 && ev(f, (110 - 30 * d) * k)) {
        addB({ kind: 'warnbomb', x: rand(B.L + 30, B.R - 30), y: rand(B.T + 30, B.Bt - 30), r: 9, fuse: 64, life: 9999,
          update(b) {
            b.fuse--;
            if (b.fuse <= 0) {
              b.life = 0; SFX.pop(); fx(b.x, b.y, '#ffcc00', 10, 3);
              for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; addB({ kind: 'shard', x: b.x, y: b.y, r: 5, vx: Math.cos(a) * 2.4, vy: Math.sin(a) * 2.4 }); }
            }
          } });
      }
    } },
  stack: { soul: 'blue', box: [380, 150], dur: 440, taunt: 'Stack overflow incoming!',
    tick(f, d, k) {
      const B = box();
      if (ev(f, (34 - 10 * d) * k)) {
        const x = Math.random() < 0.4 ? clamp(A.heart.x, B.L + 14, B.R - 14) : rand(B.L + 14, B.R - 14);
        addB({ kind: 'block', shape: 'rect', w: 26, h: 20, x, y: B.T - 14, warn: 28, vy: 0, life: 9999,
          update(b) {
            if (b.warn > 0) return;
            b.vy = Math.min(b.vy + 0.5, 9); b.y += b.vy;
            if (b.y > B.Bt - 12) { b.life = 0; fx(b.x, B.Bt - 6, '#c084fc', 6, 2); }
          } });
      }
      if (ev(f, (82 - 20 * d) * k)) spawnFloorThing('brace', d, 14, 26);
    } },
  undefined: { soul: 'red', box: [320, 180], dur: 500, taunt: 'Let\'s see you handle... undefined.',
    tick(f, d, k, S) {
      setBoxTarget(320 + Math.sin(f / 50) * 60, 180 - Math.abs(Math.sin(f / 70)) * 50);
      if (f % 120 === 1) { A.flash = 8; SFX.glitch(); }
      PATTERNS.lasers.tick(f, d, k * 1.7, S);
      if (ev(f, (44 - 12 * d) * k)) spawnAimedError(d);
    } }
};

function diff() {
  const b = battle.boss;
  let d = (1 - battle.bossHp / b.maxHp) * 0.75 + Math.min(battle.turn, 6) * 0.045;
  if (battle.refused) d = 1;
  d *= 1 - 0.15 * ease();
  return clamp(d, 0, 1);
}
const spawnK = () => 1 + 0.22 * ease();

function pickPattern() {
  const b = battle.boss;
  if (battle.refused) return b.final;
  const low = battle.bossHp / b.maxHp <= 0.35;
  if (low && battle.turn % 2 === 1) return b.final;
  return b.patterns[battle.patternIdx++ % b.patterns.length];
}

function enemyTurn(react) {
  const key = pickPattern();
  const pat = PATTERNS[key];
  if (!battle.soulsSeen.has(pat.soul)) {
    battle.soulsSeen.add(pat.soul);
    SFX.soul();
    say([SOUL_INTRO[pat.soul]], () => startDodge(key, react));
  } else startDodge(key, react);
}

function startDodge(key, react) {
  const pat = PATTERNS[key];
  battle.phase = 'DODGE';
  showBattleView('dodge');
  resizeArena();
  setActionButtonsEnabled(false);
  A.soul = pat.soul;
  A.bullets = []; A.fx = [];
  A.frame = 0; A.pattern = pat; A.state = {}; A.endT = -1; A.flash = 0; A.shake = 0;
  A.box = fullBox();
  setBoxTarget(pat.box[0], pat.box[1]);
  const B = box();
  const H = A.heart;
  H.x = B.cx + (pat.start ? pat.start[0] : 0);
  H.y = pat.soul === 'blue' ? B.Bt - HR - 4 : B.cy + (pat.start ? pat.start[1] : 0);
  H.x = clamp(H.x, B.L + 12, B.R - 12);
  H.vx = H.vy = 0; H.invuln = 0; H.onGround = pat.soul === 'blue';
  A.shieldDir = 'up';
  if (pat.init) pat.init(A.state);
  let line = react;
  if (!line && pat.taunt && !battle.tauntsSeen.has(key)) { line = pat.taunt; battle.tauntsSeen.add(key); }
  if (!line) line = pick(battle.boss.taunts);
  showBubble(line);
}

function hurtHeart() {
  const H = A.heart;
  if (H.invuln > 0 || battle.phase !== 'DODGE') return;
  const dmg = Math.max(1, battle.boss.dmg - ease());
  saveState.hp = Math.max(0, saveState.hp - dmg);
  H.invuln = 50;
  SFX.hit();
  A.shake = 7;
  fx(H.x, H.y, '#ff0000', 6, 2);
  updateBattleBars();
  const hb = $('player-hp-bar');
  hb.classList.remove('hurt'); void hb.offsetWidth; hb.classList.add('hurt');
  if (saveState.hp <= 0) gameOver();
}
function graze(b) {
  b.grazed = true;
  battle.tp = Math.min(100, battle.tp + 3);
  SFX.graze();
  fx(A.heart.x, A.heart.y, '#ffffff', 3, 1.5, 14);
  updateBattleBars();
}

function distTo(b, hx, hy) {
  if (b.shape === 'rect') {
    const dx = Math.max(Math.abs(hx - b.x) - b.w / 2, 0), dy = Math.max(Math.abs(hy - b.y) - b.h / 2, 0);
    return Math.hypot(dx, dy);
  }
  if (b.shape === 'custom') return b.dist(b, hx, hy);
  return Math.hypot(hx - b.x, hy - b.y) - b.r;
}

function stepDodge() {
  A.frame++;
  // box tween
  const tb = A.endT >= 0 ? fullBox() : A.target;
  ['x', 'y', 'w', 'h'].forEach((p) => { A.box[p] += (tb[p] - A.box[p]) * 0.2; });
  if (A.shake > 0) A.shake *= 0.85;
  if (A.flash > 0) A.flash--;
  if (battle.bubbleT > 0 && --battle.bubbleT === 0) hideBubble();

  const H = A.heart;
  const cb = edges(A.box);
  const m = HR + 3;
  let dx = 0, dy = 0;
  const L = keys['ArrowLeft'] || keys['KeyA'], R = keys['ArrowRight'] || keys['KeyD'];
  const U = keys['ArrowUp'] || keys['KeyW'], Dn = keys['ArrowDown'] || keys['KeyS'];
  if (L) dx -= 1; if (R) dx += 1; if (U) dy -= 1; if (Dn) dy += 1;

  if (A.soul === 'red') {
    if (dx && dy) { dx *= 0.707; dy *= 0.707; }
    const sp = keys['KeyX'] || keys['ShiftLeft'] || keys['ShiftRight'] ? 1.6 : 3.1;
    H.x += dx * sp; H.y += dy * sp;
  } else if (A.soul === 'blue') {
    H.x += dx * 2.9;
    if (U && H.onGround) { H.vy = -6.3; H.onGround = false; SFX.jump(); }
    if (!U && H.vy < -2.2) H.vy = -2.2;
    H.vy = Math.min(H.vy + 0.34, 7);
    H.y += H.vy;
    if (H.y >= cb.Bt - m) { H.y = cb.Bt - m; H.vy = 0; H.onGround = true; }
    if (H.y <= cb.T + m) { H.y = cb.T + m; if (H.vy < 0) H.vy = 0; }
  } else if (A.soul === 'green') {
    H.x = A.box.x; H.y = A.box.y;
    if (U) A.shieldDir = 'up'; else if (Dn) A.shieldDir = 'down'; else if (L) A.shieldDir = 'left'; else if (R) A.shieldDir = 'right';
  }
  if (A.soul !== 'green') { H.x = clamp(H.x, cb.L + m, cb.R - m); H.y = clamp(H.y, cb.T + m, cb.Bt - m); }
  if (H.invuln > 0) H.invuln--;

  if (A.endT >= 0) {
    A.endT++;
    A.bullets = [];
    if (A.endT > 16) endDodge();
    return;
  }

  const f = A.frame - GRACE;
  if (f > 0 && f <= A.pattern.dur) A.pattern.tick(f, diff(), spawnK(), A.state);

  for (let i = A.bullets.length - 1; i >= 0; i--) {
    const b = A.bullets[i];
    if (b.update) b.update(b);
    else if (b.warn <= 0) { b.x += b.vx; b.y += b.vy; }
    if (b.warn > 0) b.warn--;
    b.life--;
    b.age = (b.age || 0) + 1;
    if (battle.phase !== 'DODGE') return;
    if (b.life <= 0 || b.x < -100 || b.x > AW + 100 || b.y < -100 || b.y > AH + 100) { A.bullets.splice(i, 1); continue; }
    if (b.harmless || b.shape === 'none' || b.warn > 0) continue;
    const dd = distTo(b, H.x, H.y);
    if (dd < HR) { hurtHeart(); if (battle.phase !== 'DODGE') return; }
    else if (dd < HR + 11 && !b.grazed && H.invuln === 0) graze(b);
  }

  if (f > A.pattern.dur) {
    const left = A.bullets.filter((b) => !b.harmless).length;
    if (left === 0 || f > A.pattern.dur + 70) { A.endT = 0; hideBubble(); }
  }
}

function endDodge() {
  A.bullets = [];
  battle.turn++;
  if (battle.id === 'portfolio' && battle.turn === 2 && !battle.swapDone) {
    battle.swapped = true; battle.swapDone = true;
    battle.swapText = '* SYS // THIS PORTFOLIO swapped your FIGHT and MERCY buttons.\n* "Just A/B testing your reflexes!"';
    SFX.glitch();
  } else battle.swapped = false;
  battle.menuIdx = 0;
  enterMenu();
}

function stepFx() {
  for (let i = A.fx.length - 1; i >= 0; i--) {
    const p = A.fx[i];
    p.x += p.vx; p.y += p.vy; p.life--;
    if (!p.text) { p.vx *= 0.94; p.vy *= 0.94; }
    if (p.life <= 0) A.fx.splice(i, 1);
  }
}

/* ---------- Game over ---------- */
function gameOver() {
  battle.phase = 'SHATTER';
  A.shatterT = 0;
  A.bullets = [];
  A.shards = [];
  Music.stop();
  hideBubble();
  SFX.crack();
  saveState.deaths[battle.id] = (saveState.deaths[battle.id] || 0) + 1;
  saveState.hp = maxHp();
  writeSave();
}
function stepShatter() {
  A.shatterT++;
  if (A.shatterT === 45) {
    SFX.shatter();
    for (let i = 0; i < 6; i++) A.shards.push({ x: A.heart.x, y: A.heart.y, vx: rand(-2.5, 2.5), vy: rand(-4, -1), rot: rand(0, TAU) });
  }
  A.shards.forEach((s) => { s.x += s.vx; s.y += s.vy; s.vy += 0.18; s.rot += 0.2; });
  if (A.shatterT === 120) showGameOver();
}
function showGameOver() {
  battle.phase = 'GAMEOVER';
  $('gameover').classList.add('active');
  const d = saveState.deaths[battle.id];
  const lines = d <= 1
    ? '* Recruiter... don\'t give up just yet.\n* The portfolio is still waiting for you.\n* Stay DETERMINED!'
    : '* You\'re going to be alright!\n* (The bosses will go a little easier on you now.)\n* Stay DETERMINED!';
  startTypewriter($('go-text'), lines, 300);
}
function retryBattle() {
  $('gameover').classList.remove('active');
  encounter(() => startBattle(battle.id, { retry: true }));
}

/* ---------- Victory ---------- */
function victory(outcome) {
  const b = battle.boss;
  const id = battle.id;
  const wasNew = !saveState.outcomes[id];
  saveState.outcomes[id] = outcome;
  if (wasNew) saveState.hp = Math.min(maxHp(), saveState.hp + 4);
  writeSave();
  Music.stop();
  SFX.victory();
  const pages = [outcome === 'spared' ? b.winSpare : b.winFight];
  if (wasNew) { pages.push(`* Your LV increased to ${getLV()}! (MAX HP +4)`); setTimeout(() => SFX.levelUp(), 700); }
  updateBattleBars();
  say(pages, () => {
    battle.phase = 'NONE';
    setScene('overworld');
    if (wasNew) owTalk(b.afterPages);
  });
}
