import { SND } from "./audio.js";
import { CITIES, COUNTRIES } from "./data.js";
import { confetti } from "./effects.js";
import { hooks } from "./hooks.js";
import { S, save } from "./state.js";
import { toast } from "./toast.js";
import { $, fmt, ri } from "./util.js";

const CHEFS = [
  { id: "ru", name: "Нюра", em: "🪆" },
  { id: "fr", name: "Марсель", em: "🗼" },
  { id: "it", name: "Карло", em: "🏛️" },
  { id: "de", name: "Гретхен", em: "🥨" },
  { id: "es", name: "Лусия", em: "🥘" },
  { id: "uk", name: "Берти", em: "👑" },
  { id: "gr", name: "Йоргос", em: "🫒" },
  { id: "pl", name: "Бася", em: "🥟" },
  { id: "nl", name: "Фемке", em: "🌷" },
  { id: "us", name: "Боб", em: "🗽" },
  { id: "cn", name: "Мэй", em: "🏮" },
  { id: "jp", name: "Юки", em: "🏯" },
  { id: "kr", name: "Мин", em: "🎤" },
  { id: "in", name: "Ару", em: "🕌" },
];

const LINES = [
  "кто сегодня доведёт торт до 2048",
  "тесто убежало, ловите по чату",
  "у меня на плите уже очередь из круассанов",
  "не флудите, у меня карамель стынет",
  "слияние на 512, кухня дымится",
  "это не баг, это хруст корочки",
  "шефы, кубок сами себя не выиграют",
  "я случайно продала старшее блюдо",
  "печь орёт, тапайте кто-нибудь",
  "в чате пахнет корицей",
  "мой бот снова слил не туда",
  "кто несёт самовар на кубок",
  "тишина в чате — значит все на кухне",
  "ставлю против всех, у нас сегодня банкет",
];

const REPLIES = [
  "принято, несу на кухню",
  "марго, это в зачёт кубка не клади",
  "ха, записываю на салфетку",
  "шефы, не орём, тесто пугается",
  "вижу. у меня плита и так занята",
];

const picked = new Set(["ru", "fr"]);
let dur = 120000;
let floodIn = 4;

function countryOf(cityIndex) {
  const city = CITIES[cityIndex];
  if (!city) return null;
  return COUNTRIES.find((c) => c.cities.includes(city.id)) || null;
}

