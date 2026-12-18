'use strict';
// Part of MOHAMED REDA // PORTFOLIO.EXE. Files share one global scope and are
// loaded in order by index.html. See README.md > Project structure.

/* =======================================================================
   13. INPUT
   ======================================================================= */
actionBtns().forEach((btn) => {
  btn.addEventListener('click', () => activateAction(btn.dataset.act));
  btn.addEventListener('mouseenter', () => { if (battle.phase === 'MENU') { battle.menuIdx = actionBtns().indexOf(btn); renderActionSel(); } });
});
$('battle-arena-wrap').addEventListener('click', () => {
  if (currentScene !== 'battle') return;
  SFX.init();
  if (battle.phase === 'MESSAGE') advanceMessage();
  else if (battle.phase === 'TIMING') registerStrike(battle.timing.pos);
});

const DIR_KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
function onDirPress(dir) {
  if (recruiterOpen || modalOpen || chapterCardOn) return;
  if (currentScene === 'title') {
    if (dir === 'up' || dir === 'down') { setTitleIdx((titleIdx + (dir === 'up' ? TITLE_BTNS.length - 1 : 1)) % TITLE_BTNS.length); SFX.move(); }
  } else if (currentScene === 'overworld') {
    if (talk.pages && talk.choicesShown && (dir === 'left' || dir === 'right')) {
      talk.choiceIdx = (talk.choiceIdx + 1) % talk.pages[talk.idx].choices.length;
      refreshChoices(); SFX.move();
    }
  } else if (currentScene === 'battle') {
    if (battle.phase === 'MENU' && (dir === 'left' || dir === 'right')) {
      battle.menuIdx = (battle.menuIdx + (dir === 'left' ? 3 : 1)) % 4;
      renderActionSel(); SFX.move();
    } else if (battle.phase === 'SUBMENU') {
      const n = battle.subButtons.length;
      const cols = getComputedStyle($('battle-submenu')).gridTemplateColumns.split(' ').length;
      const stepBy = { left: -1, right: 1, up: -cols, down: cols }[dir];
      let i = battle.subIdx;
      for (let tries = 0; tries < n; tries++) {
        i = clamp(i + stepBy, 0, n - 1);
        if (!battle.subButtons[i].disabled) break;
      }
      if (i !== battle.subIdx) { battle.subIdx = i; renderSubSel(); SFX.move(); }
    } else if (battle.phase === 'DODGE' && A.soul === 'green') {
      A.shieldDir = dir;
    }
  }
}
function onConfirm() {
  if (recruiterOpen || modalOpen || chapterCardOn) return;
  SFX.init();
  if (currentScene === 'title') {
    SFX.confirm();
    titleSelect(titleIdx);
  } else if (currentScene === 'overworld') {
    if (talk.pages) { advanceTalk(); return; }
    const n = getNearestNode();
    if (n) { SFX.confirm(); n.interact(); }
  } else if (currentScene === 'battle') {
    if (battle.phase === 'MESSAGE') advanceMessage();
    else if (battle.phase === 'MENU') { if (isTyping()) finishTypewriter(); activateAction(actionBtns()[battle.menuIdx].dataset.act); }
    else if (battle.phase === 'SUBMENU') { const b = battle.subButtons[battle.subIdx]; if (b && !b.disabled) b.click(); }
    else if (battle.phase === 'TIMING') registerStrike(battle.timing.pos);
    else if (battle.phase === 'GAMEOVER') { if (isTyping()) finishTypewriter(); else retryBattle(); }
  }
}
function onBack() {
  if (currentScene === 'battle' && battle.phase === 'SUBMENU') { SFX.back(); enterMenu(); }
  else if (currentScene === 'battle' && battle.phase === 'MESSAGE' && isTyping()) finishTypewriter();
  else if (currentScene === 'overworld' && talk.pages && isTyping()) finishTypewriter();
}

window.addEventListener('keydown', (e) => {
  const tag = document.activeElement && document.activeElement.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA';
  if (e.code === 'Escape') { e.preventDefault(); if (modalOpen) closeModal(); else toggleRecruiterMode(); return; }
  if (typing || recruiterOpen) return;
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (DIR_KEYS[e.code]) onDirPress(DIR_KEYS[e.code]);
  if (e.code === 'KeyZ' || e.code === 'Enter' || e.code === 'Space') onConfirm();
  if (e.code === 'KeyX' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') onBack();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });
window.addEventListener('blur', () => Object.keys(keys).forEach((k) => (keys[k] = false)));

// Game buttons shouldn't keep focus (Space/Enter would re-click them)
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b && !b.closest('form')) setTimeout(() => b.blur(), 0);
});

