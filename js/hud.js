import { audio, SND, resetCombo, comboCount } from "./audio.js";
import { TAPS_PER_LEVEL, WARD } from "./data.js";
import {
  boostOn, dreamOn, gearMult, incomePerSec, logRoom, ovenNeed, tapBaseValue, tileInfo,
} from "./economy.js";
import { burst, confetti } from "./effects.js";
import { hooks } from "./hooks.js";
import { runtime, S, save } from "./state.js";
import { toast } from "./toast.js";
import { $, clamp, fmt, mmss, REDUCED, rnd } from "./util.js";

let dropBusy = false;

export function discSet() {
  return dreamOn() ? S.dream.disc : S.discovered;
}

export function onMainMerge(v, el) {
  const main = runtime.main;
  S.totalMerges++;
  SND.merge(v);
  SND.combo(v);
  if (comboCount >= 2 && comboCount % 2 === 0) {
    toast(`🔥 Комбо x${comboCount}! ${tileInfo(v)[0]} <b>${tileInfo(v)[1]}</b>`, "gold");
  }

  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, ["#ffc93c", "#ff4d6d", "#e8912d", "#fff3dc"], v >= 256 ? 22 : 10, v >= 256 ? 5 : 3);
  if (v >= 512 && !REDUCED) {
    const w = $("#boardWrap");
    w.classList.remove("shake");
    void w.offsetWidth;
    w.classList.add("shake");
  }
  S.lastMerge = v;
  const d = discSet();
  if (!d[v]) {
    d[v] = true;
    S.ovenCharge = true;
    SND.charge();
    toast(`🆕 Новый ранг ${tileInfo(v)[0]} <b>${tileInfo(v)[1]}</b>! Печь заряжена — следующая выпечка даст ${tileInfo(v)[0]}`, "green");
    if (v >= 128 && !S.wheelUnlocked) hooks.unlockWheel();
  }
  if (v >= 2048 && !S.won && !dreamOn()) {
    S.won = true;
    S.battlesUnlocked = true;
    SND.win();
    confetti(150);
    $("#winModal").classList.add("show");
    hooks.renderBattle();
  }
  renderHero();
  renderOven();
  void main;
}

export function onMainGain(g) {
  const main = runtime.main;
  S.score = main.score;
  S.best = Math.max(S.best, S.score);
  S.dayScore += g;
  S.weekScore += g;
  if (hooks.scoreCup) hooks.scoreCup(g);
  $("#score").textContent = fmt(S.score);
  $("#best").textContent = fmt(S.best);
  hooks.renderLB();
}

export function showOver() {
  // Правило 1 хода: эмоциональное спасение — один шанс избежать проигрыша
  if (!S.rescueUsed) {
    S.rescueUsed = true;
    save();
    $("#rescueModal").classList.add("show");
    return;
  }
  SND.lose();
  $("#overScore").textContent = fmt(runtime.main.score);
  $("#overModal").classList.add("show");
}

export function useRescue() {
  const main = runtime.main;
  $(" #rescueModal").classList.remove("show");
  // Сначала проверяем, есть ли возможные рецепты для выпечки
  const recipe = findBakingRecipe(main.tiles);
  if (recipe && confirm("🍰 Найден рецепт! Испечь эти ингредиенты в печь?")) {
    // Убираем ингредиенты и даем результат
    main.tiles = main.tiles.filter((t) => !(t.v === recipe.v1 || t.v === recipe.v2) && !t.dead);
    main.spawn(recipe.resultV);
    toast("🍰 Выпечка готова!" + (recipe.resultV >= 128 ? " — новый ранг!" : ""), "green");
    SND.charge();
    renderOven();
    renderTapStats();
    save();
    return;
  }
  // Обычное спасание: удаляем одну плитку
  const tiles = main.tiles.filter((t) => !t.dead);
  if (tiles.length) {
    const oldest = tiles.sort((a, b) => b.v - a.v)[0];
    main.grid[oldest.r][oldest.c] = null;
    main.tiles = main.tiles.filter((t) => t !== oldest);
    oldest.el.remove();
    main.spawn();
    main.animating = false;
    main.over = false;
    toast("🆘 Спасено! Используй последний ход мудро.", "green");
    SND.charge();
  }
  renderOven();
  renderTapStats();
  save();
}

function findBakingRecipe(tiles) {
  // Используем цепочки городов для поиска рецептов
  if (!S.city || S.city >= CITIES.length) return null;
  const cityIndex = S.city;
  const cityChain = CITIES[cityIndex].chain;
  const tileEmojis = tiles.filter((t) => !t.dead).map((t) => {
    const [em, nm] = homeInfo(t.v);
    return { em, v: t.v };
  }).filter((x) => x.em && x.v >= 2 && x.v <= 64);
  
  if (tileEmojis.length < 2) return null;
  
  // Ищем пары эмодзи в цепочке города
  for (let i = 0; i < tileEmojis.length - 1; i++) {
    for (let j = i + 1; j < tileEmojis.length; j++) {
      const em1 = tileEmojis[i].em;
      const em2 = tileEmojis[j].em;
      for (const ingredient of cityChain) {
        const parts = ingredient.split("|");
        if (parts.includes(em1) && parts.includes(em2)) {
          const v1 = tileEmojis[i].v;
          const v2 = tileEmojis[j].v;
          return { v1, v2, resultV: Math.max(v1, v2) * 2 };
        }
      }
    }
  }
  return null;
}


