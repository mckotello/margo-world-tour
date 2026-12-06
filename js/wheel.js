import { audio, SND } from "./audio.js";
import { WHEEL } from "./data.js";
import { logRoom, sellPrice, tileInfo } from "./economy.js";
import { confetti } from "./effects.js";
import { hooks } from "./hooks.js";
import { runtime, S, save } from "./state.js";
import { toast } from "./toast.js";
import { $, fmt, mmss, REDUCED } from "./util.js";

let wheelRot = 0;
let spinning = false;

export function buildWheel() {
  const R = 100;
  const cx = 110;
  const cy = 110;
  let h = "";
  WHEEL.forEach((w, i) => {
    const a0 = (i * 45 - 90) * Math.PI / 180;
    const a1 = ((i + 1) * 45 - 90) * Math.PI / 180;
    const x0 = cx + R * Math.cos(a0);
    const y0 = cy + R * Math.sin(a0);
    const x1 = cx + R * Math.cos(a1);
    const y1 = cy + R * Math.sin(a1);
    h += `<path d="M${cx},${cy} L${x0.toFixed(2)},${y0.toFixed(2)} A${R},${R} 0 0 1 ${x1.toFixed(2)},${y1.toFixed(2)} Z" fill="${w.color}" stroke="#2a1710" stroke-width="2"/>`;
    const am = (i * 45 + 22.5 - 90) * Math.PI / 180;
    const tx = cx + R * 0.66 * Math.cos(am);
    const ty = cy + R * 0.66 * Math.sin(am);
    h += `<text x="${tx.toFixed(2)}" y="${ty.toFixed(2)}" text-anchor="middle" dominant-baseline="middle" font-size="32" transform="rotate(${i * 45 + 22.5} ${tx.toFixed(2)} ${ty.toFixed(2)})">${w.em}</text>`;
  });
  for (let i = 0; i < 24; i++) {
    const a = (i * 15 - 90) * Math.PI / 180;
    const bx = cx + 108 * Math.cos(a);
    const by = cy + 108 * Math.sin(a);
    h += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="3.4" fill="${i % 2 ? "#ffe08a" : "#fff6ea"}" stroke="#6b3a22" stroke-width="1"/>`;
  }
  h += `<circle cx="110" cy="110" r="18" fill="#3a2417" stroke="#ffc93c" stroke-width="4"/><text x="110" y="116" text-anchor="middle" font-size="16" font-family="Unbounded,sans-serif" fill="#ffc93c" font-weight="700">ПЧ</text>`;
  $("#wheelSvg").innerHTML = h;
}

export function unlockWheel() {
  S.wheelUnlocked = true;
  S.wheelNext = 0;
  toast("🎡 <b>Колесо фортуны открыто!</b> Первое вращение — бесплатно", "gold");
  confetti(60);
  SND.win();
  renderWheel();
  save();
}

export function renderWheel() {
  const btn = $("#spinBtn");
  const note = $("#wheelNote");
  const ready = S.wheelUnlocked && Date.now() >= S.wheelNext && !spinning;
  $("#wheelRot")?.parentElement?.classList.toggle("ready", ready);
  if (!btn || !note) return;
  if (!S.wheelUnlocked) {
    btn.disabled = true;
    note.innerHTML = "Слей первый <b>🍰 торт (128)</b> — колесо можно крутануть и забрать приз.";
    $("#wheelSub").textContent = "закрыто";
    return;
  }
  const left = S.wheelNext - Date.now();
  $("#wheelSub").textContent = "крутани пальцем";
  if (spinning) {
    btn.disabled = true;
    note.textContent = "Удача уже в пути…";
    return;
  }
  if (left > 0) {
    btn.disabled = true;
    note.innerHTML = "Приз снова через <b>" + mmss(left) + "</b>. Колесо можно крутить просто так.";
  } else {
    btn.disabled = false;
    note.innerHTML = "Крутани колесо пальцем. Приз — раз в сутки.";
  }
}

function pickWheel() {
  const total = WHEEL.reduce((a, w) => a + w.w, 0);
  let r = Math.random() * total;
  for (let i = 0; i < WHEEL.length; i++) {
    r -= WHEEL[i].w;
    if (r <= 0) return i;
  }
  return 0;
}

