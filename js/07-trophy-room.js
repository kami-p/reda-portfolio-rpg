'use strict';
// Part of MOHAMED REDA // PORTFOLIO.EXE. Files share one global scope and are
// loaded in order by index.html. See README.md > Project structure.

/* =======================================================================
   6b. TROPHY ROOM (the end goal): projects on display + About Me
   ======================================================================= */
function openUrl(url) {
  const a = document.createElement('a');
  a.href = url; a.target = '_blank'; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
}
// Last page of an exhibit: buttons for whichever links exist.
function linksPage(id) {
  const L = PROJECT_LINKS[id] || {};
  const choices = [];
  const again = () => owTalk([linksPage(id)]);
  if (L.report) choices.push({ label: 'REPORT', fn: () => { openUrl(L.report); again(); } });
  if (L.repo) choices.push({ label: 'REPO', fn: () => { openUrl(L.repo); again(); } });
  if (L.website) choices.push({ label: 'WEBSITE', fn: () => { openUrl(L.website); again(); } });
  if (!choices.length) return { text: '* (No public links for this one yet.)' };
  choices.push({ label: 'CLOSE', fn: null });
  return { text: '* Dig deeper? (Links open in a new tab.)', choices };
}
// Contact card: CV + email / phone / GitHub buttons (re-shown after each click).
function openContact(url) { window.location.href = url; } // mailto:/tel: hand off to the mail or phone app
function contactPage() {
  const C = CONTACT, choices = [];
  const again = () => owTalk([contactPage()]);
  if (C.cv) choices.push({ label: 'VIEW CV', fn: () => { openUrl(C.cv); again(); } });
  if (C.email) choices.push({ label: 'EMAIL', fn: () => { openContact('mailto:' + C.email); again(); } });
  if (C.phone) choices.push({ label: 'CALL', fn: () => { openContact('tel:' + C.phone.replace(/\s+/g, '')); again(); } });
  if (C.linkedin) choices.push({ label: 'LINKEDIN', fn: () => { openUrl(C.linkedin); again(); } });
  if (C.github) choices.push({ label: 'GITHUB', fn: () => { openUrl(C.github); again(); } });
  choices.push({ label: 'CLOSE', fn: null });
  const lines = [C.email && `* EMAIL: ${C.email}`, C.phone && `* PHONE: ${C.phone}`].filter(Boolean);
  return { text: lines.join('\n') || '* Get in touch?', choices };
}

const outcomeLine = (id) => saveState.outcomes[id] === 'spared'
  ? '* (A tiny heart is engraved on the base. You spared this one.)'
  : saveState.outcomes[id] === 'fought'
    ? '* (The base has a small dent. You... won this one the hard way.)'
    : '* (You skipped this battle. The boss is still waiting in the hall, if you\'re curious.)';

const EXHIBITS = {
  pizza: [
    '* EXHIBIT 1: PIZZA OUJDA — Team PFE.\n* (The plaque reads "HIDEOUS PIZZA". It\'s still a little salty about that.)',
    '* A 4-role e-commerce platform built by a 4-student team at EST Oujda, supervised by Mlle Hafida Zrouri.',
    '* Stack: HTML5, CSS3, JS, PHP 7.4, MySQL & AJAX fetch().\n* PowerAMC for the 11-entity MCD/MLD database. Adobe Illustrator for the visuals. Zero frameworks.',
    '* Four roles: Anonymous Visitor, Client, Delivery Driver, and Admin.\n* The driver taps \'Prendre\' → \'Livré\' and the status updates live via AJAX. No reload.',
    '* 1-click reorder & cart, star-rating reviews, and a dark-sidebar KPI dashboard (24 orders, 1,390 DH demo).',
    '* Menu CRUD for 8 pizzas & 5 drinks. filemtime() cache-busting. Lazy images.\n* Oujda local SEO, @pizzaoujda socials, and an InfinityFree SFTP deploy.'
  ],
  espacenet: [
    '* EXHIBIT 2: ESPACENET — Orange Maroc partner. Solo internship.\n* (A tiny router inside the case is still on hold music.)',
    '* Built solo during an internship at Espacenet, supervised by M. Mouad Elaouissi.',
    '* Same PHP/MySQL/AJAX foundation as Pizza Oujda, upgraded and built alone.',
    '* Food delivery became field Technician interventions (\'Accepter\' → \'Terminer\'), dispatched by Oujda sector.\n* The menu became a split Products + Services + Promotions catalog.',
    '* Top-nav admin console with dual charts (Orders & Clients).\n* Paginated order tables (54 orders / 228,949 DH demo) with expandable client order rows.',
    '* 13 products, 7 services, 4 promos, 8 technicians, and moderated reviews.',
    '* Live search bar, category filter tabs, and a client password-change panel.\n* Cleaner card grids, hosted lean on InfinityFree.'
  ],
  portfolio: [
    '* EXHIBIT 3: PORTFOLIO.EXE — this game.\n* (The little terminal inside the case waves at you.)',
    '* A custom browser RPG built to prove frontend craft, UX storytelling, and creative risk-taking.',
    '* No heavy engine. Pure HTML5 Canvas 2D bullet physics, a fixed-timestep loop, and a JS scene state machine.',
    '* Three SOUL modes, a resizing bullet box, and telegraphed attack patterns.',
    '* A Web Audio API synth and chiptune sequencer, touch controls, localStorage saves, and an instant [ESC] Recruiter Mode.'
  ]
};
function inspectExhibit(id) {
  SFX.heal();
  owTalk([...EXHIBITS[id], outcomeLine(id), linksPage(id)]);
}

