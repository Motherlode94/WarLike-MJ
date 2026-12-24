import test from 'node:test';
import assert from 'node:assert/strict';
import { T, DT } from '../src/core/config.js';
import { buildClub } from '../src/level/club.js';
import { makeGuard, updateGuard, canSee, eyeOf, VISION } from '../src/ai/guard.js';
import { makePlayer } from '../src/player/player.js';

const floorY = 13 * T - 28;
const setup = () => { const L = buildClub(), g = makeGuard([12, 19, 12], 0); g.x = 14 * T; g.dir = 1; return { L, g }; };
const sees = (L, g, p) => { const e = eyeOf(g); return canSee(L, e.x, e.y, e.ang, VISION.half, VISION.range, p); };

test('le garde voit devant lui, pas derrière ni au-delà de sa portée', () => {
  const { L, g } = setup();
  assert.equal(sees(L, g, makePlayer(17 * T, floorY)), true);
  assert.equal(sees(L, g, makePlayer(11 * T, floorY)), false);
  assert.equal(sees(L, g, makePlayer(14 * T + VISION.range + 40, floorY)), false);
});
test('un mur ou un rideau coupe la vue', () => {
  const { L, g } = setup();
  g.x = 20 * T - 14;                                    // juste devant l'enceinte de la colonne 21
  assert.equal(sees(L, g, makePlayer(22 * T + 2, floorY + 14)), false, 'cible accroupie derrière l\'enceinte');
  const p = makePlayer(17 * T, floorY); p.hidden = true; g.x = 14 * T;
  assert.equal(sees(L, g, p), false);
});
test('patrouille, soupçon puis alerte quand le joueur reste en vue', () => {
  const { L, g } = setup(), p = makePlayer(17 * T, floorY), ev = {};
  assert.equal(g.state, 'patrol');
  let sawSuspect = false;
  for (let i = 0; i < 90 && g.state !== 'alert'; i++) { updateGuard(g, L, p, DT, ev); if (g.state === 'suspect') sawSuspect = true; }
  assert.equal(sawSuspect, true); assert.equal(g.state, 'alert'); assert.equal(ev.alarm, true);
});
test('le garde alerté abandonne, enquête puis reprend sa ronde', () => {
  const { L, g } = setup(), p = makePlayer(17 * T, floorY), ev = {};
  for (let i = 0; i < 90; i++) updateGuard(g, L, p, DT, ev);
  p.hidden = true;
  const seen = new Set();
  for (let i = 0; i < 60 * 14; i++) { updateGuard(g, L, p, DT, {}); seen.add(g.state); }
  assert.ok(seen.has('investigate')); assert.equal(g.state, 'patrol');
});
test('le garde reste sur sa ronde et ne tombe pas dans le vide', () => {
  const L = buildClub(), g = makeGuard([71, 79, 9], 0), p = makePlayer(3 * T, floorY);
  for (let i = 0; i < 60 * 40; i++) { updateGuard(g, L, p, DT, {}); assert.ok(g.x >= 70 * T && g.x + g.w <= 81 * T, 'x=' + g.x); }
});
test('un garde charmé ou assommé ne voit rien puis se réveille', () => {
  const { L, g } = setup(), p = makePlayer(17 * T, floorY);
  g.state = 'groove'; g.timer = 1;
  for (let i = 0; i < 30; i++) updateGuard(g, L, p, DT, {});
  assert.equal(g.aw, 0); assert.equal(g.state, 'groove');
  for (let i = 0; i < 40; i++) updateGuard(g, L, p, DT, {});
  assert.notEqual(g.state, 'groove');
});
