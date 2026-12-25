import test from 'node:test';
import assert from 'node:assert/strict';
import { createInput, DEFAULT_KEYS, rebind } from '../src/input/input.js';

function fake() {
  const h = {};
  const win = { addEventListener: (t, f) => { h[t] = f; }, navigator: {} };
  const doc = { querySelectorAll: () => [], getElementById: () => null };
  const key = (type, code, target) => h[type]({ code, target: target || {}, preventDefault() {} });
  return { win, doc, key };
}
test('une touche enfoncée est « pressée » sur un seul pas, puis seulement tenue', () => {
  const { win, doc, key } = fake(), input = createInput(doc, win);
  key('keydown', 'Space');
  let s = input.sample(); assert.equal(s.pressed.jump, true); assert.equal(s.held.jump, true);
  s = input.sample(); assert.equal(s.pressed.jump, false); assert.equal(s.held.jump, true);
  key('keyup', 'Space'); assert.equal(input.sample().held.jump, false);
});
test('dans un champ de réglage les touches ne pilotent pas le jeu', () => {
  const { win, doc, key } = fake(), input = createInput(doc, win);
  key('keydown', 'ArrowLeft', { tagName: 'INPUT' });
  assert.equal(input.sample().held.l, false);
});
test('réaffecter une touche la retire des autres actions et se capture une seule fois', () => {
  const k = rebind(DEFAULT_KEYS, 'dance', 'KeyX');
  assert.deepEqual(k.dance, ['KeyX']); assert.ok(!k.act.includes('KeyX')); assert.ok(k.act.includes('KeyE')); assert.ok(DEFAULT_KEYS.act.includes('KeyX'), 'les valeurs par défaut ne changent pas');
  const { win, doc, key } = fake(), input = createInput(doc, win);
  let got; input.capture((c) => { got = c; });
  key('keydown', 'KeyJ'); assert.equal(got, 'KeyJ');
  input.setKeys(rebind(DEFAULT_KEYS, 'jump', 'KeyJ'));
  key('keydown', 'KeyJ'); assert.equal(input.sample().held.jump, true);
  key('keyup', 'KeyJ'); key('keydown', 'Space'); assert.equal(input.sample().held.jump, false, 'l\'ancienne touche ne saute plus');
  input.capture((c) => { got = c; }); key('keydown', 'Escape'); assert.equal(got, null);
});