function routeInfo() {
  const spared = BOSS_IDS.filter((id) => saveState.outcomes[id] === 'spared').length;
  const deaths = BOSS_IDS.reduce((s, id) => s + (saveState.deaths[id] || 0), 0);
  let title, text;
  if (spared === 3) { title = '♥ TRUE PACIFIST ROUTE ♥'; text = '* You read every project instead of smashing it.\n* Honestly? That\'s exactly what a great recruiter does.'; }
  else if (spared === 0) { title = '⚔ NO MERCY ROUTE ⚔'; text = '* You beat every project into submission. Bold.\n* (They\'re fine. They respawned.)\n* For the true ending, use ACT until MERCY hits 100%.'; }
  else { title = '★ NEUTRAL ROUTE ★'; text = '* Some projects you read. Some you fought. A balanced review.\n* For the true ending, spare all three.'; }
  if (progress() < 3) { title = '» RECRUITER ROUTE »'; text = '* You skipped straight to the good part. Efficient!\n* The bosses are still waiting in the hall, if you want to meet them. (Use the EXIT.)'; }
  return { title, text, stats: `* SPARED ${spared}/3 · GAME OVERS ${deaths} · LV ${getLV()}` };
}

const TROPHY_NODES = [
  { id: 't_pizza', x: 170, y: 236, solid: 24, label: 'PIZZA OUJDA', interact() { inspectExhibit('pizza'); } },
  { id: 't_esp', x: 320, y: 214, solid: 24, label: 'ESPACENET', interact() { inspectExhibit('espacenet'); } },
  { id: 't_sys', x: 470, y: 236, solid: 24, label: 'PORTFOLIO.EXE', interact() { inspectExhibit('portfolio'); } },
  { id: 'about', x: 320, y: 54, ix: 320, iy: 120, label: 'ABOUT ME',
    interact() {
      owTalk([
        '* A portrait of the developer.\n* The plaque reads: MOHAMED REDA LAAOUJ.',
        '* Engineering student: Computer Science & AI\n* ESIAI Oujda (2026 – present).',
        '* Before that: DUT Web Design & Digital Marketing\n* EST Oujda, Université Mohammed Premier (2024 – 2026).',
        '* Full-stack web developer who builds responsive, dynamic web apps, from the database all the way to deployment.',
        '* Experience: 3-month internship at Espacenet, an Orange Maroc agency.\n* Currently looking for an internship in Morocco.',
        '* FRONTEND: HTML5, CSS3, Responsive UI, JavaScript (ES6+), Canvas 2D.',
        '* BACKEND & DB: PHP, MySQL, SQL, AJAX. Data modeling with PowerAMC (MCD/MLD).',
        '* DESIGN & MARKETING: Adobe Illustrator, SEO (on-page, technical, local), social media.',
        '* TOOLS: VS Code, Git / GitHub, XAMPP.\n* LANGUAGES: Arabic (native), English (C1), French (B2).',
        `* NEXT CHAPTER: ${ACTS[1].title}.\n* New school, new projects. ACT 2 is coming soon.`,
        '* The portrait seems to be waiting for something.\n* (An interview, maybe?)',
        contactPage()
      ]);
    } },
  { id: 'cv', x: 420, y: 54, ix: 420, iy: 120, label: 'CV & CONTACT',
    interact() {
      owTalk([
        '* A framed CV, hung with suspicious pride.\n* It has a black header. Very professional.',
        '* "LAAOUJ MOHAMED REDA: Computer Science & AI engineering student, full-stack web developer."',
        contactPage()
      ]);
    } },
  { id: 'fame', x: 130, y: 46, ix: 130, iy: 120, label: 'ACT 1 · EST OUJDA',
    interact() { owTalk(['* "ACT 1 — EST OUJDA"', '* Three exhibits. One journey:\n* a team project → a solo internship → a game about both.', '* There is empty space on the wall.\n* Room for another banner, someday.']); } },
  { id: 'act2door', x: 600, y: 62, ix: 600, iy: 124, label: 'ACT 2 · ' + ACTS[1].title,
    interact() {
      if (actOpen(2)) { owTalk([`* The door to ACT 2 — ${ACTS[1].title} swings open.`], () => enterAct(2)); return; }
      owTalk([...ACTS[1].teaser, { text: '* Knock on the door?', choices: [
        { label: 'KNOCK', fn: () => owTalk(['* Knock knock.', '* ...', '* A voice from inside: "Not yet! Still writing the bosses!"']) },
        { label: 'LEAVE', fn: () => {} }
      ] }]);
    } },
  { id: 'plaque', x: 520, y: 54, ix: 520, iy: 120, label: 'ROUTE PLAQUE',
    interact() {
      const r = routeInfo();
      owTalk([`* ACT 1 COMPLETE — EST OUJDA`, `* ${r.title}`, r.text, r.stats,
        actOpen(2) ? `* ACT 2 — ${ACTS[1].title} is open. The blue door awaits.` : `* TO BE CONTINUED IN ACT 2 — ${ACTS[1].title}.\n* (The blue door. Soon.)`,
        '* THANK YOU FOR PLAYING.']);
    } },
  { id: 't_qahwa', x: 96, y: 300, solid: 15, label: 'QAHWA',
    interact() {
      if (!talkOnce('qtrophy')) owTalk([
        Q('* You made it! Welcome to the Trophy Room.'),
        Q('* Turns out the vault was full of projects, not paperwork.'),
        Q('* (Okay, there IS one CV. It\'s framed on the wall, next to the portrait.)'),
        Q('* Go inspect them. They love the attention.')
      ]);
      else owTalk([Q('* The ABOUT ME portrait is my favorite. Very handsome frame.'), Q('* The exit is behind you, if you want to visit the hall again.')]);
    } },
  { id: 'exit', x: 320, y: 340, label: 'EXIT', interact() { goRoom('hall', 560, 336); } }
];

