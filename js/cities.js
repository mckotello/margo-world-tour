import { SND } from "./audio.js";
import { CITIES, REGIONS } from "./data.js";
import { city, dreamOn, logRoom } from "./economy.js";
import { confetti } from "./effects.js";
import { hooks } from "./hooks.js";
import { runtime, S, save } from "./state.js";
import { toast } from "./toast.js";
import { $, fmt } from "./util.js";

const FLAGS = { Россия: "🪆", Европа: "🇪🇺", США: "🇺🇸", Азия: "🌏" };

export function renderFilters() {
  const box = $("#cityFilters");
  box.innerHTML = "";
  REGIONS.forEach((r) => {
    const b = document.createElement("button");
    b.textContent = r + (r === "Все" ? "" : " " + FLAGS[r]);
    b.className = S.region === r ? "on" : "";
    b.onclick = () => {
      S.region = r;
      renderFilters();
      renderCities();
      SND.tap();
      save();
    };
    box.appendChild(b);
  });
}

export function renderCities() {
  const box = $("#cities");
  box.innerHTML = "";
  const list = CITIES.map((c, i) => ({ c, i })).filter((o) => S.region === "Все" || o.c.reg === S.region);
  $("#cityCount").textContent = S.unlocked.length + "/" + CITIES.length + " открыто";
  list.forEach(({ c, i }) => {
    const unlocked = dreamOn() || S.unlocked.includes(i);
    const cur = S.city === i;
    const row = document.createElement("div");
    row.className = "cityrow" + (cur ? " cur" : "");
    row.innerHTML = `<span class="em">${c.em}</span><div class="tx"><b>${c.name} · ×${c.mult}</b><span class="chain">${[0, 3, 6, 9].map((k) => c.chain[k][0]).join("→")}</span><span>${c.reg} · ${c.desc}</span></div>`;
    const b = document.createElement("button");
    if (cur) {
      b.textContent = "📍 Здесь";
      b.className = "here";
      b.disabled = true;
    } else if (unlocked) {
      b.textContent = dreamOn() && !S.unlocked.includes(i) ? "💤 Во сне" : "Переехать";
      b.onclick = () => travel(i);
    } else {
      b.textContent = fmt(c.cost) + "💰";
      b.dataset.cost = c.cost;
      b.onclick = () => {
        if (S.coins < c.cost) { SND.err(); toast("Не хватает монет на переезд", "red"); return; }
        S.coins -= c.cost;
        S.unlocked.push(i);
        SND.buy();
        travel(i);
      };
    }
    row.appendChild(b);
    box.appendChild(row);
  });
  renderCityBanner();
  renderCitiesAfford();
}

export function renderCitiesAfford() {
  document.querySelectorAll("#cities button[data-cost]").forEach((b) => { b.disabled = S.coins < +b.dataset.cost; });
}

export function renderCityBanner() {
  const c = city();
  $("#cityEm").textContent = c.em;
  $("#cityName").textContent = c.name;
  $("#cityDesc").textContent = c.reg + " · " + c.desc;
  $("#cityMult").textContent = "×" + (c.mult * (dreamOn() ? 3 : 1)).toFixed(1) + " 💰";
}

export function travel(i) {
  S.city = i;
  runtime.main.tiles.forEach((t) => runtime.main.content(t));
  renderCityBanner();
  renderCities();
  hooks.renderCoins();
  hooks.renderOven();
  confetti(70);
  SND.win();
  toast(`${city().em} Переезд: <b>${city().name}</b>! Кухня обновлена`, "gold");
  logRoom("Переезд в " + city().name);
  if (hooks.renderMap) hooks.renderMap();
  if (hooks.onTravel) hooks.onTravel();
  save();
}

hooks.renderFilters = renderFilters;
hooks.renderCities = renderCities;
hooks.renderCitiesAfford = renderCitiesAfford;
hooks.renderCityBanner = renderCityBanner;
