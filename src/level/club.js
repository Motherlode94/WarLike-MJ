import { T, TILE } from '../core/config.js';

// Niveau 1 : Club Minuit. Trois zones séparées par un passage bas (glissade),
// une porte de service (interrupteur) doublée d'un conduit secret, puis un second passage bas.
export function buildClub() {
  const w = 100, h = 14, tiles = new Uint8Array(w * h);
  const set = (x, y, t) => { tiles[y * w + x] = t; };
  const rect = (x, y, cw, ch, t) => { for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) set(x + i, y + j, t); };
  rect(0, 0, w, 1, TILE.WALL); rect(0, 13, w, 1, TILE.WALL); rect(0, 0, 1, h, TILE.WALL); rect(w - 1, 0, 1, h, TILE.WALL);
  rect(24, 1, 3, 11, TILE.WALL);                       // passage bas n°1 (rangée 12 libre)
  rect(56, 1, 2, 12, TILE.WALL);                       // mur de service
  rect(56, 2, 2, 2, TILE.VENT);                        // conduit secret
  rect(56, 11, 2, 2, TILE.DOOR);                       // porte de service
  rect(93, 1, 2, 11, TILE.WALL);                       // passage bas n°2
  const plats = [[13, 10, 5], [30, 10, 6], [38, 7, 6], [46, 10, 6], [51, 7, 4], [53, 4, 3], [58, 4, 4], [60, 10, 5], [70, 10, 11], [82, 7, 6]];
  plats.forEach(([x, y, n]) => rect(x, y, n, 1, TILE.PLAT));
  [[21, 1], [42, 2], [77, 2]].forEach(([x, n]) => rect(x, 13 - n, 1, n, TILE.SPEAKER));
  const px = (c) => c * T + 8;
  return {
    name: 'Club Minuit', theme: 'club', w, h, tiles, plats, doorOpen: false, switchOn: false,
    spawn: { x: 3 * T, y: 13 * T - 28 },
    checkpoints: [28, 59].map((c) => ({ x: c * T, y: 13 * T - 28 })),
    hides: [8, 34, 50, 67, 88].map((c) => ({ x: px(c), y: 13 * T })),
    guards: [[12, 19, 12], [30, 40, 12], [44, 54, 12], [62, 75, 12], [79, 91, 12], [71, 79, 9]],
    cams: [[41, 8], [85, 8]].map(([x, y]) => ({ x: px(x), y: y * T + 3 })),
    tapes: [[15, 9], [40, 6], [48, 9], [52, 12], [62, 9], [73, 9], [85, 6], [90, 12]].map(([x, y]) => ({ x: px(x), y: y * T + 8, on: true })),
    gold: { x: px(60), y: 3 * T + 8, on: true },
    notes: [[18, 12], [33, 9], [64, 12], [84, 12]].map(([x, y]) => ({ x: px(x), y: y * T + 8, on: true })),
    sw: { x: px(53), y: 6 * T + 8 },
    movers: [], boss: null,
    exit: 97 * T,
  };
}