function goRoom(name, x, y, after) {
  const f = $('fade');
  f.classList.add('on');
  SFX.tone(260, 0.3, 'triangle', 0.05, 520);
  setTimeout(() => {
    room = name;
    player.x = x; player.y = y; player.dir = name === 'trophy' ? 'up' : 'down';
    walkTarget = null;
    talk.pages = null;
    Music.play(name === 'trophy' ? 'ending' : 'hall');
    updateZoneBadge(); updateGearHUD(); idleHint();
    f.classList.remove('on');
    if (after) after();
  }, 380);
}

// --- Trophy room static background ---
const trBG = document.createElement('canvas');
trBG.width = 640; trBG.height = 360;
(function buildTrBG() {
  const c = trBG.getContext('2d');
  c.fillStyle = '#3a0b1a'; c.fillRect(0, 0, 640, 108);
  for (let x = 0; x < 640; x += 16) { c.fillStyle = '#450e20'; c.fillRect(x, 0, 8, 108); }
  const g = c.createLinearGradient(0, 0, 0, 108);
  g.addColorStop(0, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0.1)');
  c.fillStyle = g; c.fillRect(0, 0, 640, 108);
  c.fillStyle = '#8a6d1a'; c.fillRect(0, 2, 640, 5); c.fillRect(0, 98, 640, 10);
  c.fillStyle = '#c9a227'; c.fillRect(0, 2, 640, 1); c.fillRect(0, 98, 640, 2);
  for (let ty = 0; ty < 8; ty++) for (let tx = 0; tx < 20; tx++) {
    c.fillStyle = (tx + ty) % 2 ? '#1b1426' : '#241b33';
    c.fillRect(tx * 32, 108 + ty * 32, 32, 32);
    c.fillStyle = 'rgba(255,255,255,0.025)';
    c.beginPath(); c.moveTo(tx * 32, 108 + ty * 32); c.lineTo(tx * 32 + 14, 108 + ty * 32); c.lineTo(tx * 32, 122 + ty * 32); c.fill();
  }
  const fg = c.createLinearGradient(0, 108, 0, 170);
  fg.addColorStop(0, 'rgba(0,0,0,0.5)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = fg; c.fillRect(0, 108, 640, 62);
  // red carpet up the middle + cross runner
  c.fillStyle = '#5a0f22'; c.fillRect(298, 112, 44, 248); c.fillRect(120, 254, 400, 26);
  c.fillStyle = '#c9a227';
  c.fillRect(298, 112, 2, 142); c.fillRect(340, 112, 2, 142); c.fillRect(298, 280, 2, 80); c.fillRect(340, 280, 2, 80);
  c.fillRect(120, 254, 178, 2); c.fillRect(342, 254, 178, 2); c.fillRect(120, 278, 178, 2); c.fillRect(342, 278, 178, 2);
  c.fillRect(120, 254, 2, 26); c.fillRect(518, 254, 2, 26);
  // exit mat
  c.fillStyle = '#111'; c.fillRect(290, 340, 60, 16);
  c.fillStyle = '#c9a227'; c.font = '7px "Press Start 2P", monospace'; c.textAlign = 'center'; c.fillText('EXIT', 320, 352);
  // velvet ropes along the wall
  for (let x = 30; x < 620; x += 74) {
    if ((x > 260 && x < 380) || x > 570) continue;
    c.fillStyle = '#c9a227'; c.fillRect(x - 2, 112, 4, 18); c.fillRect(x - 4, 110, 8, 4);
  }
  // hall of fame banner
  c.fillStyle = '#c9a227'; c.fillRect(72, 26, 116, 30);
  c.fillStyle = '#2a0710'; c.fillRect(75, 29, 110, 24);
  c.fillStyle = '#ffe680'; c.font = '7px "Press Start 2P", monospace'; c.fillText('★ ACT 1 ★', 130, 39); c.fillText('EST OUJDA', 130, 50);
  // route plaque
  c.fillStyle = '#6b4a12'; c.fillRect(488, 34, 64, 40);
  c.fillStyle = '#b8862b'; c.fillRect(491, 37, 58, 34);
  c.fillStyle = '#3a2508'; c.font = '6px "Press Start 2P", monospace'; c.fillText('YOUR', 520, 50); c.fillText('ROUTE', 520, 62);
  // plants in the corners
  [[34, 340], [606, 340]].forEach(([x, y]) => {
    c.fillStyle = '#7c3f1d'; c.fillRect(x - 11, y - 14, 22, 16);
    c.fillStyle = '#9a5428'; c.fillRect(x - 13, y - 16, 26, 4);
    c.fillStyle = '#1f7a3a';
    [[0, -26, 9], [-7, -20, 7], [7, -20, 7], [0, -36, 6]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx, y + dy, r, 0, TAU); c.fill(); });
  });
})();

