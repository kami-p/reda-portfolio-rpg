'use strict';
// Part of MOHAMED REDA // PORTFOLIO.EXE. Files share one global scope and are
// loaded in order by index.html. See README.md > Project structure.

/* =======================================================================
   6c. OVERWORLD UPDATE & RENDERING (hall background, doors, NPCs, player)
   ======================================================================= */

function getNearestNode() {
  let best = null, bestD = 44;
  for (const n of roomNodes()) {
    const p = nodeReachPoint(n);
    const d = Math.hypot(player.x - p.x, player.y - p.y) - (n.solid || 0);
    if (d < bestD) { bestD = d; best = n; }
  }
  return best;
}

function updateOverworld() {
  if (currentScene !== 'overworld' || recruiterOpen || modalOpen) return;
  owT++;
  let dx = 0, dy = 0;
  if (!talk.pages) {
    if (keys['ArrowLeft'] || keys['KeyA']) dx -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) dx += 1;
    if (keys['ArrowUp'] || keys['KeyW']) dy -= 1;
    if (keys['ArrowDown'] || keys['KeyS']) dy += 1;
    if (dx || dy) walkTarget = null;
    else if (walkTarget) {
      const vx = walkTarget.x - player.x, vy = walkTarget.y - player.y;
      const d = Math.hypot(vx, vy);
      if (d < 3 || walkTarget.stuck > 40) {
        const n = walkTarget.node;
        walkTarget = null;
        if (n) { SFX.confirm(); n.interact(); }
      } else { dx = vx / d; dy = vy / d; }
    }
  }
  if (dx && dy && !walkTarget) { dx *= 0.707; dy *= 0.707; }
  player.moving = !!(dx || dy);
  if (player.moving) {
    player.anim++;
    if (Math.abs(dx) > Math.abs(dy)) player.dir = dx < 0 ? 'left' : 'right';
    else player.dir = dy < 0 ? 'up' : 'down';
    const ox = player.x, oy = player.y;
    player.x = clamp(player.x + dx * player.speed, 24, 616);
    player.y = clamp(player.y + dy * player.speed, 118, 340);
    // push out of solid objects
    for (const n of roomNodes()) {
      if (!n.solid) continue;
      const vx = player.x - n.x, vy = player.y - n.y;
      const d = Math.hypot(vx, vy);
      const min = n.solid + 8;
      if (d < min && d > 0.01) { player.x = n.x + (vx / d) * min; player.y = n.y + (vy / d) * min; }
    }
    if (walkTarget && Math.hypot(player.x - ox, player.y - oy) < 0.5) walkTarget.stuck = (walkTarget.stuck || 0) + 1;
    if (player.anim % 16 === 0) SFX.tone(120, 0.03, 'square', 0.012);
  } else player.anim = 0;
}

