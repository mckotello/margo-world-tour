import { SND } from "./audio.js";
import { dreamOn, homeInfo, sellPrice, tileInfo } from "./economy.js";
import { hooks } from "./hooks.js";
import { S, save } from "./state.js";
import { toast } from "./toast.js";
import { fmt, nextId, ri } from "./util.js";
import { burst, stars } from "./effects.js";
const ICON_BASE = "assets/icons/output";

const VECT = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };

const FLOUR = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <g fill="#fff">
    <ellipse cx="32" cy="46" rx="18" ry="7" fill="#f7f4ee"/>
    <path d="M16 46c1-8 6-14 16-18 8 2 14 8 16 18" fill="#fff"/>
    <circle cx="24" cy="36" r="5.5"/><circle cx="33" cy="32" r="6.5"/><circle cx="41" cy="38" r="5"/>
    <circle cx="28" cy="42" r="4"/><circle cx="37" cy="44" r="3.6"/>
    <circle cx="14" cy="30" r="1.5"><animate attributeName="cy" values="32;16;32" dur="2.2s" repeatCount="indefinite"/><animate attributeName="opacity" values=".2;1;.2" dur="2.2s" repeatCount="indefinite"/></circle>
    <circle cx="20" cy="22" r="1.3"><animate attributeName="cy" values="26;10;26" dur="1.7s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.15;1" dur="1.7s" repeatCount="indefinite"/></circle>
    <circle cx="30" cy="16" r="1.4"><animate attributeName="cy" values="20;8;20" dur="2.6s" repeatCount="indefinite"/></circle>
    <circle cx="42" cy="18" r="1.2"><animate attributeName="cy" values="22;9;22" dur="1.9s" repeatCount="indefinite"/><animate attributeName="opacity" values=".3;1;.3" dur="1.9s" repeatCount="indefinite"/></circle>
    <circle cx="50" cy="26" r="1.5"><animate attributeName="cy" values="30;14;30" dur="2.4s" repeatCount="indefinite"/></circle>
    <circle cx="52" cy="36" r="1.2"><animate attributeName="cy" values="38;20;38" dur="2s" repeatCount="indefinite"/></circle>
    <circle cx="12" cy="40" r="1.3"><animate attributeName="cy" values="42;24;42" dur="2.8s" repeatCount="indefinite"/></circle>
    <circle cx="18" cy="14" r="1"><animate attributeName="cy" values="16;6;16" dur="1.5s" repeatCount="indefinite"/></circle>
    <circle cx="46" cy="14" r="1.1"><animate attributeName="cy" values="16;7;16" dur="2.1s" repeatCount="indefinite"/></circle>
  </g>
</svg>`)}`;

const DOUGH = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <path d="M8 34h48c0 16-10 22-24 22S8 50 8 34z" fill="#e8c98a" stroke="#8a5a28" stroke-width="2.4"/>
  <ellipse cx="32" cy="34" rx="24" ry="7" fill="#f6e2b4" stroke="#8a5a28" stroke-width="2"/>
  <ellipse cx="32" cy="30" rx="12" ry="7" fill="#fff6d8">
    <animate attributeName="rx" values="12;16;11;15;12" dur=".5s" repeatCount="indefinite"/>
    <animate attributeName="ry" values="7;4;8;5;7" dur=".5s" repeatCount="indefinite"/>
  </ellipse>
  <g>
    <animateTransform attributeName="transform" type="rotate" values="-30 40 14;26 40 14;-30 40 14" dur=".5s" repeatCount="indefinite"/>
    <line x1="46" y1="4" x2="34" y2="30" stroke="#6b3a22" stroke-width="3" stroke-linecap="round"/>
    <path d="M26 28c3 5 10 5 14 0M28 32c2 4 8 4 10 0M30 35c1.5 2.5 5 2.5 7 0" fill="none" stroke="#f7f7f7" stroke-width="1.6" stroke-linecap="round"/>
  </g>
