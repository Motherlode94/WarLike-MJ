import { T, TILE } from '../core/config.js';

// Niveau 3 : Métro Ligne Nuit. Quai surveillé par un drone, wagonnets mobiles, faisceaux laser
// intermittents, porte de service commandée depuis une passerelle haute, bande d'or perchée à l'écart.
export function buildMetro() {
  const w = 104, h = 14, tiles = new Uint8Array(w * h), floor = 13 * T;
  const rect = (x, y, cw, ch, t) => { for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) tiles[(y + j) * w + x + i] = t; };
  rect(0, 0, w, 1, TILE.WALL); rect(0, 13, w, 1, TILE.WALL); rect(0, 0, 1, h, TILE.WALL); rect(w - 1, 0, 1, h, TILE.WALL);
  rect(31, 1, 2, 11, TILE.WALL);                       // passage bas
  rect(65, 1, 2, 12, TILE.WALL); rect(65, 11, 2, 2, TILE.DOOR);   // porte de service
  const plats = [[3, 4, 3], [10, 10, 5], [18, 7, 5], [52, 4, 9], [72, 10, 4], [80, 7, 4], [88, 10, 4]];
  plats.forEach(([x, y, n]) => rect(x, y, n, 1, TILE.PLAT));
  const px = (c) => c * T + 8;
  const mover = (m) => ({ ...m, x: m.ax, y: m.ay, px: m.ax, py: m.ay, dx: 0, dy: 0, t: 0 });
  return {
    name: 'Métro Ligne Nuit', theme: 'metro', w, h, tiles, plats, doorOpen: false, switchOn: false,
    spawn: { x: 3 * T, y: floor - 28 },
    checkpoints: [{ x: 34 * T, y: floor - 28 }, { x: 68 * T, y: floor - 28 }],
    hides: [5, 24, 44, 76, 92].map((c) => ({ x: px(c), y: floor })),
    guards: [[8, 22, 12], [35, 47, 12], [52, 63, 12], [70, 82, 12], [86, 98, 12]],
    cams: [
      { x: px(12), y: 3 * T + 3, ax: px(12), bx: px(24), speed: 0.5 },       // drones : caméras qui se déplacent
      { x: px(74), y: 6 * T + 3, ax: px(74), bx: px(90), speed: 0.4 },
    ],
    lasers: [[27, 9, 12, 0], [49, 9, 12, 1.2], [57, 1, 3, 0.6], [84, 9, 12, 2]].map(([c, r0, r1, ph]) => ({ x: px(c), y0: r0 * T, y1: (r1 + 1) * T, ph, cool: 0 })),
    tapes: [[12, 9], [20, 6], [40, 9], [55, 3], [60, 12], [81, 6], [96, 12]].map(([x, y]) => ({ x: px(x), y: y * T + 8, on: true })),
    gold: { x: px(4), y: 3 * T + 8, on: true },
    notes: [[15, 12], [38, 12], [62, 3], [78, 12], [94, 12]].map(([x, y]) => ({ x: px(x), y: y * T + 8, on: true })),
    sw: { x: px(59), y: 3 * T + 8 },
    movers: [
      mover({ ax: 36 * T, ay: 10 * T, bx: 43 * T, by: 10 * T, w: 32, speed: 0.9 }),     // wagonnet
      mover({ ax: 50 * T, ay: 12 * T, bx: 50 * T, by: 4 * T, w: 32, speed: 0.8 }),      // élévateur
    ],
    boss: null,
    exit: 101 * T,
  };
}
// Un faisceau est allumé 1,8 s sur 3.
export const laserOn = (l, time) => ((time + l.ph) % 3) < 1.8;
export const laserHits = (l, time, b) => laserOn(l, time) && b.x < l.x + 1 && b.x + b.w > l.x - 1 && b.y < l.y1 && b.y + b.h > l.y0;
