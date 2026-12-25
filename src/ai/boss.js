import { boxHits } from '../physics/physics.js';

// Boss « Le Chef » : il repère, prend son élan, charge. S'il s'écrase contre un mur il est sonné,
// et seulement alors (ou charmé par la danse) un coup porte. Trois coups le mettent hors jeu.
export function makeBoss(d) {
  return { x: d.x, y: d.y, px: d.x, w: 20, h: 32, a: d.a, b: d.b, dir: -1, state: 'idle', timer: 0, hp: 3, walk: 0, active: false };
}
export const vulnerable = (b) => b.state === 'dazed' || b.state === 'groove';
export function hitBoss(b) {
  if (!vulnerable(b)) return false;
  b.hp--;
  if (b.hp <= 0) b.state = 'down'; else { b.state = 'recoil'; b.timer = 0.9; }
  return true;
}
export function updateBoss(b, level, p, dt, ev) {
  b.px = b.x;
  if (b.state === 'down' || !b.active) return;
  const pc = p.x + p.w / 2, bc = b.x + b.w / 2, same = Math.abs(p.y + p.h - (b.y + b.h)) < 20;
  const blocked = (nx) => nx < b.a || nx + b.w > b.b || boxHits(level, nx, b.y, b.w, b.h);
  const touch = () => { if (!p.hidden && p.x + p.w > b.x + 2 && p.x < b.x + b.w - 2 && p.y + p.h > b.y + 4 && p.y < b.y + b.h) ev.hit = b; };
  if (b.state === 'idle') {
    b.dir = pc > bc ? 1 : -1;
    if (same && Math.abs(pc - bc) < 150 && !p.hidden) { b.state = 'windup'; b.timer = 0.6; ev.windup = true; }
    else if (Math.abs(pc - bc) > 24) { const nx = b.x + b.dir * 30 * dt; if (!blocked(nx)) { b.x = nx; b.walk += dt * 6; } }
    touch();
  } else if (b.state === 'windup') {
    b.timer -= dt; if (b.timer <= 0) { b.state = 'charge'; b.timer = 4; }
  } else if (b.state === 'charge') {
    const nx = b.x + b.dir * (130 + (3 - b.hp) * 25) * dt;
    if (blocked(nx)) { b.state = 'dazed'; b.timer = 2.6 * (level.ease || 1); ev.crash = true; }
    else { b.x = nx; b.walk += dt * 14; b.timer -= dt; if (b.timer <= 0) b.state = 'idle'; }
    if (b.state === 'charge') touch();
  } else { b.timer -= dt; if (b.timer <= 0) b.state = 'idle'; }   // dazed, groove, recoil
}