function countryById(id) {
  return COUNTRIES.find((c) => c.id === id);
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function pushMsg(msg, persist) {
  S.chat.push(msg);
  if (S.chat.length > 60) S.chat = S.chat.slice(-60);
  renderChat();
  if (persist) save();
}

function postSys(text) {
  pushMsg({ sys: true, text }, true);
}

function renderWhere() {
  const c = countryOf(S.city);
  $("#loungeWhere").textContent = c ? "пишете за " + c.name : "домашняя кухня";
}

function renderChat() {
  const log = $("#chatLog");
  if (!log) return;
  const stick = log.scrollHeight - log.scrollTop - log.clientHeight < 48;
  log.innerHTML = S.chat.map((m) => {
    if (m.sys) return `<div class="chatmsg sys">${esc(m.text)}</div>`;
    return `<div class="chatmsg${m.me ? " me" : ""}"><span class="who">${esc(m.em || "")} ${esc(m.name)}</span> ${esc(m.text)}</div>`;
  }).join("");
  if (stick) log.scrollTop = log.scrollHeight;
  renderWhere();
}

function sendChat(text) {
  const clean = text.replace(/\s+/g, " ").trim().slice(0, 80);
  if (!clean) return;
  const here = countryOf(S.city);
  pushMsg({ me: true, name: "Марго", em: here ? here.em : "🏠", text: clean }, true);
  SND.tap();
  const chef = CHEFS[ri(0, CHEFS.length - 1)];
  setTimeout(() => {
    pushMsg({ name: chef.name, em: chef.em, text: REPLIES[ri(0, REPLIES.length - 1)] });
  }, 700);
}

function postNpc() {
  let pool = CHEFS;
  if (S.cup) {
    const racing = CHEFS.filter((ch) => S.cup.scores[ch.id] != null);
    if (racing.length && Math.random() < 0.65) pool = racing;
  }
  const chef = pool[ri(0, pool.length - 1)];
  pushMsg({ name: chef.name, em: chef.em, text: LINES[ri(0, LINES.length - 1)] });
}

export function scoreCup(g) {
  if (!S.cup || g <= 0) return;
  const here = countryOf(S.city);
  if (!here || S.cup.scores[here.id] == null) return;
  S.cup.scores[here.id] += g;
  S.cup.mine[here.id] = (S.cup.mine[here.id] || 0) + g;
  renderCup();
}

function finishCup() {
  const cup = S.cup;
  if (!cup) return;
  const ranked = Object.entries(cup.scores).sort((a, b) => b[1] - a[1]);
  let bestId = null;
  let best = 0;
  for (const id in cup.mine) {
    if (cup.mine[id] > best) {
      best = cup.mine[id];
      bestId = id;
    }
  }
  const winner = countryById(ranked[0][0]);
  S.cup = null;
  const board = ranked.map((row, i) => `${i + 1}. ${countryById(row[0]).em} ${countryById(row[0]).name} — ${fmt(row[1])}`).join(", ");
  postSys(`Кубок закрыт. Впереди ${winner.em} ${winner.name}. ${board}`);
  if (!bestId) {
    toast("Кубок окончен. Вы готовили не за страну-участницу", "gold");
  } else {
    const rank = ranked.findIndex((row) => row[0] === bestId) + 1;
    const mine = countryById(bestId);
    const scale = cup.end - cup.started > 180000 ? 1.5 : 1;
    if (rank === 1) {
      S.trophies++;
      hooks.gainCoins(Math.round(800 * scale), $("#coinPill"));
      confetti(80);
      SND.win();
      toast(`${mine.em} <b>${mine.name}</b> берёт кубок! +${fmt(Math.round(800 * scale))}💰 и 🏆`, "gold");
    } else if (rank === 2) {
      hooks.gainCoins(Math.round(350 * scale), $("#coinPill"));
      SND.win();
      toast(`${mine.em} ${mine.name}: 2-е место, +${fmt(Math.round(350 * scale))}💰`, "green");
    } else if (rank === 3) {
      hooks.gainCoins(Math.round(150 * scale), $("#coinPill"));
      toast(`${mine.em} ${mine.name}: 3-е место, +${fmt(Math.round(150 * scale))}💰`, "green");
    } else toast(`${mine.em} ${mine.name} финиширует ${rank}-й. В следующий раз горячее`);
  }
  renderCup();
  save();
}

function startCup() {
  if (S.cup) return;
  if (picked.size < 2) {
    SND.err();
    toast("Для кубка нужны хотя бы две страны", "red");
    return;
  }
  const scores = {};
  const mine = {};
  picked.forEach((id) => {
    scores[id] = 0;
    mine[id] = 0;
  });
  S.cup = { started: Date.now(), end: Date.now() + dur, scores, mine };
  const names = [...picked].map((id) => countryById(id).em + " " + countryById(id).name).join(", ");
  postSys(`Кубок на ${dur / 60000} мин: ${names}. Слияния идут стране, где вы сейчас готовите.`);
  SND.buy();
  renderCup();
  save();
}

function renderCup() {
  const body = $("#cupBody");
  const timer = $("#cupTimer");
  if (!body) return;
  if (!S.cup) {
    timer.textContent = "можно открыть";
    body.innerHTML = `<div class="cupchips" id="cupChips">${COUNTRIES.map((c) =>
      `<button type="button" class="chip${picked.has(c.id) ? " on" : ""}" data-id="${c.id}">${c.em} ${c.name}</button>`
    ).join("")}</div>
    <div class="cupdur">
      <button type="button" class="chip${dur === 120000 ? " on" : ""}" data-dur="120000">2 мин</button>
      <button type="button" class="chip${dur === 300000 ? " on" : ""}" data-dur="300000">5 мин</button>
    </div>
    <button class="collect" id="cupStart" ${picked.size < 2 ? "disabled" : ""}>Устроить кубок</button>
    <p class="hint">Отметьте страны. Пока кубок идёт, каждое слияние на кухне добавляет очки стране, в которой вы стоите. Домашняя пекарня в зачёт не идёт.</p>`;
    body.querySelectorAll("#cupChips .chip").forEach((b) => {
      b.onclick = () => {
        if (picked.has(b.dataset.id)) picked.delete(b.dataset.id);
        else picked.add(b.dataset.id);
        renderCup();
      };
    });
    body.querySelectorAll("[data-dur]").forEach((b) => {
      b.onclick = () => {
        dur = Number(b.dataset.dur);
        renderCup();
      };
    });
    $("#cupStart").onclick = startCup;
    return;
  }
  const left = Math.max(0, S.cup.end - Date.now());
  timer.textContent = "ещё " + Math.floor(left / 60000) + ":" + String(Math.floor(left / 1000) % 60).padStart(2, "0");
  const ranked = Object.entries(S.cup.scores).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...ranked.map((row) => row[1]));
  const here = countryOf(S.city);
  body.innerHTML = ranked.map((row, i) => {
    const c = countryById(row[0]);
    const mine = here && here.id === c.id;
    return `<div class="cuprow${mine ? " me" : ""}"><span>${i + 1}. ${c.em} ${c.name}${mine ? " · вы" : ""}</span><b>${fmt(row[1])}</b><div class="cupbar"><i style="width:${Math.round(row[1] / max * 100)}%"></i></div></div>`;
  }).join("") + `<p class="hint">${here && S.cup.scores[here.id] != null ? "Сейчас очки идут " + here.em + " " + here.name + "." : "Сейчас вы не в стране кубка — слияния мимо зачёта. Переезжайте в город участника."}</p>
    <button class="collect" id="cupFinish">Подвести итог</button>`;
  $("#cupFinish").onclick = finishCup;
}