function drawTrophy(c, x, y, id, t) {
  shadow(c, x, y + 2, 26);
  c.fillStyle = '#d9d2c5'; c.fillRect(x - 22, y - 30, 44, 30);
  c.fillStyle = '#b8b0a2'; c.fillRect(x - 22, y - 6, 44, 6); c.fillRect(x + 14, y - 30, 8, 24);
  c.fillStyle = '#c9a227'; c.fillRect(x - 25, y - 35, 50, 5); c.fillRect(x - 24, y - 2, 48, 3);
  c.fillStyle = '#8a6d1a'; c.fillRect(x - 15, y - 25, 30, 11);
  c.fillStyle = '#ffe680'; c.font = '5px "Press Start 2P", monospace'; c.textAlign = 'center';
  c.fillText(['pizza', 'espacenet', 'portfolio'].indexOf(id) + 1 + '', x, y - 17);
  // glass case with the project inside
  c.save();
  c.beginPath(); c.rect(x - 20, y - 84, 40, 49); c.clip();
  c.fillStyle = 'rgba(180,220,255,0.07)'; c.fillRect(x - 20, y - 84, 40, 49);
  c.translate(x, y - 58 + Math.sin(t / 420 + x) * 2);
  c.scale(0.26, 0.26);
  drawBoss(c, id, t, { spared: true, talking: false, hurt: false, low: false });
  c.restore();
  c.strokeStyle = 'rgba(200,240,255,0.55)'; c.lineWidth = 1.5; c.strokeRect(x - 20, y - 84, 40, 49);
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.moveTo(x - 14, y - 80); c.lineTo(x - 18, y - 70); c.stroke();
  c.fillStyle = '#c9a227'; c.fillRect(x - 22, y - 88, 44, 4);
  // twinkles
  for (let i = 0; i < 2; i++) {
    const a = t / 600 + i * 3 + x;
    const tw = Math.abs(Math.sin(t / 300 + i + x));
    c.fillStyle = `rgba(255,255,220,${tw})`;
    c.fillRect(x + Math.cos(a) * 26, y - 60 + Math.sin(a) * 26, 2, 2);
  }
  if (saveState.outcomes[id] === 'spared') drawHeart(c, x, y - 96 + Math.sin(t / 300 + x) * 2, '#ff3366', 0.6);
}

