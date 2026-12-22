// ui.js — everything the player reads: the message bar, the inventory,
// the HUD chips, overlays, the hotspot tooltip, and dressing the shelf.

import { ITEMS, locksOpened } from "./state.js";

const $ = (id) => document.getElementById(id);

export function say(html) {
  $("message").innerHTML = html;
}

export function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function renderHud(state, now = Date.now()) {
  const elapsed = state.startedAt
    ? (state.finishedAt ?? now) - state.startedAt
    : 0;
  $("hud-time").textContent = formatTime(elapsed);
  $("hud-moves").textContent = String(state.moves);
  $("hud-locks").textContent = `${locksOpened(state)} / 3`;
}

export function renderInventory(state, onExamine, justFoundId = null) {
  const box = $("inventory");
  box.innerHTML = "";
  $("inventory-empty").hidden = state.inventory.length > 0;
  for (const id of state.inventory) {
    const item = ITEMS[id];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "inv-item" + (id === justFoundId ? " just-found" : "");
    btn.title = `Look closely at the ${item.name.toLowerCase()}`;
    btn.innerHTML = `${item.icon}<span>${item.name}</span>`;
    btn.addEventListener("click", () => onExamine(id));
    box.appendChild(btn);
  }
}

const OVERLAYS = ["overlay-keypad", "overlay-door", "overlay-examine", "overlay-win"];

export function showOverlay(id) {
  for (const other of OVERLAYS) $(other).hidden = other !== id;
}

export function hideOverlays() {
  for (const id of OVERLAYS) $(id).hidden = true;
}

export function anyOverlayOpen() {
  return OVERLAYS.some((id) => !$(id).hidden);
}

export function showExamine(itemId) {
  const item = ITEMS[itemId];
  $("examine-art").innerHTML = item.art;
  $("examine-title").textContent = item.name;
  $("examine-text").innerHTML =
    item.blurb + (item.clue ? `<span class="clue">${item.clue}</span>` : "");
  showOverlay("overlay-examine");
}

export function renderKeypad(state) {
  const cells = $("keypad-display").children;
  for (let i = 0; i < cells.length; i++) {
    cells[i].textContent = state.keypadEntry[i] ?? "·";
  }
}

export function shakeKeypad() {
  const display = $("keypad-display");
  display.classList.remove("shake");
  void display.offsetWidth; // restart the animation
  display.classList.add("shake");
}

export function renderDials(state, turnedIndex = -1) {
  document.querySelectorAll(".dial").forEach((dialEl, i) => {
    const win = dialEl.querySelector(".dial-window");
    win.querySelector("span").textContent = String(state.dials[i]);
    if (i === turnedIndex) {
      win.classList.remove("turning");
      void win.offsetWidth;
      win.classList.add("turning");
    }
    const face = document.getElementById(`dial-face-${i}`);
    if (face) face.textContent = String(state.dials[i]);
  });
}

export function reflectRoom(state) {
  // Swap the SVG groups that change as locks open. SVG elements do not
  // reflect the .hidden property, so toggle the attribute itself.
  const show = (id, visible) =>
    document.getElementById(id).toggleAttribute("hidden", !visible);
  show("drawer-front", !state.drawerOpen);
  show("drawer-open", state.drawerOpen);
  show("safe-face", !state.safeOpen);
  show("safe-open", state.safeOpen);
  show("door-leaf", !state.doorOpen);
  show("door-open", state.doorOpen);
  document.body.classList.toggle("lamp-off", !state.lampOn);
}

// The tooltip that names a hotspot as the mouse crosses it.
export function wireTooltip(stageEl) {
  const tip = $("tooltip");
  stageEl.querySelectorAll(".hotspot").forEach((spot) => {
    spot.addEventListener("pointerenter", () => {
      tip.textContent = spot.dataset.label;
      tip.hidden = false;
    });
    spot.addEventListener("pointerleave", () => {
      tip.hidden = true;
    });
    spot.addEventListener("pointermove", (ev) => {
      const rect = stageEl.getBoundingClientRect();
      tip.style.left = `${ev.clientX - rect.left}px`;
      tip.style.top = `${ev.clientY - rect.top}px`;
    });
  });
}

// Fill the bookshelf with book spines. Deterministic (seeded) so the room
// looks the same on every visit; one book on the second shelf stands proud
// of the others — the hollow one.
export function dressBookshelf() {
  const group = document.getElementById("shelf-books");
  const NS = group.namespaceURI;
  const palette = ["#6e2b39", "#274b63", "#3d5a3a", "#7a5a24", "#4a3464", "#8a4a2a", "#24555a", "#5e2430"];
  let seed = 1893;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const shelves = [
    { top: 92, bottom: 196 },
    { top: 208, bottom: 312 },
    { top: 324, bottom: 428 },
    { top: 440, bottom: 556 },
  ];
  shelves.forEach((shelf, shelfIndex) => {
    let x = 934;
    while (x < 1078) {
      const w = 13 + Math.floor(rand() * 10);
      const h = shelf.bottom - shelf.top - 14 - Math.floor(rand() * 22);
      const isHollow = shelfIndex === 1 && x > 1004 && x < 1030;
      const rect = document.createElementNS(NS, "rect");
      rect.setAttribute("x", isHollow ? x - 5 : x);
      rect.setAttribute("y", shelf.bottom - h);
      rect.setAttribute("width", isHollow ? w + 7 : w);
      rect.setAttribute("height", h);
      rect.setAttribute("rx", "2");
      rect.setAttribute("fill", isHollow ? "#8a2f3d" : palette[Math.floor(rand() * palette.length)]);
      if (isHollow) {
        rect.setAttribute("id", "hollow-book");
        rect.setAttribute("stroke", "#e8c268");
        rect.setAttribute("stroke-opacity", "0.55");
        rect.setAttribute("stroke-width", "1.6");
      }
      group.appendChild(rect);
      const band = document.createElementNS(NS, "rect");
      band.setAttribute("x", (isHollow ? x - 5 : x) + 2);
      band.setAttribute("y", shelf.bottom - h + 9);
      band.setAttribute("width", (isHollow ? w + 7 : w) - 4);
      band.setAttribute("height", "3");
      band.setAttribute("fill", "#e8c268");
      band.setAttribute("opacity", "0.55");
      group.appendChild(band);
      x += (isHollow ? w + 7 : w) + 3;
      if (rand() < 0.14) x += 12; // a gap where a book was taken
    }
  });
}
