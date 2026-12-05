import { CITIES, DREAM_RATE, SHARED } from "./data.js";
import { coinBurst } from "./effects.js";
import { hooks } from "./hooks.js";
import { S } from "./state.js";
import { clamp } from "./util.js";

export const city = () => CITIES[clamp(S.city, 0, CITIES.length - 1)];
export const tileInfo = (v) => SHARED[v] || city().chain[Math.log2(v) - 1] || ["✨", "Десерт " + v];
export const homeInfo = (v) => SHARED[v] || CITIES[0].chain[Math.log2(v) - 1] || ["✨", ""];
export const gearMult = () => 1 + (S.eq.apron ? 0.1 : 0) + (S.eq.gloves ? 0.25 : 0) + (S.eq.pin ? 0.5 : 0);
export const dreamOn = () => S.dream.active;
export const sellPrice = (v) => Math.round(v * 0.6 * city().mult * gearMult() * (dreamOn() ? 3 : 1));
export const boostOn = () => Date.now() < S.boostEnd;

export function incomePerSec() {
  const b = S.buildings;
  return Math.round(
    (b.tables * 2 * (1 + b.register * 0.15) + b.cafe * 10 * city().mult + b.coffee * 6 * city().mult)
    * (dreamOn() ? 5 : 1) * (boostOn() ? 2 : 1)
  );
}

export const ovenNeed = () => Math.max(3, 10 - S.buildings.oven * 2 - (S.eq.hat ? 2 : 0) - (S.eq.pin ? 1 : 0));

export function tapBaseValue() {
  const ovenIdx = S.buildings.oven >= 5 ? 3 : S.buildings.oven >= 3 ? 2 : 0;
  const idx = ovenIdx + (S.tapLevel - 1) * 2 + (dreamOn() ? 6 : 0);
  return Math.min(1024, 2 * Math.pow(2, idx));
}

export const millInterval = () => Math.max(4, 15 - S.buildings.mill * 2);
export const botInterval = () => Math.max(1, 7 - S.bots.mergeBot);
export const bCost = (b) => Math.round(b.base * Math.pow(b.growth, S.buildings[b.id]));
export const botCost = (b) => Math.round(b.base * Math.pow(b.growth, S.bots[b.id]));

export function gainCoins(n, el) {
  S.coins += n;
  if (dreamOn()) S.dream.earned += n;
  hooks.renderCoins();
  if (el) coinBurst(el);
  hooks.updateAfford();
}

export function logRoom(t) {
  S.roomLog.unshift(t);
  S.roomLog = S.roomLog.slice(0, 7);
  hooks.renderRoomLog();
}

hooks.gainCoins = gainCoins;

export { DREAM_RATE };
