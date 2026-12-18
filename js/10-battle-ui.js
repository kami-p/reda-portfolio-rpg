'use strict';
// Part of MOHAMED REDA // PORTFOLIO.EXE. Files share one global scope and are
// loaded in order by index.html. See README.md > Project structure.

/* =======================================================================
   8. BATTLE STATE & UI
   ======================================================================= */
const bossCanvas = $('boss-canvas');
const bossCtx = bossCanvas.getContext('2d');
const dodgeCanvas = $('dodge-canvas');
const dodgeCtx = dodgeCanvas.getContext('2d');

const battle = {
  boss: null, id: null, bossHp: 0, mercy: 0, tp: 0, turn: 0, patternIdx: 0, phase: 'NONE',
  menuIdx: 0, subIdx: 0, subButtons: [], msgPages: [], msgIdx: 0, msgThen: null,
  actsUsed: new Set(), items: [], refused: false, nanShown: false, hurtT: 0, slashT: 0,
  dustT: -1, spared: false, soulsSeen: new Set(), swapped: false, swapDone: false, swapText: null,
  timing: null, anim: null, tauntsSeen: new Set(), bubbleT: 0
};
const ease = () => Math.min(3, saveState.deaths[battle.id] || 0);

function startBattle(id, opts = {}) {
  const b = BOSSES[id];
  Object.assign(battle, {
    boss: b, id, bossHp: b.maxHp, mercy: 0, tp: 0, turn: 0, patternIdx: 0, menuIdx: 0,
    actsUsed: new Set(), items: ITEMS.map((x) => ({ ...x })), refused: false, nanShown: false,
    hurtT: 0, slashT: 0, dustT: -1, spared: false, soulsSeen: new Set(['red']), swapped: false,
    swapDone: false, swapText: null, timing: null, anim: null, tauntsSeen: new Set(), bubbleT: 0
  });
  if (opts.retry) saveState.hp = maxHp();
  saveState.hp = clamp(saveState.hp, 1, maxHp());
  A.bullets = []; A.fx = [];
  $('boss-name-label').textContent = b.name;
  $('boss-name-label').style.color = b.accent;
  $('boss-stats-label').textContent = b.stats;
  applyActionOrder();
  updateBattleBars();
  setScene('battle');
  Music.play(b.music);
  showBattleView('text');
  setActionButtonsEnabled(false);
  say(opts.retry ? b.retryIntro : b.intro, enterMenu);
  if (opts.retry && ease() > 0) battle.msgPages.push('* (It seems to be going a little easier on you now.)');
}

function updateBattleBars() {
  if (!battle.boss) return;
  $('boss-hp-fill').style.width = Math.max(0, (battle.bossHp / battle.boss.maxHp) * 100) + '%';
  $('mercy-fill').style.width = battle.mercy + '%';
  $('mercy-pct').textContent = `MERCY ${battle.mercy}%`;
  $('mercy-outer').classList.toggle('full', battle.mercy >= 100);
  $('player-lv').textContent = getLV();
  $('player-hp-fill').style.width = Math.max(0, (saveState.hp / maxHp()) * 100) + '%';
  $('player-hp-text').textContent = `${saveState.hp} / ${maxHp()}`;
  $('tp-fill').style.width = battle.tp + '%';
  $('tp-text').textContent = `TP ${Math.floor(battle.tp)}%`;
  $('tp-bar').classList.toggle('ready', battle.tp >= 50);
  document.querySelector('.ut-action[data-act="MERCY"]').classList.toggle('spare-glow', battle.mercy >= 100);
}

const actionBtns = () => [...$('action-buttons').children];
function applyActionOrder() {
  const wrap = $('action-buttons');
  const order = battle.swapped ? ['MERCY', 'ACT', 'ITEM', 'FIGHT'] : ['FIGHT', 'ACT', 'ITEM', 'MERCY'];
  order.forEach((a) => wrap.appendChild(wrap.querySelector(`[data-act="${a}"]`)));
}
const ICONS = { FIGHT: '⚔', ACT: '★', ITEM: '☕', MERCY: '✖' };
function renderActionSel() {
  actionBtns().forEach((btn, i) => {
    const on = battle.phase === 'MENU' && i === battle.menuIdx;
    btn.classList.toggle('active-btn', on);
    btn.querySelector('.ico').textContent = on ? '♥' : ICONS[btn.dataset.act];
  });
}
function setActionButtonsEnabled(on) {
  actionBtns().forEach((btn) => { btn.disabled = !on; });
  renderActionSel();
}
function showBattleView(mode) {
  $('battle-text-view').style.display = mode === 'text' ? 'flex' : 'none';
  $('battle-submenu').style.display = mode === 'submenu' ? 'grid' : 'none';
  $('timing-wrap').style.display = mode === 'timing' ? 'flex' : 'none';
  $('dodge-canvas').style.display = mode === 'dodge' ? 'block' : 'none';
  $('battle-arena-wrap').classList.toggle('dodging', mode === 'dodge');
}
function typeBattle(text) { startTypewriter($('battle-dialogue'), text, battle.boss.blip); }

