import { audio } from "./audio.js";
import { hooks } from "./hooks.js";
import { runtime } from "./state.js";
import { $ } from "./util.js";

const KEYMAP = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right",
  ц: "up", ы: "down", ф: "left", в: "right",
};

const MODALS = ["#winModal", "#overModal", "#confirmModal", "#adModal", "#dreamModal", "#prizeModal"];

export function initInput() {
  addEventListener("keydown", (e) => {
    const typing = document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA");
    if (e.key === "Escape") {
      if (typing) { document.activeElement.blur(); return; }
      if ($("#adModal").classList.contains("show")) hooks.closeAd(false);
      else if ($("#confirmModal").classList.contains("show")) $("#confirmNo").click();
      else if ($("#winModal").classList.contains("show")) $("#winContinue").click();
      else if ($("#prizeModal").classList.contains("show")) $("#prizeOk").click();
      else if ($("#dreamModal").classList.contains("show")) $("#dreamConvert").click();
      else if (document.body.classList.contains("atlas")) hooks.mapEscape();
      else if (document.body.classList.contains("room")) hooks.closeRoom();
      else if (document.body.classList.contains("lounge")) hooks.closeLounge();
      return;
    }
    if (typing) return;
    if (e.code === "Space" && !document.body.classList.contains("room") && !document.body.classList.contains("atlas") && !document.body.classList.contains("lounge")) {
      const modal = ["#winModal", "#overModal", "#confirmModal", "#adModal", "#battleModal", "#dreamModal", "#prizeModal"]
        .some((s) => $(s).classList.contains("show"));
      if (!modal) { e.preventDefault(); hooks.tap(); }
      return;
    }
    const dir = KEYMAP[e.key];
    if (!dir) return;
    if (MODALS.some((s) => $(s).classList.contains("show"))) return;
    e.preventDefault();
    audio();
    if (runtime.battle && runtime.battleState && !runtime.battleState.ended) runtime.battle.move(dir);
    else if (!$("#battleModal").classList.contains("show") && !document.body.classList.contains("room") && !document.body.classList.contains("atlas") && !document.body.classList.contains("lounge")) runtime.main.move(dir);
  });

  const showTab = (tab) => {
    const covered = document.body.classList.contains("atlas") || document.body.classList.contains("room") || document.body.classList.contains("lounge");
    const next = document.body.dataset.tab === tab && !covered ? "bakery" : tab;
    if (covered) {
      if (document.body.classList.contains("atlas")) hooks.closeAtlas();
      if (document.body.classList.contains("room")) hooks.closeRoom();
      if (document.body.classList.contains("lounge")) hooks.closeLounge();
    }
    document.body.dataset.tab = next;
    $("#shopBtn").classList.toggle("on", next === "shop");
    $("#moreBtn").classList.toggle("on", next === "world");
    if (next === "bakery") runtime.main.resize();
    scrollTo({ top: 0 });
  };
  $("#shopBtn").onclick = () => showTab("shop");
  $("#moreBtn").onclick = () => showTab("world");
}
