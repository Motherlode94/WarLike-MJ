import { solidAt } from '../physics/physics.js';
import { T } from '../core/config.js';

// Boss final « Le Producteur » : perché sur une nacelle volante, il vise puis lance trois disques.
// Les disques s'arrêtent sur les décors : il faut s'abriter. Après trois lancers il descend souffler,
// et c'est le seul moment où un coup porte. Quatre coups le mettent hors jeu ; il accélère à chaque fois.
export function makeProducer(d) {
  return { x: d.x, px: d.x, y: d.top, top: d.top, low: d.low, a: d.a, b: d.b, w: 20, h: 32, state: 'idle', timer: 1.2, hp: 4, shots: 0,
    active: false, discs: [], t: 0, lx: d.x, ly: d.low };
}
export const tired = (b) => b.state === 'tired';
export function hitProducer(b) {
  if (!tired(b)) return false;
  b.hp--; if (b.hp <= 0) { b.state = 'down'; b.y = b.low; b.discs.length = 0; } else { b.state = 'recoil'; b.timer = 0.6; }
  return true;
}
export function updateProducer(b, level, p, dt, ev) {
  b.px = b.x;
  for (let i = b.discs.length - 1; i >= 0; i--) {
    const d = b.discs[i]; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt;
    if (d.life <= 0 || solidAt(level, Math.floor(d.x / T), Math.floor(d.y / T))) { b.discs.splice(i, 1); ev.clack = d; continue; }
    if (!p.hidden && d.x > p.x - 2 && d.x < p.x + p.w + 2 && d.y > p.y - 2 && d.y < p.y + p.h + 2) { b.discs.splice(i, 1); ev.hit = b; }
  }
  if (!b.active || b.state === 'down') return;
  const rage = 4 - b.hp;
  if (!p.hidden) { b.lx = p.x + p.w / 2; b.ly = p.y + p.h / 2; }       // caché, Dex n'est visé qu'à sa dernière position connue
  if (b.state === 'idle' || b.state === 'aim') { b.t += dt * (0.45 + 0.1 * rage); b.x = b.a + (b.b - b.w - b.a) * (1 - Math.cos(b.t)) / 2; }
  if (b.state === 'idle') { b.timer -= dt; if (b.timer <= 0) { b.state = 'aim'; b.timer = 0.7 - 0.08 * rage; ev.aim = true; } }
  else if (b.state === 'aim') {
    b.timer -= dt;
    if (b.timer <= 0) {
      const ox = b.x + b.w / 2, oy = b.y + 12, a = Math.atan2(b.ly - oy, b.lx - ox), v = 150 + 15 * rage;
      b.discs.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 4 }); b.shots++; ev.throw = true;
      if (b.shots >= 3) { b.shots = 0; b.state = 'descend'; } else { b.state = 'idle'; b.timer = 0.5; }
    }
  } else if (b.state === 'descend') {
    b.y = Math.min(b.low, b.y + 120 * dt);
    if (!p.hidden && p.x + p.w > b.x && p.x < b.x + b.w && p.y + p.h > b.y && p.y < b.y + b.h) ev.hit = b;
    if (b.y >= b.low) { b.state = 'tired'; b.timer = 3.2 * (level.ease || 1); ev.land = true; }
  } else if (b.state === 'tired') { b.timer -= dt; if (b.timer <= 0) b.state = 'ascend'; }
  else if (b.state === 'recoil') { b.timer -= dt; if (b.timer <= 0) b.state = 'ascend'; }
  else if (b.state === 'ascend') { b.y = Math.max(b.top, b.y - 120 * dt); if (b.y <= b.top) { b.state = 'idle'; b.timer = 0.6; } }
}
