import { T, TILE } from '../core/config.js';

// Niveau 5 : Studio 9. Plateau de tournage : tapis roulants qui poussent Dex, projecteurs mobiles,
// décor à deux étages avec échelles, porte commandée depuis une nacelle, conduit secret dans le mur.
export function buildStudio() {
  const w = 104, h = 14, tiles = new Uint8Array(w * h), floor = 13 * T, upper = 7 * T;
  const rect = (x, y, cw, ch, t) => { for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) tiles[(y + j) * w + x + i] = t; };
  rect(0, 0, w, 1, TILE.WALL); rect(0, 13, w, 1, TILE.WALL); rect(0, 0, 1, h, TILE.WALL); rect(w - 1, 0, 1, h, TILE.WALL);
  rect(31, 1, 2, 11, TILE.WALL);                       // passage bas
  rect(65, 1, 2, 12, TILE.WALL); rect(65, 11, 2, 2, TILE.DOOR); rect(65, 5, 2, 2, TILE.VENT);   // porte et conduit secret
  const plats = [[6, 10, 3], [12, 7, 4], [20, 10, 4], [38, 7, 23], [62, 7, 3], [57, 4, 3], [67, 7, 3], [76, 10, 4], [90, 10, 4]];
  plats.forEach(([x, y, n]) => rect(x, y, n, 1, TILE.PLAT));
  const px = (c) => c * T + 8;
  return {
    name: 'Studio 9', theme: 'studio', w, h, tiles, plats, doorOpen: false, switchOn: false,
    spawn: { x: 3 * T, y: floor - 28 },
    checkpoints: [{ x: 34 * T, y: floor - 28 }, { x: 68 * T, y: floor - 28 }],
    hides: [[4, floor], [35, floor], [92, floor]].map(([c, y]) => ({ x: px(c), y })),
    shadows: [[22, 26, floor], [94, 98, floor]].map(([a, b, y]) => ({ x0: a * T, x1: (b + 1) * T, y })),
    ladders: [37, 61].map((c) => ({ x: px(c), y0: upper, y1: floor })),
    belts: [[8, 18, floor, -50], [42, 56, upper, 70], [72, 84, floor, 60]].map(([a, b, y, speed]) => ({ x0: a * T, x1: (b + 1) * T, y, speed })),
    guards: [[20, 28, 12], [40, 58, 6], [47, 53, 12], [88, 98, 12]],
    cams: [
      { x: px(10), y: 5 * T + 3, ax: px(10), bx: px(24), speed: 0.5 },
      { x: px(44), y: 1 * T + 3, ax: px(44), bx: px(56), speed: 0.45 },
      { x: px(91), y: 11 * T + 3 },
    ],
    lasers: [[45, 8, 12, 0], [55, 8, 12, 1.5], [86, 9, 12, 0.7]].map(([c, r0, r1, ph]) => ({ x: px(c), y0: r0 * T, y1: (r1 + 1) * T, ph, cool: 0 })),
    tapes: [[13, 6], [27, 12], [50, 12], [49, 6], [59, 3], [78, 9], [95, 12]].map(([x, y]) => ({ x: px(x), y: y * T + 8, on: true })),
    gold: { x: px(68), y: 6 * T + 8, on: true },
    notes: [[16, 12], [36, 12], [52, 6], [74, 12], [80, 12]].map(([x, y]) => ({ x: px(x), y: y * T + 8, on: true })),
    sw: { x: px(57), y: 3 * T + 8 },
    movers: [], boss: null,
    exit: 101 * T,
  };
}
