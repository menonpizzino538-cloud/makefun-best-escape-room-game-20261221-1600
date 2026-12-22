// audio.js — every sound is synthesized with WebAudio; no audio files.
// Clicks and turns should have weight: short filtered noise for wood and
// paper, low thunks for locks, a bright chime for finding something.

let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function setSoundEnabled(on) {
  enabled = on;
  if (on) ensureContext();
}

export function soundEnabled() {
  return enabled;
}

function tone(freq, { type = "sine", dur = 0.15, gain = 0.12, slideTo = null, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac || !enabled) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ dur = 0.12, gain = 0.1, filterFreq = 900, type = "bandpass", delay = 0, q = 1.1 } = {}) {
  const ac = ensureContext();
  if (!ac || !enabled) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFreq;
  filter.Q.value = q;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  // a fingertip on wood or glass
  tap() {
    noise({ dur: 0.06, gain: 0.07, filterFreq: 1400 });
    tone(210, { type: "triangle", dur: 0.07, gain: 0.05 });
  },
  // paper handled
  paper() {
    noise({ dur: 0.22, gain: 0.06, filterFreq: 2600, q: 0.7 });
  },
  // something found: two soft notes
  pickup() {
    tone(784, { dur: 0.16, gain: 0.09 });
    tone(1175, { dur: 0.24, gain: 0.09, delay: 0.09 });
  },
  // a lock giving way
  unlock() {
    noise({ dur: 0.08, gain: 0.14, filterFreq: 700 });
    tone(146, { type: "square", dur: 0.12, gain: 0.06 });
    tone(523, { dur: 0.2, gain: 0.07, delay: 0.1 });
    tone(784, { dur: 0.3, gain: 0.07, delay: 0.18 });
  },
  // a lock refusing
  locked() {
    noise({ dur: 0.07, gain: 0.12, filterFreq: 480 });
    tone(110, { type: "square", dur: 0.1, gain: 0.05, delay: 0.05 });
    noise({ dur: 0.07, gain: 0.1, filterFreq: 480, delay: 0.13 });
  },
  // keypad keys
  beep(digit) {
    const base = 620 + (Number(digit) || 0) * 36;
    tone(base, { type: "sine", dur: 0.09, gain: 0.08 });
  },
  // wrong code
  buzz() {
    tone(148, { type: "sawtooth", dur: 0.32, gain: 0.07 });
    tone(139, { type: "sawtooth", dur: 0.32, gain: 0.07, delay: 0.02 });
  },
  // a brass dial clicking round
  dial() {
    noise({ dur: 0.045, gain: 0.11, filterFreq: 2100, q: 2.2 });
    tone(330, { type: "triangle", dur: 0.05, gain: 0.04 });
  },
  // the heavy door opening
  creak() {
    tone(196, { type: "sawtooth", dur: 0.9, gain: 0.045, slideTo: 98 });
    noise({ dur: 0.9, gain: 0.05, filterFreq: 420, q: 2.6 });
    tone(659, { dur: 0.5, gain: 0.06, delay: 0.55 });
    tone(880, { dur: 0.7, gain: 0.06, delay: 0.72 });
    tone(1318, { dur: 0.9, gain: 0.05, delay: 0.9 });
  },
  // lamp switch
  lampSwitch() {
    noise({ dur: 0.04, gain: 0.12, filterFreq: 3000, q: 2 });
    tone(440, { type: "triangle", dur: 0.05, gain: 0.04, delay: 0.03 });
  },
};