export function onTravel() {
  renderWhere();
  if (!S.cup) return;
  const here = countryOf(S.city);
  if (!here) postSys("Марго вернулась домой. Пока она там, кубок её не считает.");
  else if (S.cup.scores[here.id] == null) postSys(`Марго уехала в ${here.name}. Эта страна в кубке не участвует.`);
  else postSys(`Марго теперь готовит за ${here.em} ${here.name}.`);
  renderCup();
}

export function tickLounge() {
  floodIn--;
  if (floodIn <= 0) {
    floodIn = ri(3, 6);
    postNpc();
  }
  if (!S.cup) return;
  if (Date.now() >= S.cup.end) {
    finishCup();
    return;
  }
  const here = countryOf(S.city);
  for (const id of Object.keys(S.cup.scores)) {
    if (here && here.id === id) continue;
    S.cup.scores[id] += ri(2, 9);
  }
  renderCup();
}

export function closeLounge() {
  document.body.classList.remove("lounge");
  scrollTo({ top: 0 });
}

export function openLounge() {
  if (document.body.classList.contains("atlas") && hooks.closeAtlas) hooks.closeAtlas();
  if (document.body.classList.contains("room") && hooks.closeRoom) hooks.closeRoom();
  document.body.classList.add("lounge");
  scrollTo({ top: 0 });
  $("#chatInput").focus();
}

export function renderLounge() {
  renderChat();
  renderCup();
}

export function initLounge() {
  if (!S.chat.length) {
    pushMsg({ name: "Нюра", em: "🪆", text: "шефы, кто сегодня открывает кубок стран" });
    pushMsg({ name: "Марсель", em: "🗼", text: "только если круассан идёт в зачёт" });
    pushMsg({ name: "Юки", em: "🏯", text: "я уже на кухне, чат не кормите" });
  }
  $("#chatForm").onsubmit = (e) => {
    e.preventDefault();
    sendChat($("#chatInput").value);
    $("#chatInput").value = "";
  };
  $("#chatBtn").onclick = () => (document.body.classList.contains("lounge") ? closeLounge() : openLounge());
  $("#loungeBack").onclick = closeLounge;
  hooks.closeLounge = closeLounge;
  if (S.cup && Date.now() >= S.cup.end) finishCup();
  renderLounge();
  hooks.scoreCup = scoreCup;
  hooks.tickLounge = tickLounge;
  hooks.onTravel = onTravel;
}