// --- Static overworld background (pre-rendered once) ---
const owBG = document.createElement('canvas');
owBG.width = 640; owBG.height = 360;
(function buildOwBG() {
  const c = owBG.getContext('2d');
  c.fillStyle = '#140f24'; c.fillRect(0, 0, 640, 106);
  for (let row = 0; row < 9; row++) {
    const y = row * 12;
    for (let x = row % 2 ? -12 : 0; x < 640; x += 24) {
      c.fillStyle = (row * 7 + x) % 5 === 0 ? '#211939' : '#1c1533';
      c.fillRect(x + 1, y + 1, 22, 10);
    }
  }
  const g = c.createLinearGradient(0, 0, 0, 106);
  g.addColorStop(0, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, 640, 106);
  // baseboard
  c.fillStyle = '#2a1f45'; c.fillRect(0, 98, 640, 10);
  c.fillStyle = '#4a3a7a'; c.fillRect(0, 98, 640, 2);
  // floor tiles
  for (let ty = 0; ty < 11; ty++) for (let tx = 0; tx < 27; tx++) {
    c.fillStyle = (tx + ty) % 2 ? '#16122a' : '#1a1630';
    c.fillRect(tx * 24, 108 + ty * 24, 24, 24);
  }
  // floor shading near wall
  const fg = c.createLinearGradient(0, 108, 0, 170);
  fg.addColorStop(0, 'rgba(0,0,0,0.45)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = fg; c.fillRect(0, 108, 640, 62);
  // carpet runner along the doors
  c.fillStyle = '#4a0f1f'; c.fillRect(284, 112, 336, 26);
  c.fillStyle = '#c9a227'; c.fillRect(284, 114, 336, 2); c.fillRect(284, 134, 336, 2);
  c.fillStyle = '#6b1a2e';
  for (let x = 296; x < 616; x += 20) { c.beginPath(); c.moveTo(x, 125); c.lineTo(x + 5, 120); c.lineTo(x + 10, 125); c.lineTo(x + 5, 130); c.closePath(); c.fill(); }
  // runner down to the vault
  c.fillStyle = '#4a0f1f'; c.fillRect(548, 138, 24, 118);
  c.fillStyle = '#c9a227'; c.fillRect(548, 138, 2, 118); c.fillRect(570, 138, 2, 118);
  // round rug in the lounge
  c.fillStyle = '#123247'; c.beginPath(); c.ellipse(130, 236, 92, 48, 0, 0, TAU); c.fill();
  c.strokeStyle = '#2b6b8a'; c.lineWidth = 3; c.beginPath(); c.ellipse(130, 236, 84, 42, 0, 0, TAU); c.stroke();
  c.strokeStyle = '#1d4d66'; c.lineWidth = 2; c.beginPath(); c.ellipse(130, 236, 60, 28, 0, 0, TAU); c.stroke();
  // pillars between doors
  [385, 495, 270].forEach((x) => {
    c.fillStyle = '#2e2350'; c.fillRect(x - 9, 6, 18, 94);
    c.fillStyle = '#3d2f6b'; c.fillRect(x - 9, 6, 4, 94);
    c.fillStyle = '#4a3a7a'; c.fillRect(x - 12, 4, 24, 6); c.fillRect(x - 12, 92, 24, 8);
  });
  // banner
  c.fillStyle = '#7a1022'; c.fillRect(118, 10, 46, 60);
  c.beginPath(); c.moveTo(118, 70); c.lineTo(141, 82); c.lineTo(164, 70); c.fill();
  c.fillStyle = '#c9a227'; c.fillRect(118, 10, 46, 3);
  c.font = '7px "Press Start 2P", monospace'; c.textAlign = 'center';
  c.fillText('EST', 141, 34); c.fillText('OUJDA', 141, 48);
  // frame around room
  // potted plant (bottom-left)
  c.fillStyle = '#7c3f1d'; c.fillRect(22, 316, 22, 18);
  c.fillStyle = '#9a5428'; c.fillRect(20, 314, 26, 5);
  c.fillStyle = '#1f7a3a';
  [[33, 300, 8], [26, 306, 6], [40, 306, 6], [33, 292, 5]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
})();

// Vignette overlay
const owVig = document.createElement('canvas');
owVig.width = 640; owVig.height = 360;
(function () {
  const c = owVig.getContext('2d');
  const g = c.createRadialGradient(320, 200, 140, 320, 200, 420);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.65)');
  c.fillStyle = g; c.fillRect(0, 0, 640, 360);
})();

const dust = Array.from({ length: 34 }, () => ({ x: rand(0, 640), y: rand(0, 360), s: rand(0.1, 0.35), p: rand(0, TAU) }));
const winStars = Array.from({ length: 14 }, () => ({ x: rand(44, 96), y: rand(22, 74), p: rand(0, TAU) }));

function glow(c, x, y, r, color, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color.replace('A', a)); g.addColorStop(1, color.replace('A', 0));
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}

