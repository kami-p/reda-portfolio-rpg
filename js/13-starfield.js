'use strict';
// Part of MOHAMED REDA // PORTFOLIO.EXE. Files share one global scope and are
// loaded in order by index.html. See README.md > Project structure.

/* =======================================================================
   12. BACKGROUND STARFIELD
   ======================================================================= */
const bgC = $('bg-stars');
const bgCtx = bgC.getContext('2d');
let bgStars = [];
let shooting = null;
function resizeBg() {
  bgC.width = window.innerWidth; bgC.height = window.innerHeight;
  bgStars = Array.from({ length: Math.floor((bgC.width * bgC.height) / 9000) }, () => ({ x: rand(0, bgC.width), y: rand(0, bgC.height), s: rand(0.5, 1.8), p: rand(0, TAU) }));
}
function drawBg(t) {
  const c = bgCtx;
  c.clearRect(0, 0, bgC.width, bgC.height);
  const dim = currentScene === 'battle' ? 0.35 : 1;
  bgStars.forEach((s) => { c.fillStyle = `rgba(255,255,255,${dim * (0.15 + 0.4 * Math.abs(Math.sin(t / 1200 + s.p)))})`; c.fillRect(s.x, s.y, s.s, s.s); });
  if (!shooting && Math.random() < 0.003) shooting = { x: rand(0, bgC.width), y: rand(0, bgC.height * 0.4), life: 40 };
  if (shooting) {
    c.strokeStyle = `rgba(255,255,255,${shooting.life / 40 * dim})`; c.lineWidth = 2;
    c.beginPath(); c.moveTo(shooting.x, shooting.y); c.lineTo(shooting.x - 40, shooting.y - 14); c.stroke();
    shooting.x += 9; shooting.y += 3; if (--shooting.life <= 0) shooting = null;
  }
}