export function newKitchen() {
  const main = runtime.main;
  main.reset();
  S.score = 0;
  $("#score").textContent = "0";
  $("#overModal").classList.remove("show");
  renderOven();
  save();
  toast("Новая кухня открыта! Монеты и постройки на месте 🍞", "green");
}

export function registerTap() {
  S.taps++;
  if (S.ovenCd > 0) S.ovenCd--;
  const lvl = 1 + Math.floor(S.taps / TAPS_PER_LEVEL);
  if (lvl > S.tapLevel) {
    S.tapLevel = lvl;
    SND.level();
    confetti(90);
    toast(`⬆️ <b>Уровень тапа ${lvl}</b>! Выпечка выходит на ${2 * (lvl - 1)} ранга выше`, "gold");
    logRoom(`Уровень тапа ${lvl} достигнут`);
  }
}

export function ovenTrySpawn() {
  const main = runtime.main;
  if (dropBusy || main.over) { renderOven(); return; }
  const need = ovenNeed();
  if (S.ovenProgress < need) { renderOven(); return; }
  if (!main.empties().length) {
    if (main.autoMerge()) {
      SND.auto();
      dropBusy = true;
      renderOven();
      setTimeout(() => { dropBusy = false; ovenTrySpawn(); }, 190);
    } else {
      main.over = true;
      showOver();
      renderOven();
    }
    return;
  }
  let v;
  let premium = false;
  if (S.ovenCharge && S.ovenCd === 0) {
    v = Math.min(4096, S.lastMerge || 2);
    S.ovenCharge = false;
    S.ovenCd = 10;
    premium = true;
  } else if (S.ovenCd > 0) v = 2;
  else v = tapBaseValue();
  const t = main.spawn(v);
  S.ovenProgress = 0;
  if (t) {
    const r = t.el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, premium ? ["#39d0c4", "#7dc95e", "#ffc93c"] : ["#e9c46a", "#e8912d"], premium ? 20 : 7, premium ? 5 : 2.5);
    if (premium) {
      SND.charge();
      toast(`⚡ Из печи вышло ${tileInfo(v)[0]} <b>${tileInfo(v)[1]}</b>! Следующие 10 тапов — колоски`, "green");
    }
  }
  renderOven();
  hooks.updateAfford();
  save();
}

export function tap() {
  audio();
  registerTap();
  S.ovenProgress++;
  SND.tap();
  const b = $("#tapBtn");
  const r = b.getBoundingClientRect();
  burst(r.left + rnd(20, Math.max(24, r.width - 20)), r.top + 10, ["#ffc93c", "#e8912d"], 4, 2.5);
  ovenTrySpawn();
  renderTapStats();
}

export function renderOven() {
  const need = ovenNeed();
  const v = (S.ovenCharge && S.ovenCd === 0) ? Math.min(4096, S.lastMerge) : (S.ovenCd > 0 ? 2 : tapBaseValue());
  $("#ovenFill").style.width = clamp(S.ovenProgress / need * 100, 0, 100) + "%";
  $("#ovenInfo").textContent = `${Math.min(S.ovenProgress, need)}/${need} тапов → ${tileInfo(v)[0]} ${tileInfo(v)[1]}`;
  $("#tapBtn").classList.toggle("charged", S.ovenCharge && S.ovenCd === 0);
  const cl = $("#chargeLine");
  if (S.ovenCharge && S.ovenCd === 0) {
    cl.className = "chargeline on";
    cl.innerHTML = `⚡ Печь заряжена: следующая выпечка — <b>${tileInfo(Math.min(4096, S.lastMerge))[0]} ${tileInfo(Math.min(4096, S.lastMerge))[1]}</b>`;
  } else if (S.ovenCd > 0) {
    cl.className = "chargeline cd";
    cl.innerHTML = `⏳ Остывание: ещё <b>${S.ovenCd}</b> тапов — колоски 🌾. <br>
      <button class="mbtn" style="margin-top:6px;padding:6px 12px;font-size:11px" onclick="helpFriend()">🤖 Попросить друга помочь — сбросить таймер</button>`;
  } else {
    cl.className = "chargeline";
    cl.innerHTML = `Печь даёт ${tileInfo(tapBaseValue())[0]} <b>${tileInfo(tapBaseValue())[1]}</b>. Слей <b>новый ранг</b> — и печь выдаст его же тапом`;
  }
  renderTapStats();
  renderHint();
}

