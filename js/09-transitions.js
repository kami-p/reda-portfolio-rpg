'use strict';
// Part of MOHAMED REDA // PORTFOLIO.EXE. Files share one global scope and are
// loaded in order by index.html. See README.md > Project structure.

/* =======================================================================
   7. TRANSITIONS & BOSS 3 FAKEOUT
   ======================================================================= */
let skipToken = 0; // bumped by Recruiter Mode so pending battle transitions are dropped
function encounter(cb) {
  const tok = skipToken;
  const ov = $('transition');
  ov.classList.add('active');
  Music.stop();
  SFX.encounter();
  setTimeout(() => { if (tok === skipToken) cb(); }, 620);
  setTimeout(() => ov.classList.remove('active'), 820);
}

function triggerBoss3Fakeout() {
  const tok = skipToken;
  const ov = $('fakeout-overlay');
  Music.stop();
  ov.classList.add('active');
  ov.classList.remove('glitching');
  $('fakeout-title').textContent = 'THANK YOU FOR PLAYING';
  $('fakeout-sub').textContent = 'END OF PORTFOLIO';
  const cr = $('fakeout-credits');
  cr.innerHTML = 'DESIGN ........ MOHAMED REDA<br>CODE .......... MOHAMED REDA<br>COFFEE ........ QAHWA<br>DEBUGGING ..... THE DUCK';
  cr.style.animation = 'none'; void cr.offsetWidth; cr.style.animation = '';
  SFX.heal();
  const glyphs = '█▓▒░<>/{}#$%&@!?01';
  let scr = null;
  setTimeout(() => {
    ov.classList.add('glitching');
    SFX.glitch();
    scr = setInterval(() => {
      $('fakeout-title').textContent = 'THANK YOU FOR PLAYING'.split('').map((ch) => (Math.random() < 0.45 ? pick(glyphs) : ch)).join('');
      cr.innerHTML = cr.innerHTML.replace(/[A-Z]/g, (m) => (Math.random() < 0.08 ? pick(glyphs) : m));
    }, 60);
  }, 2300);
  setTimeout(() => {
    clearInterval(scr);
    $('fakeout-title').textContent = 'ERR // PROJECT_03_DETECTED';
    $('fakeout-sub').textContent = 'wait. you\'re not done yet.';
    SFX.glitch();
  }, 3100);
  setTimeout(() => {
    if (tok !== skipToken) return;
    ov.classList.remove('active', 'glitching');
    encounter(() => startBattle('portfolio'));
  }, 4000);
}
