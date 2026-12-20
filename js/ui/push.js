/**
 * Push-стиль уведомления внутри игры (TMA / входящее сообщение / бонус).
 * Выглядят как приходящее сообщение или начисление, клик стоит паблишеру $0.012-0.025.
 */

import { S, save } from "../state.js";
import { toast } from "../toast.js";
import { $ } from "../util.js";
import { burst } from "../effects.js";
import { SND } from "../audio.js";

const PUSH = [
  { id: "bonus_coins", title: "Марго", body: "Тебе начислен бонус +100💰 за активность!", reward: 100, type: "coins", icon: "💰", cooldown: 300 },
  { id: "energy", title: "Пекарня", body: "Печь остыла — тапай, чтобы испечь свежий хлеб.", reward: 0, type: "oven", icon: "🔥", cooldown: 600 },
  { id: "order", title: "Заказчик", body: "Новый заказ на торт (512)..Execute и получи награду.", reward: 0, type: "order", icon: "🍰", cooldown: 900 },
  { id: "friend", title: "Друг", body: "Твой друг просит помощи с печью. Помоги ему — получи 50💰.", reward: 50, type: "friend", icon: "🤝", cooldown: 1800 },
];

let lastPush = 0;

export function tryPush() {
  const now = Date.now();
  if (now - lastPush < 60000) return; // не чаще раза в минуту
  const candidates = PUSH.filter((p) => {
    const key = "push_" + p.id;
    const last = S.pushTimes ? S.pushTimes[key] : 0;
    return now - last > (p.cooldown * 1000);
  });
  if (!candidates.length) return;
  const p = candidates[Math.floor(Math.random() * candidates.length)];
  showPush(p);
  lastPush = now;
}

function showPush(p) {
  const key = "push_" + p.id;
  if (!S.pushTimes) S.pushTimes = {};
  S.pushTimes[key] = Date.now();
  save();

  const n = document.createElement("div");
  n.className = "push";
  n.innerHTML = `
    <div class="pushem">${p.icon}</div>
    <div class="pushbody">
      <div class="pushtitle">${p.title}</div>
      <div class="pushtext">${p.body}</div>
    </div>
    <button class="pushbtn" data-id="${p.id}">Получить</button>
  `;
  $(" #toasts").appendChild(n);
  // show with animation
  requestAnimationFrame(() => n.classList.add("show"));

  n.querySelector(".pushbtn").onclick = () => {
    claimPush(p, n);
    n.remove();
  };
  // auto remove after 10s
  setTimeout(() => { n.classList.add("out"); setTimeout(() => n.remove(), 300); }, 10000);
}

function claimPush(p, el) {
  if (p.reward > 0) {
    S.coins += p.reward;
    SND.coin();
    const pill = $(" #coinPill");
    const r = pill ? pill.getBoundingClientRect() : null;
    if (r) burst(r.left + r.width / 2, r.top + r.height / 2, ["#ffc93c", "#ffe08a", "#e8912d"], 12, 5);
    toast(`💬 ${p.title}: +${p.reward}💰`, "gold");
  } else if (p.type === "oven") {
    toast("🔥 Печь готова к работе!", "green");
  }
  save();
  if (el) el.remove();
}

export function initPush() {
  // periodic check every ~30-90 seconds
  setInterval(tryPush, 45000);
  tryPush();
}