// Framed CV on the wall (black header band, like the real one).
function drawCvFrame(c, x, t) {
  c.fillStyle = '#c9a227'; c.fillRect(x - 22, 22, 44, 62);
  c.fillStyle = '#8a6d1a'; c.fillRect(x - 19, 25, 38, 56);
  c.fillStyle = '#f4efe3'; c.fillRect(x - 16, 28, 32, 50);
  c.fillStyle = '#111'; c.fillRect(x - 16, 28, 32, 9);
  c.fillStyle = '#fff'; c.fillRect(x - 13, 31, 15, 2); c.fillRect(x - 13, 34, 9, 1);
  for (let i = 0; i < 7; i++) {
    c.fillStyle = i % 3 === 0 ? '#222' : '#777';
    c.fillRect(x - 13, 41 + i * 5, i % 3 === 0 ? 10 : (i % 3 === 2 ? 18 : 26), 1);
  }
  const a = 0.2 + 0.2 * Math.sin(t / 500);
  c.fillStyle = `rgba(255,255,255,${a})`; c.fillRect(x + 9, 30, 2, 12);
  c.fillStyle = '#c9a227'; c.fillRect(x - 20, 88, 40, 8);
  c.fillStyle = '#2a1a00'; c.font = '5px "Press Start 2P", monospace'; c.textAlign = 'center'; c.fillText('CV', x, 94);
}

