import { T, TILE } from '../core/config.js';

// Niveau 4 : Manoir des Échos. Deux étages reliés par trois échelles, pièces fermées par des murs,
// zones d'ombre où Dex accroupi devient invisible, spectres que seule la danse éloigne.
export function buildManor() {
  const w = 100, h = 14, tiles = new Uint8Array(w * h), floor = 13 * T, upper = 7 * T;
  const rect = (x, y, cw, ch, t) => { for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) tiles[(y + j) * w + x + i] = t; };
  rect(0, 0, w, 1, TILE.WALL); rect(0, 13, w, 1, TILE.WALL); rect(0, 0, 1, h, TILE.WALL); rect(w - 1, 0, 1, h, TILE.WALL);
  rect(1, 7, 98, 1, TILE.PLAT);                         // plancher de l'étage
  [20, 47, 74].forEach((c) => rect(c, 7, 1, 1, TILE.EMPTY));   // trémies des échelles
  rect(33, 8, 2, 5, TILE.WALL); rect(33, 11, 2, 2, TILE.VENT);   // mur du rez-de-chaussée, avec passage secret
  rect(60, 8, 2, 5, TILE.WALL);
  rect(40, 1, 2, 5, TILE.WALL);                         // mur de l'étage (rangée 6 libre : glissade ou accroupi)
  const px = (c) => c * T + 8;
  return {
    name: 'Manoir des Échos', theme: 'manor', w, h, tiles, plats: [], doorOpen: false, switchOn: false,
    spawn: { x: 3 * T, y: floor - 28 },
    checkpoints: [{ x: 36 * T, y: floor - 28 }, { x: 63 * T, y: floor - 28 }],
    hides: [[5, floor], [43, floor], [56, upper], [68, floor]].map(([c, y]) => ({ x: px(c), y })),
    shadows: [[10, 16, floor], [28, 34, upper], [60, 66, upper], [84, 90, floor]].map(([a, b, y]) => ({ x0: a * T, x1: (b + 1) * T, y })),
    ladders: [20, 47, 74].map((c) => ({ x: px(c), y0: upper, y1: floor })),
    guards: [[8, 18, 12], [38, 56, 12], [78, 96, 12], [24, 38, 6], [52, 70, 6]],
    ghosts: [{ a: 36 * T, b: 58 * T, y: 11 * T, speed: 0.5 }, { a: 44 * T, b: 90 * T, y: 4 * T + 8, speed: 0.35 }],
    cams: [[27, 1], [88, 8]].map(([x, y]) => ({ x: px(x), y: y * T + 3 })),
    tapes: [[14, 12], [30, 6], [44, 6], [52, 12], [66, 6], [70, 12], [92, 12]].map(([x, y]) => ({ x: px(x), y: y * T + 8, on: true })),
    gold: { x: 34 * T, y: 12 * T + 8, on: true },
    notes: [[10, 12], [26, 6], [54, 6], [80, 12], [50, 12]].map(([x, y]) => ({ x: px(x), y: y * T + 8, on: true })),
    movers: [], boss: null,
    exit: 97 * T,
  };
}
