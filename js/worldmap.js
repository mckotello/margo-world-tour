import { SND } from "./audio.js";
import { CITIES } from "./data.js";
import { dreamOn } from "./economy.js";
import { hooks } from "./hooks.js";
import { runtime, S, save } from "./state.js";
import { toast } from "./toast.js";
import { travel } from "./cities.js";
import { $, fmt } from "./util.js";

const PINS = [
  { id: "wa", x: 9, y: 26 },
  { id: "ca", x: 9, y: 44 },
  { id: "mi", x: 18, y: 28 },
  { id: "ny", x: 28, y: 28 },
  { id: "il", x: 18, y: 44 },
  { id: "pa", x: 28, y: 44 },
  { id: "tx", x: 9, y: 60 },
  { id: "oh", x: 18, y: 60 },
  { id: "fl", x: 28, y: 60 },
  { id: "ga", x: 22, y: 72 },
  { id: "lon", x: 40, y: 26, cap: true },
  { id: "ams", x: 48, y: 18, cap: true },
  { id: "spb", x: 62, y: 16 },
  { id: "waw", x: 56, y: 28, cap: true },
  { id: "msk", x: 66, y: 28, cap: true },
  { id: "ber", x: 48, y: 34, cap: true },
  { id: "par", x: 40, y: 42, cap: true },
  { id: "home", x: 58, y: 42 },
  { id: "bcn", x: 40, y: 56 },
  { id: "rom", x: 50, y: 52, cap: true },
  { id: "ath", x: 58, y: 58, cap: true },
  { id: "del", x: 70, y: 52, cap: true },
  { id: "pek", x: 78, y: 32, cap: true },
  { id: "sha", x: 78, y: 48 },
  { id: "sel", x: 88, y: 30, cap: true },
  { id: "tok", x: 90, y: 46, cap: true },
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
    wrap.className = "pinwrap";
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
    name.textContent = c.name;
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
  $("#mapTitle").textContent = "🗺️ Карта мира";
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
