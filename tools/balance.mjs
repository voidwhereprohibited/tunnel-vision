// Plays thousands of rounds between simulated people to check neither role is unfair.
import { createRound, step, RULES, TICK } from '../src/core.js';
let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const gauss = (m, d) => m + d * Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.283 * rnd());
export function play(holdMean, trigger, react = 0.29, rules = RULES) {
  const s = createRound(rules);
  let down = false, left = 0.4, reaction = 0, trig = gauss(trigger, 0.25), wasDash = false;
  while (!s.winner) {
    if (s.dash && !wasDash) reaction = Math.max(0.17, gauss(react, 0.05));
    if (!s.dash && wasDash) trig = gauss(trigger, 0.25);
    wasDash = !!s.dash;
    left -= TICK;
    if (s.dash && down && s.dash.t - s.dash.seen > reaction) { down = false; left = 0.45; }
    else if (left <= 0) { down = !down; left = Math.max(0.12, down ? gauss(holdMean, holdMean * 0.3) : gauss(0.28, 0.08)); }
    step(s, { hold: down, strike: down && s.hold > Math.max(0.15, trig) });
  }
  return s;
}
const holds = [0.7, 1, 1.3, 1.6, 2, 2.6, 4], trigs = [0.4, 0.8, 1.2, 1.6, 2];
for (const react of [0.24, 0.29, 0.36]) {
  console.log(`\nWorker win % (reaction ${react * 1000} ms). Rows: usual hold. Columns: hunter strikes at`, trigs.join(' / '));
  for (const h of holds) console.log(String(h).padEnd(4), trigs.map((t) => {
    let w = 0; for (let i = 0; i < 600; i++) w += play(h, t, react).winner === 'worker';
    return String(Math.round(w / 6)).padStart(4);
  }).join(' '));
}
