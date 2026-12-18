'use strict';
// Part of MOHAMED REDA // PORTFOLIO.EXE. Files share one global scope and are
// loaded in order by index.html. See README.md > Project structure.

/* =======================================================================
   10. RENDERING: ARENA, BOSS STAGE, BOSSES
   ======================================================================= */
function drawArena() {
  if (currentScene !== 'battle' || !['DODGE', 'SHATTER'].includes(battle.phase)) return;
  const c = dodgeCtx;
  c.save();
  c.fillStyle = '#000'; c.fillRect(0, 0, AW, AH);
  if (A.shake > 0.5) c.translate(rand(-A.shake, A.shake) * 0.6, rand(-A.shake, A.shake) * 0.6);
  const bx = edges(A.box);
  const H = A.heart;

  if (battle.phase === 'SHATTER') {
    if (A.shatterT < 45) {
      drawHeart(c, H.x, H.y, '#ff0000', 1);
      if (A.shatterT > 10) { c.fillStyle = '#000'; c.fillRect(H.x - 1, H.y - 7, 2, 4); c.fillRect(H.x - 2, H.y - 4, 2, 4); c.fillRect(H.x, H.y, 2, 4); }
    } else A.shards.forEach((s) => { c.save(); c.translate(s.x, s.y); c.rotate(s.rot); c.fillStyle = '#ff0000'; c.fillRect(-3, -2, 5, 4); c.restore(); });
    c.restore();
    return;
  }

  // Back grid inside box
  c.save();
  c.beginPath(); c.rect(bx.L + 2, bx.T + 2, bx.w - 4, bx.h - 4); c.clip();
  c.strokeStyle = 'rgba(255,255,255,0.04)'; c.lineWidth = 1;
  for (let x = bx.L; x < bx.R; x += 20) { c.beginPath(); c.moveTo(x, bx.T); c.lineTo(x, bx.Bt); c.stroke(); }
  for (let y = bx.T; y < bx.Bt; y += 20) { c.beginPath(); c.moveTo(bx.L, y); c.lineTo(bx.R, y); c.stroke(); }
  A.bullets.forEach((b) => { if (!b.noclip) drawBullet(c, b, bx); });
  c.restore();
  A.bullets.forEach((b) => { if (b.noclip) drawBullet(c, b, bx); });

  // Box border
  c.strokeStyle = '#fff'; c.lineWidth = 4;
  c.strokeRect(bx.L, bx.T, bx.w, bx.h);

  // Turn timer
  if (A.endT < 0 && A.frame > GRACE) {
    const pct = clamp(1 - (A.frame - GRACE) / A.pattern.dur, 0, 1);
    c.fillStyle = '#222'; c.fillRect(bx.L, bx.Bt + 6, bx.w, 3);
    c.fillStyle = battle.boss.accent; c.fillRect(bx.L, bx.Bt + 6, bx.w * pct, 3);
  }

  // Heart
  const heartColor = A.soul === 'blue' ? '#1f5bff' : A.soul === 'green' ? '#00d000' : '#ff0000';
  if (A.soul === 'green') {
    c.strokeStyle = 'rgba(0,208,0,0.55)'; c.lineWidth = 2;
    c.beginPath(); c.arc(H.x, H.y, 30, 0, TAU); c.stroke();
    c.strokeStyle = '#00e5ff'; c.lineWidth = 5;
    const a = DIRANG[A.shieldDir];
    c.beginPath(); c.arc(H.x, H.y, SHIELD_R - 4, a - 0.75, a + 0.75); c.stroke();
  }
  if (H.invuln % 6 < 3) drawHeart(c, H.x, H.y, heartColor, 1);

  // FX
  A.fx.forEach((p) => {
    c.globalAlpha = clamp(p.life / p.max, 0, 1);
    if (p.text) { c.fillStyle = p.color; c.font = '9px "Press Start 2P", monospace'; c.textAlign = 'center'; c.fillText(p.text, p.x, p.y); }
    else { c.fillStyle = p.color; c.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); }
  });
  c.globalAlpha = 1;

  if (A.flash > 0) { c.fillStyle = `rgba(255,255,255,${A.flash / 16})`; c.fillRect(0, 0, AW, AH); }
  c.restore();
}

