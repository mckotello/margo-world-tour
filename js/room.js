import { audio, SND } from "./audio.js";
import { GUESTS } from "./data.js";
import { incomePerSec, logRoom } from "./economy.js";
import { hooks } from "./hooks.js";
import { runtime, S, save } from "./state.js";
import { toast } from "./toast.js";
import { $, fmt, ri } from "./util.js";

const TIERS = [
  { title: "Уголок Марго", sub: "только что открылись", head: "🚪 Уголок Марго", hint: "Пока это маленький уголок: один столик и тетрадка вместо кассы. Столики, кофемашина, витрина и касса постепенно превращают его в ресторан." },
  { title: "Кафе у Марго", sub: "уже есть гости и свет", head: "☕ Кафе у Марго", hint: "Уголок вырос в кафе. Ещё столики и оборудование расширят зал." },
  { title: "Зал «У Марго»", sub: "настоящий зал", head: "🍽️ Зал «У Марго»", hint: "Зал уже просторный. Белые скатерти и люстра появятся на следующем виде." },
  { title: "Ресторан Марго", sub: "люстра и скатерти", head: "🕯️ Ресторан Марго", hint: "Это уже ресторан. Последние покупки доведут его до гранд-зала." },
  { title: "Гранд-ресторан", sub: "город стоит в очереди", head: "✨ Гранд-ресторан Марго", hint: "Зал на вершине. Дальше растёт только выручка." },
];
const TIER_AT = [4, 12, 24, 42];
let shownTier = null;
let laidKey = "";

export function roomPoints() {
  const b = S.buildings;
  return Math.max(0, b.tables - 1) + b.register * 3 + b.coffee * 3 + b.cafe * 3;
}

export function roomTier() {
  const points = roomPoints();
  if (points >= 42) return 4;
  if (points >= 24) return 3;
  if (points >= 12) return 2;
  if (points >= 4) return 1;
  return 0;
}

function applyRoomLook() {
  const tier = roomTier();
  const points = roomPoints();
  const info = TIERS[tier];
  const scene = $("#scene");
  scene.dataset.tier = String(tier);
  $("#roomHeadTitle").textContent = info.head;
  $("#roomSign").textContent = info.title;
  $("#roomSignSub").textContent = info.sub;
  $("#roomHint").textContent = info.hint;
  const cap = TIER_AT[tier];
  $("#roomStage").textContent = cap
    ? `${info.title} · вид зала ${points}/${cap}`
    : "Гранд-ресторан · вид зала на максимуме";
  const reg = S.buildings.register;
  const till = $("#sceneReg");
  till.textContent = reg <= 0 ? "📓" : reg < 6 ? "🧾" : "💳";
  till.classList.toggle("fancy", reg >= 6);
  $("#sceneCoffee").hidden = S.buildings.coffee < 1;
  $("#sceneCase").hidden = S.buildings.cafe < 1;
  $("#sceneBread").hidden = S.buildings.cafe > 0;
  if (shownTier !== null && tier > shownTier) {
    toast(`<b>${info.title}</b> — зал вырос`, "gold");
    logRoom("Зал стал: " + info.title);
  }
  shownTier = tier;
  return tier;
}

export function renderRoom() {
  const tier = applyRoomLook();
  renderRoomTables(tier);
  renderRoomStats();
  renderRoomLog();
}

function placeTable(d, i, tier) {
  if (tier === 0) {
    d.style.left = "16%";
    d.style.bottom = "42%";
    return;
  }
  const cols = tier === 1 ? 3 : tier === 2 ? 4 : 6;
  const col = i % cols;
  const row = Math.floor(i / cols);
  const gap = tier === 1 ? 28 : tier === 2 ? 22 : 15;
  d.style.left = (6 + col * gap + (row % 2 ? 5 : 0)) + "%";
  d.style.bottom = (8 + row * (tier >= 3 ? 26 : 32)) + "%";
}

export function renderRoomTables(tier = roomTier()) {
  const host = $("#roomTables");
  const n = Math.min(S.buildings.tables, 18);
  const key = tier + ":" + n + ":" + S.buildings.register;
  if (laidKey !== key) {
    laidKey = key;
    host.innerHTML = "";
    for (let i = 0; i < n; i++) {
      const d = document.createElement("div");
      d.className = "tbl";
      placeTable(d, i, tier);
      d.innerHTML = `<span class="guest">${GUESTS[i % GUESTS.length]}</span><span class="top"><i></i></span><span class="tip">+${2 + S.buildings.register}💰</span>`;
      host.appendChild(d);
    }
    const extra = S.buildings.tables - 18;
    if (extra > 0) {
      const ex = document.createElement("div");
      ex.id = "roomExtra";
      ex.style.cssText = "position:absolute;right:10px;bottom:8px;font-size:11px;font-weight:700;color:var(--gold);z-index:4";
      ex.textContent = "+" + extra + " столиков во втором зале";
      host.appendChild(ex);
    }
  }
}

export function renderRoomStats() {
  $("#rsTables").textContent = S.buildings.tables;
  $("#rsReg").textContent = "ур. " + S.buildings.register;
  $("#rsIncome").textContent = fmt(incomePerSec());
  $("#rsTips").textContent = fmt(S.tips);
  const c = $("#collectTips");
  c.disabled = S.tips < 1;
  c.textContent = S.tips < 1 ? "🧾 Касса пуста — гости ещё сидят" : `🧾 Собрать ${fmt(S.tips)}💰 с кассы`;
}

export function renderRoomLog() {
  $("#roomLog").innerHTML = S.roomLog.length ? S.roomLog.map((t) => "· " + t).join("<br>") : "· Зал открыт. Гости приходят сами.";
}

export function openRoom() {
  document.body.classList.remove("lounge", "atlas");
  document.body.classList.add("room");
  renderRoom();
  scrollTo({ top: 0 });
  SND.buy();
  save();
}

export function closeRoom() {
  document.body.classList.remove("room");
  runtime.main.resize();
  scrollTo({ top: 0 });
  save();
}

export function initRoom() {
  $("#collectTips").onclick = () => {
    if (S.tips < 1) return;
    audio();
    const v = Math.floor(S.tips);
    S.tips = 0;
    hooks.gainCoins(v, $("#collectTips"));
    SND.coin();
    document.querySelectorAll(".tbl .tip").forEach((t, i) => {
      setTimeout(() => {
        t.classList.remove("go");
        void t.offsetWidth;
        t.classList.add("go");
      }, i * 45);
    });
    toast(`🧾 Выручка собрана: <b>+${fmt(v)}💰</b>`, "gold");
    logRoom("Собрана выручка " + fmt(v) + "💰");
    renderRoomStats();
    save();
  };
  $("#roomBtn").onclick = () => (document.body.classList.contains("room") ? closeRoom() : openRoom());
  $("#roomLink").onclick = openRoom;
  $("#roomBack").onclick = closeRoom;
}

hooks.renderRoom = renderRoom;
hooks.renderRoomStats = renderRoomStats;
hooks.renderRoomLog = renderRoomLog;
hooks.openRoom = openRoom;
hooks.closeRoom = closeRoom;
