// Exploration automatique : essaie des enchaînements de commandes avec la vraie physique du jeu
// et liste ce que Dex peut atteindre dans chaque niveau (gardes, caméras et boss ignorés).
import { T, DT } from '../src/core/config.js';
import { buildClub } from '../src/level/club.js';
import { buildStreet } from '../src/level/street.js';
import { buildMetro } from '../src/level/metro.js';
import { buildManor } from '../src/level/manor.js';
import { buildStudio } from '../src/level/studio.js';
import { buildLab } from '../src/level/lab.js';
import { buildRoofs } from '../src/level/roofs.js';
import { buildFinale } from '../src/level/finale.js';
import { updateMovers } from '../src/physics/physics.js';
import { makePlayer, updatePlayer } from '../src/player/player.js';

const ACTIONS = [[{}, null], [{ l: 1 }, null], [{ r: 1 }, null], [{}, 'jump'], [{ l: 1 }, 'jump'], [{ r: 1 }, 'jump'],
  [{ l: 1 }, 'slide'], [{ r: 1 }, 'slide'], [{ l: 1, d: 1 }, null], [{ r: 1, d: 1 }, null], [{ jump: 1 }, null], [{ d: 1 }, null]];
const FRAMES = 8, TAU = Math.PI * 2;

export function explore(build, cap = 700000) {
  const L = build(), targets = [...L.tapes.map((t, i) => ['bande ' + (i + 1), t]), ['bande d\'or', L.gold], ...(L.sw ? [['interrupteur', L.sw]] : []), ...(L.consoles || []).map((c, i) => ['console ' + (i + 1), c]),
    ['sortie', { x: L.exit + 8, y: (L.exitY ?? (L.h - 1) * T) - 14 }], ...L.checkpoints.map((c, i) => ['repère ' + (i + 1), { x: c.x + 5, y: c.y + 14 }])];
  const found = new Set(), seen = new Set();
  const key = (s) => [Math.floor(s.p.x / 6), Math.floor(s.p.y / 6), s.p.ground ? 1 : 0, s.p.climb ? 1 : 0, s.p.jumps, s.p.h, Math.floor(s.p.vy / 150), s.door ? 1 : 0,
    ...s.mt.map((t) => Math.floor((t % TAU) / (TAU / 8)))].join(',');
  const start = { p: makePlayer(L.spawn.x, L.spawn.y), mt: L.movers.map(() => 0), door: false };
  const queue = [start]; seen.add(key(start));
  let n = 0;
  while (n < queue.length && n < cap && found.size < targets.length) {
    const s = queue[n]; n++;
    for (const [held, press] of ACTIONS) {
      const p = { ...s.p, on: null };
      L.doorOpen = s.door;
      L.movers.forEach((m, i) => { m.t = s.mt[i]; const k = (1 - Math.cos(m.t)) / 2; m.x = m.ax + (m.bx - m.ax) * k; m.y = m.ay + (m.by - m.ay) * k; m.dx = m.dy = 0; });
      if (s.p.on != null) p.on = L.movers[s.p.on];
      let door = s.door;
      for (let f = 0; f < FRAMES; f++) {
        updateMovers(L, DT);
        updatePlayer(p, { held, pressed: f === 0 && press ? { [press]: 1 } : {} }, L, DT, {});
        const pc = p.x + p.w / 2, py = p.y + p.h / 2;
        for (const [name, o] of targets) if (!found.has(name) && Math.hypot(o.x - pc, o.y - py) < (name === 'interrupteur' ? 22 : 14)) found.add(name);
        if (L.sw && Math.hypot(L.sw.x - pc, L.sw.y - py) < 22) door = true;
      }
      const ns = { p: { ...p, on: p.on ? L.movers.indexOf(p.on) : null }, mt: L.movers.map((m) => m.t), door };
      const k = key(ns);
      if (!seen.has(k)) { seen.add(k); queue.push(ns); }
    }
  }
  return { name: L.name, states: n, missing: targets.map(([name]) => name).filter((name) => !found.has(name)) };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  for (const b of [buildClub, buildStreet, buildMetro, buildManor, buildStudio, buildLab, buildRoofs, buildFinale].slice(+process.argv[2] || 0)) {
    const t0 = Date.now(), r = explore(b);
    console.log(`${r.name} : ${r.states} états explorés en ${Math.round((Date.now() - t0) / 1000)} s — ` + (r.missing.length ? 'INATTEIGNABLE : ' + r.missing.join(', ') : 'tout est atteignable'));
  }
}
