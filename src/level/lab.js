import { T, TILE } from '../core/config.js';

// Niveau 6 : Labo Zéro. Dalles électrifiées par intermittence, portails jumelés qui remplacent les portes,
// puis la salle de la Sentinelle : un œil mobile qu'on ne peut pas frapper, à neutraliser en activant trois consoles.
export function buildLab() {
  const w = 104, h = 14, tiles = new Uint8Array(w * h), floor = 13 * T, upper = 7 * T;
  const rect = (x, y, cw, ch, t) => { for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) tiles[(y + j) * w + x + i] = t; };
  rect(0, 0, w, 1, TILE.WALL); rect(0, 13, w, 1, TILE.WALL); rect(0, 0, 1, h, TILE.WALL); rect(w - 1, 0, 1, h, TILE.WALL);
  rect(31, 1, 2, 12, TILE.WALL); rect(65, 1, 2, 12, TILE.WALL);          // murs pleins : seuls les portails passent
  const plats = [[10, 10, 3], [16, 10, 3], [34, 4, 4], [40, 7, 19]];
  plats.forEach(([x, y, n]) => rect(x, y, n, 1, TILE.PLAT));
  rect(76, 11, 1, 2, TILE.SPEAKER); rect(86, 11, 1, 2, TILE.SPEAKER);    // caissons : abris contre la Sentinelle
  const px = (c) => c * T + 8;
  return {
    name: 'Labo Zéro', theme: 'lab', w, h, tiles, plats, doorOpen: false, switchOn: false,
    spawn: { x: 3 * T, y: floor - 28 },
    checkpoints: [{ x: 36 * T, y: floor - 28 }, { x: 69 * T, y: floor - 28 }],
    hides: [[5, floor], [60, floor]].map(([c, y]) => ({ x: px(c), y })),
    shadows: [[22, 25, floor], [78, 81, floor], [89, 92, floor]].map(([a, b, y]) => ({ x0: a * T, x1: (b + 1) * T, y })),
    ladders: [{ x: px(39), y0: upper, y1: floor }],
    zaps: [[9, 12, 0], [15, 18, 1.5]].map(([a, b, ph]) => ({ x0: a * T, x1: (b + 1) * T, y: floor, ph })),
    portals: [[29, floor, 35, floor], [57, upper, 70, floor]].map(([a, ay, b, by]) => ({ a: { x: px(a), y: ay }, b: { x: px(b), y: by } })),
    guards: [[21, 27, 12], [42, 55, 6], [58, 63, 12]],
    cams: [{ x: px(8), y: 5 * T + 3, ax: px(8), bx: px(20), speed: 0.5 }],
    lasers: [[44, 8, 12, 0], [52, 8, 12, 1.5]].map(([c, r0, r1, ph]) => ({ x: px(c), y0: r0 * T, y1: (r1 + 1) * T, ph, cool: 0 })),
    tapes: [[17, 9], [26, 12], [48, 12], [50, 6], [62, 12], [80, 12], [92, 12]].map(([x, y]) => ({ x: px(x), y: y * T + 8, on: true })),
    gold: { x: px(35), y: 3 * T + 8, on: true },
    notes: [[11, 9], [37, 12], [54, 6], [72, 12, 1], [88, 12, 1]].map(([x, y, r]) => ({ x: px(x), y: y * T + 8, on: true, respawn: !!r, t: 0 })),
    consoles: [74, 84, 96].map((c) => ({ x: px(c), y: 12 * T + 8, on: false })),
    sentinel: { ax: px(72), bx: px(98), y: 3 * T + 3, arena: 67 * T },
    movers: [], boss: null,
    exit: 101 * T,
  };
}
// Une dalle est sous tension 1,5 s sur 3.
export const zapOn = (z, time) => ((time + z.ph) % 3) < 1.5;
export const zapHits = (z, time, p) => zapOn(z, time) && p.ground && Math.abs(p.y + p.h - z.y) < 2 && p.x + p.w / 2 > z.x0 && p.x + p.w / 2 < z.x1;
