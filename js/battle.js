import { SND } from "./audio.js";
import { Board } from "./board.js";
import { DIFFS } from "./data.js";
import { dreamOn, homeInfo } from "./economy.js";
import { confetti } from "./effects.js";
import { hooks } from "./hooks.js";
import { runtime, S, save } from "./state.js";
import { toast } from "./toast.js";
import { $ } from "./util.js";

export function renderBattle() {
  const box = $("#battleBody");
  if (!S.battlesUnlocked) {
    box.innerHTML = `<div class="lock">🔒 Собери <b>🥈 слиток (2048)</b>, чтобы открыть битвы на кухне.</div>`;
    return;
  }
  box.innerHTML = `<div class="lock" style="padding:0">${dreamOn() ? "💤 Во сне вход <b>бесплатный</b>" : "Собери цель за время на отдельной доске"}</div>`;
  const row = document.createElement("div");
  row.className = "diffrow";
  DIFFS.forEach((d) => {
    const b = document.createElement("button");
    b.dataset.fee = d.fee;
    b.innerHTML = `<span class="em">${d.em}</span>${d.name}<br>цель ${d.target}<br><span class="fee">${dreamOn() ? "0" : d.fee}💰 → ${d.reward}💰</span>`;
    b.onclick = () => startBattle(d);
    row.appendChild(b);
  });
  box.appendChild(row);
  renderBattleAfford();
}

export function renderBattleAfford() {
  document.querySelectorAll("#battleBody button[data-fee]").forEach((b) => {
    b.disabled = !dreamOn() && S.coins < +b.dataset.fee;
  });
}

export function startBattle(d) {
  if (runtime.battleState) return;
  const fee = dreamOn() ? 0 : d.fee;
  if (S.coins < fee) { SND.err(); toast("Не хватает монет на взнос", "red"); return; }
  S.coins -= fee;
  hooks.renderCoins();
  hooks.updateAfford();
  SND.buy();
  $("#battleModal").classList.add("show");
  $("#bResult").classList.remove("show");
  $("#bHint").style.display = "";
  $("#bTarget").textContent = homeInfo(d.target)[0] + " " + d.target;
  $("#bReward").textContent = d.reward + "💰";
  $("#bTimer").textContent = d.time;
  runtime.battleState = { d, time: d.time, ended: false };
  runtime.battle = new Board($("#battleBoard"), {
    battle: true,
    onMerge: (v) => { if (runtime.battleState && !runtime.battleState.ended && v >= d.target) endBattle(true); },
    onOver: () => { if (runtime.battleState && !runtime.battleState.ended) endBattle(false); },
  });
  runtime.battle.resize();
  save();
}

export function endBattle(win) {
  if (!runtime.battleState || runtime.battleState.ended) return;
  runtime.battleState.ended = true;
  if (runtime.battle) runtime.battle.over = true;
  const d = runtime.battleState.d;
  $("#bHint").style.display = "none";
  $("#bResult").classList.add("show");
  if (win) {
    hooks.gainCoins(d.reward, $("#coinPill"));
    S.trophies++;
    SND.win();
    confetti(100);
    $("#bResultEm").textContent = "🏆";
    $("#bResultTitle").textContent = "Победа!";
    $("#bResultText").innerHTML = `Шеф повержен! <b style="color:var(--gold)">+${d.reward}💰</b> и 🏆`;
    $("#bResultBtn").textContent = "Забрать награду";
  } else {
    SND.lose();
    $("#bResultEm").textContent = "🧯";
    $("#bResultTitle").textContent = "Поражение";
    $("#bResultText").textContent = "Взнос сгорел. Тренируйся на большой доске!";
    $("#bResultBtn").textContent = "Закрыть";
  }
  hooks.renderCoins();
  hooks.updateAfford();
  save();
}

export function closeBattle() {
  if (runtime.battle) {
    runtime.battle.el.innerHTML = "";
    runtime.battle = null;
  }
  runtime.battleState = null;
  $("#battleModal").classList.remove("show");
}

export function initBattle() {
  $("#bResultBtn").onclick = closeBattle;
  $("#battleClose").onclick = () => {
    if (runtime.battleState && !runtime.battleState.ended) endBattle(false);
    else closeBattle();
  };
}

hooks.renderBattle = renderBattle;
hooks.renderBattleAfford = renderBattleAfford;
hooks.endBattle = endBattle;
hooks.closeBattle = closeBattle;
