import test from 'node:test';
import assert from 'node:assert/strict';
import { load, store, migrate, defaults, SAVE_VERSION } from '../src/save/save.js';

const mem = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = v; } }; };
test('sauvegarde puis relecture', () => {
  const s = mem(), d = defaults(); d.best = 1234; d.settings.music = 0.2;
  assert.equal(store(s, d), true);
  assert.deepEqual(load(s), d);
});
test('données absentes ou corrompues : valeurs par défaut', () => {
  const s = mem(); assert.deepEqual(load(s), defaults());
  s.setItem('warlike-groove-save', '{pas du json'); assert.deepEqual(load(s), defaults());
  assert.deepEqual(migrate({ v: 99, best: 5 }), defaults());
});
test('migration de la version 1 vers la version courante', () => {
  const d2 = migrate({ v: 2, best: 5, keys: { jump: ['KeyJ'] }, settings: { difficulty: 'hard', music: 0.1 } });
  assert.equal(d2.settings.difficulty, 'easy'); assert.equal(d2.keys, null); assert.equal(d2.best, 5); assert.equal(d2.settings.music, 0.1);
  const d = migrate({ v: 1, best: 800, music: 0.3 });
  assert.equal(d.v, SAVE_VERSION); assert.equal(d.best, 800); assert.equal(d.settings.music, 0.3); assert.equal(d.settings.lights, true);
});
test('un stockage qui refuse l\'écriture ne fait pas planter le jeu', () => {
  assert.equal(store({ setItem() { throw new Error('plein'); } }, defaults()), false);
});
