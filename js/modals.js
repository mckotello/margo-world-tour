import { toggleSound } from "./audio.js";
import { hooks } from "./hooks.js";
import { KEY, S, save } from "./state.js";
import { toast } from "./toast.js";
import { $ } from "./util.js";

let confirmCb = null;

export function showConfirm(em, title, text, cb) {
  $("#confirmEm").textContent = em;
  $("#confirmTitle").textContent = title;
  $("#confirmText").innerHTML = text;
  confirmCb = cb;
  $("#confirmModal").classList.add("show");
}

export function initModals() {
  $("#confirmYes").onclick = () => {
    $("#confirmModal").classList.remove("show");
    const c = confirmCb;
    confirmCb = null;
    if (c) c();
  };
  $("#confirmNo").onclick = () => {
    $("#confirmModal").classList.remove("show");
    confirmCb = null;
  };
  $("#winContinue").onclick = () => $("#winModal").classList.remove("show");
  $("#overRestart").onclick = () => hooks.newKitchen();
  $("#restartBtn").onclick = () => showConfirm(
    "🔄",
    "Новая кухня?",
    "Доска обнулится. <b>Монеты, постройки, города и рейтинг сохранятся.</b>",
    hooks.newKitchen
  );
  $("#fullReset").onclick = () => showConfirm(
    "🧨",
    "Полный сброс?",
    "Удалится <b>весь</b> прогресс. Это необратимо.",
    () => { localStorage.removeItem(KEY); location.reload(); }
  );
  $("#soundBtn").onclick = () => {
    const on = toggleSound();
    $("#soundBtn").textContent = on ? "🔊" : "🔇";
    toast(on ? "Звук включён 🔊" : "Звук выключен 🔇");
    save();
  };
  $("#soundBtn").textContent = S.sound ? "🔊" : "🔇";
}

hooks.showConfirm = showConfirm;