function drawBullet(c, b, bx) {
  const warnBlink = b.warn > 0 && Math.floor(b.warn / 4) % 2 === 0;
  c.save();
  switch (b.kind) {
    case 'pepperoni':
      if (b.warn > 0) c.globalAlpha = 0.35;
      c.translate(b.x, b.y);
      c.fillStyle = '#c81e1e'; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.fill();
      c.fillStyle = '#ff6b6b'; c.fillRect(-3, -4, 3, 3); c.fillRect(2, 1, 2, 2);
      break;
    case 'pizzaCore':
      if (b.warn > 0) c.globalAlpha = 0.35;
      c.translate(b.x, b.y); c.rotate(A.frame / 20);
      c.fillStyle = '#d97706'; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.fill();
      c.fillStyle = '#facc15'; c.beginPath(); c.arc(0, 0, b.r - 3, 0, TAU); c.fill();
      c.strokeStyle = '#d97706'; c.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * Math.PI / 2) * b.r, Math.sin(i * Math.PI / 2) * b.r); c.stroke(); }
      break;
    case 'price':
      if (b.warn > 0 && !warnBlink) c.globalAlpha = 0.4;
      c.translate(b.x, b.y);
      c.fillStyle = '#ffff00'; c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      c.fillStyle = '#000'; c.font = 'bold 9px monospace'; c.textAlign = 'center'; c.fillText('+10DH', 0, 3);
      break;
    case 'ticket':
      c.translate(b.x, b.y);
      c.fillStyle = '#fff'; c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      c.fillStyle = '#000'; c.font = '8px monospace'; c.textAlign = 'center'; c.fillText('PEND', 0, 3);
      c.fillStyle = '#ff3333'; c.fillRect(-b.w / 2, -b.h / 2, 3, b.h);
      break;
    case 'scooter':
      if (b.warn > 0) {
        c.fillStyle = warnBlink ? 'rgba(255,50,50,0.35)' : 'rgba(255,50,50,0.15)';
        c.fillRect(bx.L, b.laneY - b.laneH / 2 + 3, bx.w, b.laneH - 6);
        c.fillStyle = '#ff3333'; c.font = '14px "Press Start 2P", monospace'; c.textAlign = 'center';
        c.fillText('!', b.dir > 0 ? bx.L + 16 : bx.R - 16, b.laneY + 7);
        break;
      }
      c.translate(b.x, b.y); c.scale(b.dir, 1);
      c.fillStyle = '#ff3333'; c.fillRect(-20, -8, 34, 12);
      c.fillStyle = '#ffdd00'; c.fillRect(-18, -16, 14, 10);
      c.fillStyle = '#000'; c.font = '6px monospace'; c.fillText('PIZZA', -18, -9);
      c.fillStyle = '#ddd'; c.beginPath(); c.arc(-14, 6, 5, 0, TAU); c.arc(10, 6, 5, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.4)'; for (let i = 0; i < 3; i++) c.fillRect(-34 - i * 8, -4 + i * 3, 6, 2);
      break;
    case 'cable':
      c.translate(b.x, b.y);
      c.fillStyle = '#ff7900'; c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      c.fillStyle = '#ffb066'; c.fillRect(-b.w / 2, -b.h / 2, 3, b.h);
      c.fillStyle = '#fff'; c.fillRect(-b.w / 2 - 2, b.top ? b.h / 2 - 5 : -b.h / 2, b.w + 4, 5);
      break;
    case 'ring': {
      c.strokeStyle = '#ff7900'; c.lineWidth = 6;
      c.beginPath(); c.arc(b.cx, b.cy, b.rad, b.gap + b.gw / 2, b.gap - b.gw / 2 + TAU); c.stroke();
      c.strokeStyle = 'rgba(255,200,120,0.6)'; c.lineWidth = 2;
      c.beginPath(); c.arc(b.cx, b.cy, b.rad, b.gap + b.gw / 2, b.gap - b.gw / 2 + TAU); c.stroke();
      break;
    }
    case 'routerIcon':
      c.translate(b.x, b.y);
      c.fillStyle = '#222'; c.fillRect(-10, -5, 20, 10);
      c.fillStyle = Math.floor(A.frame / 15) % 2 ? '#00ff66' : '#ff7900'; c.fillRect(-6, -2, 3, 3); c.fillRect(2, -2, 3, 3);
      break;
    case 'laser':
      if (b.warn > 0) {
        c.strokeStyle = warnBlink ? '#ff7900' : 'rgba(255,121,0,0.35)'; c.lineWidth = 2; c.setLineDash([6, 5]);
        c.beginPath();
        if (b.vert) { c.moveTo(b.x, bx.T); c.lineTo(b.x, bx.Bt); } else { c.moveTo(bx.L, b.y); c.lineTo(bx.R, b.y); }
        c.stroke(); c.setLineDash([]);
      } else {
        const wob = Math.sin(A.frame) * 2;
        c.fillStyle = '#fff';
        if (b.vert) c.fillRect(b.x - b.w / 2 - wob / 2, b.y - b.h / 2, b.w + wob, b.h);
        else c.fillRect(b.x - b.w / 2, b.y - b.h / 2 - wob / 2, b.w, b.h + wob);
        c.fillStyle = 'rgba(255,121,0,0.7)';
        if (b.vert) c.fillRect(b.x - b.w / 2 - 4, b.y - b.h / 2, b.w + 8, b.h); else c.fillRect(b.x - b.w / 2, b.y - b.h / 2 - 4, b.w, b.h + 8);
        c.fillStyle = '#fff';
        if (b.vert) c.fillRect(b.x - b.w / 4, b.y - b.h / 2, b.w / 2, b.h); else c.fillRect(b.x - b.w / 2, b.y - b.h / 4, b.w, b.h / 2);
      }
      break;
    case 'phone':
      c.translate(b.x, b.y);
      c.fillStyle = '#fff'; c.fillRect(-6, -10, 12, 20);
      c.fillStyle = '#ff7900'; c.fillRect(-4, -7, 8, 13);
      break;
    case 'arrow': {
      c.translate(b.x, b.y); c.rotate(b.ang + Math.PI);
      const col = b.yellow ? '#ffd60a' : '#ffffff';
      c.fillStyle = col;
      c.beginPath(); c.moveTo(10, 0); c.lineTo(-2, -8); c.lineTo(-2, 8); c.closePath(); c.fill();
      c.fillRect(-14, -2.5, 13, 5);
      c.fillStyle = '#000'; c.font = '7px monospace'; c.textAlign = 'center';
      break;
    }
    case 'conflict':
      c.translate(b.x, b.y);
      c.fillStyle = '#2b0f3d'; c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      c.fillStyle = b.label === '<<<' ? '#ff4d6d' : '#4dd2ff';
      c.fillRect(-b.w / 2, b.label === '<<<' ? b.h / 2 - 3 : -b.h / 2, b.w, 3);
      c.globalAlpha = 0.55; c.font = '8px monospace'; c.textAlign = 'center';
      for (let y = -b.h / 2 + 10; y < b.h / 2; y += 12) c.fillText(b.label, 0, y);
      break;
    case 'err':
      if (b.warn > 0) {
        c.strokeStyle = warnBlink ? '#ff3355' : 'rgba(255,51,85,0.3)'; c.lineWidth = 2;
        c.beginPath(); c.arc(b.x, b.y, 10 + b.warn / 3, 0, TAU); c.stroke();
      }
      c.translate(b.x, b.y);
      c.fillStyle = '#ff3355'; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.fillRect(-1, -4, 2, 5); c.fillRect(-1, 2, 2, 2);
      break;
    case 'warnbomb': {
      c.translate(b.x, b.y);
      const on = Math.floor(b.fuse / (b.fuse < 20 ? 2 : 6)) % 2 === 0;
      c.fillStyle = on ? '#ffcc00' : '#806600';
      c.beginPath(); c.moveTo(0, -11); c.lineTo(10, 8); c.lineTo(-10, 8); c.closePath(); c.fill();
      c.fillStyle = '#000'; c.fillRect(-1, -4, 2, 6); c.fillRect(-1, 4, 2, 2);
      break;
    }
    case 'shard':
      c.translate(b.x, b.y); c.fillStyle = '#ffcc00'; c.fillRect(-3, -3, 6, 6);
      break;
    case 'block':
      if (b.warn > 0) {
        c.fillStyle = warnBlink ? 'rgba(192,132,252,0.3)' : 'rgba(192,132,252,0.12)';
        c.fillRect(b.x - b.w / 2, bx.T, b.w, bx.h);
        break;
      }
      c.translate(b.x, b.y);
      c.fillStyle = '#7e22ce'; c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      c.strokeStyle = '#e9d5ff'; c.lineWidth = 2; c.strokeRect(-b.w / 2 + 1, -b.h / 2 + 1, b.w - 2, b.h - 2);
      c.fillStyle = '#e9d5ff'; c.font = '7px monospace'; c.textAlign = 'center'; c.fillText('fn()', 0, 3);
      break;
    case 'brace':
      c.translate(b.x, b.y);
      c.fillStyle = '#c084fc'; c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      c.fillStyle = '#fff'; c.font = 'bold 10px monospace'; c.textAlign = 'center'; c.fillText('}', 0, 4);
      break;
    default:
      c.translate(b.x, b.y); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.fill();
  }
  c.restore();
}