function spin() {
  if (spinning || !S.wheelUnlocked || Date.now() < S.wheelNext) return;
  audio();
  spinning = true;
  renderWheel();
  const i = pickWheel();
  const target = wheelRot + 360 * 4 + (((360 - (i * 45 + 22.5)) - (wheelRot % 360)) + 360) % 360;
  wheelRot = target;
  const rot = $("#wheelRot");
  rot.style.transition = "";
  requestAnimationFrame(() => { rot.style.transform = `rotate(${target}deg)`; });
  let n = 0;
  const tickLoop = () => {
    if (!spinning) return;
    SND.tick();
    n++;
    if (n < 26) setTimeout(tickLoop, 60 + n * 11);
  };
  tickLoop();
  setTimeout(() => {
    spinning = false;
    S.spins++;
    S.wheelNext = Date.now() + 864e5;
    applyPrize(WHEEL[i]);
    renderWheel();
    save();
  }, REDUCED ? 1300 : 4500);
}

function applyPrize(w) {
  confetti(90);
  SND.win();
  let title = "";
  let text = "";
  const main = runtime.main;
  if (w.kind === "coins") {
    hooks.gainCoins(w.v, $("#coinPill"));
    title = "💰 " + w.v + " монет";
    text = "Монеты уже в кассе. На что потратишь?";
  } else if (w.kind === "item") {
    if (main.empties().length && !main.over) {
      main.spawn(w.v);
      title = w.em + " Блюдо на доске";
      text = `${tileInfo(w.v)[1]} (${w.v}) появился на доске — продай или сливай дальше!`;
    } else {
      const p = sellPrice(w.v);
      hooks.gainCoins(p, $("#coinPill"));
      title = "💰 " + fmt(p);
      text = "Доска полна — приз продан автоматически.";
    }
  } else if (w.kind === "boost") {
    S.boostEnd = Date.now() + w.v * 1000;
    title = "⚡ Двойной доход";
    text = "5 минут весь доход удвоен. Успей собрать выручку в зале!";
  } else if (w.kind === "table") {
    S.buildings.tables++;
    title = "🪑 Новый столик";
    text = "В зале стало больше гостей и дохода.";
    hooks.renderRoom();
    logRoom("Столик выигран в колесе");
  } else if (w.kind === "gloves") {
    if (!S.ward.gloves) {
      S.ward.gloves = true;
      S.eq.gloves = true;
      hooks.renderHero();
      title = "🧤 Золотые перчатки";
      text = "+25% к цене продажи. Уже надеты!";
    } else {
      hooks.gainCoins(800, $("#coinPill"));
      title = "💰 800 монет";
      text = "Перчатки уже есть — приз конвертирован в монеты.";
    }
  } else if (w.kind === "dream") {
    if (w.v === 15) S.dreamTokens.m15++;
    else S.dreamTokens.m60++;
    title = "💤 СОН " + w.v + " минут";
    text = "Жетон сна в кармане. Активируй его в панели «СОН» — вся карта и все постройки откроются на время сна.";
  }
  $("#prizeEm").textContent = w.em;
  $("#prizeTitle").textContent = title;
  $("#prizeText").textContent = text;
  $("#prizeModal").classList.add("show");
  hooks.renderCoins();
  hooks.updateAfford();
  hooks.renderDream();
}

function coast(dir) {
  const rot = $("#wheelRot");
  wheelRot += 360 * 2 * (dir < 0 ? -1 : 1);
  rot.style.transition = "";
  requestAnimationFrame(() => { rot.style.transform = `rotate(${wheelRot}deg)`; });
}

function bindFlick() {
  const wrap = $("#wheelRot").parentElement;
  let last = 0;
  let vel = 0;
  let down = false;
  const ang = (e) => {
    const r = wrap.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  };
  wrap.addEventListener("pointerdown", (e) => {
    if (spinning) return;
    down = true;
    vel = 0;
    last = ang(e);
    try { wrap.setPointerCapture(e.pointerId); } catch { /* жест без захвата всё равно крутит колесо */ }
    $("#wheelRot").style.transition = "none";
  });
  wrap.addEventListener("pointermove", (e) => {
    if (!down) return;
    const a = ang(e);
    let d = a - last;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    vel = d;
    last = a;
    wheelRot += d;
    $("#wheelRot").style.transform = `rotate(${wheelRot}deg)`;
  });
  const release = () => {
    if (!down) return;
    down = false;
    if (Math.abs(vel) < 3) {
      $("#wheelRot").style.transition = "";
      return;
    }
    if (S.wheelUnlocked && Date.now() >= S.wheelNext) spin();
    else {
      coast(vel);
      if (!S.wheelUnlocked) toast("Сначала испеки <b>торт 128</b> — тогда кручение принесёт приз", "gold");
    }
  };
  wrap.addEventListener("pointerup", release);
  wrap.addEventListener("pointercancel", release);
}

export function initWheel() {
  $("#spinBtn").onclick = spin;
  bindFlick();
  $("#prizeOk").onclick = () => $("#prizeModal").classList.remove("show");
}

hooks.unlockWheel = unlockWheel;
hooks.renderWheel = renderWheel;
hooks.buildWheel = buildWheel;