// Sealed ACT 2 door (ESIAI blue). Opens automatically once ACTS[1] is 'open'.
function drawAct2Door(c, x, t) {
  const open = actOpen(2);
  const pulse = 0.5 + 0.5 * Math.sin(t / 420);
  glow(c, x, 62, 44, 'rgba(80,150,255,A)', 0.10 + 0.08 * pulse);
  c.fillStyle = '#1a2a55'; c.fillRect(x - 22, 26, 44, 74);        // frame
  c.fillStyle = '#6fa8ff'; c.fillRect(x - 22, 26, 44, 2); c.fillRect(x - 22, 26, 2, 74); c.fillRect(x + 20, 26, 2, 74);
  c.fillStyle = open ? '#0a0f22' : '#24407a'; c.fillRect(x - 18, 32, 36, 68); // door leaf
  if (!open) {
    c.fillStyle = '#2f5296'; c.fillRect(x - 15, 36, 13, 26); c.fillRect(x + 2, 36, 13, 26); c.fillRect(x - 15, 66, 13, 30); c.fillRect(x + 2, 66, 13, 30);
    // chains
    c.strokeStyle = 'rgba(200,210,230,0.8)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x - 18, 46); c.lineTo(x + 18, 78); c.moveTo(x + 18, 46); c.lineTo(x - 18, 78); c.stroke();
    // padlock
    c.fillStyle = '#c9a227'; c.fillRect(x - 6, 60, 12, 10);
    c.strokeStyle = '#c9a227'; c.lineWidth = 2; c.beginPath(); c.arc(x, 60, 4, Math.PI, 0); c.stroke();
    c.fillStyle = `rgba(111,168,255,${0.6 + 0.4 * pulse})`; c.fillRect(x - 1, 63, 2, 4);
  } else {
    c.fillStyle = `rgba(111,168,255,${0.25 + 0.2 * pulse})`; c.fillRect(x - 18, 32, 36, 68);
  }
  // sign
  c.fillStyle = '#6fa8ff'; c.fillRect(x - 20, 12, 40, 12);
  c.fillStyle = '#0a1430'; c.font = '6px "Press Start 2P", monospace'; c.textAlign = 'center'; c.fillText('ACT 2', x, 21);
  if (!open) { c.fillStyle = `rgba(111,168,255,${0.5 + 0.5 * pulse})`; c.font = '4px "Press Start 2P", monospace'; c.fillText('SOON', x, 105); }
}

function drawTrophyRoom(c, t) {
  c.drawImage(trBG, 0, 0);
  // About Me portrait
  c.fillStyle = '#c9a227'; c.fillRect(290, 14, 60, 74);
  c.fillStyle = '#8a6d1a'; c.fillRect(294, 18, 52, 66);
  const g = c.createLinearGradient(0, 22, 0, 80);
  g.addColorStop(0, '#1d2b5e'); g.addColorStop(1, '#5a2d6b');
  c.fillStyle = g; c.fillRect(297, 21, 46, 60);
  const saved = { ...player };
  player.x = 0; player.y = 0; player.dir = 'down'; player.moving = false; player.anim = 0;
  c.save(); c.translate(320, 92); c.scale(1.6, 1.6);
  c.beginPath(); c.rect(-14.5, -44, 29, 37.5); c.clip();
  drawPlayer(c, t);
  c.restore();
  Object.assign(player, saved);
  c.fillStyle = '#c9a227'; c.fillRect(302, 90, 36, 8);
  c.fillStyle = '#2a1a00'; c.font = '5px "Press Start 2P", monospace'; c.textAlign = 'center'; c.fillText('ABOUT ME', 320, 96);
  drawAct2Door(c, 600, t);
  drawCvFrame(c, 420, t);
  // chandeliers / spotlights
  [170, 320, 470].forEach((x, i) => {
    const y = x === 320 ? 214 : 236;
    const a = 0.06 + 0.015 * Math.sin(t / 500 + i);
    c.fillStyle = `rgba(255,240,180,${a})`;
    c.beginPath(); c.moveTo(x - 6, 108); c.lineTo(x + 6, 108); c.lineTo(x + 38, y + 4); c.lineTo(x - 38, y + 4); c.closePath(); c.fill();
    glow(c, x, y - 50, 46, 'rgba(255,230,150,A)', 0.12);
  });
  const nearest = talk.pages ? null : getNearestNode();
  const drawables = [
    { y: 236, fn: () => drawTrophy(c, 170, 236, 'pizza', t) },
    { y: 214, fn: () => drawTrophy(c, 320, 214, 'espacenet', t) },
    { y: 236, fn: () => drawTrophy(c, 470, 236, 'portfolio', t) },
    { y: 300, fn: () => drawQahwa(c, 96, 300, t) },
    { y: player.y, fn: () => drawPlayer(c, t) }
  ].sort((a, b) => a.y - b.y);
  drawables.forEach((d) => d.fn());
  dust.forEach((d) => {
    d.y -= d.s; d.x += Math.sin(t / 1500 + d.p) * 0.15;
    if (d.y < 0) { d.y = 360; d.x = rand(0, 640); }
    c.fillStyle = `rgba(255,230,160,${0.15 + 0.25 * Math.abs(Math.sin(t / 900 + d.p))})`;
    c.fillRect(d.x, d.y, 2, 2);
  });
  drawOwOverlay(c, t, nearest);
}
