'use strict';
// Part of MOHAMED REDA // PORTFOLIO.EXE. Files share one global scope and are
// loaded in order by index.html. See README.md > Project structure.

/* =======================================================================
   1. AUDIO: SFX + CHIPTUNE SEQUENCER
   ======================================================================= */
const SFX = {
  ctx: null, master: null, musicBus: null, noiseBuf: null, enabled: true,
  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 1;
      this.musicBus.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 0.6;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  },
  tone(freq, dur = 0.08, type = 'square', vol = 0.08, slideTo = null, delay = 0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      o.connect(g); g.connect(this.master);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) {}
  },
  noise(dur = 0.2, vol = 0.1, delay = 0, freq = 1200) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const s = this.ctx.createBufferSource();
      s.buffer = this.noiseBuf;
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      s.connect(f); f.connect(g); g.connect(this.master);
      s.start(t0); s.stop(t0 + dur + 0.02);
    } catch (e) {}
  },
  blip(p = 420) { this.tone(p, 0.035, 'square', 0.04); },
  move() { this.tone(520, 0.04, 'square', 0.045); },
  confirm() { this.tone(740, 0.07, 'square', 0.055, 980); },
  back() { this.tone(360, 0.07, 'square', 0.05, 240); },
  slash() { this.noise(0.18, 0.12, 0, 4000); this.tone(1100, 0.16, 'sawtooth', 0.06, 160); },
  hit() { this.tone(160, 0.2, 'sawtooth', 0.12, 50); this.noise(0.12, 0.08, 0, 900); },
  bossHit() { this.tone(220, 0.25, 'square', 0.1, 70); this.noise(0.2, 0.1, 0.02, 1500); },
  heal() { [440, 660, 880].forEach((n, i) => this.tone(n, 0.12, 'triangle', 0.09, null, i * 0.07)); },
  graze() { this.tone(1500, 0.03, 'square', 0.018); },
  block() { this.tone(1250, 0.07, 'triangle', 0.08); this.tone(1875, 0.08, 'triangle', 0.05, null, 0.03); },
  warn() { this.tone(880, 0.04, 'square', 0.025); this.tone(880, 0.04, 'square', 0.025, null, 0.07); },
  laser() { this.noise(0.3, 0.09, 0, 2400); this.tone(320, 0.3, 'sawtooth', 0.06, 70); },
  jump() { this.tone(330, 0.08, 'square', 0.035, 620); },
  pop() { this.tone(600, 0.05, 'square', 0.05, 200); },
  soul() { this.tone(1046, 0.35, 'triangle', 0.09); this.tone(1568, 0.4, 'triangle', 0.05, null, 0.02); },
  encounter() { for (let i = 0; i < 3; i++) this.tone(990, 0.06, 'square', 0.07, null, i * 0.12); this.tone(220, 0.35, 'sawtooth', 0.06, 880, 0.38); },
  crack() { this.noise(0.08, 0.15, 0, 3000); this.tone(300, 0.08, 'square', 0.08, 120); },
  shatter() { this.noise(0.5, 0.14, 0, 5000); [700, 520, 380, 260].forEach((n, i) => this.tone(n, 0.1, 'square', 0.06, null, i * 0.05)); },
  dust() { this.noise(0.9, 0.08, 0, 700); this.tone(200, 0.8, 'triangle', 0.05, 60); },
  spare() { [784, 988, 1175, 1568].forEach((n, i) => this.tone(n, 0.18, 'triangle', 0.07, null, i * 0.06)); },
  crit() { this.tone(1568, 0.1, 'square', 0.06); this.tone(2093, 0.15, 'square', 0.05, null, 0.06); },
  levelUp() { [523, 659, 784, 1046, 1318].forEach((n, i) => this.tone(n, 0.12, 'square', 0.05, null, i * 0.08)); },
  glitch() { for (let i = 0; i < 7; i++) this.tone(120 + Math.random() * 900, 0.06, 'sawtooth', 0.07, null, i * 0.055); },
  victory() { [523, 659, 784, 1046].forEach((n, i) => this.tone(n, 0.18, 'square', 0.07, null, i * 0.11)); }
};

