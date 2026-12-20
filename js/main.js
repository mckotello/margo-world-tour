import { audio } from "./audio.js";
import { initAds } from "./ads.js";
import { initBattle, renderBattle } from "./battle.js";
import { Board } from "./board.js";
import { renderCities, renderFilters } from "./cities.js";
import { dreamOn, incomePerSec } from "./economy.js";
import { fxSize } from "./effects.js";
import { hooks } from "./hooks.js";
import { initHud, onMainGain, onMainMerge, renderCoins, renderHero, renderOven, renderTapStats, showOver } from "./hud.js";
import { initInput } from "./input.js";
import { initLeaderboard, renderLB } from "./leaderboard.js";
import { initLounge, renderLounge } from "./lounge.js";
import { initTasks, renderTasks, registerTaskHooks } from "./ui/tasks.js";\nimport { initPush } from "./ui/push.js";
import { initTasks, renderTasks, registerTaskHooks } from "./ui/tasks.js";\nimport { initPush } from "./ui/push.js";
import { startLoop } from "./loop.js";
import { initModals } from "./modals.js";
import { initDream, endDream, renderDream } from "./dream.js";
import { initRoom, renderRoom } from "./room.js";
import { buildShops, updateAfford } from "./shop.js";
import { runtime, S, save } from "./state.js";
import { toast } from "./toast.js";
import { $, fmt } from "./util.js";
import { initWorldMap } from "./worldmap.js";
import { buildWheel, initWheel, renderWheel } from "./wheel.js";

function renderAll() {
  renderCoins();
  renderHero();
  renderOven();
  renderTapStats();
  renderFilters();
  renderCities();
  renderLB();
  renderBattle();
  renderWheel();
  renderDream();
  renderRoom();
  renderLounge();
  renderTasks();
  updateAfford();
}

hooks.renderAll = renderAll;

runtime.main = new Board($("#board"), {
  values: S.board,
  onMerge: onMainMerge,
  onGain: onMainGain,
  onOver: showOver,
  onAfter: () => { updateAfford(); save(); },
});
runtime.main.score = S.score || 0;
$("#score").textContent = fmt(S.score);
$("#best").textContent = fmt(S.best);

initHud();
initLeaderboard();
initBattle();
initWheel();
initDream();
initRoom();
initAds();
initModals();
initInput();
initWorldMap();
initLounge();
initTasks();
registerTaskHooks(hooks);
  initPush();

buildWheel();
buildShops();
renderAll();

if (dreamOn()) {
  document.body.classList.add("dream");
  if (Date.now() >= S.dream.end) endDream();
}

  // Tasks tab switching
  $("#tasksBtn").onclick = () => {
    document.body.classList.remove("room","atlas","lounge","tasks");
    document.body.classList.add("tasks");
    $("#app").style.display = "none";
    $("#roomView").style.display = "none";
    $("#mapView").style.display = "none";
    $("#loungeView").style.display = "none";
    $("#tasksView").style.display = "block";
    renderTasks();
  };
  $("#tasksBack").onclick = () => {
    document.body.classList.remove("tasks");
    $("#app").style.display = "";
    $("#tasksView").style.display = "none";
    renderAll();
  };

  // Tasks tab switching
  $("#tasksBtn").onclick = () => {
    document.body.classList.remove("room","atlas","lounge","tasks");
    document.body.classList.add("tasks");
    $("#app").style.display = "none";
    $("#roomView").style.display = "none";
    $("#mapView").style.display = "none";
    $("#loungeView").style.display = "none";
    $("#tasksView").style.display = "block";
    renderTasks();
  };
  $("#tasksBack").onclick = () => {
    document.body.classList.remove("tasks");
    $("#app").style.display = "";
    $("#tasksView").style.display = "none";
    renderAll();
  };

addEventListener("resize", () => {
  fxSize();
  runtime.main.resize();
  if (runtime.battle) runtime.battle.resize();
});
if (typeof ResizeObserver !== "undefined") {
  const watchBoard = new ResizeObserver(() => {
    runtime.main.resize();
    if (runtime.battle) runtime.battle.resize();
  });
  watchBoard.observe(runtime.main.el);
}
addEventListener("beforeunload", save);
document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });
addEventListener("pointerdown", audio, { once: true });

(() => {
  const away = (Date.now() - (S.lastSeen || Date.now())) / 1000;
  if (away > 60 && !dreamOn()) {
    const g = Math.floor(Math.min(away, 7200) * incomePerSec());
    if (g > 0) {
      S.coins += g;
      renderCoins();
      setTimeout(() => toast(`Пока вас не было: <b>+${fmt(g)}💰</b> от зала кафе ☕`, "gold"), 700);
    }
  }
})();

setTimeout(() => toast("Свайпай доску, тапай печь 🔥 (или пробел). Новый ранг заряжает печь на крупную выпечку ⚡", "green"), 400);
startLoop();

