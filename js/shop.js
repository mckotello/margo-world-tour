import { SND } from "./audio.js";
import { BOTS, BUILD } from "./data.js";
import { bCost, botCost, logRoom, millInterval } from "./economy.js";
import { hooks } from "./hooks.js";
import { runtime, S, save } from "./state.js";
import { toast } from "./toast.js";
import { $, fmt } from "./util.js";

const shopRefs = [];

function makeShopRow(b, host, isBot) {
  const row = document.createElement("div");
  row.className = "shoprow";
  row.innerHTML = `<span class="em">${b.em}</span><div class="tx"><b>${b.name} <span class="lvl"></span></b><span>${b.desc}</span></div>`;
  const btn = document.createElement("button");
  btn.className = "buy";
  let sw = null;
  if (isBot) {
    sw = document.createElement("div");
    sw.className = "switch";
    sw.style.display = "none";
    sw.title = "Вкл/выкл";
    sw.onclick = () => {
      S.botOn[b.id] = !S.botOn[b.id];
      sw.classList.toggle("on", S.botOn[b.id]);
      SND.tap();
      save();
    };
  }
  btn.onclick = () => {
    const store = isBot ? S.bots : S.buildings;
    const lvl = store[b.id];
    if (lvl >= b.max) return;
    const cost = isBot ? botCost(b) : bCost(b);
    if (S.coins < cost) { SND.err(); return; }
    S.coins -= cost;
    store[b.id]++;
    SND.buy();
    toast(`${b.em} <b>${b.name}</b> → ур. ${store[b.id]}`, "green");
    if (!isBot && (b.id === "tables" || b.id === "register" || b.id === "coffee" || b.id === "cafe")) {
      logRoom(`${b.name} → ур. ${store[b.id]}`);
      hooks.renderRoom();
    }
    if (b.id === "mill" && S.buildings.mill === 1) toast("Мельница сеет 🌾 каждые " + millInterval() + " сек");
    hooks.renderCoins();
    updateAfford();
    hooks.renderOven();
    save();
  };
  row.appendChild(btn);
  if (sw) row.appendChild(sw);
  host.appendChild(row);
  shopRefs.push({
    btn, sw, lvlEl: row.querySelector(".lvl"), bot: isBot ? b.id : null,
    get: () => {
      const store = isBot ? S.bots : S.buildings;
      return { lvl: store[b.id], max: b.max, cost: isBot ? botCost(b) : bCost(b) };
    },
  });
}

export function buildShops() {
  shopRefs.length = 0;
  $("#buildings").innerHTML = "";
  $("#bots").innerHTML = "";
  $("#roomShop").innerHTML = "";
  for (const b of BUILD) if (!b.room) makeShopRow(b, $("#buildings"), false);
  for (const b of BUILD) {
    if (b.room) {
      makeShopRow(b, $("#roomShop"), false);
      if (b.id === "tables" || b.id === "cafe") makeShopRow(b, $("#buildings"), false);
    }
  }
  for (const b of BOTS) makeShopRow(b, $("#bots"), true);
  updateAfford();
}

export function updateAfford() {
  for (const r of shopRefs) {
    const { lvl, max, cost } = r.get();
    r.lvlEl.textContent = "ур. " + lvl + (lvl >= max ? " · MAX" : "");
    if (r.sw) {
      r.sw.style.display = lvl > 0 ? "" : "none";
      r.sw.classList.toggle("on", !!S.botOn[r.bot]);
      r.btn.style.display = lvl >= max ? "none" : "";
    }
    r.btn.textContent = lvl >= max ? "MAX" : fmt(cost) + "💰";
    r.btn.disabled = lvl >= max || S.coins < cost;
  }
  const main = runtime.main;
  if (main) $("#sellBest").disabled = !main.tiles.some((t) => t.v >= 128 && !t.dead);
  hooks.renderAdButtons();
  hooks.renderBattleAfford();
  hooks.renderCitiesAfford();
  hooks.renderDream();
  hooks.renderWheel();
  hooks.renderRoomStats();
  if (hooks.renderMap) hooks.renderMap();
}

hooks.updateAfford = updateAfford;
hooks.buildShops = buildShops;
