import { T, TILE } from '../core/config.js';

// Niveau 2 : Rue des Néons. Rue, monte-charge, deux toits séparés par une ruelle (plateforme mobile),
// retour dans la rue puis arène du boss derrière un passage bas.
export function buildStreet() {
  const w = 110, h = 14, tiles = new Uint8Array(w * h), floor = 13 * T;
  const rect = (x, y, cw, ch, t) => { for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) tiles[(y + j) * w + x + i] = t; };
  rect(0, 13, w, 1, TILE.WALL); rect(0, 0, 1, h, TILE.WALL); rect(w - 1, 0, 1, h, TILE.WALL);
  rect(30, 5, 15, 8, TILE.WALL);                       // immeuble 1
  rect(50, 5, 17, 8, TILE.WALL);                       // immeuble 2
  rect(78, 0, 2, 12, TILE.WALL);                       // entrée de l'arène (rangée 12 libre)
  const plats = [[8, 10, 4], [14, 7, 4], [20, 10, 4], [45, 10, 2], [48, 7, 2], [86, 10, 3], [98, 10, 3]];
  plats.forEach(([x, y, n]) => rect(x, y, n, 1, TILE.PLAT));
  rect(43, 4, 1, 1, TILE.SPEAKER); rect(58, 4, 1, 1, TILE.SPEAKER);
  const px = (c) => c * T + 8;
  return {
    name: 'Rue des Néons', theme: 'street', w, h, tiles, plats, doorOpen: false, switchOn: false,
    spawn: { x: 3 * T, y: floor - 28 },
    checkpoints: [{ x: 31 * T, y: 5 * T - 28 }, { x: 68 * T, y: floor - 28 }, { x: 82 * T, y: floor - 28 }],
    hides: [[5, floor], [25, floor], [37, 5 * T], [70, floor]].map(([c, y]) => ({ x: px(c), y })),
    guards: [[10, 23, 12], [33, 41, 4], [52, 56, 4], [60, 65, 4], [68, 75, 12]],
    cams: [[16, 8], [37, 0]].map(([x, y]) => ({ x: px(x), y: y * T + 3 })),
    tapes: [[15, 6], [22, 9], [40, 4], [55, 4], [64, 4], [72, 12]].map(([x, y]) => ({ x: px(x), y: y * T + 8, on: true })),
    gold: { x: px(47), y: 12 * T + 8, on: true },
    notes: [[12, 12], [62, 4], [76, 12], [88, 9, 1], [99, 9, 1]].map(([x, y, r]) => ({ x: px(x), y: y * T + 8, on: true, respawn: !!r, t: 0 })),
    movers: [
      { ax: 28 * T, ay: 12 * T, bx: 28 * T, by: 5 * T, w: 32, speed: 0.9 },      // monte-charge
      { ax: 45 * T, ay: 5 * T, bx: 48 * T, by: 5 * T, w: 32, speed: 1.2 },       // nacelle au-dessus de la ruelle
    ].map((m) => ({ ...m, x: m.ax, y: m.ay, px: m.ax, py: m.ay, dx: 0, dy: 0, t: 0 })),
    boss: { x: 100 * T, y: floor - 32, a: 80 * T, b: 109 * T, arena: 80 * T },
    exit: 106 * T,
  };
}