function drawOverworld(t) {
  if (currentScene !== 'overworld') return;
  const c = owCtx;
  if (room === 'trophy') { drawTrophyRoom(c, t); return; }
  c.drawImage(owBG, 0, 0);
  const s = progress();

  // window with night sky
  c.fillStyle = '#3d2f6b'; c.fillRect(38, 16, 64, 64);
  c.fillStyle = '#0b1030'; c.fillRect(42, 20, 56, 56);
  winStars.forEach((st) => { c.fillStyle = `rgba(255,255,255,${0.4 + 0.6 * Math.abs(Math.sin(t / 700 + st.p))})`; c.fillRect(st.x, st.y, 1.5, 1.5); });
  c.fillStyle = '#fff6c2'; c.beginPath(); c.arc(84, 34, 8, 0, TAU); c.fill();
  c.fillStyle = '#0b1030'; c.beginPath(); c.arc(88, 31, 7, 0, TAU); c.fill();
  c.fillStyle = '#3d2f6b'; c.fillRect(68, 20, 4, 56); c.fillRect(42, 46, 56, 4);

  // notice board
  c.fillStyle = '#5a3b1f'; c.fillRect(176, 26, 50, 40);
  c.fillStyle = '#a0703c'; c.fillRect(179, 29, 44, 34);
  c.fillStyle = '#ff6b6b'; c.fillRect(183, 32, 12, 14);
  c.fillStyle = '#ffb347'; c.fillRect(199, 34, 12, 14);
  if (s >= 2) { c.fillStyle = Math.floor(t / 400) % 2 ? '#c084fc' : '#e9d5ff'; c.fillRect(190, 48, 14, 12); }
  else { c.fillStyle = '#ddd'; c.font = '8px monospace'; c.textAlign = 'center'; c.fillText('?', 197, 58); }

  // wall lamps on pillars, flickering
  [270, 385, 495].forEach((x, i) => {
    const fl = 0.22 + 0.05 * Math.sin(t / 90 + i * 3) + (Math.random() < 0.02 ? -0.1 : 0);
    glow(c, x, 40, 54, 'rgba(255,200,120,A)', fl);
    c.fillStyle = '#c9a227'; c.fillRect(x - 5, 36, 10, 4);
    c.fillStyle = '#ffe9a8'; c.fillRect(x - 3, 28, 6, 8);
  });

  // doors
  drawDoor(c, nodeById('door1'), t, defeated('pizza') ? 'cleared' : 'open', '#ff3333');
  drawDoor(c, nodeById('door2'), t, !defeated('pizza') ? 'locked' : defeated('espacenet') ? 'cleared' : 'open', '#ff7900');
  drawDoor(c, nodeById('door3'), t, !defeated('espacenet') ? 'hidden' : defeated('portfolio') ? 'cleared' : 'open', '#c084fc');

  // y-sorted floor objects + player
  const nearest = talk.pages ? null : getNearestNode();
  const drawables = [
    { y: 178, fn: () => drawQahwa(c, 96, 178, t) },
    { y: 300, fn: () => drawDuck(c, 150, 300, t) },
    { y: 218, fn: () => drawSaveStar(c, 236, 218, t) },
    { y: 206, fn: () => drawCactus(c, 612, 206) },
    { y: 290, fn: () => drawVault(c, 560, 290, t) },
    { y: player.y, fn: () => drawPlayer(c, t) }
  ].sort((a, b) => a.y - b.y);
  drawables.forEach((d) => d.fn());

  // dust motes
  dust.forEach((d) => {
    d.y -= d.s; d.x += Math.sin(t / 1500 + d.p) * 0.15;
    if (d.y < 0) { d.y = 360; d.x = rand(0, 640); }
    c.fillStyle = `rgba(255,240,200,${0.15 + 0.2 * Math.abs(Math.sin(t / 900 + d.p))})`;
    c.fillRect(d.x, d.y, 2, 2);
  });

  drawOwOverlay(c, t, nearest);
}

function drawOwOverlay(c, t, nearest) {
  c.drawImage(owVig, 0, 0);
  if (nearest) {
    const ty = (nearest.ix !== undefined ? nearest.y - 34 : nearest.y - (nearest.id.startsWith('t_') && nearest.id !== 't_qahwa' ? 104 : 36));
    c.font = '8px "Press Start 2P", monospace';
    c.textAlign = 'center';
    const label = nearest.id === 'door3' && !defeated('espacenet') ? 'WALL?' : nearest.label;
    const w = c.measureText(label).width + 10;
    c.fillStyle = 'rgba(0,0,0,0.75)'; c.fillRect(nearest.x - w / 2, ty - 10, w, 14);
    c.fillStyle = '#ffff00'; c.fillText(label, nearest.x, ty);
    const bob = Math.sin(t / 150) * 2;
    c.fillStyle = '#000'; c.fillRect(player.x - 9, player.y - 56 + bob, 18, 14);
    c.strokeStyle = '#ffff00'; c.lineWidth = 2; c.strokeRect(player.x - 9, player.y - 56 + bob, 18, 14);
    c.fillStyle = '#ffff00'; c.fillText('Z', player.x + 1, player.y - 45 + bob);
  }
  if (walkTarget && !walkTarget.node) {
    c.strokeStyle = 'rgba(255,255,0,0.6)'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(walkTarget.x, walkTarget.y, 8 + Math.sin(t / 100) * 2, 4, 0, 0, TAU); c.stroke();
  }
  c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(2, 2, 636, 356);
}

