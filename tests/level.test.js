import test from 'node:test';
import assert from 'node:assert/strict';
import { T, DT } from '../src/core/config.js';
import { buildClub } from '../src/level/club.js';
import { boxHits, solidAt } from '../src/physics/physics.js';
import { makePlayer, updatePlayer } from '../src/player/player.js';

test('aucun objet ni point de départ n\'est dans un mur', () => {
  const L = buildClub();
  assert.equal(boxHits(L, L.spawn.x, L.spawn.y, 10, 28), false);
  for (const o of [...L.tapes, ...L.notes, L.gold, L.sw]) assert.equal(solidAt(L, Math.floor(o.x / T), Math.floor(o.y / T)), false, JSON.stringify(o));
  for (const x of L.checkpoints) assert.equal(boxHits(L, x, L.spawn.y, 10, 28), false);
  assert.equal(L.tapes.length, 8);
});
test('chaque garde a un sol sous toute sa ronde', () => {
  const L = buildClub();
  for (const [a, b, row] of L.guards) for (let x = a; x <= b; x++) {
    assert.equal(solidAt(L, x, row + 1), true, `sol manquant en ${x},${row + 1}`);
    assert.equal(solidAt(L, x, row), false); assert.equal(solidAt(L, x, row - 1), false);
  }
});
// Joue une suite de commandes et vérifie que les passages clés du niveau sont franchissables.
function play(p, L, script) {
  for (const [frames, held, press] of script) for (let i = 0; i < frames; i++) {
    const pressed = {}; if (i === 0 && press) pressed[press] = 1;
    updatePlayer(p, { held: Object.fromEntries((held || '').split(',').filter(Boolean).map((k) => [k, 1])), pressed }, L, DT, {});
  }
}
test('on peut monter sur une passerelle à trois tuiles du sol', () => {
  const L = buildClub(), p = makePlayer(11 * T, 13 * T - 28);
  play(p, L, [[5], [1, 'r', 'jump'], [50, 'r'], [30]]);
  assert.equal(p.y + p.h, 10 * T, 'posé sur la passerelle, y=' + (p.y + p.h));
});
test('le conduit secret relie la passerelle haute à l\'autre côté du mur', () => {
  const L = buildClub(), p = makePlayer(54 * T, 4 * T - 28);
  play(p, L, [[10], [50, 'r']]);
  assert.ok(p.x > 58 * T, 'traversé, x=' + p.x);
  assert.equal(p.y + p.h, 4 * T);
});
test('la passerelle du conduit est accessible depuis celle de l\'interrupteur', () => {
  const L = buildClub(), p = makePlayer(51 * T + 2, 7 * T - 28);
  play(p, L, [[5], [1, '', 'jump'], [14], [40, 'r'], [30]]);
  assert.equal(p.y + p.h, 4 * T, 'y=' + (p.y + p.h) + ' x=' + p.x);
});
test('la porte de service bloque puis laisse passer', () => {
  const L = buildClub(), p = makePlayer(54 * T, 13 * T - 28);
  play(p, L, [[120, 'r']]);
  assert.ok(p.x + p.w <= 56 * T + 0.001);
  L.doorOpen = true; play(p, L, [[120, 'r']]);
  assert.ok(p.x > 58 * T);
});

test('accroupi, on passe sous le passage bas et on se relève de l\'autre côté', () => {
  const L = buildClub(), p = makePlayer(22 * T, 13 * T - 28);
  play(p, L, [[5], [260, 'r,d'], [10]]);
  assert.ok(p.x > 27 * T, 'x=' + p.x); assert.equal(p.crouch, false); assert.equal(p.h, 28);
});
test('on ne se relève pas sous un plafond bas', () => {
  const L = buildClub(), p = makePlayer(22 * T, 13 * T - 28);
  play(p, L, [[5], [85, 'r,d'], [20]]);
  assert.ok(p.x > 24 * T && p.x < 27 * T, 'x=' + p.x); assert.equal(p.crouch, true);
});
test('les passerelles de la zone finale s\'enchaînent', () => {
  const L = buildClub(), p = makePlayer(79 * T, 10 * T - 28);
  play(p, L, [[5], [1, 'r', 'jump'], [45, 'r'], [30]]);
  assert.equal(p.y + p.h, 7 * T, 'y=' + (p.y + p.h) + ' x=' + p.x);
});
