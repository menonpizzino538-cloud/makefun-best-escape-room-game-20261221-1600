// puzzles.js — what each part of the room does when clicked, and the three
// locks: desk drawer (brass key), wall safe (keypad), study door (dials
// plus the iron key). Flavour hotspots answer too; a room should talk back.

import { SAFE_CODE, DIAL_CODE } from "./state.js";
import { sfx } from "./audio.js";
import {
  say, renderInventory, renderKeypad, renderDials, reflectRoom,
  shakeKeypad, showOverlay, hideOverlays,
} from "./ui.js";

function give(state, itemId, hooks) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  renderInventory(state, hooks.onExamine, itemId);
  sfx.pickup();
}

const FLAVOUR = {
  window: [
    "Rain has stopped. Below, the harbour lights smear gold across black water, and a cat is asleep on the sill, entirely unbothered by your predicament.",
    "The window is latched from inside and the drop is three storeys. The cat opens one eye, judges you, and goes back to sleep.",
    "Somewhere out there a ship's bell counts the hour. In here, nothing counts anything. The clock has stopped.",
  ],
  clock: [
    "The grandfather clock stopped at ten past four, pendulum still, weights run down. Someone left in a hurry — or meant to come back.",
    "Ten past four, forever. Inside the glass, dust. Whatever this room is hiding, it is not hiding in the clock.",
  ],
  desk: [
    "Charts of a coastline that does not quite match any atlas you know, a magnifier, an inkwell gone dry. The globe turns freely; the painted continents are wrong in interesting ways.",
    "You turn the globe. The cartographer has drawn an island where no island should be, and ringed it twice in red pencil.",
  ],
};

export function makeInteractions(state, hooks) {
  const flavourCount = {};

  function flavour(action) {
    const lines = FLAVOUR[action];
    const i = Math.min(flavourCount[action] ?? 0, lines.length - 1);
    flavourCount[action] = (flavourCount[action] ?? 0) + 1;
    sfx.tap();
    say(lines[i]);
  }

  const actions = {
    window: () => flavour("window"),
    clock: () => flavour("clock"),
    desk: () => flavour("desk"),

    lamp() {
      state.lampOn = !state.lampOn;
      sfx.lampSwitch();
      reflectRoom(state);
      say(state.lampOn
        ? "The lamp flares back up. Warm light, long shadows, and the room looks almost friendly."
        : "You turn the lamp down. Moonlight takes the room — blue, quiet, and the painting's stars seem brighter. The plaque still catches what light there is.");
    },

    painting() {
      sfx.tap();
      if (!state.drawerOpen) {
        say("A night harbour, beautifully painted: gold windows, a still moon, stars pricked like pin-holes. The brass plaque reads <strong>HARBOUR · 1893</strong>. It feels like it matters, though you could not say why yet.");
      } else if (!state.safeOpen) {
        say("The plaque again: <strong>HARBOUR · 1893</strong>. <em>The year she painted the harbour.</em> Four digits, written where everyone can see them — just as the note said.");
      } else {
        say("Harbour lights, 1893. The safe has given up its secret; the painting keeps its own counsel now.");
      }
    },

    shelf() {
      if (!state.bookSearched) {
        state.bookSearched = true;
        sfx.paper();
        give(state, "brass-key", hooks);
        say("Atlases, tide tables, a shelf of voyages. One red book stands proud of the rest — you pull it, and it is <strong>hollow</strong>. Inside, nested in cut pages: a <strong>brass key</strong>.");
      } else {
        sfx.paper();
        say("You run a finger along the spines again. The hollow book is empty now; the rest is voyages and tide tables, all present and correct.");
      }
    },

    drawer() {
      if (state.drawerOpen) {
        sfx.paper();
        say("The drawer stands open: a torn note and half a star chart, both already in your keeping. Nothing else but pencil shavings and a smell of cedar.");
        return;
      }
      if (!state.inventory.includes("brass-key")) {
        sfx.locked();
        say("The desk drawer is <strong>locked</strong> — a small, hand-filed keyhole. Whatever the cartographer valued most, it is in here.");
        return;
      }
      state.drawerOpen = true;
      sfx.unlock();
      reflectRoom(state);
      give(state, "torn-note", hooks);
      give(state, "chart-fragment", hooks);
      say("The brass key turns like it was oiled yesterday. <strong>First lock open.</strong> Inside: a <strong>torn note</strong> and half a <strong>star chart</strong>. Click them below to read closely.");
      hooks.onLockOpened();
    },

    safe() {
      if (state.safeOpen) {
        sfx.tap();
        say("The safe hangs open and empty. It kept the iron key safe for years; it can rest now.");
        return;
      }
      sfx.tap();
      state.keypadEntry = "";
      renderKeypad(state);
      showOverlay("overlay-keypad");
      say(state.drawerOpen
        ? "The wall safe: a keypad, a brass handle, and four empty digits. The note said the code is written where everyone can see it."
        : "A wall safe with a keypad. Four digits. You have no idea what they could be — yet. Something in this room must say.");
    },

    door() {
      if (state.doorOpen) return;
      sfx.tap();
      renderDials(state);
      document.getElementById("door-sub").textContent =
        state.inventory.includes("iron-key")
          ? "The iron key is heavy in your hand. Three brass dials wait above the keyhole."
          : "A heavy keyhole you have no key for, and three brass dials above it. Both must be satisfied.";
      document.getElementById("btn-door-key").disabled =
        !state.inventory.includes("iron-key");
      showOverlay("overlay-door");
      say("The study door. Solid oak, a serious keyhole, and <strong>three brass dials</strong> set into the lock plate — a lock that wants a key <em>and</em> an understanding.");
    },
  };

  return function interact(action) {
    if (state.doorOpen) return;
    if (!state.startedAt) state.startedAt = Date.now();
    state.moves += 1;
    actions[action]?.();
    hooks.onHud();
  };
}