function drawDoor(c, n, t, state, color) {
  const x = n.x, top = 26, w = 46, h = 72;
  if (state === 'hidden') {
    // a faint crack in the wall that occasionally flickers
    if (Math.random() < 0.04 || Math.floor(t / 2200) % 3 === 0 && Math.sin(t / 60) > 0.92) {
      c.strokeStyle = 'rgba(192,132,252,0.6)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x, top + 10); c.lineTo(x - 6, top + 30); c.lineTo(x + 4, top + 44); c.lineTo(x - 3, top + 66); c.stroke();
    }
    return;
  }
  // floor glow
  if (state === 'open') glow(c, x, 126, 70, color === '#ff3333' ? 'rgba(255,60,60,A)' : color === '#ff7900' ? 'rgba(255,121,0,A)' : 'rgba(192,132,252,A)', 0.22 + 0.06 * Math.sin(t / 300));
  // stone arch frame
  c.fillStyle = '#4a3a7a';
  c.fillRect(x - w / 2 - 6, top + 10, w + 12, h - 10 + 2);
  c.beginPath(); c.arc(x, top + 12, w / 2 + 6, Math.PI, 0); c.fill();
  c.fillStyle = '#5c4a94';
  for (let i = 0; i < 7; i++) { const a = Math.PI + (i + 0.5) * (Math.PI / 7); c.fillRect(x + Math.cos(a) * (w / 2 + 3) - 2, top + 12 + Math.sin(a) * (w / 2 + 3) - 2, 4, 4); }
  // inner
  c.save();
  c.beginPath(); c.rect(x - w / 2, top + 12, w, h - 12); c.arc(x, top + 12, w / 2, Math.PI, 0); c.clip();
  if (state === 'locked') {
    c.fillStyle = '#0b0816'; c.fillRect(x - w, top - 20, w * 2, h + 30);
    c.strokeStyle = '#555'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - 24, top + 20); c.lineTo(x + 24, top + 60); c.moveTo(x + 24, top + 20); c.lineTo(x - 24, top + 60); c.stroke();
    c.fillStyle = '#777'; c.fillRect(x - 7, top + 36, 14, 12);
    c.strokeStyle = '#777'; c.lineWidth = 2; c.beginPath(); c.arc(x, top + 36, 5, Math.PI, 0); c.stroke();
  } else if (color === '#ff3333') {
    const g = c.createLinearGradient(0, top, 0, top + h);
    g.addColorStop(0, '#3a0505'); g.addColorStop(1, state === 'cleared' ? '#5a1d1d' : '#ff5a1f');
    c.fillStyle = g; c.fillRect(x - w, top - 20, w * 2, h + 30);
    if (state === 'open') for (let i = 0; i < 5; i++) {
      const fy = top + h - ((t / 12 + i * 17) % 60);
      c.fillStyle = `rgba(255,${150 + i * 20},60,0.8)`; c.fillRect(x - 18 + i * 9 + Math.sin(t / 200 + i) * 3, fy, 3, 3);
    }
  } else if (color === '#ff7900') {
    c.fillStyle = '#120800'; c.fillRect(x - w, top - 20, w * 2, h + 30);
    if (state === 'open') for (let i = 0; i < 4; i++) {
      const r = ((t / 18 + i * 14) % 56);
      c.strokeStyle = `rgba(255,121,0,${1 - r / 56})`; c.lineWidth = 2;
      c.beginPath(); c.arc(x, top + h - 8, r, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    }
    c.fillStyle = state === 'cleared' ? '#00ff66' : (Math.floor(t / 400) % 2 ? '#ff7900' : '#00ff66');
    c.fillRect(x - 2, top + h - 12, 4, 4);
  } else {
    c.fillStyle = '#05010c'; c.fillRect(x - w, top - 20, w * 2, h + 30);
    if (state === 'open') {
      for (let i = 0; i < 16; i++) {
        const a = t / 600 + i * (TAU / 16);
        const r = 6 + ((t / 25 + i * 7) % 26);
        c.fillStyle = i % 2 ? '#c084fc' : '#00e5ff';
        c.fillRect(x + Math.cos(a) * r - 1.5, top + 44 + Math.sin(a) * r * 1.3 - 1.5, 3, 3);
      }
      if (Math.random() < 0.15) { c.fillStyle = 'rgba(192,132,252,0.5)'; c.fillRect(x - w / 2, top + rand(10, h), w, rand(2, 5)); }
    } else { c.fillStyle = '#2a1840'; c.fillRect(x - w, top - 20, w * 2, h + 30); }
  }
  c.restore();
  // sign plate
  c.fillStyle = '#c9a227'; c.fillRect(x - 26, top - 20, 52, 13);
  c.fillStyle = '#1a1200'; c.font = '6px "Press Start 2P", monospace'; c.textAlign = 'center';
  c.fillText(n.label, x, top - 11);
  if (state === 'cleared') {
    c.fillStyle = '#00ff66'; c.font = 'bold 18px monospace';
    c.fillText(saveState.outcomes[n.id === 'door1' ? 'pizza' : n.id === 'door2' ? 'espacenet' : 'portfolio'] === 'spared' ? '♥' : '✓', x, top + 52);
  }
}

