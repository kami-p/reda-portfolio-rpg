'use strict';
// Part of MOHAMED REDA // PORTFOLIO.EXE. Files share one global scope and are
// loaded in order by index.html. See README.md > Project structure.

/* =======================================================================
   6. OVERWORLD
   ======================================================================= */
const owCanvas = $('overworld-canvas');
const owCtx = owCanvas.getContext('2d');
const faceCanvas = $('face-canvas');
const faceCtx = faceCanvas.getContext('2d');
const player = { x: 150, y: 220, speed: 2.4, dir: 'down', moving: false, anim: 0 };
let walkTarget = null;
let owT = 0;

const PROLOGUE = [
  '* Somewhere inside a browser tab, a CV refused to be boring.',
  '* It compiled itself into a small world: one hallway, three projects, and a vault at the very end.',
  '* You are the RECRUITER.\n* You have 20 HP, a busy calendar, and...',
  '* ...DETERMINATION.',
  '* (Arrows/WASD or click the floor to walk. Z to talk.)\n* (The coffee cup knows things.)'
];

// talk = multi-page overworld dialogue with optional portrait & choices
const talk = { pages: null, idx: 0, onDone: null, choiceIdx: 0, choicesShown: false };

function owTalk(pages, onDone = null) {
  talk.pages = pages.map((p) => (typeof p === 'string' ? { text: p } : p));
  talk.idx = 0;
  talk.onDone = onDone;
  showTalkPage();
}
function showTalkPage() {
  const p = talk.pages[talk.idx];
  talk.choicesShown = false;
  talk.choiceIdx = 0;
  $('ow-choices').style.display = 'none';
  $('ow-choices').innerHTML = '';
  faceCanvas.style.display = p.face ? 'block' : 'none';
  const pitch = p.face === 'duck' ? 640 : p.face === 'qahwa' ? 330 : 400;
  const last = talk.idx >= talk.pages.length - 1;
  $('ow-prompt').textContent = p.choices ? '' : (last ? '[Z] CLOSE' : '▼ [Z]');
  startTypewriter($('ow-text'), p.text, pitch, () => { if (p.choices) renderChoices(p.choices); });
}
function renderChoices(choices) {
  const box = $('ow-choices');
  box.innerHTML = '';
  choices.forEach((ch, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ow-choice' + (i === talk.choiceIdx ? ' selected' : '');
    b.textContent = ch.label;
    b.addEventListener('mouseenter', () => { talk.choiceIdx = i; refreshChoices(); });
    b.addEventListener('click', (e) => { e.stopPropagation(); talk.choiceIdx = i; chooseTalk(); });
    box.appendChild(b);
  });
  box.style.display = 'flex';
  talk.choicesShown = true;
}
function refreshChoices() {
  [...$('ow-choices').children].forEach((b, i) => b.classList.toggle('selected', i === talk.choiceIdx));
}
function chooseTalk() {
  const p = talk.pages[talk.idx];
  const ch = p.choices[talk.choiceIdx];
  SFX.confirm();
  closeTalk();
  if (ch.fn) ch.fn();
}
function closeTalk() {
  talk.pages = null;
  $('ow-choices').style.display = 'none';
  faceCanvas.style.display = 'none';
  idleHint();
}
function advanceTalk() {
  if (!talk.pages) return;
  if (isTyping()) { finishTypewriter(); return; }
  const p = talk.pages[talk.idx];
  if (p.choices) { if (talk.choicesShown) chooseTalk(); return; }
  talk.idx++;
  if (talk.idx >= talk.pages.length) {
    const cb = talk.onDone;
    closeTalk();
    if (cb) cb();
  } else {
    SFX.blip(500);
    showTalkPage();
  }
}
function idleHint() {
  const s = progress();
  const hints = [
    '* The Hall of Projects. Warm lamps, cold coffee.\n* (Walk around. Press Z next to things.)',
    '* The kitchen smell lingers. The Orange Telecom Gate is humming.',
    '* The hall feels... glitchy. Something new is on the far wall.',
    '* The Trophy Vault is glowing gold.'
  ];
  faceCanvas.style.display = 'none';
  $('ow-choices').style.display = 'none';
  $('ow-prompt').textContent = '[Z] INTERACT · [ESC] RECRUITER MODE';
  clearInterval(typeTimer); clearTimeout(typeTimer); typeTimer = null; typeDoneCb = null;
  $('ow-text').textContent = room === 'trophy'
    ? '* The Trophy Room. Every exhibit is a project.\n* (Walk up to one and press Z to inspect it.)'
    : hints[s];
}

