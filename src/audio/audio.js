// Bande-son originale générée par Web Audio : boucle funk-chiptune de 2 mesures et bruitages synthétiques.
let ctx = null, musicGain, sfxGain, noise, timer = null, step = 0, nextT = 0, playing = false;
const N = { E2: 82.4, G2: 98, A2: 110, B2: 123.5, D3: 146.8, E3: 164.8, G3: 196, A3: 220, B3: 246.9, D4: 293.7, E4: 329.6, G4: 392 };
const BASS = ['E2', 0, 'E2', 'G2', 0, 'A2', 0, 'B2', 'E2', 0, 'D3', 0, 'B2', 'A2', 'G2', 0, 'A2', 0, 'A2', 'B2', 0, 'D3', 0, 'E3', 'A2', 0, 'G2', 0, 'E2', 'G2', 'A2', 'B2'];
const LEAD = [0, 0, 'E4', 0, 'G4', 0, 'E4', 'D4', 0, 'B3', 0, 0, 'D4', 0, 'E4', 0, 0, 0, 'A3', 0, 'B3', 'D4', 0, 'E4', 0, 'G4', 0, 'E4', 0, 'D4', 'B3', 0];
// Second thème original, plus lent et plus sombre, pour les niveaux suivants.
const BASS_B = ['E2', 0, 0, 'E2', 0, 0, 'G2', 0, 'A2', 0, 0, 'A2', 0, 'G2', 0, 0, 'D3', 0, 0, 'D3', 0, 0, 'B2', 0, 'A2', 0, 'G2', 0, 'E2', 0, 0, 0];
const LEAD_B = ['B3', 0, 0, 0, 'E4', 0, 'D4', 0, 0, 0, 'B3', 0, 'A3', 0, 0, 0, 'G3', 0, 'A3', 0, 'B3', 0, 0, 0, 'D4', 0, 'B3', 0, 'A3', 0, 'G3', 0];
const VARIANTS = [{ bpm: 112, shift: 1, rot: 0 }, { bpm: 120, shift: 1.189, rot: 8 }, { bpm: 104, shift: 0.841, rot: 16 },
  { bpm: 92, shift: 1, rot: 0, b: true }, { bpm: 126, shift: 1.335, rot: 0, b: true }];
let STEP = 60 / 112 / 4, shift = 1, rot = 0, setB = false;

function tone(f, t, d, type, gain, out) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.02);
  return o;
}
function hit(t, d, gain, hp) {
  const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  s.buffer = noise; f.type = 'highpass'; f.frequency.value = hp;
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f).connect(g).connect(musicGain); s.start(t); s.stop(t + d + 0.02);
}
function schedule() {
  if (!ctx || !playing) return;
  while (nextT < ctx.currentTime + 0.15) {
    const i = step % 32, t = nextT;
    const bs = (setB ? BASS_B : BASS)[i];
    if (bs) tone(N[bs] * shift, t, STEP * 1.6, 'square', 0.16, musicGain);
    const ld = (setB ? LEAD_B : LEAD)[(i + rot) % 32];
    if (ld) tone(N[ld] * shift, t, STEP * 1.2, 'triangle', 0.13, musicGain);
    if (i % 8 === 0 || i % 16 === 10) { const k = tone(120, t, 0.14, 'sine', 0.5, musicGain); k.frequency.exponentialRampToValueAtTime(40, t + 0.12); }
    if (i % 8 === 4) hit(t, 0.12, 0.25, 1500);
    if (i % 2 === 0) hit(t, 0.03, 0.08, 7000);
    step++; nextT += STEP;
  }
}
const SFX = {
  jump: () => tone(520, ctx.currentTime, 0.09, 'triangle', 0.3, sfxGain).frequency.exponentialRampToValueAtTime(780, ctx.currentTime + 0.08),
  jump2: () => tone(700, ctx.currentTime, 0.1, 'triangle', 0.3, sfxGain).frequency.exponentialRampToValueAtTime(1100, ctx.currentTime + 0.09),
  slide: () => tone(300, ctx.currentTime, 0.2, 'sawtooth', 0.12, sfxGain).frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 0.2),
  tape: () => { tone(990, ctx.currentTime, 0.07, 'square', 0.15, sfxGain); tone(1320, ctx.currentTime + 0.07, 0.12, 'square', 0.15, sfxGain); },
  note: () => tone(1480, ctx.currentTime, 0.1, 'triangle', 0.25, sfxGain),
  dance: () => [660, 830, 990, 1320].forEach((f, i) => tone(f, ctx.currentTime + i * 0.07, 0.12, 'square', 0.14, sfxGain)),
  ko: () => tone(160, ctx.currentTime, 0.2, 'sawtooth', 0.3, sfxGain),
  alarm: () => [0, 0.18, 0.36].forEach((d) => tone(880, ctx.currentTime + d, 0.12, 'square', 0.2, sfxGain)),
  hurt: () => tone(220, ctx.currentTime, 0.3, 'sawtooth', 0.3, sfxGain).frequency.exponentialRampToValueAtTime(70, ctx.currentTime + 0.3),
  door: () => tone(140, ctx.currentTime, 0.35, 'square', 0.2, sfxGain),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, ctx.currentTime + i * 0.12, 0.2, 'square', 0.18, sfxGain)),
  no: () => tone(140, ctx.currentTime, 0.1, 'square', 0.15, sfxGain),
};
export const audio = {
  // À appeler depuis un geste de l'utilisateur (règle des navigateurs mobiles).
  unlock(vol) {
    if (ctx) { ctx.resume(); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      musicGain = ctx.createGain(); sfxGain = ctx.createGain();
      musicGain.connect(ctx.destination); sfxGain.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.volume(vol.music, vol.sfx);
    } catch (e) { ctx = null; }
  },
  volume(m, s) { if (ctx) { musicGain.gain.value = m * 0.5; sfxGain.gain.value = s * 0.6; } },
  music(on, variant = 0) {
    if (!ctx) return;
    const v = VARIANTS[variant % VARIANTS.length]; STEP = 60 / v.bpm / 4; shift = v.shift; rot = v.rot; setB = !!v.b;
    playing = on;
    if (on && !timer) { nextT = ctx.currentTime + 0.05; timer = setInterval(schedule, 50); }
    if (!on && timer) { clearInterval(timer); timer = null; }
  },
  sfx(name) { if (ctx && SFX[name]) try { SFX[name](); } catch (e) {} },
  suspend() { if (ctx) ctx.suspend(); },
  resume() { if (ctx) ctx.resume(); },
};
