'use strict';
// Part of MOHAMED REDA // PORTFOLIO.EXE. Files share one global scope and are
// loaded in order by index.html. See README.md > Project structure.

/* =======================================================================
   5. TYPEWRITER
   ======================================================================= */
let typeTimer = null, typeFullText = '', typeEl = null, typeDoneCb = null;
function startTypewriter(el, text, pitch = 420, onDone = null) {
  clearInterval(typeTimer); clearTimeout(typeTimer);
  typeEl = el; typeFullText = text; typeDoneCb = onDone;
  el.textContent = '';
  typeFrom(el, text, 0, pitch);
}
// Types from index i; pauses briefly after punctuation, like the classics.
function typeFrom(el, text, i, pitch) {
  typeTimer = setInterval(() => {
    if (i >= text.length) { finishTypewriter(); return; }
    const ch = text[i];
    el.textContent += ch;
    if (ch !== ' ' && ch !== '\n' && ch !== '*' && i % 2 === 0) SFX.blip(pitch);
    i++;
    if ('.,!?'.includes(ch) && (text[i] === ' ' || text[i] === '\n')) {
      clearInterval(typeTimer);
      typeTimer = setTimeout(() => typeFrom(el, text, i, pitch), 110);
    }
  }, 22);
}
const isTyping = () => typeTimer !== null;
function finishTypewriter() {
  clearInterval(typeTimer); clearTimeout(typeTimer);
  typeTimer = null;
  if (typeEl) typeEl.textContent = typeFullText;
  if (typeDoneCb) { const cb = typeDoneCb; typeDoneCb = null; cb(); }
}
