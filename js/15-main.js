'use strict';
// Part of MOHAMED REDA // PORTFOLIO.EXE. Files share one global scope and are
// loaded in order by index.html. See README.md > Project structure.

/* =======================================================================
   14. MAIN LOOP (fixed 60 Hz simulation, render every frame)
   ======================================================================= */
function step() {
  if (recruiterOpen || modalOpen) return;
  updateOverworld();
  if (currentScene === 'battle') {
    if (battle.phase === 'TIMING') stepTiming();
    else if (battle.phase === 'ANIM') stepAnim();
    else if (battle.phase === 'DODGE') stepDodge();
    else if (battle.phase === 'SHATTER') stepShatter();
    stepFx();
  }
}
let last = performance.now(), acc = 0;
const DT = 1000 / 60;
function mainLoop(now) {
  acc += Math.min(100, now - last);
  last = now;
  while (acc >= DT) { step(); acc -= DT; }
  drawBg(now);
  drawOverworld(now);
  if (currentScene === 'overworld' && talk.pages) drawFace(talk.pages[talk.idx].face, now);
  drawBossStage(now);
  drawArena();
  requestAnimationFrame(mainLoop);
}

function boot() {
  loadSave();
  resizeBg();
  refreshTitle();
  updateZoneBadge();
  updateGearHUD();
  requestAnimationFrame(mainLoop);
}
if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