/* ---------- Boss stage ---------- */
const stageFx = [];
const embers = Array.from({ length: 40 }, () => ({ x: rand(0, 480), y: rand(0, 180), s: rand(0.3, 1.1), p: rand(0, TAU) }));
const rain = Array.from({ length: 34 }, () => ({ x: rand(0, 480), y: rand(-180, 180), s: rand(1, 2.6), ch: '01{}<>/;=' [randi(0, 8)] }));

function drawStageBg(c, id, t) {
  if (id === 'pizza') {
    const g = c.createLinearGradient(0, 0, 0, 180);
    g.addColorStop(0, '#120202'); g.addColorStop(1, '#3a0d05');
    c.fillStyle = g; c.fillRect(0, 0, 480, 180);
    c.fillStyle = 'rgba(255,90,30,0.06)';
    for (let y = 0; y < 180; y += 14) for (let x = (y / 14) % 2 ? -14 : 0; x < 480; x += 28) c.fillRect(x + 1, y + 1, 26, 12);
    embers.forEach((e) => {
      e.y -= e.s; e.x += Math.sin(t / 500 + e.p) * 0.3;
      if (e.y < 0) { e.y = 180; e.x = rand(0, 480); }
      c.fillStyle = `rgba(255,${120 + Math.floor(e.s * 100)},40,${0.4 + 0.4 * Math.sin(t / 200 + e.p)})`;
      c.fillRect(e.x, e.y, 2, 2);
    });
  } else if (id === 'espacenet') {
    c.fillStyle = '#060300'; c.fillRect(0, 0, 480, 180);
    c.strokeStyle = 'rgba(255,121,0,0.22)'; c.lineWidth = 1;
    const hz = 104;
    for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(240 + i * 8, hz); c.lineTo(240 + i * 60, 180); c.stroke(); }
    const off = (t / 40) % 1;
    for (let k = 0; k < 8; k++) { const y = hz + Math.pow((k + off) / 8, 2) * 76; c.beginPath(); c.moveTo(0, y); c.lineTo(480, y); c.stroke(); }
    for (let i = 0; i < 4; i++) {
      const r = ((t / 14 + i * 50) % 200);
      c.strokeStyle = `rgba(255,121,0,${0.3 * (1 - r / 200)})`; c.lineWidth = 2;
      c.beginPath(); c.arc(240, 80, r, 0, TAU); c.stroke();
    }
  } else {
    c.fillStyle = '#07020d'; c.fillRect(0, 0, 480, 180);
    c.font = '10px monospace'; c.textAlign = 'center';
    rain.forEach((r) => {
      r.y += r.s; if (r.y > 190) { r.y = rand(-40, 0); r.x = rand(0, 480); }
      c.fillStyle = `rgba(192,132,252,${0.15 + r.s * 0.12})`; c.fillText(r.ch, r.x, r.y);
      if (Math.random() < 0.02) r.ch = '01{}<>/;=' [randi(0, 8)];
    });
  }
}

