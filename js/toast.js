import { $ } from "./util.js";

export function toast(msg, type = "") {
  const t = document.createElement("div");
  t.className = "toast " + type;
  t.innerHTML = msg;
  $("#toasts").appendChild(t);
  setTimeout(() => {
    t.classList.add("out");
    setTimeout(() => t.remove(), 320);
  }, 3600);
  const b = $("#toasts");
  while (b.children.length > 4) b.firstChild.remove();
}
