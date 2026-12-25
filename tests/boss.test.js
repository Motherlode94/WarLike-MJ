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

import { buildFinale } from '../src/level/finale.js';
import { makeProducer, updateProducer, hitProducer, tired } from '../src/ai/producer.js';
const fin = () => { const L = buildFinale(), b = makeProducer(L.producer); b.active = true; return { L, b }; };
const run = (b, L, p, stop, max = 1500) => { const ev = { throws: 0 }; for (let i = 0; i < max && !stop(b, ev); i++) { const e = {}; updateProducer(b, L, p, DT, e); if (e.throw) ev.throws++; if (e.hit) ev.hit = true; if (e.land) ev.land = true; } return ev; };

test('Le Producteur lance trois disques, descend, et n\'est vulnérable qu\'à ce moment', () => {
  const { L, b } = fin(), p = makePlayer(42 * T, 13 * T - 28); p.hidden = true;      // caché : on observe le cycle sans être touché
  assert.equal(hitProducer(b), false);
  const ev = run(b, L, p, (q) => tired(q));
  assert.equal(ev.throws, 3); assert.equal(ev.land, true); assert.equal(b.y, b.low); assert.equal(ev.hit, undefined);
  assert.equal(hitProducer(b), true); assert.equal(b.hp, 3); assert.equal(b.state, 'recoil'); assert.equal(hitProducer(b), false);
  run(b, L, p, (q) => q.state === 'idle'); assert.equal(b.y, b.top, 'remonté');
});
test('un disque touche Dex à découvert mais s\'arrête sur un caisson', () => {
  const { L, b } = fin(), open = makePlayer(60 * T, 13 * T - 28);
  b.t = Math.PI; b.x = b.a + (b.b - b.w - b.a);                                        // le boss à droite de la scène
  const a = run(b, L, open, (q, ev) => ev.hit || tired(q)); assert.equal(a.hit, true, 'à découvert');
  const c = fin(), cover = makePlayer(49 * T, 13 * T - 14); cover.h = 14;              // accroupi juste derrière le caisson de la colonne 50
  let hit = false;
  for (let k = 0; k < 20; k++) { c.b.discs.push({ x: 60 * T, y: 13 * T - 8, vx: -160, vy: 0, life: 4 }); for (let i = 0; i < 90; i++) { const e = {}; c.b.active = false; updateProducer(c.b, c.L, cover, DT, e); if (e.hit) hit = true; } }
  assert.equal(hit, false, 'le caisson arrête les disques rasants');
});
test('quatre coups mettent Le Producteur hors jeu et ses disques disparaissent', () => {
  const { L, b } = fin(), p = makePlayer(42 * T, 13 * T - 28); p.hidden = true;
  for (let n = 3; n >= 0; n--) { run(b, L, p, (q) => tired(q)); assert.equal(hitProducer(b), true); assert.equal(b.hp, n); }
  assert.equal(b.state, 'down'); assert.equal(b.discs.length, 0);
  const ev = run(b, L, makePlayer(b.x, b.y), () => false, 200); assert.equal(ev.throws, 0); assert.equal(ev.hit, undefined);
});