function shadow(c, x, y, w) { c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.ellipse(x, y, w, w * 0.35, 0, 0, TAU); c.fill(); }

function drawQahwa(c, x, y, t) {
  const bob = Math.round(Math.sin(t / 380) * 2);
  shadow(c, x, y + 2, 14);
  // steam
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2;
  for (let i = 0; i < 2; i++) { c.beginPath(); for (let k = 0; k < 14; k += 2) c.lineTo(x - 4 + i * 8 + Math.sin(t / 220 + k / 3 + i) * 2, y - 30 + bob - k); c.stroke(); }
  c.fillStyle = '#e8f8ff'; c.fillRect(x - 11, y - 26 + bob, 22, 24);
  c.fillStyle = '#00e5ff'; c.fillRect(x - 11, y - 8 + bob, 22, 4);
  c.fillStyle = '#6b3a1a'; c.fillRect(x - 9, y - 26 + bob, 18, 4);
  c.strokeStyle = '#e8f8ff'; c.lineWidth = 3; c.beginPath(); c.arc(x + 13, y - 15 + bob, 5, -Math.PI / 2, Math.PI / 2); c.stroke();
  const blink = (t % 3200) < 140;
  c.fillStyle = '#000';
  if (blink) { c.fillRect(x - 6, y - 17 + bob, 4, 1); c.fillRect(x + 2, y - 17 + bob, 4, 1); }
  else { c.fillRect(x - 6, y - 19 + bob, 3, 4); c.fillRect(x + 3, y - 19 + bob, 3, 4); }
  c.fillRect(x - 2, y - 12 + bob, 4, 1);
  c.fillStyle = '#ff9eb5'; c.fillRect(x - 9, y - 14 + bob, 3, 2); c.fillRect(x + 6, y - 14 + bob, 3, 2);
}

function drawDuck(c, x, y, t) {
  const sq = 1 + Math.sin(t / 260) * 0.05;
  shadow(c, x, y + 2, 13);
  c.save(); c.translate(x, y); c.scale(1 / sq, sq);
  c.fillStyle = '#ffd60a'; c.beginPath(); c.ellipse(0, -8, 13, 9, 0, 0, TAU); c.fill();
  c.beginPath(); c.arc(-5, -19, 7, 0, TAU); c.fill();
  c.fillStyle = '#ff8c00'; c.fillRect(-16, -20, 6, 4);
  c.fillStyle = '#000'; c.fillRect(-7, -22, 2, 3);
  c.fillStyle = '#ffe66d'; c.beginPath(); c.ellipse(4, -9, 6, 4, -0.4, 0, TAU); c.fill();
  c.restore();
}

