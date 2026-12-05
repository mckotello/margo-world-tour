import { audio, SND } from "./audio.js";
import { logRoom, sellPrice } from "./economy.js";
import { confetti } from "./effects.js";
import { hooks } from "./hooks.js";
import { runtime, S, save } from "./state.js";
import { toast } from "./toast.js";
import { $, ri } from "./util.js";

const ADS = [
  ["🧁", "Сладкая жизнь начинается с капкейка!"],
  ["🥤", "Газировка «Пузырь-2000» — пшшш!"],
  ["🧸", "Плюшевые шефы ждут тебя!"],
  ["🍭", "Карамельная радуга — вкус детства!"],
  ["🚗", "Пекарня-мобиль: доставка за 5 минут!"],
];

let adState = null;

export function renderAdButtons() {
  const now = Date.now();
  const t = Math.max(0, S.adCd.table - now);
  const c = Math.max(0, S.adCd.cake - now);
  $("#adTable").disabled = t > 0;
  $("#adCake").disabled = c > 0;
  $("#adTableCd").textContent = t > 0 ? `доступно через ${Math.ceil(t / 1000)}с` : "";
  $("#adCakeCd").textContent = c > 0 ? `доступно через ${Math.ceil(c / 1000)}с` : "";
}

export function openAd(kind) {
  if (adState) return;
  const now = Date.now();
  if ((kind === "table" ? S.adCd.table : S.adCd.cake) > now) return;
  audio();
  SND.ad();
  const dur = kind === "table" ? 5 : 15;
  const a = ADS[ri(0, ADS.length - 1)];
  $("#adEm").textContent = a[0];
  $("#adSlogan").textContent = a[1];
  $("#adCount").textContent = dur;
  $("#adClaim").disabled = true;
  $("#adClaim").textContent = "Смотрим…";
  $("#adModal").classList.add("show");
  adState = {
    kind,
    left: dur,
    timer: setInterval(() => {
      if (!adState) return;
      adState.left--;
      $("#adCount").textContent = Math.max(0, adState.left);
      if (adState.left <= 0) {
        clearInterval(adState.timer);
        $("#adClaim").disabled = false;
        $("#adClaim").textContent = "🎁 Забрать награду";
        SND.coin();
      }
    }, 1000),
  };
}

export function closeAd(rewarded) {
  if (!adState) return;
  clearInterval(adState.timer);
  const kind = adState.kind;
  adState = null;
  $("#adModal").classList.remove("show");
  const now = Date.now();
  const main = runtime.main;
  if (rewarded) {
    S.adsWatched++;
    if (kind === "table") {
      S.buildings.tables++;
      toast("🪑 <b>+1 столик!</b> Доход вырос.", "green");
      S.adCd.table = now + 30000;
      hooks.renderRoom();
      logRoom("Столик за рекламу");
    } else {
      if (main.empties().length && !main.over) {
        main.spawn(128);
        toast("🍰 <b>Торт (128)</b> на доске!", "gold");
        if (!S.wheelUnlocked) hooks.unlockWheel();
      } else {
        hooks.gainCoins(sellPrice(128), $("#coinPill"));
        toast("Доска полна — торт продан 💰", "gold");
      }
      S.adCd.cake = now + 45000;
    }
    SND.sell();
    confetti(40);
    hooks.renderCoins();
    hooks.updateAfford();
  } else {
    S.adCd[kind] = now + 10000;
    toast("Ролик прерван — награда не получена");
  }
  renderAdButtons();
  save();
}

export function initAds() {
  $("#adTable").onclick = () => openAd("table");
  $("#adCake").onclick = () => openAd("cake");
  $("#adClaim").onclick = () => closeAd(true);
  $("#adClose").onclick = () => closeAd(false);
}

hooks.renderAdButtons = renderAdButtons;
hooks.closeAd = closeAd;