// ---- keypad ----

export function pressKey(state, key, hooks) {
  if (key === "C") {
    state.keypadEntry = "";
    sfx.tap();
  } else if (key === "E") {
    trySafeCode(state, hooks);
    return;
  } else if (/^[0-9]$/.test(key) && state.keypadEntry.length < 4) {
    state.keypadEntry += key;
    sfx.beep(key);
    if (state.keypadEntry.length === 4) {
      renderKeypad(state);
      setTimeout(() => trySafeCode(state, hooks), 260);
      return;
    }
  }
  renderKeypad(state);
}

function trySafeCode(state, hooks) {
  if (state.keypadEntry.length < 4) {
    sfx.buzz();
    shakeKeypad();
    say("Four digits, the safe insists. It will not even pretend to listen to fewer.");
    return;
  }
  if (state.keypadEntry === SAFE_CODE) {
    state.safeOpen = true;
    state.keypadEntry = "";
    hideOverlays();
    reflectRoom(state);
    sfx.unlock();
    give(state, "iron-key", hooks);
    say("1893. The handle turns, the door swings, and inside lies a heavy <strong>iron key</strong>. <strong>Second lock open.</strong> One door to go.");
    hooks.onLockOpened();
  } else {
    sfx.buzz();
    shakeKeypad();
    state.keypadEntry = "";
    renderKeypad(state);
    say(state.drawerOpen
      ? "A flat buzz. Wrong year. The note was specific: <em>the year she painted the harbour</em> — and the painting is right there on the wall."
      : "A flat buzz. Guessing will not open this. Somewhere in the room the code is written down — find it first.");
  }
  hooks.onHud();
}

// ---- door dials ----

export function turnDial(state, index, delta) {
  state.dials[index] = (state.dials[index] + delta + 10) % 10;
  sfx.dial();
  renderDials(state, index);
}

export function tryDoorKey(state, hooks) {
  if (!state.inventory.includes("iron-key")) {
    sfx.locked();
    say("You have no key for this door yet. The safe, perhaps, is keeping one.");
    return;
  }
  const dialsRight = state.dials.every((d, i) => d === DIAL_CODE[i]);
  if (!dialsRight) {
    sfx.locked();
    say("The iron key slides in and turns a quarter — then stops, hard. The dials disagree. <em>The door remembers the sky:</em> three ringed stars, west to east, on the chart fragment.");
    return;
  }
  state.doorOpen = true;
  state.finishedAt = Date.now();
  hideOverlays();
  reflectRoom(state);
  sfx.creak();
  say("Key, dials, and a long-held breath — the bolt draws back. <strong>Third lock open.</strong>");
  hooks.onLockOpened();
  hooks.onWin();
}