function say(pages, then) {
  battle.phase = 'MESSAGE';
  battle.msgPages = Array.isArray(pages) ? [...pages] : [pages];
  battle.msgIdx = 0;
  battle.msgThen = then;
  showBattleView('text');
  setActionButtonsEnabled(false);
  $('battle-prompt').textContent = '[Z / CLICK]';
  typeBattle(battle.msgPages[0]);
}
function advanceMessage() {
  if (isTyping()) { finishTypewriter(); return; }
  battle.msgIdx++;
  if (battle.msgIdx < battle.msgPages.length) { typeBattle(battle.msgPages[battle.msgIdx]); return; }
  const cb = battle.msgThen;
  battle.msgThen = null;
  if (cb) cb();
}

function enterMenu() {
  battle.phase = 'MENU';
  applyActionOrder();
  showBattleView('text');
  setActionButtonsEnabled(true);
  $('battle-prompt').textContent = '[◀ ▶ CHOOSE · Z CONFIRM]';
  const b = battle.boss;
  let txt;
  if (battle.swapText) { txt = battle.swapText; battle.swapText = null; }
  else if (battle.mercy >= 100) txt = b.flavorSpare;
  else if (battle.bossHp / b.maxHp < 0.35) txt = b.flavorLow;
  else txt = b.flavor[battle.turn % b.flavor.length];
  typeBattle(txt);
  updateBattleBars();
}

function activateAction(act) {
  if (battle.phase !== 'MENU') return;
  SFX.confirm();
  if (act === 'FIGHT') startTiming();
  else openSubmenu(act);
}

function addMercy(n) {
  if (battle.mercy >= 100) return;
  battle.mercy = Math.min(100, battle.mercy + n);
  const f = $('mercy-float');
  f.textContent = battle.mercy >= 100 ? 'MERCY 100%!' : `+${n}% MERCY`;
  f.classList.remove('pop'); void f.offsetWidth; f.classList.add('pop');
  if (battle.mercy >= 100) setTimeout(() => SFX.spare(), 200);
  updateBattleBars();
}

function openSubmenu(type) {
  battle.phase = 'SUBMENU';
  showBattleView('submenu');
  const sub = $('battle-submenu');
  sub.innerHTML = '';
  const add = (label, fn, cls = '', disabled = false) => {
    const btn = document.createElement('button');
    btn.className = 'sub-btn ' + cls;
    btn.type = 'button';
    btn.textContent = label;
    btn.disabled = disabled;
    btn.onclick = (e) => { e.stopPropagation(); if (btn.disabled) return; SFX.confirm(); fn(); };
    btn.onmouseenter = () => { battle.subIdx = [...sub.children].indexOf(btn); renderSubSel(); };
    sub.appendChild(btn);
  };
  const b = battle.boss;
  if (type === 'ACT') {
    b.acts.forEach((act) => add('* ' + act.label, () => doAct(act), battle.actsUsed.has(act.label) ? 'used' : ''));
    if (battle.tp >= 50) add(`★ ${b.special.label} (50% TP)`, doSpecial, 'special');
    const L = PROJECT_LINKS[battle.id] || {};
    add('* View Report' + (L.report ? ' ↗' : ''), () => openProjectLink('report'), 'link');
    add('* View Repo' + (L.repo ? ' ↗' : ''), () => openProjectLink('repo'), 'link');
    if (L.website || battle.id === 'portfolio') add('* Check Website' + (L.website ? ' ↗' : ''), () => openProjectLink('website'), 'link');
  } else if (type === 'ITEM') {
    if (!battle.items.length) add('* (Your pockets are empty)', () => {}, '', true);
    battle.items.forEach((it, i) => add(`* ${it.name} (+${it.heal >= 99 ? 'ALL' : it.heal} HP)`, () => useItem(i)));
  } else if (type === 'MERCY') {
    add('* ' + b.mercyLabel + (battle.mercy >= 100 ? ' ♥' : ` (${battle.mercy}%)`), trySpare, battle.mercy >= 100 ? 'mercy-ready' : '');
  }
  add('← Back [X]', () => { SFX.back(); enterMenu(); });
  battle.subButtons = [...sub.children];
  battle.subIdx = battle.subButtons.findIndex((x) => !x.disabled);
  if (battle.subIdx < 0) battle.subIdx = battle.subButtons.length - 1;
  renderSubSel();
}
function renderSubSel() {
  battle.subButtons.forEach((btn, i) => btn.classList.toggle('selected', i === battle.subIdx));
  const sel = battle.subButtons[battle.subIdx];
  if (sel) sel.scrollIntoView({ block: 'nearest' });
}

