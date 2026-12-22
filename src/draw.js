// The arena. One picture serves both roles: a pool of lamplight that shrinks
// as the worker holds. Its edge sits exactly where a rush becomes visible, so
// what you see is what the rules in core.js use.
import { RULES, seenAt } from './core.js';

const C = { cream: '#f4ead0', shade: '#e2d5b4', ink: '#12141c', night: '#1b1e2a', line: '#2b3040', red: '#f2412a', blue: '#1f5fe0' };
const TAU = Math.PI * 2;

export function makeView(canvas) {
  const g = canvas.getContext('2d');
  let w = 0, h = 0, light = 1.1, shake = 0;
  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = canvas.width = Math.round(innerWidth * d);
    h = canvas.height = Math.round(innerHeight * d);
  };
  addEventListener('resize', fit);
  fit();

  const ring = (r, width, colour, from = 0, to = 1) => {
    g.beginPath();
    g.arc(0, 0, r, from * TAU - TAU / 4, to * TAU - TAU / 4);
    g.lineWidth = width;
    g.strokeStyle = colour;
    g.stroke();
  };

  return {
    hit() { shake = 1; },
    draw(s, { angle = 0, me = 'worker', dt = 0, still = false, side = 0 }) {
      const R = Math.min(w, h) * 0.41;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = C.ink;
      g.fillRect(0, 0, w, h);
      shake = Math.max(0, shake - dt * 3);
      const j = still ? 0 : shake * R * 0.05;
      g.translate(w / 2 + side * w + Math.sin(shake * 40) * j, h / 2 + Math.cos(shake * 33) * j);

      const seen = s.dash ? s.dash.seen : seenAt(s.hold);
      const target = s.holding || s.dash ? 1 - seen / RULES.dash : 1.1;
      // Closing in is exact. Opening up gets a short sweep.
      light = target < light ? target : Math.min(target, light + dt * 7);

      g.beginPath(); g.arc(0, 0, R * 1.1, 0, TAU); g.fillStyle = C.night; g.fill();
      for (const k of [0.4, 0.7, 1]) ring(R * k, R * 0.006, C.line);

      g.save();
      g.beginPath(); g.arc(0, 0, R * light, 0, TAU); g.clip();
      g.fillStyle = C.cream; g.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4);
      for (const k of [0.4, 0.7, 1]) ring(R * k, R * 0.012, C.shade);
      g.restore();

      // Time left runs round the rim.
      ring(R * 1.15, R * 0.018, C.line);
      ring(R * 1.15, R * 0.018, C.cream, 0, Math.max(0.0001, 1 - s.t / RULES.clock));

      // The core: blue is work done.
      ring(R * 0.2, R * 0.075, '#c9bc99');
      ring(R * 0.2, R * 0.075, C.blue, 0, Math.max(0.0001, s.work / RULES.work));
      g.fillStyle = C.ink;
      g.beginPath(); g.arc(0, 0, R * (s.holding ? 0.1 : 0.125), 0, TAU); g.fill();
      // Head up: two eyes. Head down: none.
      if (!s.holding) {
        g.fillStyle = C.cream;
        for (const x of [-0.045, 0.045]) { g.beginPath(); g.arc(R * x, -R * 0.02, R * 0.022, 0, TAU); g.fill(); }
      }

      const p = s.dash ? s.dash.t / RULES.dash : 0;
      const dist = 1 - p;
      const visible = s.dash && s.dash.t >= s.dash.seen;
      if (visible || me === 'hunter' || s.reason === 'caught') hunter(R, angle, s.reason === 'caught' ? 0.17 : dist, !!s.dash);

      // Rushes left.
      for (let i = 0; i < RULES.strikes; i++) {
        g.save();
        g.translate(R * (i - (RULES.strikes - 1) / 2) * 0.13, R * 1.15);
        g.beginPath(); g.moveTo(0, -R * 0.045); g.lineTo(R * 0.045, R * 0.035); g.lineTo(-R * 0.045, R * 0.035); g.closePath();
        g.lineWidth = R * 0.03; g.strokeStyle = C.ink; g.stroke();
        g.fillStyle = i < s.strikes ? C.red : C.line; g.fill();
        g.restore();
      }
    },
  };

  function hunter(R, angle, dist, moving) {
    g.save();
    g.rotate(angle);
    g.translate(R * dist, 0);
    if (moving) {
      g.fillStyle = 'rgba(242,65,42,.28)';
      g.beginPath(); g.moveTo(0, -R * 0.075); g.lineTo(R * 0.42 * (1 - dist + 0.3), 0); g.lineTo(0, R * 0.075); g.fill();
    }
    g.fillStyle = C.red;
    g.beginPath(); g.moveTo(-R * 0.12, 0); g.lineTo(R * 0.07, -R * 0.095); g.lineTo(R * 0.03, 0); g.lineTo(R * 0.07, R * 0.095); g.closePath(); g.fill();
    g.restore();
  }
}
