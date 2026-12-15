// audio.js — tiny WebAudio synth for Twinlight: find chimes that climb with
// your streak, a soft thud for misses, a hint shimmer and a win arpeggio.
// No audio files; everything is oscillators, created lazily on first input.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, t0, dur, type = 'sine', vol = 0.16) {
  const ac = ensure(); if (!ac || muted) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, ac.currentTime + t0);
  g.gain.linearRampToValueAtTime(vol, ac.currentTime + t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t0 + dur);
  o.connect(g).connect(ac.destination);
  o.start(ac.currentTime + t0); o.stop(ac.currentTime + t0 + dur + 0.05);
}

export const sfx = {
  get muted() { return muted; },
  toggle() { muted = !muted; return muted; },
  unlock() { ensure(); },
  find(streak) {
    const base = 523.25 * Math.pow(2, Math.min(streak, 8) / 12);
    tone(base, 0, 0.35, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.4, 'sine', 0.14);
    tone(base * 2, 0.14, 0.5, 'triangle', 0.1);
  },
  miss() { tone(150, 0, 0.22, 'triangle', 0.16); tone(105, 0.05, 0.28, 'sine', 0.14); },
  hint() { tone(1318, 0, 0.3, 'sine', 0.08); tone(1760, 0.1, 0.4, 'sine', 0.07); },
  tick() { tone(980, 0, 0.07, 'square', 0.045); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.55, 'triangle', 0.15)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.5, 'triangle', 0.13)); },
};
