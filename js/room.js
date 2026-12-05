import { audio, SND } from "./audio.js";
import { GUESTS } from "./data.js";
import { incomePerSec, logRoom } from "./economy.js";
import { hooks } from "./hooks.js";
import { runtime, S, save } from "./state.js";
import { toast } from "./toast.js";
import { $, fmt, ri } from "./util.js";

export function renderRoom() {
  renderRoomTables();
  renderRoomStats();
  renderRoomLog();
}

export function renderRoomTables() {
  const host = $("#roomTables");
  const n = Math.min(S.buildings.tables, 18);
  if (host.childElementCount !== n) {
    host.innerHTML = "";
    for (let i = 0; i < n; i++) {
      const d = document.createElement("div");
      d.className = "tbl";
      const col = i % 6;
      const row = Math.floor(i / 6);
      d.style.left = (4 + col * 16 + (row % 2 ? 6 : 0)) + "%";
      d.style.bottom = (6 + row * 30) + "%";
      d.innerHTML = `<span class="guest">${GUESTS[i % GUESTS.length]}</span><span class="top">🪑</span><span class="tip">+${2 + S.buildings.register}💰</span>`;
      host.appendChild(d);
    }
  }
  $("#sceneReg").textContent = S.buildings.register > 0 ? "🧾" : "📓";
  $("#sceneCase").textContent = S.buildings.cafe > 0 ? "🍦" : "🍰";
  const extra = S.buildings.tables - 18;
  let ex = $("#roomExtra");
  if (extra > 0) {
    if (!ex) {
      ex = document.createElement("div");
      ex.id = "roomExtra";
      ex.style.cssText = "position:absolute;right:10px;bottom:8px;font-size:11px;font-weight:700;color:var(--gold);z-index:4";
      host.appendChild(ex);
    }
    ex.textContent = "+" + extra + " столиков во втором зале";
  } else if (ex) ex.remove();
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
