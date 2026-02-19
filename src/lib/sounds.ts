import { SoundType } from '../types';

let ctx: AudioContext | null = null;

function ac(): AudioContext {
  if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function playBell() {
  const c = ac(), t = c.currentTime;
  // Fundamental
  const o1 = c.createOscillator(), g1 = c.createGain();
  o1.frequency.setValueAtTime(528, t);
  o1.frequency.exponentialRampToValueAtTime(520, t + 3);
  g1.gain.setValueAtTime(0.35, t);
  g1.gain.exponentialRampToValueAtTime(0.001, t + 3.5);
  o1.connect(g1).connect(c.destination);
  o1.start(t); o1.stop(t + 3.5);
  // Overtone
  const o2 = c.createOscillator(), g2 = c.createGain();
  o2.frequency.setValueAtTime(1056, t);
  g2.gain.setValueAtTime(0.12, t);
  g2.gain.exponentialRampToValueAtTime(0.001, t + 2.5);
  o2.connect(g2).connect(c.destination);
  o2.start(t); o2.stop(t + 2.5);
  // Shimmer
  const o3 = c.createOscillator(), g3 = c.createGain();
  o3.frequency.setValueAtTime(1584, t);
  g3.gain.setValueAtTime(0.06, t);
  g3.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
  o3.connect(g3).connect(c.destination);
  o3.start(t); o3.stop(t + 1.8);
}

function playPiano() {
  const c = ac(), t = c.currentTime;
  [523.25, 659.25, 783.99].forEach((freq, i) => {
    const d = i * 0.2;
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t + d);
    g.gain.linearRampToValueAtTime(0.22, t + d + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + d + 2);
    o.connect(g).connect(c.destination);
    o.start(t + d); o.stop(t + d + 2);
    // Harmonic
    const o2 = c.createOscillator(), g2 = c.createGain();
    o2.frequency.value = freq * 2;
    g2.gain.setValueAtTime(0, t + d);
    g2.gain.linearRampToValueAtTime(0.05, t + d + 0.01);
    g2.gain.exponentialRampToValueAtTime(0.001, t + d + 1);
    o2.connect(g2).connect(c.destination);
    o2.start(t + d); o2.stop(t + d + 1);
  });
}

function playBirds() {
  const c = ac(), t = c.currentTime;
  const chirp = (st: number, f: number, v: number) => {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(f, t + st);
    o.frequency.linearRampToValueAtTime(f * 1.5, t + st + 0.05);
    o.frequency.linearRampToValueAtTime(f * 0.9, t + st + 0.1);
    o.frequency.linearRampToValueAtTime(f * 1.3, t + st + 0.15);
    g.gain.setValueAtTime(0, t + st);
    g.gain.linearRampToValueAtTime(v, t + st + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + st + 0.2);
    o.connect(g).connect(c.destination);
    o.start(t + st); o.stop(t + st + 0.25);
  };
  chirp(0, 2800, 0.12); chirp(0.12, 3200, 0.1); chirp(0.22, 2600, 0.08);
  chirp(0.5, 1800, 0.1); chirp(0.62, 2100, 0.12); chirp(0.72, 1900, 0.08);
  chirp(1.1, 1400, 0.08); chirp(1.2, 1600, 0.1);
}

function playWater() {
  const c = ac(), t = c.currentTime;
  const drop = (st: number, f: number, v: number) => {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(f, t + st);
    o.frequency.exponentialRampToValueAtTime(f * 0.5, t + st + 0.4);
    g.gain.setValueAtTime(v, t + st);
    g.gain.exponentialRampToValueAtTime(0.001, t + st + 0.5);
    o.connect(g).connect(c.destination);
    o.start(t + st); o.stop(t + st + 0.5);
  };
  drop(0, 800, 0.2); drop(0.35, 1000, 0.15); drop(0.8, 900, 0.12);
}

function playBeep() {
  const c = ac(), t = c.currentTime;
  for (let i = 0; i < 2; i++) {
    const d = i * 0.18;
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0, t + d);
    g.gain.linearRampToValueAtTime(0.2, t + d + 0.005);
    g.gain.setValueAtTime(0.2, t + d + 0.08);
    g.gain.linearRampToValueAtTime(0, t + d + 0.12);
    o.connect(g).connect(c.destination);
    o.start(t + d); o.stop(t + d + 0.15);
  }
}

const players: Record<SoundType, () => void> = { bell: playBell, piano: playPiano, birds: playBirds, water: playWater, beep: playBeep };

export function playSound(s: SoundType) { try { players[s](); } catch {} }
export function initAudio() { try { ac(); } catch {} }
