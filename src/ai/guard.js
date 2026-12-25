import { T } from '../core/config.js';
import { boxHits, castRay, solidAt } from '../physics/physics.js';

export const VISION = { half: 0.36, range: 88 };

export function makeGuard([a, b, row], i) {
  const x = (a + b) / 2 * T;
  return { x, y: (row + 1) * T - 28, px: x, w: 12, h: 28, a: a * T, b: b * T, home: x, dir: i % 2 ? -1 : 1,
    state: 'patrol', aw: 0, timer: 0, tx: 0, lost: 0, sees: false, walk: 0 };
}
export function eyeOf(g) {
  return { x: g.x + 6 + g.dir * 4, y: g.y + 7, ang: g.dir > 0 ? 0.05 : Math.PI - 0.05 };
}
// Vrai si la cible est dans le cône (demi-angle half, portée range) et qu'aucun mur ne coupe la ligne de vue.
export function canSee(level, ox, oy, ang, half, range, t) {
  if (t.hidden) return false;
  for (const ty of [t.y + 4, t.y + t.h / 2, t.y + t.h - 3]) {
    const dx = t.x + t.w / 2 - ox, dy = ty - oy, d = Math.hypot(dx, dy);
    if (d > range) continue;
    const a = Math.atan2(dy, dx);
    let da = a - ang; da = Math.atan2(Math.sin(da), Math.cos(da));
    if (Math.abs(da) <= half && castRay(level, ox, oy, a, d) >= d - 1) return true;
  }
  return false;
}
function walk(g, level, speed, dt) {
  const nx = g.x + g.dir * speed * dt;
  const footX = g.dir > 0 ? nx + g.w : nx - 1;
  const hasFloor = solidAt(level, Math.floor(footX / T), Math.floor((g.y + g.h + 1) / T));
  if (!hasFloor || boxHits(level, nx, g.y, g.w, g.h)) return false;
  g.x = nx; g.walk += dt * speed * 0.2; return true;
}
// Un bruit en (x, y) attire les gardes disponibles dans le rayon r ; renvoie leur nombre.
export function distract(guards, x, y, r) {
  let n = 0;
  for (const g of guards) {
    if (g.state === 'stun' || g.state === 'groove' || g.state === 'alert') continue;
    if (Math.hypot(g.x + g.w / 2 - x, g.y + g.h - y) > r) continue;
    g.state = 'investigate'; g.tx = x; g.timer = 0; g.aw = Math.max(g.aw, 0.3); n++;
  }
  return n;
}
// États : patrol, suspect, investigate, alert, stun, groove. ev.alarm / ev.hit sont levés pour le jeu.
export function updateGuard(g, level, p, dt, ev) {
  g.px = g.x;
  if (g.state === 'stun' || g.state === 'groove') {
    g.sees = false; g.timer -= dt;
    if (g.timer <= 0) { g.state = 'patrol'; g.aw = 0; }
    return;
  }
  const e = eyeOf(g);
  g.sees = canSee(level, e.x, e.y, e.ang, VISION.half, VISION.range, p);
  const pc = p.x + p.w / 2, gc = g.x + g.w / 2;
  if (g.sees) { g.aw = Math.min(1, g.aw + (Math.abs(pc - gc) < 40 ? 2.2 : 1) * (level.aware || 1) * dt); g.tx = pc; g.lost = 0; }
  else if (p.noise > 0 && !p.hidden && g.state !== 'alert' && Math.hypot(pc - gc, p.y + p.h - g.y - g.h) < p.noise) {
    // Ouïe : un bruit proche éveille le soupçon sans jamais suffire à déclencher l'alerte.
    g.tx = pc; g.heard = true;
    if (p.noise >= 90) { g.aw = Math.max(g.aw, 0.5); g.state = 'investigate'; g.timer = 0; }
    else g.aw = Math.min(0.9, g.aw + 1.5 * dt);
  } else if (g.state !== 'alert') g.aw = Math.max(0, g.aw - 0.3 * dt);
  if (g.aw >= 1 && g.state !== 'alert') { g.state = 'alert'; ev.alarm = true; }

  if (g.state === 'patrol') {
    if (g.aw > 0.15) { g.state = 'suspect'; g.timer = 0; return; }
    if (g.timer > 0) { g.timer -= dt; if (g.timer <= 0) g.dir *= -1; return; }
    if (g.x < g.a) g.dir = 1; else if (g.x > g.b) g.dir = -1;
    const ok = walk(g, level, 30, dt);
    if (!ok || (g.dir > 0 && g.x >= g.b) || (g.dir < 0 && g.x <= g.a)) g.timer = 0.8;
  } else if (g.state === 'suspect') {
    if (g.aw <= 0) { g.state = 'patrol'; return; }
    if (!g.sees) { g.timer += dt; if (g.timer > 0.7 && g.aw > 0.4) { g.state = 'investigate'; g.timer = 0; } }
    else g.timer = 0;
  } else if (g.state === 'investigate') {
    if (g.timer > 0) { g.timer -= dt; if (g.timer <= 0) { g.state = 'patrol'; g.aw = Math.min(g.aw, 0.1); } return; }
    g.dir = g.tx > gc ? 1 : -1;
    if (Math.abs(g.tx - gc) < 6 || !walk(g, level, 46, dt)) g.timer = 1.6;
  } else if (g.state === 'alert') {
    if (!g.sees) { g.lost += dt; if (g.lost > 2.5) { g.state = 'investigate'; g.timer = 0; g.aw = 0.5; return; } }
    const target = g.sees ? pc : g.tx;
    if (Math.abs(target - gc) > 4) { g.dir = target > gc ? 1 : -1; walk(g, level, 72, dt); }
    if (!p.hidden && Math.abs(pc - gc) < 11 && p.y + p.h > g.y && p.y < g.y + g.h) ev.hit = g;
  }
}
