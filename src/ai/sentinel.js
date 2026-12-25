import { canSee } from './guard.js';

// La Sentinelle : un œil qui balaie la salle. Elle ne se frappe pas. Rester dans son faisceau remplit sa jauge,
// puis elle foudroie Dex. Chaque console activée l'accélère ; la troisième la met hors service.
export const SENTINEL = { half: 0.34, range: 175 };
export function makeSentinel(d) { return { ...d, x: d.ax, px: d.ax, ang: Math.PI / 2, aw: 0, sees: false, active: false, down: false, t: 0 }; }
export function updateSentinel(s, level, p, consolesOn, dt, ev) {
  s.px = s.x;
  if (s.down || !s.active) { s.sees = false; return; }
  s.t += dt * (0.5 + 0.15 * consolesOn);
  s.x = s.ax + (s.bx - s.ax) * (1 - Math.cos(s.t)) / 2;
  s.ang = Math.PI / 2 + Math.sin(s.t * 2.3) * 0.5;
  s.sees = canSee(level, s.x, s.y, s.ang, SENTINEL.half, SENTINEL.range, p);
  s.aw = s.sees ? s.aw + 1.3 * (level.aware || 1) * dt : Math.max(0, s.aw - 0.6 * dt);
  if (s.aw >= 1) { s.aw = 0; ev.zap = true; }
}
