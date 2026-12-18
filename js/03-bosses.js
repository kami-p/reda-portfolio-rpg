'use strict';
// Part of MOHAMED REDA // PORTFOLIO.EXE. Files share one global scope and are
// loaded in order by index.html. See README.md > Project structure.

/* =======================================================================
   3. BOSS DATA (portfolio facts unchanged; dialogue rewritten)
   ======================================================================= */
const BOSSES = {
  pizza: {
    id: 'pizza', name: 'HIDEOUS PIZZA', stats: 'ATK 6 · DEF 4', maxHp: 100, accent: '#ff3333',
    blip: 300, dmg: 3, music: 'pizza', strikes: 1, cursorSpeed: 1.55, strikeBase: 34,
    intro: [
      '* HIDEOUS PIZZA blocks the way!',
      '* "FOUR CHEFS KNEADED ME. FOUR ROLES SERVE ME."',
      '* "AND NOT ONCE... NOT ONCE!!... HAVE I RELOADED THE PAGE."',
      '* "YOUR ORDER TODAY IS... DANGER! WITH EXTRA DANGER!"'
    ],
    retryIntro: ['* HIDEOUS PIZZA is back from the oven.\n* "TABLE FOR ONE? AGAIN?"'],
    flavor: [
      '* Smells like oregano, MySQL, and late-night XAMPP restarts.',
      '* HIDEOUS PIZZA checks the order queue. Nobody is waiting. It checks again.',
      '* The four chef hats argue about indentation.',
      '* Somewhere, a delivery status flips to \'Livré\'. No reload.'
    ],
    flavorLow: '* HIDEOUS PIZZA\'s crust is cracking.',
    flavorSpare: '* HIDEOUS PIZZA looks satisfied. (You can SPARE it.)',
    acts: [
      { label: 'Check', mercy: 40,
        pages: ['* HIDEOUS PIZZA — ATK 6 DEF 4.', '* Real name: Pizza Oujda. A 4-role e-commerce beast, forged by a 4-student PFE team at EST Oujda.\n* Supervised by Mlle Hafida Zrouri.'],
        react: 'YES! LOOK AT ME! I AM A GROUP PROJECT THAT WORKED!' },
    ],
    linkReacts: { report: 'MY FULL DOCUMENTATION?! I\'M BLUSHING. MARINARA RED.', repo: 'HEY! STOP READING MY COMMIT HISTORY!', website: 'YOU VISITED MY RESTAURANT?! TABLE FOR ONE!' },
    special: { label: 'Order the Special', mercy: 40,
      pages: ['* You spent 50% TP and ordered "The Four Chefs" with extra cheese.', '* HIDEOUS PIZZA is deeply, deeply flattered.'],
      react: 'FINALLY. A CUSTOMER WITH TASTE.' },
    mercyLabel: 'Spare',
    spareFail: '* You tried to SPARE HIDEOUS PIZZA.\n* "SPARE?! YOU HAVEN\'T EVEN READ THE MENU!"',
    sparePages: ['* You took the order without reloading the page.', '* HIDEOUS PIZZA: "...FINE. YOU\'VE EARNED IT.\n* TAKE THIS. AND TIP YOUR DRIVER."'],
    killPages: ['* HIDEOUS PIZZA cools down to room temperature.', '* "TELL THE FOUR CHEFS... I WAS... DELICIOUS..."', '* (Relax. It\'s a PHP app. It\'ll be back after an Apache restart.)'],
    winSpare: '* YOU WON!\n* You earned 0 EXP and the AJAX fetch() Blade.\n* (Page reloads: eliminated.)',
    winFight: '* YOU WON!\n* You earned 40 EXP and the AJAX fetch() Blade.\n* (Page reloads: eliminated.)',
    afterPages: ['* (The AJAX fetch() Blade hums. Somewhere, a page reload trembles.)', '* Across the hall, the Orange Telecom Gate powers on.'],
    taunts: ['ORDER UP!', 'EXTRA CHEESE! EXTRA CACHE!', 'NO RELOADS IN MY KITCHEN!', 'FOUR CHEFS! ONE OVEN!', 'HOT AND FRESH FROM XAMPP!'],
    patterns: ['rain', 'tickets', 'spin', 'rush'],
    final: 'reload'
  },

  espacenet: {
    id: 'espacenet', name: 'ITISALAT', stats: 'ATK 10 · DEF 8', maxHp: 130, accent: '#ff7900',
    blip: 480, dmg: 4, music: 'telecom', strikes: 1, cursorSpeed: 2.0, strikeBase: 36,
    intro: [
      '* ITISALAT powers on.',
      '* "Welcome to Espacenet. Your call is important to us."',
      '* "I see you beat the pizza. It had four developers."\n* "I had one."',
      '* "Please hold while I transfer you to... your doom."'
    ],
    retryIntro: ['* ITISALAT reconnects.\n* "Welcome back. Your previous call was dropped."'],
    flavor: [
      '* The router blinks in 5G. Somewhere in Oujda, a technician accepts a ticket.',
      '* ITISALAT paginates its thoughts. Ten per page.',
      '* Hold music plays. It\'s annoyingly catchy.',
      '* ITISALAT live-searches for your weaknesses. 0 results.'
    ],
    flavorLow: '* ITISALAT\'s signal drops to one bar.',
    flavorSpare: '* ITISALAT marks your ticket as resolved. (You can SPARE it.)',
    acts: [
      { label: 'Check', mercy: 40,
        pages: ['* ITISALAT — ATK 10 DEF 8.', '* The Espacenet platform, built solo during an internship at Espacenet, an Orange Maroc partner.\n* Supervised by M. Mouad Elaouissi.'],
        react: 'Solo. Yes. Every line. Every bug. Mine.' },
    ],
    linkReacts: { report: 'Internship report delivered. Signed, stamped, approved.', repo: 'Please do not judge commits made at 2 AM.', website: 'Thank you for visiting our website.' },
    special: { label: 'Open Support Ticket', mercy: 40,
      pages: ['* You spent 50% TP and opened a ticket:\n* "Great work. No notes."', '* ITISALAT\'s LEDs blush green.'],
      react: 'Ticket #0001 resolved. Satisfaction: 100%.' },
    mercyLabel: 'Spare (Complete Ticket)',
    spareFail: '* You tried to SPARE ITISALAT.\n* "Your request has been queued. Position in queue: 47."',
    sparePages: ['* Ticket status updated: COMPLETED.', '* ITISALAT: "Solo deployment confirmed.\n* Thank you for choosing Espacenet."'],
    killPages: ['* ITISALAT: "Connection... lost..."', '* "Please... rate your experience... five stars..."', '* (The router quietly reboots itself. Classic router.)'],
    winSpare: '* YOU WON!\n* You earned 0 EXP and the Solo Architecture Shield.\n* (+10 Scalability.)',
    winFight: '* YOU WON!\n* You earned 60 EXP and the Solo Architecture Shield.\n* (+10 Scalability.)',
    afterPages: ['* (The Solo Architecture Shield feels light. One dev carried all of it.)', '* ...The hall lights flicker.', '* A door that wasn\'t there before... is there now.'],
    taunts: ['Please hold.', 'Your call is important to us.', 'Technician en route. ETA: you.', 'Rerouting by Oujda sector...', 'Signal strength: excessive.'],
    patterns: ['cables', 'rings', 'lasers', 'throttle'],
    final: 'overload'
  },

  portfolio: {
    id: 'portfolio', name: 'SYS // THIS PORTFOLIO', stats: 'ATK ?? · DEF ??', maxHp: 150, accent: '#c084fc',
    blip: 560, dmg: 5, music: 'sys', strikes: 2, cursorSpeed: 2.4, strikeBase: 22,
    intro: [
      '* ...Hold on.',
      '* You read the log and thought there were only two projects. Didn\'t you?',
      '* Look around. The dialogue box. The bullet box. The little red heart you\'re about to steer.',
      '* You\'ve been standing inside Project #3 this whole time.',
      '* SYS // THIS PORTFOLIO requests a code review!'
    ],
    retryIntro: ['* SYS // THIS PORTFOLIO reloads your save.\n* "Don\'t worry. I autosave. I\'m very thoughtful like that."'],
    flavor: [
      '* The health bar isn\'t sure if it\'s a CSS border or a boss mechanic.',
      '* SYS // THIS PORTFOLIO is watching your mouse movements. Hi.',
      '* The music you hear was synthesized one oscillator at a time.',
      '* SYS // THIS PORTFOLIO leaves a comment: // TODO: win.'
    ],
    flavorLow: '* SYS // THIS PORTFOLIO is throwing uncaught exceptions.',
    flavorSpare: '* SYS // THIS PORTFOLIO is ready to merge. (You can HIRE it.)',
    acts: [
      { label: 'Check', mercy: 40,
        pages: ['* SYS // THIS PORTFOLIO — ATK ?? DEF ??.', '* A custom browser RPG, built to prove frontend craft, UX storytelling, and creative risk-taking.'],
        react: 'Risk-taking! Like making a CV that can kill you!' },
    ],
    linkReacts: { report: 'A report? I\'m an HTML file. I AM the report.', repo: 'My source is one file. View source. I dare you.', website: 'You\'re standing in it. Wave hi.' },
    special: { label: 'Open a Pull Request', mercy: 40,
      pages: ['* You spent 50% TP and opened a pull request titled "Hire this dev".', '* SYS // THIS PORTFOLIO approved it instantly. "LGTM."'],
      react: 'LGTM! Merging! Wait, no, focus!' },
    mercyLabel: 'Hire / Collaborate',
    spareFail: '* You tried to HIRE SYS // THIS PORTFOLIO.\n* "Not yet! You haven\'t seen my best features!"',
    sparePages: ['* SYS // THIS PORTFOLIO lowers its cursor.', '* "Honestly? I\'d rather collaborate than fight anyway."', '* "Thanks for playing all the way through. That means a lot to a small HTML file."'],
    killPages: ['* SYS // THIS PORTFOLIO flickers.', '* "Okay, okay. You win. Brute force works... this time."', '* "Next time, try reading the docs. I wrote really good docs."'],
    refusePages: ['* SYS // THIS PORTFOLIO\'s HP hit 0...', '* "try { crash(); }\n*  catch (e) { keepGoing(); }"', '* SYS // THIS PORTFOLIO refused to crash!\n* (It patched itself back to 40 HP.)'],
    winSpare: '* YOU WON!\n* You earned 0 EXP and DETERMINATION.',
    winFight: '* YOU WON!\n* You earned 80 EXP and DETERMINATION.',
    afterPages: ['* (You feel like you understand this portfolio a little better now.)', '* At the end of the hall, the Trophy Vault begins to glow gold.'],
    taunts: ['This attack runs at 60 FPS.', 'Ctrl+Z won\'t save you.', 'I can see your cursor, you know.', 'Every frame here is hand-written.', 'Hey. That\'s MY dialogue box.'],
    patterns: ['arrows', 'tunnel', 'errors', 'stack'],
    final: 'undefined'
  }
};