function drawBossStage(t) {
  if (currentScene !== 'battle' || !battle.boss) return;
  const c = bossCtx;
  const id = battle.id;
  drawStageBg(c, id, t);
  const st = {
    hurt: battle.hurtT > 0, talking: $('speech-bubble').classList.contains('show') || (isTyping() && battle.phase === 'MESSAGE'),
    low: battle.bossHp / battle.boss.maxHp < 0.35, spared: battle.spared
  };
  if (battle.hurtT > 0) battle.hurtT--;
  c.save();
  c.translate(240, 96);
  if (st.hurt) c.translate(Math.sin(battle.hurtT * 2.4) * battle.hurtT * 0.35, 0);
  if (battle.dustT >= 0) { battle.dustT++; c.globalAlpha = Math.max(0, 1 - battle.dustT / 70); if (battle.dustT % 2 === 0 && battle.dustT < 70) for (let i = 0; i < 3; i++) stageFx.push({ x: 240 + rand(-55, 55), y: 96 + rand(-55, 45), vx: rand(0.5, 1.8), vy: rand(-1.2, -0.3), life: 50, color: '#ddd' }); }
  if (st.spared) c.globalAlpha = 0.5;
  drawBoss(c, id, t, st);
  c.restore();
  if (st.hurt && battle.hurtT % 6 < 3) { c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(0, 0, 480, 180); c.globalCompositeOperation = 'source-over'; }

  // slash
  if (battle.slashT > 0) {
    battle.slashT--;
    const p = 1 - battle.slashT / 22;
    c.strokeStyle = '#ff3333'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(180, 40); c.lineTo(180 + 120 * Math.min(1, p * 1.6), 40 + 110 * Math.min(1, p * 1.6)); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(180, 40); c.lineTo(180 + 120 * Math.min(1, p * 1.6), 40 + 110 * Math.min(1, p * 1.6)); c.stroke();
  }
  for (let i = stageFx.length - 1; i >= 0; i--) {
    const p = stageFx[i];
    p.x += p.vx; p.y += p.vy; p.life--;
    c.globalAlpha = clamp(p.life / 40, 0, 1);
    c.fillStyle = p.color; c.fillRect(p.x, p.y, 3, 3);
    if (p.life <= 0) stageFx.splice(i, 1);
  }
  c.globalAlpha = 1;
  // SYS glitch slices
  if (id === 'portfolio' && (Math.random() < (st.low ? 0.12 : 0.04))) {
    const y = randi(0, 170), h = randi(3, 12);
    const img = c.getImageData(0, y, 480, h);
    c.putImageData(img, randi(-14, 14), y);
  }
}