const NOTE_IDX = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
function nf(tok) {
  const m = tok.match(/^([A-G]#?)(\d)$/);
  if (!m) return 0;
  const midi = (+m[2] + 1) * 12 + NOTE_IDX[m[1]];
  return 440 * Math.pow(2, (midi - 69) / 12);
}
const seq = (s) => s.trim().split(/\s+/).map((t) => (t === '.' ? 0 : nf(t)));

// Original compositions (simple loops), one per area.
const TRACKS = {
  hall: { bpm: 92, voices: [
    { seq: seq('A4 . C5 . E5 . C5 . G4 . B4 . D5 . B4 . F4 . A4 . C5 . A4 . E4 . G#4 . B4 . E5 .'), type: 'triangle', vol: 0.05, len: 1.8 },
    { seq: seq('A2 . . . . . . . G2 . . . . . . . F2 . . . . . . . E2 . . . E2 . . .'), type: 'square', vol: 0.018, len: 3.5 }
  ]},
  pizza: { bpm: 138, voices: [
    { seq: seq('C5 . C5 G4 . E4 . G4 A4 . A4 G4 . E4 . . D4 . D4 E4 . G4 . A4 G4 . E4 . D4 C4 . .'), type: 'square', vol: 0.03, len: 0.9 },
    { seq: seq('C3 . G2 . C3 . G2 . F2 . C3 . F2 . C3 . G2 . D3 . G2 . D3 . C3 . G2 . C3 . G2 .'), type: 'triangle', vol: 0.07, len: 0.9 }
  ]},
  telecom: { bpm: 118, voices: [
    { seq: seq('E5 . . B4 . . E5 . F#5 . . E5 . . B4 . D5 . . A4 . . D5 . E5 . . D5 . A4 . .'), type: 'square', vol: 0.025, len: 1.4 },
    { seq: seq('E2 E3 E2 E3 E2 E3 E2 E3 E2 E3 E2 E3 E2 E3 E2 E3 D2 D3 D2 D3 D2 D3 D2 D3 C2 C3 C2 C3 B1 B2 B1 B2'), type: 'triangle', vol: 0.07, len: 0.8 }
  ]},
  sys: { bpm: 150, voices: [
    { seq: seq('F5 . A5 . C6 . A5 . G5 . E5 . C5 . E5 . F5 . A5 . D6 . C6 . A#5 . G5 . A5 . . .'), type: 'square', vol: 0.03, len: 0.9 },
    { seq: seq('F2 F3 F2 F3 F2 F3 F2 F3 C2 C3 C2 C3 C2 C3 C2 C3 A#1 A#2 A#1 A#2 A#1 A#2 A#1 A#2 C2 C3 C2 C3 C2 C3 E2 E3'), type: 'triangle', vol: 0.075, len: 0.8 }
  ]},
  ending: { bpm: 84, voices: [
    { seq: seq('C5 . E5 . G5 . E5 . F5 . A5 . C6 . A5 . G5 . E5 . D5 . G4 . C5 . . . . . . .'), type: 'triangle', vol: 0.05, len: 1.8 },
    { seq: seq('C3 . . . . . . . F2 . . . . . . . G2 . . . . . . . C3 . . . . . . .'), type: 'square', vol: 0.018, len: 4 }
  ]}
};

const Music = {
  enabled: true, name: null, track: null, timer: null, step: 0, nextTime: 0,
  play(name) {
    if (this.name === name && this.timer) return;
    this.stop();
    this.name = name;
    this.track = TRACKS[name];
    if (!this.track) return;
    SFX.init();
    if (!SFX.ctx) return;
    this.step = 0;
    this.nextTime = SFX.ctx.currentTime + 0.08;
    this.timer = setInterval(() => this.tick(), 50);
  },
  stop() { clearInterval(this.timer); this.timer = null; this.name = null; this.track = null; },
  tick() {
    const ctx = SFX.ctx;
    if (!ctx || !this.track) return;
    const spb = 60 / this.track.bpm / 4;
    if (this.nextTime < ctx.currentTime - 0.5) this.nextTime = ctx.currentTime + 0.05;
    while (this.nextTime < ctx.currentTime + 0.15) {
      if (this.enabled) this.track.voices.forEach((v) => {
        const f = v.seq[this.step % v.seq.length];
        if (f) this.note(f, this.nextTime, spb * v.len, v.type, v.vol);
      });
      this.nextTime += spb;
      this.step++;
    }
  },
  note(freq, t, dur, type, vol) {
    try {
      const o = SFX.ctx.createOscillator();
      const g = SFX.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
      o.connect(g); g.connect(SFX.musicBus);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) {}
  }
};
