// main.js — wires the room together: hotspots, overlays, keyboard,
// the timer, hints, restart, and the win screen.

import { freshState, nextHint } from "./state.js";
import { sfx, setSoundEnabled, soundEnabled } from "./audio.js";
import {
  say, renderHud, renderInventory, showExamine, showOverlay, hideOverlays,
  anyOverlayOpen, wireTooltip, dressBookshelf, reflectRoom, formatTime,
} from "./ui.js";
import { makeInteractions, pressKey, turnDial, tryDoorKey } from "./puzzles.js";

let state = freshState();

const hooks = {
  onExamine: (itemId) => {
    sfx.paper();
    showExamine(itemId);
  },
  onHud: () => renderHud(state),
  onLockOpened: () => renderHud(state),
  onWin: () => {
    const elapsed = state.finishedAt - (state.startedAt ?? state.finishedAt);
    document.getElementById("win-stats").innerHTML =
      `<div class="stat">Time <b>${formatTime(elapsed)}</b></div>` +
      `<div class="stat">Moves <b>${state.moves}</b></div>` +
      `<div class="stat">Hints <b>${state.hintsUsed}</b></div>`;
    setTimeout(() => showOverlay("overlay-win"), 1100);
  },
};

let interact = makeInteractions(state, hooks);

function resetGame() {
  state = freshState();
  interact = makeInteractions(state, hooks);
  hideOverlays();
  reflectRoom(state);
  renderInventory(state, hooks.onExamine);
  renderHud(state);
  say("The door clicked shut behind you and the key is gone. Lamplight, charts, and three locks between you and the harbour. Look around — click anything that catches your eye.");
}

function wireRoom() {
  const stage = document.getElementById("stage");
  stage.querySelectorAll(".hotspot").forEach((spot) => {
    spot.setAttribute("tabindex", "0");
    spot.setAttribute("role", "button");
    spot.setAttribute("aria-label", spot.dataset.label);
    spot.addEventListener("click", () => {
      if (!anyOverlayOpen()) interact(spot.dataset.action);
    });
    spot.addEventListener("keydown", (ev) => {
      if ((ev.key === "Enter" || ev.key === " ") && !anyOverlayOpen()) {
        ev.preventDefault();
        interact(spot.dataset.action);
      }
    });
  });
  wireTooltip(stage);
}

function wireOverlays() {
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx.tap();
      hideOverlays();
    });
  });
  document.querySelectorAll("#keypad-grid button").forEach((btn) => {
    btn.addEventListener("click", () => pressKey(state, btn.dataset.digit, hooks));
  });
  document.querySelectorAll(".dial").forEach((dialEl) => {
    const index = Number(dialEl.dataset.dial);
    dialEl.querySelector(".dial-up").addEventListener("click", () => turnDial(state, index, 1));
    dialEl.querySelector(".dial-down").addEventListener("click", () => turnDial(state, index, -1));
  });
  document.getElementById("btn-door-key").addEventListener("click", () => tryDoorKey(state, hooks));
  document.getElementById("btn-again").addEventListener("click", resetGame);
  // Clicking the dimmed backdrop steps back, like the close buttons.
  document.querySelectorAll(".overlay").forEach((overlay) => {
    overlay.addEventListener("click", (ev) => {
      if (ev.target === overlay && overlay.id !== "overlay-win") hideOverlays();
    });
  });
}

function wireHud() {
  document.getElementById("btn-hint").addEventListener("click", () => {
    if (state.doorOpen) return;
    state.hintsUsed += 1;
    sfx.tap();
    say(`<em>Hint:</em> ${nextHint(state)}`);
  });
  const soundBtn = document.getElementById("btn-sound");
  soundBtn.addEventListener("click", () => {
    setSoundEnabled(!soundEnabled());
    soundBtn.textContent = soundEnabled() ? "Sound on" : "Sound off";
    soundBtn.setAttribute("aria-pressed", String(soundEnabled()));
    if (soundEnabled()) sfx.tap();
  });
  document.getElementById("btn-restart").addEventListener("click", () => {
    sfx.tap();
    resetGame();
  });
}

function wireKeyboard() {
  document.addEventListener("keydown", (ev) => {
    const keypadOpen = !document.getElementById("overlay-keypad").hidden;
    const doorOpen = !document.getElementById("overlay-door").hidden;
    if (ev.key === "Escape") {
      if (anyOverlayOpen() && document.getElementById("overlay-win").hidden) hideOverlays();
      return;
    }
    if (keypadOpen) {
      if (/^[0-9]$/.test(ev.key)) pressKey(state, ev.key, hooks);
      else if (ev.key === "Enter") pressKey(state, "E", hooks);
      else if (ev.key === "Backspace") pressKey(state, "C", hooks);
      return;
    }
    if (doorOpen) {
      if (ev.key === "Enter") tryDoorKey(state, hooks);
      return;
    }
    if (ev.key.toLowerCase() === "h" && !anyOverlayOpen()) {
      document.getElementById("btn-hint").click();
    }
  });
}

// Deep-link states (index.html#keypad, #clue, #door, #win) put the room
// into a later moment of the story — handy for showing the game to a
// friend, and for taking honest screenshots of real gameplay states.
function applyDeepLink() {
  const hash = location.hash.replace("#", "");
  if (!hash) return;
  const found = (ids) => ids.forEach((id) => {
    if (!state.inventory.includes(id)) state.inventory.push(id);
  });
  if (hash === "drawer") {
    state.bookSearched = true;
    found(["brass-key"]);
    interact("drawer");
  } else if (hash === "keypad") {
    state.bookSearched = true;
    state.drawerOpen = true;
    found(["brass-key", "torn-note", "chart-fragment"]);
    interact("safe");
    pressKey(state, "1", hooks);
    pressKey(state, "8", hooks);
  } else if (hash === "clue") {
    state.bookSearched = true;
    state.drawerOpen = true;
    found(["brass-key", "torn-note", "chart-fragment"]);
    showExamine("chart-fragment");
  } else if (hash === "door") {
    state.bookSearched = true;
    state.drawerOpen = true;
    state.safeOpen = true;
    found(["brass-key", "torn-note", "chart-fragment", "iron-key"]);
    state.dials = [7, 2, 0];
    interact("door");
  } else if (hash === "win") {
    state.bookSearched = true;
    state.drawerOpen = true;
    state.safeOpen = true;
    found(["brass-key", "torn-note", "chart-fragment", "iron-key"]);
    state.dials = [7, 2, 9];
    state.startedAt = Date.now() - 214000;
    state.moves = 23;
    tryDoorKey(state, hooks);
  }
  reflectRoom(state);
  renderInventory(state, hooks.onExamine);
  renderHud(state);
}

dressBookshelf();
wireRoom();
wireOverlays();
wireHud();
wireKeyboard();
resetGame();
applyDeepLink();
setInterval(() => renderHud(state), 500);
