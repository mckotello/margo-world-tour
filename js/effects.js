import { S } from "./state.js";
import { $, REDUCED, ri, rnd } from "./util.js";

const fx = $("#fx");
const fctx = fx.getContext("2d");
let parts = [];

export function fxSize() {
  const d = Math.min(devicePixelRatio || 1, 2);
  fx.width = innerWidth * d;
  fx.height = innerHeight * d;
  fctx.setTransform(d, 0, 0, d, 0, 0);
}
fxSize();

export function burst(x, y, cols, n = 14, spd = 4) {
  if (REDUCED) n = Math.min(n, 6);
  for (let i = 0; i < n; i++) {
    const a = rnd(0, 6.28);
    const s = rnd(1, spd);
    parts.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5,
      life: rnd(0.5, 1), age: 0, size: rnd(3, 7),
      color: cols[ri(0, cols.length - 1)], g: 0.12, shape: "c",
    });
  }
}

export function confetti(n = 120) {
  if (REDUCED) n = 30;
  const c = ["#ffc93c", "#ff4d6d", "#7dc95e", "#4d7dff", "#39d0c4", "#e8912d", "#b06bff", "#fff3dc"];
  for (let i = 0; i < n; i++) {
    parts.push({
      x: rnd(0, innerWidth), y: rnd(-40, -5), vx: rnd(-1, 1), vy: rnd(1, 3.5),
      life: rnd(1.6, 3), age: 0, size: rnd(4, 8), color: c[ri(0, c.length - 1)],
      g: 0.03, shape: "r", rot: rnd(0, 6), vr: rnd(-0.2, 0.2),
    });
  }
}

export function stars(x, y, color = "#ffc93c", n = 10) {
  if (REDUCED) n = Math.min(n, 5);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28 + rnd(-0.3, 0.3);
    const s = rnd(1.5, 5);
    parts.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1,
      life: rnd(0.6, 1.1), age: 0, size: rnd(4, 9), color,
      g: 0.08, shape: "star",
      points: 5, rot: rnd(0, 6.28), vr: rnd(-0.3, 0.3),
    });
  }
}


export function coinBurst(el) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, ["#ffc93c", "#ffe08a", "#e8912d"], 18, 5);
  const p = $("#coinPill");
  p.classList.remove("pulse");
  void p.offsetWidth;
  p.classList.add("pulse");
}

let starT = 0;
(function loop() {
  requestAnimationFrame(loop);
  fctx.clearRect(0, 0, innerWidth, innerHeight);
  if (S.dream.active && !REDUCED) {
    starT++;
    if (starT % 9 === 0) {
      parts.push({
        x: rnd(0, innerWidth), y: innerHeight + 8, vx: rnd(-0.3, 0.3), vy: rnd(-1.2, -0.5),
        life: rnd(3, 5), age: 0, size: rnd(2, 4),
        color: ["#b9aee0", "#57e6ff", "#ff6bd6"][ri(0, 2)], g: -0.002, shape: "c",
      });
    }
  }
  if (!parts.length) return;
  parts = parts.filter((p) => {
    p.age += 1 / 60;
    if (p.age >= p.life) return false;
    p.vy += p.g;
    p.x += p.vx;
    p.y += p.vy;
    fctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    fctx.fillStyle = p.color;
    if (p.shape === "r") {
      fctx.save();
      fctx.translate(p.x, p.y);
      p.rot += p.vr;
      fctx.rotate(p.rot);
      fctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      fctx.restore();
    } else if (p.shape === "star") {
      fctx.save();
      fctx.translate(p.x, p.y);
      p.rot += p.vr;
      fctx.rotate(p.rot);
      const spikes = p.points || 5;
      const outer = p.size / 2;
      const inner = p.size / 4;
      fctx.beginPath();
      for (let k = 0; k < spikes * 2; k++) {
        const rad = k % 2 === 0 ? outer : inner;
        const angle = (k * Math.PI) / spikes;
        const px = Math.cos(angle) * rad;
        const py = Math.sin(angle) * rad;
        if (k === 0) fctx.moveTo(px, py);
        else fctx.lineTo(px, py);
      }
      fctx.closePath();
      fctx.fill();
      fctx.restore();
    } else {
      fctx.beginPath();
      fctx.arc(p.x, p.y, p.size / 2, 0, 7);
      fctx.fill();
    }
    return true;
  });
  fctx.globalAlpha = 1;
})();
