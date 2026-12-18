'use strict';
// Part of MOHAMED REDA // PORTFOLIO.EXE. Files share one global scope and are
// loaded in order by index.html. See README.md > Project structure.

/* =======================================================================
   4. SCENES & GLOBAL STATE
   ======================================================================= */
const scenes = { title: $('scene-title'), overworld: $('scene-overworld'), battle: $('scene-battle') };
let room = 'hall'; // 'hall' or 'trophy' (both live in the overworld scene)
let currentScene = 'title';
let recruiterOpen = false;
let modalOpen = false;
const keys = {};
let titleIdx = 0;

function setScene(name) {
  currentScene = name;
  Object.keys(scenes).forEach((k) => scenes[k].classList.toggle('active', k === name));
  updateZoneBadge();
  hideBubble();
  if (name === 'title') { Music.stop(); refreshTitle(); }
  if (name === 'overworld') {
    updateGearHUD();
    Music.play(room === 'trophy' ? 'ending' : 'hall');
    talk.pages = null;
    walkTarget = null;
    idleHint();
    if (!saveState.seenIntro) {
      saveState.seenIntro = true;
      writeSave();
      owTalk(PROLOGUE);
    }
  }
}

function updateZoneBadge() {
  const lv = getLV();
  const labels = {
    title: `TITLE // LV ${lv}`,
    overworld: room === 'trophy' ? `ACT 1 · TROPHY ROOM // LV ${lv}` : `ACT 1 · HALL OF PROJECTS // LV ${lv}`,
    battle: battle.id === 'portfolio' ? 'B̷A̴T̵T̶L̷E̸ // LV ?' : `BATTLE // LV ${lv}`
  };
  $('zone-badge').textContent = labels[currentScene] || `LV ${lv}`;
}

function updateGearHUD() {
  $('gear-1').classList.toggle('unlocked', defeated('pizza'));
  $('gear-2').classList.toggle('unlocked', defeated('espacenet'));
  $('gear-3').classList.toggle('unlocked', defeated('portfolio'));
  const s = progress();
  const next = [
    'NEXT: RED KITCHEN DOOR (PROJECT 1)',
    'NEXT: ORANGE TELECOM GATE (PROJECT 2)',
    'NEXT: ??? (THE NEW DOOR)',
    'NEXT: OPEN THE TROPHY VAULT!'
  ][s];
  $('hud-objective').textContent = room === 'trophy' ? 'TROPHY ROOM: INSPECT THE EXHIBITS' : next;
}

function refreshTitle() {
  const s = progress();
  $('start-label').textContent = (s > 0 || saveState.seenIntro) ? `ACT 1 — EST OUJDA · CONTINUE (LV ${getLV()})` : 'ACT 1 — EST OUJDA (~5 min)';
  refreshAct2Button();
  setTitleIdx(titleIdx);
}
const TITLE_BTNS = ['btn-start-game', 'btn-title-act2', 'btn-title-recruiter'];
function setTitleIdx(i) {
  titleIdx = clamp(i, 0, TITLE_BTNS.length - 1);
  TITLE_BTNS.forEach((id, k) => $(id).classList.toggle('selected', titleIdx === k));
}
function titleSelect(i) {
  goLandscape(); // phones: fullscreen + landscape lock where the browser allows it
  if (i === 0) startAct1();
  else if (i === 1) {
    if (actOpen(2)) { setScene('overworld'); enterAct(2); }
    else {
      const note = $('title-note');
      note.textContent = '* ACT 2 is still compiling. Check back soon!';
      clearTimeout(titleSelect._t);
      titleSelect._t = setTimeout(() => { note.textContent = ''; }, 2600);
    }
  } else toggleRecruiterMode(true);
}
function refreshAct2Button() {
  const open = actOpen(2);
  $('btn-title-act2').classList.toggle('locked', !open);
  $('act2-label').innerHTML = `ACT 2 — ${ACTS[1].title}` + (open ? '' : ' <small class="soon">· COMING SOON</small>');
}

// Deltarune-style chapter card: black screen, "ACT N / TITLE", then fade.
let chapterCardOn = false;
function showChapterCard(n, after) {
  const a = ACTS[n - 1];
  $('cc-act').textContent = `ACT ${a.num}`;
  $('cc-title').textContent = a.title;
  $('cc-sub').textContent = a.subtitle || '';
  const el = $('chapter-card');
  chapterCardOn = true;
  el.classList.add('show');
  try { SFX.confirm(); } catch (e) { /* audio optional */ }
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => { chapterCardOn = false; if (after) after(); }, 600);
  }, 2400);
}
function startAct1() {
  if (!saveState.seenIntro) showChapterCard(1, () => setScene('overworld'));
  else setScene('overworld');
}
