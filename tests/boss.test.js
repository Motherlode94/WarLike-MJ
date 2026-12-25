import test from 'node:test';
import assert from 'node:assert/strict';
import { T, DT } from '../src/core/config.js';
import { buildStreet } from '../src/level/street.js';
import { makeBoss, updateBoss, hitBoss, vulnerable } from '../src/ai/boss.js';
import { makePlayer } from '../src/player/player.js';

const setup = () => { const L = buildStreet(), b = makeBoss(L.boss); b.active = true; return { L, b }; };
const until = (b, L, p, state, max = 600) => { const ev = {}; for (let i = 0; i < max && b.state !== state; i++) updateBoss(b, L, p, DT, ev); return ev; };

test('le boss reste inactif tant que Dex n\'est pas dans l\'arène', () => {
  const { L, b } = setup(); b.active = false; const x = b.x;
  for (let i = 0; i < 120; i++) updateBoss(b, L, makePlayer(95 * T, 13 * T - 28), DT, {});
  assert.equal(b.x, x); assert.equal(b.state, 'idle');
});
test('il prend son élan, charge et s\'écrase contre le mur si Dex est hors d\'atteinte', () => {
  const { L, b } = setup(), p = makePlayer(90 * T, 13 * T - 28);
  assert.equal(until(b, L, p, 'windup').windup, true);
  until(b, L, p, 'charge'); assert.equal(b.state, 'charge');
  p.y = 10 * T - 28;                                    // Dex a sauté sur une passerelle
  const ev = until(b, L, p, 'dazed');
  assert.equal(b.state, 'dazed'); assert.equal(ev.crash, true); assert.equal(ev.hit, undefined);
  assert.ok(b.x <= 80 * T + 4, 'contre le mur gauche, x=' + b.x);
});
test('la charge blesse Dex s\'il reste sur le chemin', () => {
  const { L, b } = setup(), p = makePlayer(90 * T, 13 * T - 28);
  const ev = until(b, L, p, 'dazed');
  assert.ok(ev.hit);
});
test('un coup ne porte que sur un boss sonné ou charmé, trois coups le mettent hors jeu', () => {
  const { L, b } = setup(), p = makePlayer(90 * T, 10 * T - 28);
  assert.equal(hitBoss(b), false); assert.equal(b.hp, 3);
  for (let n = 2; n >= 0; n--) {
    b.state = n === 1 ? 'groove' : 'dazed'; b.timer = 2;
    assert.equal(vulnerable(b), true); assert.equal(hitBoss(b), true); assert.equal(b.hp, n);
    if (n) { assert.equal(b.state, 'recoil'); assert.equal(hitBoss(b), false); until(b, L, p, 'idle'); }
  }
  assert.equal(b.state, 'down');
  const x = b.x; for (let i = 0; i < 60; i++) updateBoss(b, L, makePlayer(b.x, b.y), DT, {}); assert.equal(b.x, x);
});
