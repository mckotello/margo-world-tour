import { renderAdButtons } from "./ads.js";
import { endBattle } from "./battle.js";
import { simMove } from "./board.js";
import { DAY_LEN, GUESTS, RIVALS, WEEK_LEN } from "./data.js";
import { botInterval, incomePerSec, millInterval } from "./economy.js";
import { burst } from "./effects.js";
import { hooks } from "./hooks.js";
import { renderHint } from "./hud.js";
import { renderLB, settlePeriod } from "./leaderboard.js";
import { renderRoomStats } from "./room.js";
import { runtime, S, save } from "./state.js";
import { $, mmss, ri, rnd } from "./util.js";
import { renderWheel } from "./wheel.js";

export function startLoop() {
  let tickN = 0;
  setInterval(() => {
    tickN++;
    const main = runtime.main;
    const inc = incomePerSec();
    if (inc > 0) {
      hooks.gainCoins(inc);
      if (tickN % 2 === 0) hooks.updateAfford();
    }
    if (S.buildings.mill > 0 && !main.over) {
      S.millT++;
      if (S.millT >= millInterval()) {
        S.millT = 0;
        if (main.empties().length) {
          const t = main.spawn(S.buildings.mill >= 4 ? 4 : 2);
          if (t) {
            const r = t.el.getBoundingClientRect();
            burst(r.left + r.width / 2, r.top + r.height / 2, ["#7dc95e", "#e9c46a"], 6, 2);
          }
        }
      }
    }
    if (S.bots.tapBot > 0 && S.botOn.tapBot && !main.over) {
      for (let i = 0; i < S.bots.tapBot; i++) {
        hooks.registerTap();
        S.ovenProgress++;
      }
      hooks.ovenTrySpawn();
      hooks.renderTapStats();
    }
    if (S.bots.mergeBot > 0 && S.botOn.mergeBot && !runtime.battleState && !main.over && !main.animating) {
      S.botT++;
      if (S.botT >= botInterval()) {
        S.botT = 0;
        const vals = main.values();
        let best = null;
        for (const d of ["up", "left", "down", "right"]) {
          const s = simMove(vals, d);
          if (s.moved && (!best || s.score > best.score)) best = { d, score: s.score };
        }
        if (best) main.move(best.d);
        else if (!main.empties().length) main.autoMerge();
      }
    }
    for (let i = 0; i < RIVALS.length; i++) {
      S.rivalsDay[i] += rnd(0.4, 1.6) * (S.rivalsDay[i] / DAY_LEN + 2);
      S.rivalsWeek[i] += rnd(0.4, 1.6) * (S.rivalsWeek[i] / WEEK_LEN + 3);
    }
    const now = Date.now();
    if (now >= S.dayEnd) settlePeriod("day");
    if (now >= S.weekEnd) settlePeriod("week");
    if (hooks.tickLounge) hooks.tickLounge();
    renderLB();
    if (S.dream.active) {
      if (now >= S.dream.end) hooks.endDream();
      else {
        $("#dreamBadgeTime").textContent = mmss(S.dream.end - now);
        hooks.renderDream();
      }
    }
    S.tips = Math.min(S.tips + 1 + S.buildings.tables * 0.25 + S.buildings.register * 0.4, 600 + S.buildings.tables * 60);
    if (document.body.classList.contains("room")) {
      renderRoomStats();
      if (tickN % 7 === 0) {
        const gs = document.querySelectorAll(".tbl .guest");
        if (gs.length) {
          const g = gs[ri(0, gs.length - 1)];
          g.textContent = GUESTS[ri(0, GUESTS.length - 1)];
        }
      }
    }
    if (runtime.battleState && !runtime.battleState.ended) {
      runtime.battleState.time--;
      $("#bTimer").textContent = Math.max(0, runtime.battleState.time);
      $("#bTimer").style.color = runtime.battleState.time <= 10 ? "var(--danger)" : "";
      if (runtime.battleState.time <= 0) endBattle(false);
    }
    renderAdButtons();
    renderWheel();
    hooks.renderCoins();
    $("#sellBest").disabled = !main.tiles.some((t) => t.v >= 128 && !t.dead);
    renderHint();
    if (tickN % 5 === 0) save();
  }, 1000);
}
