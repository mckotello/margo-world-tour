import { hooks } from "./hooks.js";
import { S } from "./state.js";

let ctx = null;
let master = null;

export function audio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = S.sound ? 0.5 : 0;
      master.connect(ctx.destination);
    } catch (e) { /* без звука */ }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
}

function tone(f, d, type = "sine", v = 0.3, delay = 0) {
  if (!ctx || !S.sound) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + d + 0.03);
}

export const SND = {
  tap: () => tone(740 + Math.random() * 90, 0.05, "square", 0.1),
  merge: (v) => {
    const t = Math.log2(v);
    tone(240 + t * 55, 0.14, "sine", 0.3);
    tone(360 + t * 55, 0.18, "triangle", 0.2, 0.03);
  },
  auto: () => { tone(180, 0.12, "sawtooth", 0.16); tone(300, 0.14, "sine", 0.18, 0.05); },
  coin: () => { tone(1250, 0.09, "sine", 0.24); tone(1870, 0.14, "sine", 0.2, 0.06); },
  sell: () => [880, 1100, 1320, 1760].forEach((f, i) => tone(f, 0.12, "triangle", 0.22, i * 0.05)),
  buy: () => { tone(520, 0.1, "triangle", 0.24); tone(780, 0.14, "triangle", 0.2, 0.07); },
  charge: () => [900, 1350, 1800].forEach((f, i) => tone(f, 0.16, "sine", 0.22, i * 0.06)),
  level: () => [523, 659, 784, 1046, 1568].forEach((f, i) => tone(f, 0.26, "triangle", 0.26, i * 0.09)),
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.3, "triangle", 0.28, i * 0.11)),
  lose: () => { tone(220, 0.35, "sawtooth", 0.2); tone(160, 0.5, "sawtooth", 0.18, 0.15); },
  tick: () => tone(1500, 0.03, "square", 0.07),
  dream: () => [392, 523, 659, 880, 1046].forEach((f, i) => tone(f, 0.9, "sine", 0.2, i * 0.16)),
  wake: () => [880, 659, 523, 392].forEach((f, i) => tone(f, 0.5, "sine", 0.2, i * 0.14)),
  ad: () => [660, 880, 660, 990].forEach((f, i) => tone(f, 0.12, "square", 0.11, i * 0.1)),
  err: () => tone(180, 0.15, "square", 0.14),
};

export function toggleSound() {
  audio();
  S.sound = !S.sound;
  if (master) master.gain.value = S.sound ? 0.5 : 0;
  return S.sound;
}

hooks.audio = audio;
