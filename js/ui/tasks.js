/**
 * Вкладка «Задания» (Tasks) для Пекарни 2048.
 * Нативные задания с наградами — часть монетизации и удержания (Retention D1).
 */

import { S, save } from "../state.js";
import { tileInfo } from "../economy.js";
import { toast } from "../toast.js";
import { $, fmt } from "../util.js";
import { burst } from "../effects.js";
import { SND } from "../audio.js";

export const TASKS = [
  { id: "merge_5",  title: "Пять слияний",      desc: "Слей 5 любых блюд на доске.", goal: 5, reward: 100, type: "merges",  icon: "🔄" },
  { id: "merge_25", title: "Пекарь-стажёр",     desc: "Соверши 25 слияний.",          goal: 25, reward: 300, type: "merges",  icon: "👩‍🍳" },
  { id: "merge_100",title: "Мастер слияний",    desc: "Соверши 100 слияний.",         goal: 100, reward: 1000, type: "merges", icon: "🥇" },
  { id: "reach_128", title: "Первый торт",      desc: "Достигни блюда рангом 128.",   goal: 128, reward: 200, type: "maxTile", icon: "🍰" },
  { id: "reach_512", title: "Шоколадный фонтан",desc: "Достигни блюда рангом 512.",   goal: 512, reward: 500, type: "maxTile", icon: "🍫" },
  { id: "reach_2048",title: "Серебряный слиток",desc: "Собери 2048 — открой битвы.",   goal: 2048, reward: 1500, type: "maxTile", icon: "🥈" },
  { id: "score_500", title: "Счёт 500",         desc: "Набери 500 очков за партию.", goal: 500, reward: 250, type: "score", icon: "💯" },
  { id: "score_2000",title: "Счёт 2000",        desc: "Набери 2000 очков за партию.", goal: 2000, reward: 750, type: "score", icon: "💎" },
  { id: "sell_3",   title: "Торговец",          desc: "Продай 3 блюда из печи.",     goal: 3, reward: 300, type: "sells", icon: "💰" },
  { id: "tap_50",   title: "Разогрей печь",     desc: "Сделай 50 тапов в печи.",      goal: 50, reward: 200, type: "taps", icon: "🔥" },
];

function ensureTasksState() {
  if (!S.tasks) {
    S.tasks = {};
    for (const t of TASKS) {
      S.tasks[t.id] = { progress: 0, claimed: false };
    }
  }
  for (const t of TASKS) {
    if (!S.tasks[t.id]) S.tasks[t.id] = { progress: 0, claimed: false };
  }
}

export function taskProgress(id) {
  ensureTasksState();
  return S.tasks[id] ? S.tasks[id].progress : 0;
}

export function taskClaimed(id) {
  ensureTasksState();
  return S.tasks[id] && S.tasks[id].claimed;
}

export function incrementTask(type, value = 1) {
  ensureTasksState();
  let anyUpdated = false;
  for (const t of TASKS) {
    if (t.type !== type) continue;
    const st = S.tasks[t.id];
    if (st.claimed) continue;
    st.progress = Math.min(st.progress + value, t.goal);
    if (st.progress >= t.goal && !st.claimed) {
      anyUpdated = true;
      toast(`✅ Задание готово: "${t.title}" — забирай награду!`, "gold");
    }
  }
  if (anyUpdated) save();
  return anyUpdated;
}

export function claimTask(id) {
  ensureTasksState();
  const t = TASKS.find((x) => x.id === id);
  if (!t) return false;
  const st = S.tasks[id];
  if (!st || st.claimed || st.progress < t.goal) return false;
  st.claimed = true;
  S.coins += t.reward;
  SND.coin();
  const pill = $(" #coinPill");
  const r = pill ? pill.getBoundingClientRect() : null;
  if (r) burst(r.left + r.width / 2, r.top + r.height / 2, ["#ffc93c", "#ffe08a", "#e8912d"], 12, 5);
  toast(`🎁 Награда за "${t.title}": +${fmt(t.reward)}💰`, "gold");
  save();
  return true;
}export function renderTasks() {
  ensureTasksState();
  const box = $(" #tasksList");
  if (!box) return;
  box.innerHTML = "";
  let completed = 0;
  for (const t of TASKS) {
    const st = S.tasks[t.id] || { progress: 0, claimed: false };
    const done = st.progress >= t.goal && !st.claimed;
    if (done) completed++;
    const pct = Math.min(100, (st.progress / t.goal) * 100);
    const card = document.createElement("div");
    card.className = "taskrow" + (done ? " ready" : "") + (st.claimed ? " done" : "");
    card.innerHTML = `
      <div class="taskem">${t.icon}</div>
      <div class="taskinfo">
        <div class="tasktitle">${t.title}</div>
        <div class="taskdesc">${t.desc}</div>
      </div>
      <div class="taskprogress">
        <div class="taskbar"><i style="width:${pct}%"></i></div>
        <div class="taskcount">${st.progress}/${t.goal}</div>
      </div>
      <button class="taskbtn" ${!done ? "disabled" : ""} data-id="${t.id}">
        ${st.claimed ? "Получено" : done ? "Забрать +" + t.reward : ""}
      </button>
      <div class="taskreward">+${fmt(t.reward)}💰</div>
    `;
    box.appendChild(card);
  }
  const btn = $(" #claimAllTasks");
  if (btn) btn.style.display = completed > 0 ? "inline-block" : "none";
  box.querySelectorAll(".taskbtn").forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.id;
      if (claimTask(id)) {
        b.textContent = "Получено";
        b.disabled = true;
        renderTasks();
        if (hooks.renderCoins) hooks.renderCoins();
      }
    };
  });
}

export function initTasks() {
  ensureTasksState();
  const btn = $(" #claimAllTasks");
  if (btn) {
    btn.onclick = () => {
      let claimedAny = false;
      for (const t of TASKS) {
        const st = S.tasks[t.id];
        if (st && st.progress >= t.goal && !st.claimed) {
          claimTask(t.id);
          claimedAny = true;
        }
      }
      if (claimedAny) {
        renderTasks();
        if (hooks.renderCoins) hooks.renderCoins();
        save();
      }
    };
  }
}

export function registerTaskHooks(hooks) {
  const orig = hooks.onMainMerge;
  hooks.onMainMerge = (v, el) => {
    if (orig) orig(v, el);
    incrementTask("merges", 1);
    renderTasks();
  };
  const origGain = hooks.onMainGain;
  hooks.onMainGain = (g) => {
    if (origGain) origGain(g);
    incrementTask("score", g);
    renderTasks();
  };
  hooks.incrementTask = incrementTask;
  hooks.claimTask = claimTask;
  hooks.renderTasks = renderTasks;
  hooks.initTasks = initTasks;
}
