// state.js — what the room holds: items, locks, progress, and the hint ladder.
// The chain: hollow book -> brass key -> desk drawer -> two clues ->
// keypad safe -> iron key -> door dials -> out.

export const SAFE_CODE = "1893"; // the year on the painting's plaque
export const DIAL_CODE = [7, 2, 9]; // the three bright stars, west to east

export const ITEMS = {
  "brass-key": {
    name: "Brass key",
    blurb:
      "Small, warm from the hollow book, its teeth filed by hand. " +
      "Somewhere in this room is a lock that has been waiting for it.",
    icon: `<svg viewBox="0 0 48 36" aria-hidden="true">
      <circle cx="13" cy="18" r="8" fill="none" stroke="#e8c268" stroke-width="4"/>
      <path d="M20 18 H42 M36 18 V26 M42 18 V29" stroke="#e8c268" stroke-width="4" stroke-linecap="round" fill="none"/>
    </svg>`,
    art: `<svg viewBox="0 0 210 140" aria-hidden="true">
      <circle cx="58" cy="70" r="30" fill="none" stroke="#e8c268" stroke-width="11"/>
      <path d="M84 70 H182 M156 70 V96 M182 70 V104" stroke="#e8c268" stroke-width="11" stroke-linecap="round" fill="none"/>
      <circle cx="58" cy="70" r="12" fill="none" stroke="#b98a34" stroke-width="4"/>
    </svg>`,
  },
  "torn-note": {
    name: "Torn note",
    blurb:
      "A page torn from a logbook, the ink gone brown. One line, underlined twice:",
    clue: "“The safe keeps the year she painted the harbour. It is written where everyone can see it.”",
    icon: `<svg viewBox="0 0 48 36" aria-hidden="true">
      <path d="M12 4 H34 L38 10 V32 H12 Z" fill="#e8ddc2"/>
      <path d="M17 13 H33 M17 19 H33 M17 25 H27" stroke="#8a7a52" stroke-width="2.4"/>
    </svg>`,
    art: `<svg viewBox="0 0 210 140" aria-hidden="true">
      <path d="M45 12 H150 L168 34 V128 H45 Z" fill="#e8ddc2"/>
      <path d="M150 12 V34 H168" fill="#cbbd97"/>
      <path d="M62 48 H150 M62 68 H150 M62 88 H128 M62 108 H142" stroke="#8a7a52" stroke-width="4"/>
    </svg>`,
  },
  "chart-fragment": {
    name: "Chart fragment",
    blurb:
      "Half a star chart, pricked with pin-holes where the bright stars sit. " +
      "Three of them are ringed in red pencil, west to east, and numbered by hand:",
    clue: "7 — 2 — 9.  Underneath, in the same hand: “the door remembers the sky.”",
    icon: `<svg viewBox="0 0 48 36" aria-hidden="true">
      <rect x="6" y="5" width="36" height="26" rx="3" fill="#16294f"/>
      <circle cx="15" cy="14" r="2.6" fill="#ffd98a"/><circle cx="26" cy="22" r="2.6" fill="#ffd98a"/>
      <circle cx="37" cy="12" r="2.6" fill="#ffd98a"/>
      <path d="M15 14 L26 22 L37 12" stroke="#e8c268" stroke-width="1.4" stroke-dasharray="3 2" fill="none"/>
    </svg>`,
    art: `<svg viewBox="0 0 210 140" aria-hidden="true">
      <rect x="18" y="12" width="174" height="116" rx="6" fill="#16294f"/>
      <g fill="#ffffff" opacity="0.75">
        <circle cx="48" cy="40" r="2"/><circle cx="92" cy="28" r="1.8"/><circle cx="150" cy="44" r="2"/>
        <circle cx="66" cy="96" r="1.8"/><circle cx="120" cy="104" r="2"/><circle cx="176" cy="92" r="1.8"/>
      </g>
      <path d="M52 84 L105 52 L162 78" stroke="#e8c268" stroke-width="2" stroke-dasharray="5 4" fill="none"/>
      <g fill="none" stroke="#c0392b" stroke-width="2.6">
        <circle cx="52" cy="84" r="13"/><circle cx="105" cy="52" r="13"/><circle cx="162" cy="78" r="13"/>
      </g>
      <g fill="#ffd98a"><circle cx="52" cy="84" r="4"/><circle cx="105" cy="52" r="4"/><circle cx="162" cy="78" r="4"/></g>
      <g font-family="Georgia, serif" font-size="19" fill="#ffd98a" text-anchor="middle">
        <text x="52" y="118">7</text><text x="105" y="38">2</text><text x="162" y="112">9</text>
      </g>
    </svg>`,
  },
  "iron-key": {
    name: "Iron key",
    blurb:
      "Heavy, cold, and far too big for any drawer. This is the study door's own key — " +
      "though the three brass dials above the keyhole suggest the key alone will not be enough.",
    icon: `<svg viewBox="0 0 48 36" aria-hidden="true">
      <circle cx="12" cy="18" r="7.5" fill="none" stroke="#9fb4c4" stroke-width="4.5"/>
      <path d="M19 18 H43 M35 18 V27 M43 18 V30" stroke="#9fb4c4" stroke-width="4.5" stroke-linecap="round" fill="none"/>
    </svg>`,
    art: `<svg viewBox="0 0 210 140" aria-hidden="true">
      <circle cx="54" cy="70" r="28" fill="none" stroke="#9fb4c4" stroke-width="12"/>
      <path d="M78 70 H186 M152 70 V100 M186 70 V108" stroke="#9fb4c4" stroke-width="12" stroke-linecap="round" fill="none"/>
    </svg>`,
  },
};

export function freshState() {
  return {
    startedAt: null, // set on first interaction
    finishedAt: null,
    moves: 0,
    hintsUsed: 0,
    inventory: [], // item ids, in found order
    bookSearched: false,
    drawerOpen: false,
    safeOpen: false,
    doorOpen: false,
    lampOn: true,
    dials: [0, 0, 0],
    keypadEntry: "",
  };
}

export function locksOpened(state) {
  return (state.drawerOpen ? 1 : 0) + (state.safeOpen ? 1 : 0) + (state.doorOpen ? 1 : 0);
}

// One hint at a time, always about the next lock in the chain.
export function nextHint(state) {
  if (!state.bookSearched) {
    return "Cartographers hide things in books. One book on the shelf sits a little proud of its neighbours — try the bookshelf.";
  }
  if (!state.drawerOpen) {
    return "The brass key is small and hand-filed. The desk drawer's keyhole is exactly its size.";
  }
  if (!state.safeOpen) {
    return "Read the torn note again, then look at the painting — really look, plaque and all. The safe wants four digits.";
  }
  if (!state.doorOpen) {
    return "The iron key fits the door, but the dials must agree first. The chart fragment rings three stars, west to east.";
  }
  return "You are already out. The harbour air suits you.";
}
