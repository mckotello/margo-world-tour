import { audio, SND } from "./audio.js";
import { CITIES, DREAM_RATE } from "./data.js";
import { dreamOn, logRoom } from "./economy.js";
import { confetti } from "./effects.js";
import { hooks } from "./hooks.js";
import { runtime, S, save } from "./state.js";
import { toast } from "./toast.js";
import { $, fmt, mmss } from "./util.js";

const DREAM_BUY = [{ m: 5, cost: 2500 }, { m: 15, cost: 6000 }, { m: 60, cost: 20000 }];

export function renderDream() {
  const st = $("#dreamStatus");
  const tok = $("#dreamTokens");
  const buy = $("#dreamBuy");
  const wake = $("#wakeBtn");
  const help = $("#dreamHelp");
  if (help) help.innerHTML = `Во сне открыты все страны и постройки, печь выдаёт крупные блюда, доход ×5, продажа ×3. В реальный мир уходит <b>${DREAM_RATE * 100}%</b> заработка. Тап по подушке копится жетон на 15 минут.`;
  if (dreamOn()) {
    const conv = Math.floor(S.dream.earned * DREAM_RATE);
    st.innerHTML = `Сон ещё <b>${mmss(S.dream.end - Date.now())}</b><br>заработано <b>${fmt(S.dream.earned)}💰</b> → в мир <b>${fmt(conv)}💰</b>`;
    wake.style.display = "";
    buy.style.display = "none";
    tok.style.display = "none";
    $("#dreamBadgeTime").textContent = mmss(S.dream.end - Date.now());
    return;
  }
  wake.style.display = "none";
  buy.style.display = "";
  tok.style.display = "";
  st.innerHTML = `15 минут ×<b>${S.dreamTokens.m15}</b><br>60 минут ×<b>${S.dreamTokens.m60}</b>`;
  tok.innerHTML = "";
  [{ k: "m15", m: 15 }, { k: "m60", m: 60 }].forEach((t) => {
    const b = document.createElement("button");
    b.textContent = `💤 Использовать ${t.m}м (${S.dreamTokens[t.k]})`;
    b.disabled = S.dreamTokens[t.k] <= 0;
    b.onclick = () => {
      if (S.dreamTokens[t.k] <= 0) return;
      S.dreamTokens[t.k]--;
      startDream(t.m);
    };
    tok.appendChild(b);
  });
  buy.innerHTML = "";
  DREAM_BUY.forEach((d) => {
    const b = document.createElement("button");
    b.innerHTML = `<span class="em">🌙</span>${d.m} мин<br><span class="cost">${fmt(d.cost)}💰</span>`;
    b.disabled = S.coins < d.cost;
    b.onclick = () => {
      if (S.coins < d.cost) { SND.err(); return; }
      S.coins -= d.cost;
      startDream(d.m);
    };
    buy.appendChild(b);
  });
}

export function startDream(min) {
  if (dreamOn()) return;
  audio();
  S.dream = {
    active: true, end: Date.now() + min * 60000, earned: 0, minutes: min, disc: {},
    snap: {
      coins: S.coins,
      buildings: Object.assign({}, S.buildings),
      bots: Object.assign({}, S.bots),
      botOn: Object.assign({}, S.botOn),
      city: S.city,
      unlocked: S.unlocked.slice(),
      discovered: Object.assign({}, S.discovered),
      ovenCharge: S.ovenCharge,
      lastMerge: S.lastMerge,
      dayScore: S.dayScore,
      weekScore: S.weekScore,
      ovenProgress: S.ovenProgress,
      ovenCd: S.ovenCd,
    },
  };
  S.buildings = { tables: 24, mill: 6, cafe: 12, oven: 6, register: 15, coffee: 12 };
  S.bots = { tapBot: 5, mergeBot: 6 };
  S.botOn = { tapBot: true, mergeBot: true };
  S.unlocked = CITIES.map((c, i) => i);
  S.coins = Math.max(S.coins, 5000);
  S.ovenCharge = true;
  S.lastMerge = Math.max(S.lastMerge, 512);
  document.body.classList.add("dream");
  SND.dream();
  confetti(140);
  toast(`💤 <b>СОН на ${min} минут</b>: вся карта открыта, всё построено. Заработок конвертируется в мир по ${DREAM_RATE * 100}%`, "dream");
  logRoom("Начался сон на " + min + " мин");
  hooks.renderAll();
  save();
}

export function endDream() {
  if (!dreamOn()) return;
  const earned = S.dream.earned;
  const conv = Math.floor(earned * DREAM_RATE);
  const snap = S.dream.snap;
  if (snap) {
    S.coins = snap.coins;
    S.buildings = Object.assign({}, snap.buildings);
    S.bots = Object.assign({}, snap.bots);
    S.botOn = Object.assign({}, snap.botOn);
    S.city = snap.city;
    S.unlocked = snap.unlocked.slice();
    S.discovered = Object.assign({}, snap.discovered);
    S.ovenCharge = snap.ovenCharge;
    S.lastMerge = snap.lastMerge;
    S.dayScore = snap.dayScore;
    S.weekScore = snap.weekScore;
    S.ovenProgress = snap.ovenProgress;
    S.ovenCd = snap.ovenCd;
  }
  S.dream = { active: false, end: 0, earned: 0, minutes: 0, snap: null, disc: {} };
  document.body.classList.remove("dream");
  SND.wake();
  runtime.main.tiles.forEach((t) => runtime.main.content(t));
  $("#dreamText").innerHTML = `За сон заработано <b style="color:var(--gold)">${fmt(earned)}💰</b>.<br>Курс конвертации ${DREAM_RATE * 100}% → в реальный мир уйдёт <b style="color:var(--gold)">${fmt(conv)}💰</b>.<br>Постройки и карта вернулись к прежнему состоянию.`;
  $("#dreamModal").classList.add("show");
  $("#dreamConvert").dataset.v = conv;
  hooks.renderAll();
  save();
}

export function initDream() {
  let pillowAt = 0;
  $("#pillowBtn").onclick = () => {
    const now = Date.now();
    if (now < pillowAt) return;
    pillowAt = now + 8000;
    S.dreamTokens.m15++;
    SND.tap();
    toast("💤 Подушка: <b>+15 минут сна</b>", "dream");
    hooks.renderDream();
    save();
  };
  $("#dreamConvert").onclick = () => {
    const v = +$("#dreamConvert").dataset.v || 0;
    $("#dreamModal").classList.remove("show");
    hooks.gainCoins(v, $("#coinPill"));
    confetti(90);
    SND.sell();
    toast(`💱 Конвертировано <b>+${fmt(v)}💰</b> в реальный мир`, "gold");
    logRoom("Сон конвертирован: +" + fmt(v) + "💰");
    save();
  };
  $("#wakeBtn").onclick = () => hooks.showConfirm(
    "⏰",
    "Проснуться сейчас?",
    "Сон закончится досрочно, заработок конвертируется по " + (DREAM_RATE * 100) + "%.",
    endDream
  );
}

hooks.renderDream = renderDream;
hooks.endDream = endDream;
