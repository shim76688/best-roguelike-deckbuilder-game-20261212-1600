// Tiny WebAudio synth: no audio files, everything is an oscillator blip.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  card: () => tone(620, 0.09, 'triangle', 0.10, 880),
  attack: () => { tone(220, 0.16, 'sawtooth', 0.10, 70); tone(90, 0.2, 'square', 0.07, 45); },
  block: () => tone(340, 0.14, 'triangle', 0.12, 240),
  ember: () => tone(880, 0.22, 'sine', 0.08, 1400),
  hurt: () => tone(160, 0.2, 'sawtooth', 0.11, 80),
  heal: () => { tone(523, 0.18, 'sine', 0.09); tone(784, 0.24, 'sine', 0.09, null, 0.1); },
  coin: () => { tone(988, 0.09, 'square', 0.05); tone(1319, 0.16, 'square', 0.05, null, 0.07); },
  relic: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.09, null, i * 0.09)),
  turn: () => tone(440, 0.1, 'triangle', 0.07, 330),
  victory: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.1, null, i * 0.13)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'sine', 0.1, null, i * 0.18)),
  click: () => tone(700, 0.05, 'triangle', 0.05),
};