export function renderTapStats() {
  $("#tapCount").textContent = fmt(S.taps);
  $("#tapLvl").textContent = "Уровень " + S.tapLevel;
  const into = S.taps % TAPS_PER_LEVEL;
  $("#tapBar").style.width = (into / TAPS_PER_LEVEL * 100) + "%";
  $("#tapNext").textContent = `до ур. ${S.tapLevel + 1}: ${fmt(TAPS_PER_LEVEL - into)} тапов · ранг +${2 * (S.tapLevel - 1)}`;
}

export function renderHint() {
  const main = runtime.main;
  const full = main && !main.empties().length;
  const h = $("#hintLine");
  h.className = "hint" + (full ? " full" : "");
  h.innerHTML = full
    ? "⚠️ <b>Доска полна!</b> Продолжай тапать — печь сама сольёт соседние одинаковые блюда и освободит место."
    : "Свайп / <b>стрелки · WASD</b> — слияние · <b>двойной тап</b> по блюду от 128 — продажа · печь снизу — тапай";
}

export function renderCoins() {
  $("#coins").textContent = fmt(S.coins);
  $("#roomCoins").textContent = fmt(S.coins);
  $("#trophies").textContent = S.trophies;
  $("#income").textContent = fmt(incomePerSec());
  $("#boostChip").textContent = boostOn() ? "⚡×2 " + mmss(S.boostEnd - Date.now()) : (dreamOn() ? "💤×5" : "");
}

const TITLES = [[0, "Подмастерье"], [50, "Пекарь"], [200, "Шеф"], [600, "Мастер"], [1500, "Легенда"]];

export function renderHero() {
  let title = TITLES[0][1];
  for (const [n, t] of TITLES) if (S.totalMerges >= n) title = t;
  $("#heroTitle").textContent = title;
  $("#mergeCount").textContent = S.totalMerges + " слияний";
  $("#gearBonus").textContent = "Продажа ×" + gearMult().toFixed(2) + " · тапов " + fmt(S.taps);
  for (const w of WARD) {
    const b = $("#b" + w.id[0].toUpperCase() + w.id.slice(1));
    if (b) b.classList.toggle("on", !!S.eq[w.id]);
  }
  renderWardrobe();
}

function renderWardrobe() {
  const box = $("#wardrobe");
  box.innerHTML = "";
  for (const w of WARD) {
    const owned = S.ward[w.id];
    const eq = S.eq[w.id];
    const d = document.createElement("div");
    d.className = "ward" + (owned ? " owned" : "");
    d.innerHTML = `<div class="em">${w.em}</div><div class="nm">${w.name}</div><div class="ds">${w.desc}</div>`;
    const b = document.createElement("button");
    if (w.id === "pin" && !owned) {
      b.textContent = "🏆 приз рейтинга";
      b.disabled = true;
    } else if (!owned) {
      b.textContent = fmt(w.cost) + "💰";
      b.disabled = S.coins < w.cost;
      b.onclick = () => {
        if (S.coins < w.cost) return;
        S.coins -= w.cost;
        S.ward[w.id] = true;
        S.eq[w.id] = true;
        SND.buy();
        toast(`${w.em} <b>${w.name}</b> куплен и надет!`, "gold");
        renderCoins();
        renderHero();
        renderOven();
        hooks.updateAfford();
        save();
      };
    } else {
      b.textContent = eq ? "✓ Надето" : "Надеть";
      b.className = eq ? "eq" : "";
      b.onclick = () => {
        S.eq[w.id] = !S.eq[w.id];
        SND.tap();
        renderHero();
        renderOven();
        save();
      };
    }
    d.appendChild(b);
    box.appendChild(d);
  }
}

export function initHud() {
  $("#tapBtn").addEventListener("pointerdown", (e) => { e.preventDefault(); tap(); });
  $("#sellBest").addEventListener("click", () => {
    audio();
    const t = runtime.main.tiles.filter((tile) => tile.v >= 128 && !tile.dead).sort((a, b) => b.v - a.v)[0];
    if (!t) {
      toast("Нет блюд от 128 — сливай дальше 🍰");
      SND.err();
      return;
    }
    runtime.main.sellTile(t);
  });
}

hooks.renderCoins = renderCoins;
hooks.renderHero = renderHero;
hooks.renderOven = renderOven;
hooks.renderTapStats = renderTapStats;
hooks.renderHint = renderHint;
hooks.tap = tap;
hooks.showOver = showOver;
hooks.newKitchen = newKitchen;
hooks.registerTap = registerTap;
hooks.ovenTrySpawn = ovenTrySpawn;
hooks.onMainMerge = onMainMerge;
hooks.onMainGain = onMainGain;

window.useRescue = useRescue;


export function helpFriend() {
  // Виральная петля «Помощь друга»: вместо рефералки — блокировка прогресса
  if (S.ovenCd > 0) {
    S.ovenCd = 0;
    SND.coin();
    toast("🤝 Друг помог! Таймер печи сброшен мгновенно.", "green");
    const link = location.origin + location.pathname + "?help=1&from=" + encodeURIComponent(S.playerName || "друг");
    toast("Ссылка для друга: " + link, "gold");
    save();
    renderOven();
  }
}
window.helpFriend = helpFriend;