// ACT links: open in a new tab. They count as ACTs (+30% MERCY the first time);
// the boss only attacks after the player comes back and presses Z.
function openProjectLink(kind) {
  const url = (PROJECT_LINKS[battle.id] || {})[kind];
  const key = 'link:' + kind;
  const first = !battle.actsUsed.has(key);
  battle.actsUsed.add(key);
  let text;
  if (url) {
    const a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    text = {
      report: '* You opened the project report in a new tab.\n* (Take your time. The boss waits until you press Z.)',
      repo: '* You opened the repository in a new tab.\n* (Take your time. The boss waits until you press Z.)',
      website: '* You opened the live website in a new tab.\n* (Take your time. The boss waits until you press Z.)'
    }[kind];
  } else {
    text = {
      report: '* The report hasn\'t been uploaded yet.\n* (Ask Mohamed Reda for a copy!)',
      repo: '* This repository isn\'t public yet.',
      website: battle.id === 'portfolio' ? '* You\'re already on it.\n* Look around! This IS the website.' : '* This project isn\'t hosted online right now.'
    }[kind];
  }
  addMercy(first ? 30 : 5);
  const react = first && battle.boss.linkReacts ? battle.boss.linkReacts[kind] : null;
  say([text], () => enemyTurn(react));
}

function doAct(act) {
  const first = !battle.actsUsed.has(act.label);
  battle.actsUsed.add(act.label);
  const pages = [...act.pages];
  if (!first) pages.push('* You already know this... but it\'s still impressive.');
  addMercy(first ? act.mercy : 5);
  say(pages, () => enemyTurn(first ? act.react : null));
}
function doSpecial() {
  const sp = battle.boss.special;
  battle.tp -= 50;
  addMercy(sp.mercy);
  updateBattleBars();
  say(sp.pages, () => enemyTurn(sp.react));
}
function useItem(i) {
  const it = battle.items.splice(i, 1)[0];
  const before = saveState.hp;
  saveState.hp = Math.min(maxHp(), saveState.hp + it.heal);
  SFX.heal();
  updateBattleBars();
  const gained = saveState.hp - before;
  say([it.text + (saveState.hp >= maxHp() ? '\n* Your HP was maxed out!' : `\n* You recovered ${gained} HP!`)], () => enemyTurn());
}
function trySpare() {
  if (battle.mercy >= 100) {
    battle.spared = true;
    SFX.spare();
    for (let i = 0; i < 30; i++) stageFx.push({ x: 240 + rand(-60, 60), y: 95 + rand(-50, 50), vx: rand(-0.5, 0.5), vy: rand(-1.6, -0.4), life: rand(40, 80), color: '#ffff00' });
    say(battle.boss.sparePages, () => victory('spared'));
  } else {
    say([battle.boss.spareFail], () => enemyTurn());
  }
}