function drawSaveStar(c, x, y, t) {
  glow(c, x, y - 10, 30, 'rgba(255,255,0,A)', 0.25 + 0.1 * Math.sin(t / 200));
  c.save(); c.translate(x, y - 10 + Math.sin(t / 300) * 2); c.rotate(t / 1600);
  c.fillStyle = '#ffff00';
  c.beginPath();
  for (let i = 0; i < 8; i++) { const r = i % 2 === 0 ? 11 : 4; const a = (i * Math.PI) / 4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.closePath(); c.fill();
  c.restore();
  for (let i = 0; i < 3; i++) {
    const a = t / 500 + i * 2.1;
    c.fillStyle = '#fff'; c.fillRect(x + Math.cos(a) * 16, y - 10 + Math.sin(a) * 12, 2, 2);
  }
}

function drawCactus(c, x, y) {
  shadow(c, x, y + 2, 12);
  c.fillStyle = '#7c3f1d'; c.fillRect(x - 10, y - 12, 20, 14);
  c.fillStyle = '#9a5428'; c.fillRect(x - 12, y - 14, 24, 4);
  c.fillStyle = '#2f9e44'; c.fillRect(x - 4, y - 38, 8, 26);
  c.fillRect(x - 12, y - 30, 6, 4); c.fillRect(x - 12, y - 34, 4, 6);
  c.fillRect(x + 6, y - 26, 6, 4); c.fillRect(x + 8, y - 32, 4, 8);
  c.fillStyle = '#ff6b9d'; c.fillRect(x - 2, y - 41, 4, 3);
}

function drawVault(c, x, y, t) {
  const open = defeated('portfolio');
  if (open) glow(c, x, y - 20, 80, 'rgba(255,215,0,A)', 0.25 + 0.08 * Math.sin(t / 250));
  shadow(c, x, y + 4, 34);
  const g = c.createLinearGradient(x - 32, 0, x + 32, 0);
  g.addColorStop(0, '#8a6d1a'); g.addColorStop(0.5, open ? '#ffe680' : '#c9a227'); g.addColorStop(1, '#8a6d1a');
  c.fillStyle = g; c.fillRect(x - 32, y - 52, 64, 54);
  c.fillStyle = '#5a4510'; c.fillRect(x - 32, y - 52, 64, 4); c.fillRect(x - 32, y - 2, 64, 4);
  c.strokeStyle = '#5a4510'; c.lineWidth = 3; c.beginPath(); c.arc(x, y - 25, 12, 0, TAU); c.stroke();
  c.save(); c.translate(x, y - 25); c.rotate(open ? t / 300 : 0);
  c.fillStyle = '#5a4510'; c.fillRect(-1.5, -10, 3, 20); c.fillRect(-10, -1.5, 20, 3);
  c.restore();
  ['pizza', 'espacenet', 'portfolio'].forEach((id, i) => {
    c.fillStyle = defeated(id) ? ['#ff3333', '#ff7900', '#ff0000'][i] : '#3a2d08';
    c.fillRect(x - 24 + i * 20, y - 48, 8, 8);
  });
  if (open) {
    const sx = ((t / 6) % 120) - 30;
    c.save(); c.beginPath(); c.rect(x - 32, y - 52, 64, 54); c.clip();
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.beginPath(); c.moveTo(x - 32 + sx, y - 52); c.lineTo(x - 20 + sx, y - 52); c.lineTo(x - 40 + sx, y + 2); c.lineTo(x - 52 + sx, y + 2); c.fill();
    c.restore();
    for (let i = 0; i < 4; i++) { const a = t / 400 + i * 1.6; c.fillStyle = '#fff6a8'; c.fillRect(x + Math.cos(a) * 40, y - 26 + Math.sin(a * 1.3) * 30, 2, 2); }
  }
}

function drawPlayer(c, t) {
  const x = Math.round(player.x), y = Math.round(player.y);
  const step = player.moving ? Math.floor(player.anim / 8) % 2 : -1;
  const bob = step === 1 ? -1 : 0;
  shadow(c, x, y, 10);
  c.fillStyle = '#1e293b';
  if (step === -1) { c.fillRect(x - 6, y - 7, 5, 7); c.fillRect(x + 1, y - 7, 5, 7); }
  else if (step === 0) { c.fillRect(x - 6, y - 8, 5, 8); c.fillRect(x + 1, y - 6, 5, 5); }
  else { c.fillRect(x - 6, y - 6, 5, 5); c.fillRect(x + 1, y - 8, 5, 8); }
  // sweater
  c.fillStyle = '#3b82f6'; c.fillRect(x - 8, y - 20 + bob, 16, 13);
  c.fillStyle = '#ec4899'; c.fillRect(x - 8, y - 16 + bob, 16, 3); c.fillRect(x - 8, y - 11 + bob, 16, 2);
  // arms
  c.fillStyle = '#3b82f6';
  const sw = player.moving ? (step ? 1 : -1) : 0;
  c.fillRect(x - 11, y - 19 + bob + sw, 3, 10); c.fillRect(x + 8, y - 19 + bob - sw, 3, 10);
  // badge
  if (player.dir !== 'up') { c.fillStyle = '#fff'; c.fillRect(x + 2, y - 18 + bob, 4, 5); c.fillStyle = '#ff0000'; c.fillRect(x + 3, y - 17 + bob, 2, 1); }
  // head
  c.fillStyle = '#f5c08a'; c.fillRect(x - 7, y - 32 + bob, 14, 12);
  c.fillStyle = '#3b1f0b';
  c.fillRect(x - 8, y - 34 + bob, 16, 5);
  if (player.dir === 'up') c.fillRect(x - 8, y - 34 + bob, 16, 12);
  else { c.fillRect(x - 8, y - 30 + bob, 2, 5); c.fillRect(x + 6, y - 30 + bob, 2, 5); }
  c.fillStyle = '#1a1a1a';
  if (player.dir === 'down') { c.fillRect(x - 4, y - 26 + bob, 2, 3); c.fillRect(x + 2, y - 26 + bob, 2, 3); }
  else if (player.dir === 'left') c.fillRect(x - 5, y - 26 + bob, 2, 3);
  else if (player.dir === 'right') c.fillRect(x + 3, y - 26 + bob, 2, 3);
}

// Portraits for the dialogue box (36x36 internal)
function drawFace(face, t) {
  const c = faceCtx;
  c.clearRect(0, 0, 36, 36);
  const talking = isTyping() && Math.floor(t / 90) % 2 === 0;
  if (face === 'qahwa') {
    c.fillStyle = '#e8f8ff'; c.fillRect(6, 8, 22, 24);
    c.fillStyle = '#6b3a1a'; c.fillRect(8, 8, 18, 4);
    c.fillStyle = '#00e5ff'; c.fillRect(6, 26, 22, 3);
    c.strokeStyle = '#e8f8ff'; c.lineWidth = 3; c.beginPath(); c.arc(30, 19, 4, -Math.PI / 2, Math.PI / 2); c.stroke();
    c.fillStyle = '#000'; c.fillRect(11, 15, 3, 4); c.fillRect(20, 15, 3, 4);
    c.fillRect(15, 21, 4, talking ? 3 : 1);
    c.fillStyle = '#ff9eb5'; c.fillRect(8, 20, 2, 2); c.fillRect(24, 20, 2, 2);
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1;
    c.beginPath(); for (let k = 0; k < 7; k++) c.lineTo(14 + Math.sin(t / 200 + k) * 1.5, 6 - k); c.stroke();
  } else if (face === 'duck') {
    c.fillStyle = '#ffd60a'; c.beginPath(); c.arc(18, 18, 12, 0, TAU); c.fill();
    c.fillStyle = '#000'; c.fillRect(12, 13, 3, 4); c.fillRect(21, 13, 3, 4);
    c.fillStyle = '#ff8c00'; c.fillRect(12, 21, 12, talking ? 6 : 3);
    if (talking) { c.fillStyle = '#7a2e00'; c.fillRect(14, 23, 8, 2); }
  }
}

owCanvas.addEventListener('click', (e) => {
  if (currentScene !== 'overworld') return;
  SFX.init();
  if (talk.pages) { if (!talk.pages[talk.idx].choices) advanceTalk(); return; }
  const rect = owCanvas.getBoundingClientRect();
  const cx = ((e.clientX - rect.left) / rect.width) * 640;
  const cy = ((e.clientY - rect.top) / rect.height) * 360;
  for (const n of roomNodes()) {
    const hitY = n.ix !== undefined ? n.y : n.y - 14;
    if (Math.abs(cx - n.x) < 30 && Math.abs(cy - hitY) < 34) {
      const p = nodeReachPoint(n);
      const tgt = n.solid ? { x: n.x, y: clamp(n.y + n.solid + 22, 118, 340) } : { x: p.x, y: clamp(p.y, 118, 340) };
      walkTarget = { x: tgt.x, y: tgt.y, node: n, stuck: 0 };
      SFX.move();
      return;
    }
  }
  walkTarget = { x: clamp(cx, 24, 616), y: clamp(cy, 118, 340), node: null, stuck: 0 };
});
$('overworld-dialogue').addEventListener('click', () => { if (talk.pages && !talk.pages[talk.idx].choices) advanceTalk(); });