</svg>`)}`;

const CROISSANT = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <path d="M8 42c4-18 16-28 30-24 10 3 16 12 18 20-10 2-16-4-22-3-8 1-18 7-26 7z" fill="#f0a23a" stroke="#c46a12" stroke-width="2" stroke-linejoin="round"/>
  <path d="M16 40c8-10 18-14 28-8" fill="none" stroke="#ffe08a" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="10" cy="38" rx="6" ry="2.4" fill="#a85a18" transform="rotate(-50 10 38)"/>
  <ellipse cx="54" cy="34" rx="6" ry="2.4" fill="#a85a18" transform="rotate(36 54 34)"/>
  <rect x="22" y="50" width="5" height="8" rx="2" fill="#a85a18"/>
  <rect x="36" y="51" width="5" height="8" rx="2" fill="#a85a18"/>
  <ellipse cx="26" cy="32" rx="3.6" ry="4" fill="#fff"/>
  <ellipse cx="26.6" cy="33" rx="1.6" ry="2" fill="#2a1710"/>
  <ellipse cx="40" cy="31" rx="3.6" ry="4" fill="#fff">
    <animate attributeName="ry" values="4;4;0.4;4;4" keyTimes="0;0.88;0.92;0.96;1" dur="4.2s" repeatCount="indefinite"/>
  </ellipse>
  <ellipse cx="40.6" cy="32" rx="1.6" ry="2" fill="#2a1710">
    <animate attributeName="ry" values="2;2;0.2;2;2" keyTimes="0;0.88;0.92;0.96;1" dur="4.2s" repeatCount="indefinite"/>
  </ellipse>
</svg>`)}`;

const LIFE = {
  hop: "🥐🥖🧁🍰🎂🍫💒🥨🍩🥞🥧🍮🍧🍡🥮🍔",
  sway: "🌾🌿🌷🌸🍋🍊🍑🍒🍇🫒🧄🧅🍎🌶️",
  steam: "☕🍵🫖🍺🍷🥃🍾🍹🥤",
  bob: "⛵🌉🏛️🏰🗼🗽🏯🏮🐉🎤🐘🚲🎢🏗️🌃🏙️",
  wobble: "🥣🥟🥔🍚🍙🍣🍕🌭🌮🥪🍟🍝🥘🍜🍛",
};

function lifeKind(em) {
  for (const kind of Object.keys(LIFE)) {
    if (LIFE[kind].includes(em)) return kind;
  }
  return ["hop", "sway", "bob", "wobble", "pulse"][(em.codePointAt(0) || 0) % 5];
}

function emojiSvg(em) {
  const parts = [];
  for (const ch of em) {
    const cp = ch.codePointAt(0);
    if (cp === 0xfe0f) continue;
    parts.push(cp.toString(16));
  }
  return `https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/${parts.join("-")}.svg`;
}