function drawBoss(c, id, t, st) {
  if (id === 'pizza') drawPizzaBoss(c, t, st);
  else if (id === 'espacenet') drawRouterBoss(c, t, st);
  else drawSysBoss(c, t, st);
}

function drawPizzaBoss(c, t, st) {
  const bob = Math.sin(t / 280) * 5;
  c.save(); c.translate(0, bob);
  c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 3;
  for (let i = 0; i < 3; i++) { c.beginPath(); for (let y = 0; y < 26; y += 3) c.lineTo(-28 + i * 28 + Math.sin(t / 200 + y / 6 + i) * 4, -74 - y); c.stroke(); }
  c.fillStyle = '#92400e'; c.beginPath(); c.arc(0, 0, 54, 0, TAU); c.fill();
  c.fillStyle = '#d97706'; c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fill();
  c.fillStyle = '#facc15'; c.beginPath(); c.arc(0, 0, 42, 0, TAU); c.fill();
  // cheese drips
  c.fillStyle = '#facc15';
  [-30, -12, 8, 26].forEach((x, i) => { const len = 10 + Math.sin(t / 400 + i) * 5; c.fillRect(x, 36, 6, len); c.beginPath(); c.arc(x + 3, 36 + len, 3, 0, TAU); c.fill(); });
  c.fillStyle = '#dc2626';
  [[0, 22], [-26, 14], [26, 12], [-30, -18], [30, -20]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); });
  c.fillStyle = '#16a34a'; [[-14, 30], [14, -30], [36, 0]].forEach(([x, y]) => c.fillRect(x, y, 5, 3));
  // eyes
  c.fillStyle = '#fff'; c.fillRect(-22, -14, 14, 12); c.fillRect(8, -14, 14, 12);
  c.fillStyle = '#000';
  const look = st.hurt ? 0 : Math.round(Math.sin(t / 900) * 2);
  if (st.hurt) { c.fillRect(-20, -9, 10, 3); c.fillRect(10, -9, 10, 3); }
  else { c.fillRect(-17 + look, -11, 5, 6); c.fillRect(13 + look, -11, 5, 6); }
  // brows
  c.save(); c.translate(-15, -18); c.rotate(st.spared ? -0.1 : 0.3); c.fillRect(-9, -2, 18, 4); c.restore();
  c.save(); c.translate(15, -18); c.rotate(st.spared ? 0.1 : -0.3); c.fillRect(-9, -2, 18, 4); c.restore();
  // mouth
  const open = st.talking && Math.floor(t / 110) % 2 === 0;
  c.fillStyle = '#3b0a0a';
  if (open) { c.fillRect(-12, 4, 24, 12); c.fillStyle = '#fff'; c.fillRect(-10, 4, 4, 3); c.fillRect(-2, 4, 4, 3); c.fillRect(6, 4, 4, 3); }
  else if (st.spared) { c.fillRect(-10, 8, 20, 3); c.fillRect(-12, 5, 3, 3); c.fillRect(9, 5, 3, 3); }
  else c.fillRect(-12, 8, 24, 4);
  // 4 chef hats
  [-36, -12, 12, 36].forEach((hx, i) => {
    const hb = Math.sin(t / 180 + i * 1.3) * 3;
    c.fillStyle = '#fff';
    c.fillRect(hx - 7, -62 + hb, 14, 12);
    c.beginPath(); c.arc(hx - 4, -66 + hb, 6, 0, TAU); c.arc(hx + 4, -66 + hb, 6, 0, TAU); c.arc(hx, -70 + hb, 6, 0, TAU); c.fill();
    c.fillStyle = '#ddd'; c.fillRect(hx - 7, -54 + hb, 14, 3);
  });
  if (st.low && !st.spared) { c.strokeStyle = '#3b0a0a'; c.lineWidth = 2; c.beginPath(); c.moveTo(30, -36); c.lineTo(20, -20); c.lineTo(28, -6); c.stroke(); }
  c.restore();
}