/* Project links shown in every boss's ACT menu.
   Paste your URLs here. Empty report/repo → "not available yet" message.
   Empty website → the "Check Website" option is hidden (not hosted). */
const PROJECT_LINKS = {
  pizza:     { report: 'assets/reports/RAPPORT_DE_PROJET_DE_FIN_DETUDE.pdf', repo: 'https://github.com/kami-p/Pizzeria', website: 'https://pfe.page.gd/' },
  espacenet: { report: 'assets/reports/RAPPORT_DE_STAGE.pdf', repo: 'https://github.com/kami-p/Orange', website: '' }, // TODO: add website once hosted
  portfolio: { report: 'assets/reports/RAPPORT_PORTFOLIO_RPG.pdf', repo: '', website: '' }
};

/* Contact details + CV, shown in the Trophy Room (CV frame and About Me).
   Empty value → that button is hidden. */
const CONTACT = {
  email: 'reda0684002300@gmail.com',
  phone: '+212 6 84 00 23 00',
  github: 'https://github.com/kami-p',
  linkedin: 'https://www.linkedin.com/in/reda0108',
  cv: 'assets/cv/CV_Laaouj_Mohamed_Reda.pdf'
};

const ITEMS = [
  { name: 'Atay (Mint Tea)', heal: 99, text: '* You drank the Atay. Sweet, minty, poured from way too high.' },
  { name: 'EST Coffee', heal: 10, text: '* You drank the EST Coffee. It tastes like 8 AM lectures.' },
  { name: 'EST Coffee', heal: 10, text: '* You drank the EST Coffee. Still tastes like 8 AM lectures.' },
  { name: 'AJAX Patch', heal: 15, text: '* You applied the AJAX Patch. Your HP updated without a reload.' }
];

const SOUL_INTRO = {
  blue: '* Your SOUL turned BLUE!\n* The signal is heavy here. (Press UP to jump. Hold for higher.)',
  green: '* Your SOUL turned GREEN!\n* You can\'t move, but you have a shield.\n* (Arrow keys: face the incoming code.)'
};