/* ---------- FIGHT: timing bar ---------- */
function startTiming() {
  battle.phase = 'TIMING';
  showBattleView('timing');
  setActionButtonsEnabled(false);
  battle.timing = { strike: 0, pos: 0, results: [], wait: 12 };
  document.querySelectorAll('.timing-mark').forEach((m) => m.remove());
  updateTimingLabel();
  $('timing-cursor').style.left = '0%';
}
function updateTimingLabel() {
  const b = battle.boss;
  $('timing-label').textContent = b.strikes > 1
    ? `STRIKE ${Math.min(battle.timing.strike + 1, b.strikes)}/${b.strikes} — PRESS [Z] ON THE CENTER LINE!`
    : 'PRESS [Z / SPACE / CLICK] ON THE CENTER LINE!';
}
function stepTiming() {
  const T = battle.timing;
  if (T.wait > 0) {
    T.wait--;
    if (T.wait === 0 && T.strike >= battle.boss.strikes) finishTiming();
    return;
  }
  T.pos += battle.boss.cursorSpeed;
  if (T.pos >= 100) registerStrike(null);
  $('timing-cursor').style.left = Math.min(T.pos, 98.5) + '%';
}
function registerStrike(pos) {
  const T = battle.timing;
  if (!T || T.wait > 0 || T.strike >= battle.boss.strikes) return;
  let res;
  if (pos === null) { res = { miss: true, dmg: 0 }; SFX.back(); }
  else {
    const dist = Math.abs(pos - 50);
    const acc = Math.max(0, 1 - dist / 50);
    let dmg = Math.round(battle.boss.strikeBase * (0.12 + 0.88 * Math.pow(acc, 1.6)));
    const crit = dist < 3;
    if (crit) { dmg = Math.round(dmg * 1.3); SFX.crit(); } else SFX.slash();
    res = { dmg, crit };
  }
  T.results.push(res);
  const mark = document.createElement('div');
  mark.className = 'timing-mark';
  mark.style.left = (pos === null ? 98.5 : pos) + '%';
  mark.style.background = res.miss ? '#555' : res.crit ? '#ffff00' : '#ff3333';
  $('timing-track').appendChild(mark);
  T.strike++;
  T.pos = 0;
  T.wait = T.strike >= battle.boss.strikes ? 16 : 18;
  updateTimingLabel();
}
function finishTiming() {
  const T = battle.timing;
  const total = T.results.reduce((s, r) => s + r.dmg, 0);
  const crit = T.results.some((r) => r.crit);
  if (total <= 0) {
    showBattleView('text');
    say(['* MISS!\n* The cursor sailed right past the center.'], () => enemyTurn());
    return;
  }
  showBattleView('text');
  $('battle-dialogue').textContent = '';
  battle.phase = 'ANIM';
  battle.anim = { t: 0, dmg: total, crit };
  battle.slashT = 22;
}
function stepAnim() {
  const an = battle.anim;
  an.t++;
  if (an.t === 16) {
    const b = battle.boss;
    const nanGag = battle.id === 'portfolio' && !battle.nanShown;
    battle.bossHp = Math.max(0, battle.bossHp - an.dmg);
    battle.hurtT = 30;
    SFX.bossHit();
    popDamage(nanGag ? '-NaN' : `-${an.dmg}`, an.crit);
    shakeShell();
    for (let i = 0; i < 14; i++) stageFx.push({ x: 240 + rand(-30, 30), y: 95 + rand(-30, 30), vx: rand(-3, 3), vy: rand(-3, 1), life: rand(20, 40), color: b.accent });
    updateBattleBars();
  }
  if (an.t === 60) afterHit();
}
function afterHit() {
  const b = battle.boss;
  const an = battle.anim;
  battle.anim = null;
  if (battle.bossHp <= 0) {
    if (battle.id === 'portfolio' && !battle.refused) {
      say(b.refusePages, () => {
        battle.refused = true;
        battle.bossHp = 40;
        SFX.heal();
        updateBattleBars();
        enemyTurn('Let\'s see you handle... undefined.');
      });
      SFX.glitch();
      return;
    }
    battle.dustT = 0;
    SFX.dust();
    say(b.killPages, () => victory('fought'));
    return;
  }
  const pages = [];
  if (battle.id === 'portfolio' && !battle.nanShown) {
    battle.nanShown = true;
    pages.push('* You dealt NaN damage!');
    pages.push(`* ...SYS // THIS PORTFOLIO hot-fixed the bug.\n* It actually took ${an.dmg} damage.`);
  } else {
    pages.push((an.crit ? '* CRITICAL HIT!\n' : '') + `* You dealt ${an.dmg} damage!`);
  }
  if (battle.bossHp / b.maxHp <= 0.2 && battle.mercy < 100) {
    battle.mercy = 100;
    updateBattleBars();
    pages.push(`* ${b.name} can barely stand.\n* (You could ${battle.id === 'portfolio' ? 'HIRE' : 'SPARE'} it now...)`);
  }
  say(pages, () => enemyTurn());
}
function popDamage(text, crit) {
  const df = $('damage-float');
  df.textContent = text;
  df.style.color = crit ? '#ffff00' : '#ff3333';
  df.classList.remove('pop'); void df.offsetWidth; df.classList.add('pop');
}
function shakeShell() {
  const g = $('game-shell');
  g.classList.remove('shake-screen'); void g.offsetWidth; g.classList.add('shake-screen');
  setTimeout(() => g.classList.remove('shake-screen'), 320);
}

/* ---------- Speech bubble ---------- */
let bubbleTimer = null;
function showBubble(text) {
  const el = $('speech-bubble');
  if (!text) { hideBubble(); return; }
  el.textContent = '';
  el.classList.add('show');
  clearInterval(bubbleTimer);
  let i = 0;
  bubbleTimer = setInterval(() => {
    if (i >= text.length) { clearInterval(bubbleTimer); return; }
    el.textContent += text[i];
    if (i % 2 === 0 && text[i] !== ' ') SFX.blip(battle.boss ? battle.boss.blip : 400);
    i++;
  }, 26);
  battle.bubbleT = 150 + text.length * 2;
}
function hideBubble() { clearInterval(bubbleTimer); $('speech-bubble').classList.remove('show'); battle.bubbleT = 0; }