function drawRouterBoss(c, t, st) {
  const bob = Math.sin(t / 320) * 4;
  c.save(); c.translate(0, bob);
  // signal arcs
  for (let i = 0; i < 3; i++) {
    const r = ((t / 12 + i * 18) % 54);
    c.strokeStyle = `rgba(255,121,0,${1 - r / 54})`; c.lineWidth = 3;
    c.beginPath(); c.arc(-30, -62, r * 0.6, -2.4, -0.7); c.stroke();
    c.beginPath(); c.arc(30, -62, r * 0.6, -2.4, -0.7); c.stroke();
  }
  // cables
  c.strokeStyle = '#ff7900'; c.lineWidth = 4;
  const w1 = Math.sin(t / 220) * 10, w2 = Math.cos(t / 240) * 10;
  c.beginPath(); c.moveTo(-52, 14); c.quadraticCurveTo(-90, 30 + w1, -110, 70); c.stroke();
  c.beginPath(); c.moveTo(52, 14); c.quadraticCurveTo(90, 30 + w2, 110, 70); c.stroke();
  c.strokeStyle = '#ffffff'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(-50, 22); c.quadraticCurveTo(-80, 50 - w2, -86, 80); c.stroke();
  // antennas
  c.fillStyle = '#ddd'; c.fillRect(-33, -62, 6, 40); c.fillRect(27, -62, 6, 40);
  c.fillStyle = '#ff7900'; c.fillRect(-34, -66, 8, 6); c.fillRect(26, -66, 8, 6);
  // body
  const g = c.createLinearGradient(0, -24, 0, 30);
  g.addColorStop(0, '#2a2a2a'); g.addColorStop(1, '#0b0b0b');
  c.fillStyle = g; c.fillRect(-56, -24, 112, 54);
  c.strokeStyle = '#ff7900'; c.lineWidth = 3; c.strokeRect(-56, -24, 112, 54);
  // face screen
  c.fillStyle = '#001a0a'; c.fillRect(-38, -16, 76, 30);
  c.fillStyle = st.spared ? '#00ff66' : st.low ? '#ff3333' : '#00ff66';
  if (st.hurt) { c.font = 'bold 14px monospace'; c.textAlign = 'center'; c.fillText('> <', 0, 4); }
  else if ((t % 3000) < 120) { c.fillRect(-20, -4, 10, 2); c.fillRect(10, -4, 10, 2); }
  else if (st.spared) { c.font = 'bold 14px monospace'; c.textAlign = 'center'; c.fillText('^ ^', 0, 4); }
  else { c.fillRect(-20, -8, 8, 8); c.fillRect(12, -8, 8, 8); }
  if (st.talking && Math.floor(t / 110) % 2 === 0) c.fillRect(-6, 6, 12, 4); else c.fillRect(-8, 8, 16, 2);
  // LEDs
  for (let i = 0; i < 5; i++) { c.fillStyle = Math.floor(t / 200 + i) % 3 === 0 ? '#00ff66' : '#ff7900'; c.fillRect(-44 + i * 22, 20, 6, 4); }
  c.fillStyle = '#ff7900'; c.font = '7px "Press Start 2P", monospace'; c.textAlign = 'center'; c.fillText('5G', 46, -14);
  c.restore();
}

