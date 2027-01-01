import { st } from './state.js';
let ac;
const on = () => { if (!st.sound) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch { return null; } };
function tone(f1, f2, d, type = 'sine', vol = .12, at = 0) {
  const a = on(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), n = a.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f1, n); o.frequency.exponentialRampToValueAtTime(f2, n + d);
  g.gain.setValueAtTime(.0001, n); g.gain.linearRampToValueAtTime(vol, n + .01); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(a.destination); o.start(n); o.stop(n + d + .02);
}
export const sfx = {
  drop: () => tone(900, 320, .14), eat: () => { tone(260, 520, .07, 'triangle'); tone(300, 620, .08, 'triangle', .12, .08); }, bub: () => tone(380, 1150, .11, 'sine', .07),
  tap: () => tone(520, 640, .06, 'sine', .06), puff: () => tone(140, 420, .35, 'triangle', .16), ow: () => tone(300, 90, .3, 'sawtooth', .07),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .22, 'triangle', .11, i * .1)), no: () => tone(240, 170, .25, 'triangle', .1), go: () => tone(880, 880, .3, 'square', .04), beep: () => tone(440, 440, .14, 'square', .04),
};