export class Board {
  constructor(el, opts = {}) {
    this.el = el;
    this.opts = opts;
    this.battle = !!opts.battle;
    this.gap = 10;
    this.grid = Array.from({ length: 4 }, () => Array(4).fill(null));
    this.tiles = [];
    this.score = 0;
    this.over = false;
    this.animating = false;
    el.innerHTML = "";
    const bg = document.createElement("div");
    bg.className = "bgcells";
    for (let i = 0; i < 16; i++) bg.appendChild(document.createElement("div"));
    this.layer = document.createElement("div");
    this.layer.className = "tiles";
    el.appendChild(bg);
    el.appendChild(this.layer);
    this.bindPointer();
    if (opts.values) {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const v = opts.values[r] && opts.values[r][c];
          if (v) this.addTile(r, c, v, false);
        }
      }
    } else {
      this.spawn();
      this.spawn();
    }
    this.resize();
  }

  values() {
    return this.grid.map((r) => r.map((t) => (t ? t.v : 0)));
  }

  cell() {
    return (this.el.clientWidth - this.gap * 5) / 4;
  }

  place(t) {
    const s = this.cell();
    if (s <= 0) return;
    t.el.style.width = s + "px";
    t.el.style.height = s + "px";
    t.el.style.transform = `translate(${this.gap + t.c * (s + this.gap)}px,${this.gap + t.r * (s + this.gap)}px)`;
  }

  resize() {
    this.layer.classList.add("noanim");
    this.tiles.forEach((t) => this.place(t));
    void this.layer.offsetWidth;
    this.layer.classList.remove("noanim");
  }

  content(t) {
    const [em, nm] = this.battle ? homeInfo(t.v) : tileInfo(t.v);
    t.el.dataset.v = t.v;
    const icon = document.createElement("span");
    icon.className = "em";
    const img = document.createElement("img");
    img.className = "glyph life-" + lifeKind(em);
    img.style.animationDelay = ((t.r * 4 + t.c) * 0.17) + "s";
    img.alt = "";
    img.draggable = false;
    img.src = `${ICON_BASE}/v${t.v}.svg`;
    img.addEventListener("error", () => {
      const fallback = document.createElement("span");
      fallback.className = "glyph";
      fallback.textContent = em;
      img.replaceWith(fallback);
    }, { once: true });
    icon.appendChild(img);
    const name = document.createElement("span");
    name.className = "nm";
    name.textContent = nm;
    const val = document.createElement("span");
    val.className = "val";
    val.textContent = String(t.v);
    t.el.replaceChildren(icon, name, val);
  }

  addTile(r, c, v, spawn = true) {
    const el = document.createElement("div");
    el.className = "tile" + (spawn ? " spawn" : "");
    const t = { id: nextId(), v, r, c, el, merged: false, dead: false };
    this.content(t);
    this.layer.appendChild(el);
    this.grid[r][c] = t;
    this.tiles.push(t);
    this.place(t);
    if (spawn) setTimeout(() => el.classList.remove("spawn"), 220);
    return t;
  }

  empties() {
    const e = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) if (!this.grid[r][c]) e.push([r, c]);
    }
    return e;
  }

  spawn(base) {
    const e = this.empties();
    if (!e.length) return null;
    const [r, c] = e[ri(0, e.length - 1)];
    let v = base;
    if (!v) {
      const b = this.battle ? 2 : (dreamOn() ? 64 : (S.buildings.oven >= 5 ? 16 : S.buildings.oven >= 3 ? 8 : 2));
      v = Math.random() < 0.9 ? b : b * 2;
    }
    return this.addTile(r, c, v);
  }

  finishMerge(into, from) {
    if (from) {
      from.el.remove();
      this.tiles = this.tiles.filter((t) => t !== from);
    }
    into.v *= 2;
    into.merged = false;
    this.content(into);
    into.el.style.zIndex = "";
    into.el.classList.remove("pop");
    void into.el.offsetWidth;
    into.el.classList.add("pop");
    this.score += into.v;

    // Juice: star particles at merge position
    const r = into.el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    stars(cx, cy, into.v >= 256 ? "#ffc93c" : "#fff3dc", into.v >= 512 ? 14 : 8);

    // Juice: spring scale bounce (pomp on merge)
    this.springPop(into.el);

    // Juice: Telegram WebApp haptic feedback
    this.haptic(into.v);

    if (this.opts.onMerge) this.opts.onMerge(into.v, into.el);
    if (this.opts.onGain) this.opts.onGain(into.v);
  }

  springPop(el) {
    let start = performance.now();
    const duration = 260;
    const animate = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const scale = 1 + (1 - Math.pow(1 - t, 3)) * 0.35 * Math.sin(t * Math.PI * 2.2);
      const settled = 1 + (scale - 1) * Math.exp(-t * 6);
      el.style.transform = el.style.transform.replace(/scale\([^)]*\)/, "") + ` scale(${settled})`;
      if (t < 1) requestAnimationFrame(animate);
      else el.style.transform = el.style.transform.replace(/scale\([^)]*\)/, "");
    };
    requestAnimationFrame(animate);
  }

  haptic(v) {
    try {
      const tg = window.Telegram?.WebApp?.HapticFeedback;
      if (!tg) return;
      if (v >= 2048) tg.impactOccurred("heavy");
      else if (v >= 512) tg.impactOccurred("medium");
      else tg.impactOccurred("light");
    } catch (e) { /* TWA not available */ }
  }


  move(dir) {
    if (this.animating || this.over) return false;
    const [dr, dc] = VECT[dir];
    const rows = [0, 1, 2, 3];
    const cols = [0, 1, 2, 3];
    if (dr === 1) rows.reverse();
    if (dc === 1) cols.reverse();
    this.tiles.forEach((t) => { t.merged = false; });
    let moved = false;
    const merges = [];
    for (const r of rows) {
      for (const c of cols) {
        const t = this.grid[r][c];
        if (!t) continue;
        let nr = r;
        let nc = c;
        let into = null;
        while (true) {
          const tr = nr + dr;
          const tc = nc + dc;
          if (tr < 0 || tr > 3 || tc < 0 || tc > 3) break;
          const o = this.grid[tr][tc];
          if (!o) { nr = tr; nc = tc; continue; }
          if (o.v === t.v && !o.merged) { nr = tr; nc = tc; into = o; }
          break;
        }
        if (nr === r && nc === c) continue;
        moved = true;
        this.grid[r][c] = null;
        t.r = nr;
        t.c = nc;
        if (into) {
          into.merged = true;
          t.dead = true;
          t.el.style.zIndex = 6;
          merges.push({ from: t, into });
        } else this.grid[nr][nc] = t;
      }
    }
    if (!moved) return false;
    this.animating = true;
    this.tiles.forEach((t) => this.place(t));
    setTimeout(() => {
      for (const m of merges) this.finishMerge(m.into, m.from);
      this.tiles.forEach((t) => { t.merged = false; });
      this.spawn();
      this.animating = false;
      if (this.checkOver()) {
        this.over = true;
        if (this.opts.onOver) this.opts.onOver();
      }
      if (this.opts.onAfter) this.opts.onAfter();
    }, 135);
    return true;
  }

  autoMerge() {
    if (this.animating || this.over) return false;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const a = this.grid[r][c];
        if (!a) continue;
        for (const [dr, dc] of [[0, 1], [1, 0]]) {
          const rr = r + dr;
          const cc = c + dc;
          if (rr > 3 || cc > 3) continue;
          const b = this.grid[rr][cc];
          if (b && b.v === a.v) {
            this.animating = true;
            this.grid[rr][cc] = null;
            b.dead = true;
            b.el.style.zIndex = 6;
            b.r = r;
            b.c = c;
            this.place(b);
            setTimeout(() => {
              this.finishMerge(a, b);
              this.animating = false;
              if (this.checkOver()) {
                this.over = true;
                if (this.opts.onOver) this.opts.onOver();
              }
              if (this.opts.onAfter) this.opts.onAfter();
            }, 140);
            return true;
          }
        }
      }
    }
    return false;
  }

  checkOver() {
    if (this.empties().length) return false;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const v = this.grid[r][c].v;
        if (r < 3 && this.grid[r + 1][c].v === v) return false;
        if (c < 3 && this.grid[r][c + 1].v === v) return false;
      }
    }
    return true;
  }

  sellTile(t) {
    if (this.battle || this.animating || this.over || t.dead) return;
    if (t.v < 128) {
      toast("Продаются блюда от <b>128</b> 🍰");
      SND.err();
      return;
    }
    const p = sellPrice(t.v);
    this.grid[t.r][t.c] = null;
    this.tiles = this.tiles.filter((x) => x !== t);
    t.el.classList.add("sellout");
    const el = t.el;
    setTimeout(() => el.remove(), 230);
    S.cakesSold++;
    gainSafe(p, el);
    SND.sell();
    toast(`Продано ${tileInfo(t.v)[0]} <b>+${fmt(p)}💰</b>`, "gold");
    if (!S.wheelUnlocked) hooks.unlockWheel();
    hooks.updateAfford();
    save();
  }

  reset() {
    this.tiles.forEach((t) => t.el.remove());
    this.tiles = [];
    this.grid = Array.from({ length: 4 }, () => Array(4).fill(null));
    this.score = 0;
    this.over = false;
    this.animating = false;
    this.spawn();
    this.spawn();
  }

  bindPointer() {
    let st = null;
    let lp = null;
    const last = { id: 0, t: 0 };
    const el = this.el;
    el.addEventListener("pointerdown", (e) => {
      hooks.audio();
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* не поймали указатель */ }
      const te = e.target.closest(".tile");
      st = { x: e.clientX, y: e.clientY, tile: te ? this.tiles.find((t) => t.el === te) : null, moved: false };
      if (st.tile && !this.battle && st.tile.v >= 128) {
        lp = setTimeout(() => {
          if (st && !st.moved) { this.sellTile(st.tile); st = null; }
        }, 560);
      }
    });
    el.addEventListener("pointermove", (e) => {
      if (!st) return;
      if (Math.hypot(e.clientX - st.x, e.clientY - st.y) > 12) {
        st.moved = true;
        clearTimeout(lp);
      }
    });
    el.addEventListener("pointerup", (e) => {
      clearTimeout(lp);
      if (!st) return;
      const dx = e.clientX - st.x;
      const dy = e.clientY - st.y;
      if (Math.hypot(dx, dy) > 24) {
        this.move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
      } else if (st.tile && !st.moved) {
        const now = Date.now();
        if (last.id === st.tile.id && now - last.t < 330) {
          this.sellTile(st.tile);
          last.id = 0;
          last.t = 0;
        } else {
          last.id = st.tile.id;
          last.t = now;
          if (!this.battle) {
            const [em, nm] = tileInfo(st.tile.v);
            toast(`${em} <b>${nm}</b> · ${st.tile.v}${st.tile.v >= 128 ? ` · продажа <b>${fmt(sellPrice(st.tile.v))}💰</b>` : ""}`);
          }
        }
      }
      st = null;
    });
    el.addEventListener("pointercancel", () => { clearTimeout(lp); st = null; });
  }
}