function drawSysBoss(c, t, st) {
  const bob = Math.sin(t / 300) * 4;
  c.save(); c.translate(0, bob);
  const jx = st.low && Math.random() < 0.2 ? rand(-4, 4) : 0;
  c.translate(jx, 0);
  // window
  c.fillStyle = '#0d0618'; c.fillRect(-72, -66, 144, 128);
  c.strokeStyle = '#c084fc'; c.lineWidth = 3; c.strokeRect(-72, -66, 144, 128);
  c.fillStyle = '#c084fc'; c.fillRect(-72, -66, 144, 14);
  c.fillStyle = '#ff5f56'; c.fillRect(-66, -62, 6, 6);
  c.fillStyle = '#ffbd2e'; c.fillRect(-56, -62, 6, 6);
  c.fillStyle = '#27c93f'; c.fillRect(-46, -62, 6, 6);
  c.fillStyle = '#0d0618'; c.font = '7px "Press Start 2P", monospace'; c.textAlign = 'center'; c.fillText('sys.exe', 18, -56);
  // scrolling code lines
  c.save(); c.beginPath(); c.rect(-70, -50, 140, 110); c.clip();
  for (let i = 0; i < 12; i++) {
    const y = -50 + ((i * 10 + t / 40) % 120);
    const w = 20 + ((i * 37) % 70);
    c.fillStyle = ['#c084fc55', '#00e5ff44', '#00ff6633'][i % 3];
    c.fillRect(-64 + (i % 3) * 6, y, w, 3);
  }
  c.restore();
  // avatar
  c.fillStyle = '#00e5ff'; c.fillRect(-30, -36, 60, 8); c.fillRect(-34, -30, 9, 24); c.fillRect(25, -30, 9, 24);
  c.fillStyle = '#ffcc66'; c.fillRect(-22, -28, 44, 34);
  c.fillStyle = '#3b1f0b'; c.fillRect(-22, -30, 44, 7);
  c.fillStyle = '#000'; c.fillRect(-16, -16, 12, 8); c.fillRect(4, -16, 12, 8); c.fillRect(-4, -14, 8, 2);
  const eye = st.hurt ? '#ff3355' : st.spared ? '#ffff00' : (Math.floor(t / 500) % 7 === 0 ? '#ff3355' : '#00ff66');
  c.fillStyle = eye; c.fillRect(-13, -14, 5, 4); c.fillRect(7, -14, 5, 4);
  c.fillStyle = '#7a3b10';
  if (st.talking && Math.floor(t / 100) % 2 === 0) c.fillRect(-6, -4, 12, 5);
  else if (st.spared) { c.fillRect(-7, -2, 14, 2); c.fillRect(-9, -4, 2, 2); c.fillRect(7, -4, 2, 2); }
  else c.fillRect(-6, -2, 12, 2);
  c.fillStyle = '#7e22ce'; c.fillRect(-30, 6, 60, 40);
  c.fillStyle = '#a855f7'; c.fillRect(-4, 6, 8, 18);
  c.fillStyle = '#e9d5ff'; c.font = '8px monospace'; c.fillText('</>', 0, 38);
  if (st.low) {
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(40, -50); c.lineTo(28, -30); c.lineTo(46, -14); c.lineTo(34, 10); c.stroke();
    c.beginPath(); c.moveTo(-60, 30); c.lineTo(-46, 40); c.lineTo(-58, 58); c.stroke();
  }
  c.restore();
}
