export const $ = (s) => document.querySelector(s);
export const rnd = (a, b) => a + Math.random() * (b - a);
export const ri = (a, b) => Math.floor(rnd(a, b + 1));
export const fmt = (n) => {
  n = Math.floor(n);
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e4) return (n / 1e3).toFixed(1) + "K";
  return String(n);
};
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const mmss = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};
export const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

let uid = 0;
export const nextId = () => ++uid;