document.querySelectorAll('.dpad-btn').forEach((btn) => {
  const code = btn.dataset.key;
  const down = (e) => { e.preventDefault(); SFX.init(); keys[code] = true; onDirPress(DIR_KEYS[code]); };
  const up = (e) => { e.preventDefault(); keys[code] = false; };
  btn.addEventListener('touchstart', down, { passive: false });
  btn.addEventListener('touchend', up, { passive: false });
  btn.addEventListener('touchcancel', up, { passive: false });
  btn.addEventListener('mousedown', down);
  btn.addEventListener('mouseup', up);
  btn.addEventListener('mouseleave', up);
});
$('touch-z').addEventListener('click', () => onConfirm());
$('touch-x').addEventListener('click', () => onBack());

TITLE_BTNS.forEach((id, k) => {
  $(id).addEventListener('click', () => { if (chapterCardOn) return; SFX.init(); SFX.confirm(); setTitleIdx(k); titleSelect(k); });
  $(id).addEventListener('mouseenter', () => setTitleIdx(k));
});

// Recruiter Mode: drop whatever is happening and go straight to the Trophy Room.
function toggleRecruiterMode() {
  Object.keys(keys).forEach((k) => (keys[k] = false));
  if (currentScene === 'overworld' && room === 'trophy') { if (!talk.pages) owTalk(['* You\'re already in the Trophy Room!']); return; }
  skipToken++;
  ['gameover', 'fakeout-overlay', 'transition'].forEach((id) => $(id).classList.remove('active', 'glitching'));
  hideBubble();
  battle.phase = 'NONE';
  A.bullets = [];
  SFX.confirm();
  saveState.seenIntro = true;
  writeSave();
  if (currentScene !== 'overworld') setScene('overworld');
  goRoom('trophy', 320, 312, () => {
    if (!talkOnce('rskip')) owTalk([
      '* RECRUITER MODE: skipping straight to the good part.',
      '* Welcome to the TROPHY ROOM. Every project is on display here, plus an ABOUT ME portrait and a framed CV with my contact info.',
      '* (Walk up to an exhibit and press Z to inspect it.)\n* (The bosses are still in the hall if you change your mind. Use the EXIT.)'
    ]);
  });
}
$('btn-recruiter').addEventListener('click', () => toggleRecruiterMode());

$('btn-sfx').addEventListener('click', () => {
  SFX.enabled = !SFX.enabled;
  $('btn-sfx').textContent = `[SFX: ${SFX.enabled ? 'ON' : 'OFF'}]`;
  if (SFX.enabled) SFX.confirm();
});
$('btn-music').addEventListener('click', () => {
  Music.enabled = !Music.enabled;
  $('btn-music').textContent = `[MUSIC: ${Music.enabled ? 'ON' : 'OFF'}]`;
});

function closeModal() { modalOpen = false; $('custom-modal').classList.remove('active'); }
$('btn-reset').addEventListener('click', () => { modalOpen = true; $('custom-modal').classList.add('active'); });
$('modal-cancel').addEventListener('click', closeModal);
$('modal-confirm').addEventListener('click', () => {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  saveState = freshSave();
  writeSave();
  closeModal();
  $('gameover').classList.remove('active');
  battle.phase = 'NONE';
  player.x = 150; player.y = 220;
  room = 'hall';
  SFX.back();
  setScene('title');
});

$('go-retry').addEventListener('click', retryBattle);
$('go-hall').addEventListener('click', () => { $('gameover').classList.remove('active'); battle.phase = 'NONE'; setScene('overworld'); });
$('go-recruiter').addEventListener('click', () => toggleRecruiterMode(true));



window.addEventListener('resize', () => { resizeBg(); if (battle.phase === 'DODGE') resizeArena(); });
['pointerdown', 'keydown', 'touchstart'].forEach((ev) => window.addEventListener(ev, () => {
  SFX.init();
  if (!Music.timer && currentScene !== 'title') {
    const want = currentScene === 'overworld' ? (room === 'trophy' ? 'ending' : 'hall') : currentScene === 'battle' && battle.boss && !['SHATTER', 'GAMEOVER'].includes(battle.phase) ? battle.boss.music : null;
    if (want) Music.play(want);
  }
}, { passive: true }));

/* ---------- Phones: landscape only ----------
   Android (Chrome, Samsung Internet) can lock the screen to landscape, but only
   in fullscreen, after a tap. iOS can't: there the rotate screen asks instead. */
const isTouch = matchMedia('(pointer: coarse)').matches;
const canLock = !!(document.documentElement.requestFullscreen && screen.orientation && screen.orientation.lock);
if (canLock) document.body.classList.add('can-lock');
function goLandscape() {
  if (!isTouch || !canLock) return;
  const lock = () => screen.orientation.lock('landscape').catch(() => {});
  if (document.fullscreenElement) { lock(); return; }
  document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(lock).catch(() => {});
}
$('rotate-btn').addEventListener('click', goLandscape);
window.addEventListener('orientationchange', () => setTimeout(() => { resizeBg(); if (battle.phase === 'DODGE') resizeArena(); }, 250));
