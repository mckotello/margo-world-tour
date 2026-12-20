import { DAY_LEN, RIVALS, WEEK_LEN } from "./data.js";
import { ri } from "./util.js";

export const KEY = "bakery2048_v2";

export const runtime = {
  main: null,
  battle: null,
  battleState: null,
};

export function createState() {
  return {
    coins: 150, trophies: 0, score: 0, best: 0, won: false, battlesUnlocked: false,
    city: 0, unlocked: [0], region: "Все",
    buildings: { tables: 1, mill: 0, cafe: 0, oven: 0, register: 0, coffee: 0 },
    bots: { tapBot: 0, mergeBot: 0 }, botOn: { tapBot: true, mergeBot: true },
    ward: { apron: false, hat: false, gloves: false, pin: false },
    eq: { apron: false, hat: false, gloves: false, pin: false },
    totalMerges: 0, cakesSold: 0, adsWatched: 0, spins: 0, rescueUsed: false,
    taps: 0, tapLevel: 1, ovenProgress: 0, ovenCharge: false, ovenCd: 0, lastMerge: 2, discovered: {},
    millT: 0, botT: 0, tips: 0, roomLog: [],
    wheelUnlocked: false, wheelNext: 0, boostEnd: 0,
    dreamTokens: { m15: 0, m60: 0 },
    dream: { active: false, end: 0, earned: 0, minutes: 0, snap: null, disc: {} },
    dayScore: 0, weekScore: 0, dayEnd: Date.now() + DAY_LEN * 1000, weekEnd: Date.now() + WEEK_LEN * 1000,
    rivalsDay: RIVALS.map(() => ri(300, 4200)),
    rivalsWeek: RIVALS.map(() => ri(2000, 26000)),
    adCd: { table: 0, cake: 0 }, sound: true, lastSeen: Date.now(), board: null,
    chat: [], cup: null,
  };
}

export let S = createState();

try {
  const raw = localStorage.getItem(KEY);
  if (raw) {
    const p = JSON.parse(raw);
    const d = createState();
    S = Object.assign(d, p);
    for (const k of ["buildings", "bots", "botOn", "ward", "eq", "adCd", "dreamTokens"]) {
      S[k] = Object.assign(d[k], p[k] || {});
    }
    S.dream = Object.assign(d.dream, p.dream || {});
    S.discovered = p.discovered || {};
    if (!Array.isArray(S.unlocked)) S.unlocked = [0];
    if (!Array.isArray(S.roomLog)) S.roomLog = [];
    if (!Array.isArray(S.chat)) S.chat = [];
    if (!S.cup || typeof S.cup.scores !== "object") S.cup = null;
  }
} catch (e) { /* битое сохранение — стартуем заново */ }

export function save() {
  S.lastSeen = Date.now();
  if (runtime.main) S.board = runtime.main.values();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* квота или приватный режим */ }
}
