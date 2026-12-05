import { SND } from "./audio.js";
import { DAY_LEN, RIVALS, WEEK_LEN } from "./data.js";
import { confetti } from "./effects.js";
import { hooks } from "./hooks.js";
import { S, save } from "./state.js";
import { toast } from "./toast.js";
import { $, fmt, mmss, ri } from "./util.js";

let lbTab = "day";

export function renderLB() {
  const day = lbTab === "day";
  const scores = day ? S.rivalsDay : S.rivalsWeek;
  const my = day ? S.dayScore : S.weekScore;
  const end = day ? S.dayEnd : S.weekEnd;
  const rows = RIVALS.map((n, i) => ({ n, s: Math.floor(scores[i]) }));
  rows.push({ n: "👩‍🍳 Вы (Марго)", s: Math.floor(my), me: true });
  rows.sort((a, b) => b.s - a.s);
  const box = $("#lbRows");
  box.innerHTML = "";
  rows.forEach((r, i) => {
    const el = document.createElement("div");
    el.className = "lbrow" + (r.me ? " me" : "") + (i === 0 ? " top" : "");
    el.innerHTML = `<span class="rk">${i === 0 ? "👑" : i + 1}</span><span class="nm">${r.n}</span><span class="sc">${fmt(r.s)}</span>`;
    box.appendChild(el);
  });
  $("#lbTimer").textContent = `⏳ до конца ${day ? "дня" : "недели"}: ${mmss(end - Date.now())}`;
}

export function settlePeriod(kind) {
  const scores = kind === "day" ? S.rivalsDay : S.rivalsWeek;
  const my = kind === "day" ? S.dayScore : S.weekScore;
  const rank = 1 + scores.filter((s) => s > my).length;
  if (kind === "day") {
    if (rank === 1) {
      if (!S.ward.pin) {
        S.ward.pin = true;
        S.eq.pin = true;
        toast("🥇 <b>ЗОЛОТАЯ СКАЛКА</b> ваша! +500💰", "gold");
        hooks.renderHero();
      } else toast("🥇 1-е место дня! +500💰", "gold");
      hooks.gainCoins(500, $("#coinPill"));
      confetti(100);
      SND.win();
    } else if (rank <= 3) {
      const p = rank === 2 ? 200 : 100;
      hooks.gainCoins(p, $("#coinPill"));
      toast(`День окончен: ${rank}-е место, +${p}💰`, "green");
    } else toast(`День окончен: ${rank}-е место. Завтра — реванш!`);
    S.dayScore = 0;
    S.dayEnd = Date.now() + DAY_LEN * 1000;
    S.rivalsDay = RIVALS.map(() => ri(300, 4200));
  } else {
    if (rank === 1) {
      hooks.gainCoins(2000, $("#coinPill"));
      S.trophies++;
      confetti(120);
      SND.win();
      toast("🏆 <b>1-е место недели!</b> +2000💰 и кубок", "gold");
    } else if (rank <= 3) {
      const p = rank === 2 ? 800 : 400;
      hooks.gainCoins(p, $("#coinPill"));
      toast(`Неделя окончена: ${rank}-е место, +${p}💰`, "green");
    } else toast(`Неделя окончена: ${rank}-е место`);
    S.weekScore = 0;
    S.weekEnd = Date.now() + WEEK_LEN * 1000;
    S.rivalsWeek = RIVALS.map(() => ri(2000, 26000));
  }
  hooks.renderCoins();
  renderLB();
  save();
}

export function initLeaderboard() {
  $("#lbDay").onclick = () => {
    lbTab = "day";
    $("#lbDay").classList.add("on");
    $("#lbWeek").classList.remove("on");
    renderLB();
  };
  $("#lbWeek").onclick = () => {
    lbTab = "week";
    $("#lbWeek").classList.add("on");
    $("#lbDay").classList.remove("on");
    renderLB();
  };
}

hooks.renderLB = renderLB;
hooks.settlePeriod = settlePeriod;
