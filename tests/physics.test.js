import test from 'node:test';
import assert from 'node:assert/strict';
import { T, PH, DT } from '../src/core/config.js';
import { buildClub } from '../src/level/club.js';
import { boxHits, moveBody, castRay, solidAt } from '../src/physics/physics.js';
import { makePlayer, updatePlayer } from '../src/player/player.js';

const idle = () => ({ held: {}, pressed: {} });
const run = (p, L, n, inp = idle()) => { for (let i = 0; i < n; i++) updatePlayer(p, typeof inp === 'function' ? inp(i) : inp, L, DT, {}); };

test('un corps qui tombe se pose exactement sur le sol', () => {
  const L = buildClub(), b = { x: 5 * T, y: 5 * T, w: 10, h: 28, vx: 0, vy: 0 };
  for (let i = 0; i < 200; i++) { b.vy = Math.min(b.vy + PH.g * DT, PH.maxFall); moveBody(L, b, DT); }
  assert.equal(b.ground, true); assert.equal(b.y + b.h, 13 * T);
});
test('un mur arrête le déplacement horizontal', () => {
  const L = buildClub(), p = makePlayer(22 * T, 13 * T - 28);
  run(p, L, 120, { held: { r: 1 }, pressed: {} });
  assert.ok(p.x + p.w <= 24 * T + 0.001, 'le joueur ne traverse pas le mur du passage bas');
});
test('le passage bas ne se franchit qu\'en glissant', () => {
  const L = buildClub();
  assert.equal(boxHits(L, 24 * T, 13 * T - 28, 10, 28), true);
  assert.equal(boxHits(L, 24 * T, 13 * T - 14, 10, 14), false);
  const p = makePlayer(22 * T, 13 * T - 28);
  run(p, L, 5);
  run(p, L, 200, (i) => ({ held: { r: 1 }, pressed: { slide: i === 0 } }));
  assert.ok(p.x > 27 * T, 'la glissade traverse le passage, x=' + p.x);
  assert.equal(p.sliding, false); assert.equal(p.h, 28);
});
test('le saut simple atteint une passerelle à trois tuiles, le double saut monte plus haut', () => {
  const L = buildClub(), p = makePlayer(5 * T, 13 * T - 28);
  run(p, L, 5);
  let top = p.y; updatePlayer(p, { held: {}, pressed: { jump: 1 } }, L, DT, {});
  for (let i = 0; i < 40; i++) { updatePlayer(p, idle(), L, DT, {}); top = Math.min(top, p.y); }
  const h1 = 13 * T - 28 - top; assert.ok(h1 > 3 * T, 'hauteur ' + h1);
  run(p, L, 60);
  top = p.y; updatePlayer(p, { held: {}, pressed: { jump: 1 } }, L, DT, {});
  for (let i = 0; i < 60; i++) { updatePlayer(p, { held: {}, pressed: { jump: i === 18 } }, L, DT, {}); top = Math.min(top, p.y); }
  assert.ok(13 * T - 28 - top > h1 + T, 'le double saut ajoute de la hauteur');
});
test('un rayon s\'arrête au premier mur', () => {
  const L = buildClub();
  const d = castRay(L, 20 * T, 6 * T, 0, 200);
  assert.ok(d >= 4 * T - 2 && d <= 4 * T + 2, 'distance ' + d);
  assert.equal(solidAt(L, 56, 2), false, 'le conduit secret est traversable');
  assert.equal(solidAt(L, 56, 11), true, 'la porte est fermée au départ');
  L.doorOpen = true; assert.equal(solidAt(L, 56, 11), false);
});

test('bas en pleine course fait glisser, bas à l\'arrêt accroupit', () => {
  const L = buildClub(), p = makePlayer(5 * T, 13 * T - 28);
  run(p, L, 5); run(p, L, 10, { held: { r: 1 }, pressed: {} });
  const ev = {}; updatePlayer(p, { held: { r: 1, d: 1 }, pressed: { d: 1 } }, L, DT, ev);
  assert.equal(ev.slide, true); assert.equal(p.sliding, true); assert.equal(p.crouch, false);
  const q = makePlayer(5 * T, 13 * T - 28); run(q, L, 5);
  const ev2 = {}; updatePlayer(q, { held: { d: 1 }, pressed: { d: 1 } }, L, DT, ev2);
  assert.equal(ev2.slide, undefined); assert.equal(q.crouch, true);
});
