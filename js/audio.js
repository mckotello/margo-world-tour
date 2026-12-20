import { hooks } from "./hooks.js";
import { S } from "./state.js";

let ctx = null;
let master = null;
let noiseBuf = null;
let mergeJoke = 0;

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

function tone(freq, dur, type = "sine", vol = 0.16, delay = 0, glideTo = 0) {
  if (!ctx || !S.sound) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const from = Math.max(48, freq);
  osc.type = type;
  osc.frequency.setValueAtTime(from, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(48, glideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + Math.max(0.04, dur));
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.03);
}

function noise(dur, vol = 0.07, delay = 0, freq = 900, kind = "bandpass") {
  if (!ctx || !S.sound) return;
  if (!noiseBuf) {
    const len = Math.floor(ctx.sampleRate * 0.35);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const filter = ctx.createBiquadFilter();
  filter.type = kind;
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + delay;
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t0);
  src.stop(t0 + dur + 0.02);
}

function slide(from, to, dur, type = "sine", vol = 0.14, delay = 0) {
  tone(from, dur, type, vol, delay, to);
}

function pop(freq, delay = 0) {
export

let comboCount = 0;
let comboTimer = null;
export function resetCombo() { comboCount = 0; }

  noise(0.045, 0.05, delay, freq, "highpass");
  tone(freq, 0.07, "sine", 0.14, delay, freq * 0.55);
}

export const SND = {
  tap: () => {
    noise(0.04, 0.06, 0, 220, "lowpass");
    tone(180 + Math.random() * 40, 0.06, "triangle", 0.1, 0, 90);
    if (Math.random() < 0.25) tone(700 + Math.random() * 200, 0.05, "square", 0.04, 0.03);
  },
  merge: (v) => {
    const rank = Math.min(13, Math.log2(v) || 1);
    const base = 240 + rank * 42;
    const joke = mergeJoke++ % 4;
    if (joke === 0) {
      pop(base * 1.3);
      slide(base * 1.8, base * 0.42, 0.16, "sine", 0.15, 0.03);
    } else if (joke === 1) {
      slide(base * 2.4, base * 0.5, 0.2, "triangle", 0.16);
      tone(base * 1.2, 0.08, "square", 0.04, 0.1);
    } else if (joke === 2) {
      slide(160 + rank * 8, base * 2.6, 0.2, "sine", 0.14);
      noise(0.04, 0.045, 0.14, 2200, "highpass");
    } else {
      noise(0.05, 0.07, 0, 480, "lowpass");
      slide(base * 0.7, base * 1.7, 0.14, "triangle", 0.15, 0.04);
      tone(base * 2, 0.06, "sine", 0.06, 0.12);
    }
    if (v >= 256) slide(base, base * 2.8, 0.16, "square", 0.045, 0.1);
    if (v >= 2048) {
      [523, 659, 880, 1174, 1568].forEach((f, i) => tone(f, 0.1, "square", 0.05, 0.16 + i * 0.06));
      slide(280, 1680, 0.32, "sine", 0.1, 0.2);
    }
  },
  combo: (v) => {
    comboCount++;
    if (comboTimer) clearTimeout(comboTimer);
    comboTimer = setTimeout(resetCombo, 900);
    const rank = Math.min(13, Math.log2(v) || 1);
    const base = 260 + rank * 40 + comboCount * 55; // pitch rises with combo
    pop(base, 0.02);
    tone(base * 1.5, 0.08, "square", 0.1, 0.05, base * 0.6);
    if (comboCount >= 3) {
      tone(base * 2, 0.1, "sine", 0.08, 0.1);
      noise(0.06, 0.05, 0.12, 3000, "highpass");
    }
    if (comboCount >= 5) {
      [base * 1.2, base * 1.5, base * 2, base * 2.5].forEach((f, i) =>
        tone(f, 0.08, "square", 0.06, i * 0.05)
      );
    }
  },

  auto: () => {
    tone(520, 0.06, "square", 0.06);
    tone(340, 0.08, "square", 0.05, 0.08);
    slide(180, 90, 0.1, "sawtooth", 0.04, 0.14);
  },
  coin: () => {
    tone(1568, 0.06, "square", 0.06);
    tone(2093, 0.1, "square", 0.05, 0.06);
    noise(0.08, 0.04, 0.04, 3200, "highpass");
    slide(880, 1760, 0.12, "triangle", 0.08, 0.08);
  },
  sell: () => {
    noise(0.05, 0.07, 0, 500, "lowpass");
    noise(0.04, 0.05, 0.08, 700, "lowpass");
    slide(360, 720, 0.16, "triangle", 0.12, 0.06);
    tone(980, 0.08, "sine", 0.08, 0.18);
  },
  buy: () => {
    slide(220, 660, 0.12, "triangle", 0.14);
    slide(440, 180, 0.14, "sine", 0.1, 0.1);
    pop(540, 0.16);
  },
  charge: () => {
    slide(240, 1280, 0.22, "sawtooth", 0.05);
    [660, 880, 1180].forEach((f, i) => tone(f, 0.08, "square", 0.05, 0.08 + i * 0.06));
  },
  level: () => {
    [392, 523, 659, 784, 1046].forEach((f, i) => {
      tone(f, 0.1, "square", 0.05, i * 0.07);
      slide(f, f * 1.5, 0.08, "sine", 0.06, i * 0.07);
    });
  },
  win: () => {
    [523, 659, 784, 1046, 784, 1318].forEach((f, i) => tone(f, 0.11, "square", 0.055, i * 0.08));
    slide(300, 1500, 0.35, "sine", 0.1, 0.15);
    noise(0.12, 0.04, 0.4, 2400, "highpass");
  },
  lose: () => {
    slide(466, 349, 0.22, "sawtooth", 0.07);
    slide(349, 233, 0.24, "sawtooth", 0.07, 0.2);
    slide(233, 110, 0.4, "triangle", 0.09, 0.42);
  },
  tick: () => {
    noise(0.02, 0.04, 0, 1400, "highpass");
    tone(900 + Math.random() * 200, 0.03, "square", 0.03);
  },
  dream: () => {
    [392, 494, 587, 698, 784].forEach((f, i) => slide(f, f * 0.92, 0.45, "sine", 0.08, i * 0.18));
  },
  wake: () => {
    slide(520, 180, 0.45, "sine", 0.1);
    slide(200, 640, 0.16, "triangle", 0.12, 0.42);
    pop(480, 0.52);
  },
  ad: () => {
    [523, 659, 523, 784, 659].forEach((f, i) => tone(f, 0.09, "square", 0.05, i * 0.09));
    slide(400, 900, 0.12, "sine", 0.06, 0.4);
  },
  err: () => {
    slide(392, 262, 0.16, "sawtooth", 0.08);
    slide(294, 160, 0.22, "sawtooth", 0.08, 0.14);
  },
};

export function toggleSound() {
  audio();
  S.sound = !S.sound;
  if (master) master.gain.value = S.sound ? 0.5 : 0;
  return S.sound;
}

hooks.audio = audio;