function gainSafe(n, el) {
  hooks.gainCoins(n, el);
}

export function simMove(vals, dir) {
  const g = vals.map((r) => r.slice());
  let moved = false;
  let gain = 0;
  for (let i = 0; i < 4; i++) {
    let line;
    let write;
    if (dir === "left") {
      line = g[i].slice();
      write = (a) => { g[i] = a; };
    } else if (dir === "right") {
      line = g[i].slice().reverse();
      write = (a) => { g[i] = a.slice().reverse(); };
    } else if (dir === "up") {
      line = [0, 1, 2, 3].map((r) => g[r][i]);
      write = (a) => a.forEach((v, r) => { g[r][i] = v; });
    } else {
      line = [3, 2, 1, 0].map((r) => g[r][i]);
      write = (a) => a.forEach((v, k) => { g[3 - k][i] = v; });
    }
    const nz = line.filter((v) => v);
    const out = [];
    for (let k = 0; k < nz.length; k++) {
      if (nz[k] === nz[k + 1]) { out.push(nz[k] * 2); gain += nz[k] * 2; k++; }
      else out.push(nz[k]);
    }
    while (out.length < 4) out.push(0);
    if (out.some((v, k) => v !== line[k])) moved = true;
    write(out);
  }
  let empt = 0;
  g.forEach((r) => r.forEach((v) => { if (!v) empt++; }));
  const mx = Math.max(...g.flat());
  const corner = Math.max(g[0][0], g[0][3], g[3][0], g[3][3]);
  return { moved, score: gain * 2 + empt * 30 + (corner === mx ? 40 : 0) };
}