const talkOnce = (key) => { const seen = !!saveState.talked[key]; saveState.talked[key] = true; writeSave(); return seen; };
const Q = (text) => ({ text, face: 'qahwa' });
const D = (text) => ({ text, face: 'duck' });

// Interactive objects. (x,y) = where drawn; (ix,iy) = where you stand to use it.
const OW_NODES = [
  { id: 'qahwa', x: 96, y: 178, solid: 15, label: 'QAHWA',
    interact() {
      const s = progress();
      if (s === 0) {
        if (!talkOnce('q0')) owTalk([
          Q('* Oh! A visitor! Welcome to the Hall of Projects.'),
          Q('* I\'m Qahwa. I keep this hall warm and the developer awake.'),
          Q('* Three doors. Three projects. Each one guards a piece of Mohamed Reda\'s portfolio.'),
          Q('* Here\'s a secret: you don\'t HAVE to fight them. Use ACT. Learn about them.\n* Most projects just want to be understood.'),
          Q('* When their MERCY bar fills up, you can SPARE them.'),
          Q('* And if you\'re in a hurry, press [ESC]. The Trophy Room, with every project, is always one key away.\n* No judgment. ...Okay, a LITTLE judgment.')
        ]);
        else owTalk([Q('* The Red Kitchen Door is first. Bring an appetite.'), Q('* Remember: ACT until MERCY hits 100%, then SPARE.')]);
      } else if (s === 1) {
        owTalk([Q('* You survived the kitchen! You smell faintly of oregano.'), Q('* Next is Espacenet. Same foundation, but built solo.'), Q('* No team to blame. No team to share the pizza with, either.')]);
      } else if (s === 2) {
        owTalk([Q('* Two down. ...Hm. Do you hear that?'), Q('* That door wasn\'t there this morning.'), Q('* I\'ve worked here for four semesters, and that door was NOT there.')]);
      } else {
        owTalk([Q('* You did it. The Trophy Vault is open.'), Q('* Go on. I\'ll be here. Somebody has to keep the coffee hot.')]);
      }
    } },
  { id: 'duck', x: 150, y: 300, solid: 12, label: 'RUBBER DUCK',
    interact() {
      const s = progress();
      if (s === 0) owTalk([
        D('* Quack. I\'m the rubber duck. Developers explain their bugs to me.'),
        D('* FIGHT tip: press Z when the bar crosses the center line. Closer = more damage.'),
        D('* DODGE tip: brush past bullets without touching them to charge TP.\n* 50% TP unlocks a special ACT.'),
        D('* ...Quack.')
      ]);
      else if (s === 1) owTalk([D('* Quack. Heads up: Espacenet\'s signal is HEAVY.'), D('* When your SOUL turns BLUE, gravity kicks in.\n* Press UP to jump. Hold it longer to jump higher.'), D('* Watch the ceiling too. Quack.')]);
      else if (s === 2) owTalk([D('* Quack quack. That new door. Its code is... self-referential.'), D('* If your SOUL turns GREEN, you can\'t move. Use the arrow keys to aim your shield at incoming code.'), D('* Yellow arrows lie. They swing around to the other side at the last second.'), D('* Quack.')]);
      else owTalk([D('* Quack. You explained the whole codebase to me.'), D('* Very proud. Quack.')]);
    } },
  { id: 'board', x: 200, y: 58, ix: 200, iy: 116, label: 'NOTICE BOARD',
    interact() {
      const s = progress();
      owTalk([
        '* HALL OF PROJECTS — NOTICE BOARD',
        '* [1] PIZZA OUJDA — team PFE.\n* 4 students. 4 roles. 0 page reloads.',
        '* [2] ESPACENET — solo internship, Orange Maroc partner.\n* 1 developer. 8 technicians.',
        s >= 2 ? '* [3] Someone pinned a fresh note: "PROJECT 3: YOU\'RE IN IT."\n* The ink is still wet.' : '* [3] ...Someone scribbled a "?" here and walked away.'
      ]);
    } },
  { id: 'window', x: 70, y: 50, ix: 70, iy: 116, label: 'WINDOW',
    interact() { owTalk(['* Through the window: the Oujda night sky.', '* Somewhere out there, a delivery driver taps \'Livré\'.']); } },
  { id: 'star', x: 236, y: 218, label: 'SAVE',
    interact() {
      saveState.hp = maxHp();
      writeSave();
      SFX.heal();
      const lines = [
        '* A laptop fan humming at 3 AM. A CV that refused to be boring.\n* It fills you with DETERMINATION.',
        '* The smell of a pizza that never reloaded.\n* It fills you with DETERMINATION.',
        '* A router blinks patiently in the dark. One dev. Zero excuses.\n* It fills you with DETERMINATION.',
        '* The vault is open. The story is almost over.\n* It fills you with DETERMINATION.'
      ];
      owTalk([lines[progress()], `* (HP fully restored: ${maxHp()}/${maxHp()}. Progress saved.)`]);
    } },
  { id: 'cactus', x: 612, y: 206, solid: 12, label: 'CACTUS',
    interact() { owTalk(['* A potted cactus.', '* It has survived three deadlines and zero waterings.', '* Respect.']); } },
  { id: 'door1', x: 330, y: 62, ix: 330, iy: 120, label: 'KITCHEN',
    interact() {
      if (defeated('pizza')) {
        owTalk([{ text: saveState.outcomes.pizza === 'spared' ? '* The kitchen is quiet. HIDEOUS PIZZA is napping in the oven.\n* Order again?' : '* The kitchen is quiet. HIDEOUS PIZZA is "restarting Apache."\n* Order again?',
          choices: [{ label: 'YES', fn: () => encounter(() => startBattle('pizza')) }, { label: 'NO', fn: null }] }]);
        return;
      }
      owTalk(['* The Red Kitchen Door. It\'s warm to the touch.', '* Someone inside is yelling about cache headers.'], () => encounter(() => startBattle('pizza')));
    } },
  { id: 'door2', x: 440, y: 62, ix: 440, iy: 120, label: 'TELECOM',
    interact() {
      if (!defeated('pizza')) { SFX.back(); owTalk(['* The Orange Telecom Gate. A little screen reads:\n* "NO SIGNAL. Please clear the kitchen first."']); return; }
      if (defeated('espacenet')) {
        owTalk([{ text: '* The gate shows: "All tickets resolved."\n* Open a new one?',
          choices: [{ label: 'YES', fn: () => encounter(() => startBattle('espacenet')) }, { label: 'NO', fn: null }] }]);
        return;
      }
      owTalk(['* The Orange Telecom Gate hums at a very specific frequency.', '* A recorded voice: "Please hold."'], () => encounter(() => startBattle('espacenet')));
    } },
  { id: 'door3', x: 550, y: 62, ix: 550, iy: 120, label: '???',
    interact() {
      if (!defeated('espacenet')) { owTalk(['* Just a wall. ...Though for a second, it flickered like an unsaved file.']); return; }
      if (defeated('portfolio')) {
        owTalk([{ text: '* The rift whispers: "Want to see my best features again?"',
          choices: [{ label: 'YES', fn: () => encounter(() => startBattle('portfolio')) }, { label: 'NO', fn: null }] }]);
        return;
      }
      owTalk(['* The rift hums like a laptop fan at 3 AM.', '* You step through...'], triggerBoss3Fakeout);
    } },
  { id: 'vault', x: 560, y: 290, solid: 30, label: 'TROPHY VAULT',
    interact() {
      if (!defeated('portfolio')) {
        SFX.back();
        owTalk(['* THE TROPHY VAULT. Three locks: a pizza slice, a signal bar, and a heart.',
          `* (${progress()}/3 locks open.)`,
          '* (Or press [ESC] for Recruiter Mode. The vault won\'t be offended.)']);
        return;
      }
      owTalk(['* The three locks click open, one after another.', '* ...', '* The vault door swings wide.'], () => {
        SFX.victory();
        goRoom('trophy', 320, 312, () => {
          if (!talkOnce('trophy')) owTalk([
            '* It isn\'t full of gold. (There\'s exactly one CV, framed on the wall.)',
            '* It\'s full of projects. Every one you met is on display.',
            '* Welcome to the TROPHY ROOM.\n* (Walk up to an exhibit and press Z to inspect it.)'
          ]);
        });
      });
    } }
];
const nodeById = (id) => OW_NODES.find((n) => n.id === id);
const roomNodes = () => (room === 'trophy' ? TROPHY_NODES : OW_NODES);
const nodeReachPoint = (n) => (n.ix !== undefined ? { x: n.ix, y: n.iy } : { x: n.x, y: n.y });
