'use strict';
// Part of MOHAMED REDA // PORTFOLIO.EXE. Files share one global scope and are
// loaded in order by index.html. See README.md > Project structure.

/* =======================================================================
   2. SAVE STATE
   ======================================================================= */
/* -----------------------------------------------------------------------
   ACTS (chapters). Every school = one ACT.
   HOW TO ADD ACT 2 (ESIAI OUJDA) LATER:
     1. Add its bosses to BOSSES + PATTERNS (new ids, e.g. 'esai1').
     2. Add their links to PROJECT_LINKS and their trophies to EXHIBITS.
     3. List the boss ids in ACTS[1].bosses, fill in subtitle.
     4. Write onEnter() (e.g. goRoom('hall2', ...)) and set status: 'open'.
   The title screen button and the sealed Trophy Room door both read
   from this table, so they unlock automatically.
   ----------------------------------------------------------------------- */
const ACTS = [
  { num: 1, title: 'EST OUJDA', subtitle: 'DUT Web Design & Digital Marketing · 2024–2026',
    status: 'open', bosses: ['pizza', 'espacenet', 'portfolio'] },
  { num: 2, title: 'ESIAI OUJDA', subtitle: 'Engineering cycle · Computer Science & AI · coming soon',
    status: 'coming_soon', bosses: [], onEnter: null,
    teaser: [
      '* A sealed door, humming with blue light.\n* The sign reads: "ACT 2 — ESIAI OUJDA".',
      '* Behind it you hear keyboards.\n* Lots of keyboards.\n* Someone is learning something new.',
      '* "UNDER CONSTRUCTION.\n*  New projects compiling...\n*  Come back soon."'
    ] }
];
const actOpen = (n) => { const a = ACTS[n - 1]; return !!(a && a.status === 'open' && (n === 1 || a.onEnter)); };
function enterAct(n) {
  const a = ACTS[n - 1];
  if (!a) return false;
  if (actOpen(n) && n > 1) { a.onEnter(); return true; }
  return false;
}

const SAVE_KEY = 'reda_portfolio_rpg_v2';
const BOSS_IDS = ACTS[0].bosses;
function freshSave() {
  return {
    outcomes: { pizza: null, espacenet: null, portfolio: null },
    deaths: { pizza: 0, espacenet: 0, portfolio: 0 },
    hp: 20, seenIntro: false, talked: {}
  };
}
let saveState = freshSave();
const defeated = (id) => !!saveState.outcomes[id];
const progress = () => BOSS_IDS.filter(defeated).length;
const getLV = () => 1 + progress();
const maxHp = () => 16 + 4 * getLV();

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && p.outcomes) {
        const f = freshSave();
        saveState = {
          ...f, ...p,
          outcomes: { ...f.outcomes, ...p.outcomes },
          deaths: { ...f.deaths, ...(p.deaths || {}) },
          talked: { ...(p.talked || {}) }
        };
      }
    }
  } catch (e) {}
  saveState.hp = clamp(saveState.hp | 0, 1, maxHp());
}
function writeSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveState)); } catch (e) {}
  updateGearHUD();
}
