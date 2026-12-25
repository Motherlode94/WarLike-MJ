import { T, TILE } from '../core/config.js';

// Niveau 8 : Grande Scène. Coulisses, puis la scène où attend Le Producteur, le boss final :
// s'abriter de ses disques derrière les caissons, puis le frapper quand il descend souffler.
export function buildFinale() {
  const w = 90, h = 14, tiles = new Uint8Array(w * h), floor = 13 * T;
  const rect = (x, y, cw, ch, t) => { for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) tiles[(y + j) * w + x + i] = t; };
  rect(0, 0, w, 1, TILE.WALL); rect(0, 13, w, 1, TILE.WALL); rect(0, 0, 1, h, TILE.WALL); rect(w - 1, 0, 1, h, TILE.WALL);
  rect(35, 1, 2, 11, TILE.WALL);                       // entrée de la salle (passage bas)
  const plats = [[6, 10, 3], [12, 7, 5], [20, 10, 4], [26, 4, 3], [46, 10, 3], [66, 10, 3]];
  plats.forEach(([x, y, n]) => rect(x, y, n, 1, TILE.PLAT));
  rect(50, 11, 1, 2, TILE.SPEAKER); rect(72, 11, 1, 2, TILE.SPEAKER);
  const px = (c) => c * T + 8;
  return {
    name: 'Grande Scène', theme: 'club', w, h, tiles, plats, doorOpen: false, switchOn: false,
    spawn: { x: 3 * T, y: floor - 28 },
    checkpoints: [{ x: 38 * T, y: floor - 28 }],
    hides: [[4, floor], [18, floor]].map(([c, y]) => ({ x: px(c), y })),
    shadows: [[54, 57, floor], [75, 78, floor]].map(([a, b, y]) => ({ x0: a * T, x1: (b + 1) * T, y })),
    guards: [[8, 16, 12], [21, 31, 12]],
    cams: [[14, 8]].map(([x, y]) => ({ x: px(x), y: y * T + 3 })),
    tapes: [[14, 6], [22, 9], [28, 12], [60, 12], [84, 12]].map(([x, y]) => ({ x: px(x), y: y * T + 8, on: true })),
    gold: { x: px(27), y: 3 * T + 8, on: true },
    notes: [[10, 12], [33, 12], [47, 9, 1], [67, 9, 1]].map(([x, y, r]) => ({ x: px(x), y: y * T + 8, on: true, respawn: !!r, t: 0 })),
    producer: { x: 70 * T, top: 3 * T, low: floor - 32, a: 39 * T, b: 88 * T, arena: 37 * T },
    boss: null,
    movers: [],
    exit: 86 * T,
  };
}
