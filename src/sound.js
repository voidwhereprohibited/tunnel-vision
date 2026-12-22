// All sound is made here, live. No audio files.
let ac, hum, humGain, muted = false;

export function wake() {
  if (ac) return ac.state === 'suspended' && ac.resume();
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  ac = new Ctx();
  hum = ac.createOscillator();
  humGain = ac.createGain();
  hum.type = 'triangle';
  humGain.gain.value = 0;
  hum.connect(humGain).connect(ac.destination);
  hum.start();
}

export const toggleMute = () => { muted = !muted; if (muted) drone(0); return muted; };

/** The hum of work: rises with progress. level 0 is silent. */
export function drone(level, progress = 0) {
  if (!ac) return;
  humGain.gain.setTargetAtTime(muted ? 0 : level * 0.1, ac.currentTime, 0.03);
  hum.frequency.setTargetAtTime(90 + progress * 130, ac.currentTime, 0.05);
}

function note(type, from, to, length, volume, delay = 0) {
  if (!ac || muted) return;
  const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + length);
  v.gain.setValueAtTime(volume, t);
  v.gain.exponentialRampToValueAtTime(0.001, t + length);
  o.connect(v).connect(ac.destination);
  o.start(t);
  o.stop(t + length);
}

export const cue = {
  count: () => note('square', 330, 320, 0.08, 0.07),
  go: () => note('square', 660, 650, 0.2, 0.07),
  visible: () => note('sawtooth', 900, 1400, 0.12, 0.13),
  spotted: () => { note('square', 520, 780, 0.09, 0.09); note('square', 780, 1040, 0.12, 0.09, 0.08); },
  baited: () => note('sawtooth', 220, 110, 0.25, 0.12),
  caught: () => { note('sawtooth', 200, 38, 0.6, 0.3); note('square', 90, 30, 0.5, 0.2); },
  finished: () => [440, 554, 659, 880].forEach((f, i) => note('square', f, f, 0.16, 0.08, i * 0.09)),
  tick: () => note('square', 500, 480, 0.03, 0.05),
  lock: () => note('square', 700, 900, 0.09, 0.07),
};
