import { SND } from "./audio.js";
import { CITIES } from "./data.js";
import { dreamOn } from "./economy.js";
import { hooks } from "./hooks.js";
import { runtime, S, save } from "./state.js";
import { toast } from "./toast.js";
import { travel } from "./cities.js";
import { $, fmt } from "./util.js";

const PINS = [
  { id: "wa", x: 13.5, y: 22.0, up: true },
  { id: "ca", x: 14.2, y: 31.5 },
  { id: "tx", x: 20.5, y: 35.5 },
  { id: "mi", x: 24.8, y: 23.5, up: true },
  { id: "il", x: 22.6, y: 28.2 },
  { id: "oh", x: 27.4, y: 27.0, up: true },
  { id: "ga", x: 25.0, y: 33.5 },
  { id: "ny", x: 31.6, y: 24.6, cap: true, up: true },
  { id: "pa", x: 33.4, y: 29.2, label: "Пенсильв." },
  { id: "fl", x: 28.8, y: 37.2 },
  { id: "home", x: 41.2, y: 20.5, label: "Пекарня", up: true },
  { id: "lon", x: 48.6, y: 21.6, cap: true },
  { id: "ams", x: 51.8, y: 18.2, cap: true, up: true },
  { id: "par", x: 49.2, y: 25.2, cap: true },
  { id: "bcn", x: 47.6, y: 29.0 },
  { id: "ber", x: 54.2, y: 19.0, cap: true, up: true },
  { id: "waw", x: 56.8, y: 22.8, cap: true },
  { id: "rom", x: 53.0, y: 28.4, cap: true },
  { id: "spb", x: 58.8, y: 14.6, label: "Петербург", up: true },
  { id: "msk", x: 62.4, y: 18.6, cap: true },
  { id: "ath", x: 57.6, y: 31.2, cap: true },
  { id: "del", x: 71.6, y: 35.2, cap: true },
  { id: "pek", x: 81.6, y: 26.4, cap: true, up: true },
  { id: "sel", x: 87.2, y: 27.2, cap: true },
  { id: "sha", x: 84.0, y: 34.2 },
  { id: "tok", x: 90.6, y: 30.2, cap: true, up: true },
];

const SPOTS = [
  { kind: "cafe", name: "Кафе «У Марго»", x: 16, y: 30 },
  { kind: "cafe", name: "Кафе на углу", x: 68, y: 24 },
  { kind: "rest", name: "Ресторан Марго", x: 22, y: 68 },
  { kind: "rest", name: "Ресторан на площади", x: 66, y: 62 },
];

const MENU = "🥐 Круассан · 🍰 Торт · ☕ Кофе · 🥖 Обед шефа";

let selected = null;
let streetsReady = false;

function cityIndex(id) {
  return CITIES.findIndex((c) => c.id === id);
}

function unlocked(i) {
  return dreamOn() || S.unlocked.includes(i);
}

function pinClass(pin, i) {
  return "pin" + (pin.cap ? " cap" : "") + (S.city === i ? " here" : "") + (unlocked(i) ? "" : " locked");
}

function buildPins() {
  const host = $("#mapPins");
  if (!host || host.childElementCount) return;
  for (const pin of PINS) {
    const i = cityIndex(pin.id);
    if (i < 0) continue;
    const c = CITIES[i];
    const wrap = document.createElement("span");
    wrap.className = "pinwrap" + (pin.up ? " up" : "");
    wrap.style.left = pin.x + "%";
    wrap.style.top = pin.y + "%";
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.id = pin.id;
    b.setAttribute("aria-label", c.name);
    b.innerHTML = `<span class="em">${c.em}</span>`;
    b.onclick = () => openCity(i);
    const name = document.createElement("span");
    name.className = "nm";
    name.textContent = pin.label || c.name;
    wrap.append(b, name);
    host.appendChild(wrap);
  }
}

export function renderMap() {
  const host = $("#mapPins");
  if (!host) return;
  buildPins();
  for (const pin of PINS) {
    const i = cityIndex(pin.id);
    const b = host.querySelector(`button[data-id="${pin.id}"]`);
    if (b) b.className = pinClass(pin, i);
  }
  refreshCook();
}

function openCity(i) {
  selected = i;
  const c = CITIES[i];
  $("#worldPane").hidden = true;
  $("#cityPane").hidden = false;
  $("#mapTitle").textContent = c.em + " " + c.name;
  $("#mapBack").textContent = "← К карте";
  $("#spotCard").hidden = true;
  refreshCook();
  SND.tap();
}

function showWorld() {
  selected = null;
  $("#worldPane").hidden = false;
  $("#cityPane").hidden = true;
  $("#spotCard").hidden = true;
  $("#mapTitle").textContent = "🌐 Карта мира";
  $("#mapBack").textContent = "← На кухню";
  renderMap();
}

function refreshCook() {
  const btn = $("#cityCook");
  if (!btn || selected == null) return;
  const c = CITIES[selected];
  const open = unlocked(selected);
  const here = S.city === selected;
  if (here) {
    btn.disabled = true;
    btn.textContent = "Уже готовите здесь";
  } else if (open) {
    btn.disabled = false;
    btn.textContent = "Готовить в городе " + c.name;
  } else {
    btn.disabled = S.coins < c.cost;
    btn.textContent = "Открыть кухню · " + fmt(c.cost) + "💰";
  }
}

function cookHere() {
  if (selected == null) return;
  const c = CITIES[selected];
  if (S.city === selected) return;
  if (!unlocked(selected)) {
    if (S.coins < c.cost) {
      SND.err();
      toast("Не хватает монет, чтобы открыть город", "red");
      return;
    }
    S.coins -= c.cost;
    S.unlocked.push(selected);
    SND.buy();
    save();
  }
  const i = selected;
  closeAtlas();
  travel(i);
}

function buildStreets() {
  if (streetsReady) return;
  streetsReady = true;
  const host = $("#cityStreets");
  host.innerHTML = `<div class="park"></div><div class="road h"></div><div class="road v"></div><div class="square"></div>`;
  for (const spot of SPOTS) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "spot " + spot.kind;
    b.style.left = spot.x + "%";
    b.style.top = spot.y + "%";
    b.innerHTML = `<span class="em">${spot.kind === "cafe" ? "☕" : "🍽️"}</span><span class="nm">${spot.name}</span>`;
    b.onclick = () => {
      $("#spotCard").hidden = false;
      $("#spotName").textContent = spot.name;
      $("#spotMenu").textContent = MENU;
      SND.tap();
    };
    host.appendChild(b);
  }
}

export function openAtlas() {
  document.body.classList.remove("room", "lounge");
  document.body.classList.add("atlas");
  buildStreets();
  showWorld();
  scrollTo({ top: 0 });
}

export function closeAtlas() {
  document.body.classList.remove("atlas");
  runtime.main.resize();
  scrollTo({ top: 0 });
}

export function mapEscape() {
  if (!$("#cityPane").hidden) showWorld();
  else closeAtlas();
}

export function initWorldMap() {
  buildStreets();
  $("#mapBtn").onclick = () => (document.body.classList.contains("atlas") ? closeAtlas() : openAtlas());
  $("#mapLink").onclick = openAtlas;
  $("#mapBack").onclick = mapEscape;
  $("#cityCook").onclick = cookHere;
  renderMap();
}

hooks.renderMap = renderMap;
hooks.mapEscape = mapEscape;
hooks.closeAtlas = closeAtlas;
