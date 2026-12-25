import { T, TILE } from '../core/config.js';

// Niveau 7 : Toits de Minuit. Six immeubles séparés par le vide : tomber coûte un point de santé
// et ramène au dernier appui. Nacelles mobiles, drone, lasers, dalles électrifiées.
export function buildRoofs() {
  const w = 110, h = 14, tiles = new Uint8Array(w * h);
  const rect = (x, y, cw, ch, t) => { for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) tiles[(y + j) * w + x + i] = t; };
  rect(0, 0, 1, h, TILE.WALL); rect(w - 1, 0, 1, h, TILE.WALL);
  const roofs = [[1, 14, 10], [18, 30, 10], [37, 50, 7], [56, 70, 9], [79, 92, 9], [97, 108, 10]];   // [première colonne, dernière, rangée du toit]
  roofs.forEach(([a, b, r]) => rect(a, r, b - a + 1, h - r, TILE.WALL));
  rect(52, 10, 2, 1, TILE.PLAT);                         // corniche cachée dans le vide
  const px = (c) => c * T + 8;
  const mover = (m) => ({ ...m, x: m.ax, y: m.ay, px: m.ax, py: m.ay, dx: 0, dy: 0, t: 0 });
  return {
    name: 'Toits de Minuit', theme: 'street', w, h, tiles, plats: [], roofs, pits: true, doorOpen: false, switchOn: false,
    spawn: { x: 3 * T, y: 10 * T - 28 },
    checkpoints: [{ x: 57 * T, y: 9 * T - 28 }, { x: 80 * T, y: 9 * T - 28 }],
    hides: [[19, 10 * T], [80, 9 * T]].map(([c, y]) => ({ x: px(c), y })),
    shadows: [[42, 45, 7 * T]].map(([a, b, y]) => ({ x0: a * T, x1: (b + 1) * T, y })),
    zaps: [[85, 87, 0.5]].map(([a, b, ph]) => ({ x0: a * T, x1: (b + 1) * T, y: 9 * T, ph })),
    guards: [[20, 28, 9], [39, 48, 6], [64, 69, 8], [81, 84, 8], [88, 91, 8]],
    cams: [{ x: px(38), y: 1 * T + 3, ax: px(38), bx: px(49), speed: 0.5 }],
    lasers: [[62, 5, 8, 0]].map(([c, r0, r1, ph]) => ({ x: px(c), y0: r0 * T, y1: (r1 + 1) * T, ph, cool: 0 })),
    tapes: [[24, 9], [46, 6], [59, 8], [68, 8], [86, 8], [100, 9]].map(([x, y]) => ({ x: px(x), y: y * T + 8, on: true })),
    gold: { x: 53 * T, y: 9 * T + 8, on: true },
    notes: [[8, 9], [27, 9], [66, 8], [90, 8]].map(([x, y]) => ({ x: px(x), y: y * T + 8, on: true })),
    movers: [
      mover({ ax: 31 * T, ay: 10 * T, bx: 35 * T, by: 10 * T, w: 32, speed: 0.9 }),
      mover({ ax: 71 * T, ay: 9 * T, bx: 77 * T, by: 9 * T, w: 32, speed: 0.8 }),
    ],
    boss: null,
    exit: 105 * T, exitY: 10 * T,
  };
}
