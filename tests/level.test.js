import test from 'node:test';
import assert from 'node:assert/strict';
import { T, DT } from '../src/core/config.js';
import { buildClub } from '../src/level/club.js';
import { buildStreet } from '../src/level/street.js';
import { updateMovers } from '../src/physics/physics.js';
import { buildMetro, laserOn, laserHits } from '../src/level/metro.js';
import { buildManor } from '../src/level/manor.js';
import { makeGhost, updateGhost, banish } from '../src/ai/ghost.js';
import { buildStudio } from '../src/level/studio.js';
import { buildLab, zapOn, zapHits } from '../src/level/lab.js';
import { makeSentinel, updateSentinel } from '../src/ai/sentinel.js';
import { buildRoofs } from '../src/level/roofs.js';
import { buildFinale } from '../src/level/finale.js';
const ALL = [buildClub, buildStreet, buildMetro, buildManor, buildStudio, buildLab, buildRoofs, buildFinale];
import { boxHits, solidAt } from '../src/physics/physics.js';
import { makePlayer, updatePlayer } from '../src/player/player.js';

test('aucun objet ni point de départ n\'est dans un mur', () => {
  for (const L of ALL.map((f) => f())) {
    assert.equal(boxHits(L, L.spawn.x, L.spawn.y, 10, 28), false);
    for (const o of [...L.tapes, ...L.notes, L.gold, ...(L.sw ? [L.sw] : [])]) assert.equal(solidAt(L, Math.floor(o.x / T), Math.floor(o.y / T)), false, L.name + JSON.stringify(o));
    for (const c of L.checkpoints) { assert.equal(boxHits(L, c.x, c.y, 10, 28), false); assert.equal(boxHits(L, c.x, c.y + 2, 10, 28), true, 'repère posé sur un sol'); }
    for (const h of L.hides) assert.equal(solidAt(L, Math.floor(h.x / T), Math.floor(h.y / T)), true, 'rideau posé sur un sol');
    const ey = L.exitY ?? (L.h - 1) * T;
    assert.equal(boxHits(L, L.exit, ey - 28, 10, 28), false); assert.equal(boxHits(L, L.exit, ey - 26, 10, 28), true, L.name + ' : sortie posée sur un sol');
    for (const c of L.consoles || []) assert.equal(solidAt(L, Math.floor(c.x / T), Math.floor(c.y / T)), false);
    if (L.boss) assert.equal(boxHits(L, L.boss.x, L.boss.y, 20, 32), false);
  }
  assert.equal(buildClub().tapes.length, 8); assert.equal(buildStreet().tapes.length, 6);
});
test('chaque garde a un sol sous toute sa ronde', () => {
  for (const L of ALL.map((f) => f())) for (const [a, b, row] of L.guards) for (let x = a; x <= b; x++) {
    assert.equal(solidAt(L, x, row + 1), true, `${L.name} : sol manquant en ${x},${row + 1}`);
    assert.equal(solidAt(L, x, row), false); assert.equal(solidAt(L, x, row - 1), false);
  }
});
// Joue une suite de commandes (les plateformes mobiles avancent en même temps) et vérifie que les passages clés du niveau sont franchissables.
function play(p, L, script) {
  for (const [frames, held, press] of script) for (let i = 0; i < frames; i++) {
    const pressed = {}; if (i === 0 && press) pressed[press] = 1;
    updateMovers(L, DT);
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

test('le monte-charge emmène Dex de la rue jusqu\'au toit', () => {
  const L = buildStreet(), p = makePlayer(28 * T + 10, 13 * T - 28);
  play(p, L, [[3], [1, '', 'jump'], [40]]);
  assert.ok(p.on, 'posé sur le monte-charge, y=' + (p.y + p.h));
  let top = 999; for (let i = 0; i < 300; i++) { play(p, L, [[1]]); top = Math.min(top, p.y + p.h); }
  assert.ok(top <= 5 * T + 1, 'hauteur atteinte ' + top); assert.ok(p.on, 'toujours dessus');
  while (p.y + p.h > 5 * T + 0.5) play(p, L, [[1]]);
  play(p, L, [[40, 'r']]);
  assert.equal(p.y + p.h, 5 * T, 'sur le toit'); assert.ok(p.x > 30 * T);
});
test('la ruelle n\'est pas un piège : on remonte sur le second toit', () => {
  const L = buildStreet(), p = makePlayer(48 * T, 13 * T - 28);
  play(p, L, [[5], [1, 'l', 'jump'], [40, 'l'], [10], [1, 'r', 'jump'], [45, 'r'], [10], [1, 'r', 'jump'], [45, 'r'], [20]]);
  assert.equal(p.y + p.h, 5 * T, 'y=' + (p.y + p.h) + ' x=' + p.x); assert.ok(p.x >= 50 * T - 10);
});
test('l\'entrée de l\'arène se franchit en glissant', () => {
  const L = buildStreet(), p = makePlayer(76 * T, 13 * T - 28);
  play(p, L, [[5], [1, 'r', 'slide'], [200, 'r']]);
  assert.ok(p.x > 80 * T, 'x=' + p.x);
});

test('un laser ne déclenche que lorsqu\'il est allumé et réellement traversé', () => {
  const L = buildMetro(), l = L.lasers[0], body = { x: l.x - 5, y: 13 * T - 28, w: 10, h: 28 };
  assert.equal(laserOn(l, 0), true); assert.equal(laserOn(l, 2), false);
  assert.equal(laserHits(l, 0, body), true); assert.equal(laserHits(l, 2, body), false);
  assert.equal(laserHits(l, 0, { ...body, x: l.x + 20 }), false);
  assert.equal(laserHits(l, 0, { ...body, y: 4 * T }), false, 'au-dessus du faisceau');
  for (const z of L.lasers) assert.ok(z.y1 > z.y0);
});
test('métro : l\'élévateur mène à la passerelle de l\'interrupteur', () => {
  const L = buildMetro(), p = makePlayer(50 * T + 10, 13 * T - 28);
  let rode = false;
  for (let i = 0; i < 900 && !(p.on && p.y + p.h <= 4 * T + 1); i++) { play(p, L, [[1, '', !p.on && p.ground && i % 30 === 0 ? 'jump' : '']]); if (p.on) rode = true; }
  assert.equal(rode, true); assert.ok(p.y + p.h <= 4 * T + 1, 'en haut, y=' + (p.y + p.h));
  play(p, L, [[30, 'r']]);
  assert.equal(p.y + p.h, 4 * T); assert.ok(p.x >= 52 * T);
});
test('métro : la bande d\'or perchée s\'atteint au double saut', () => {
  const L = buildMetro(), p = makePlayer(10 * T + 2, 10 * T - 28);
  play(p, L, [[5], [1, 'l', 'jump'], [18, 'l'], [1, 'l', 'jump'], [42, 'l'], [30]]);
  assert.equal(p.y + p.h, 4 * T, 'y=' + (p.y + p.h) + ' x=' + p.x);
});

test('manoir : on monte à l\'échelle et on prend pied à l\'étage', () => {
  const L = buildManor(), p = makePlayer(20 * T + 3, 13 * T - 28);
  play(p, L, [[5]]);
  for (let i = 0; i < 200; i++) updatePlayer(p, { held: { jump: 1 }, pressed: {} }, L, DT, {});
  assert.equal(p.climb, true); assert.ok(p.y + p.h <= 7 * T, 'en haut de l\'échelle, y=' + (p.y + p.h));
  play(p, L, [[40, 'r'], [10]]);
  assert.equal(p.climb, false); assert.equal(p.y + p.h, 7 * T, 'posé à l\'étage, y=' + (p.y + p.h)); assert.ok(p.x > 21 * T);
  play(p, L, [[40, 'l']]);                                   // retour au-dessus de la trémie : on retombe sauf si on s'accroche
  for (let i = 0; i < 120; i++) updatePlayer(p, { held: { d: 1 }, pressed: {} }, L, DT, {});
  assert.equal(p.y + p.h, 13 * T, 'redescendu');
});
test('manoir : accroupi dans l\'ombre Dex est caché et peut avancer, debout non', () => {
  const L = buildManor(), p = makePlayer(12 * T, 13 * T - 28);
  play(p, L, [[10]]); assert.equal(p.hidden, false);
  const x = p.x; play(p, L, [[20, 'r,d']]);
  assert.equal(p.hidden, true); assert.ok(p.x > x + 5, 'il avance');
  play(p, L, [[120, 'r,d']]); assert.equal(p.hidden, false, 'sorti de l\'ombre');
});
test('manoir : un spectre blesse au contact, pas un joueur caché, et la danse l\'éloigne', () => {
  const L = buildManor(), g = makeGhost(L.ghosts[0], 0), p = makePlayer(L.ghosts[0].a, 11 * T);
  let ev = {}; updateGhost(g, p, DT, ev); assert.ok(ev.hit);
  p.hidden = true; ev = {}; updateGhost(g, p, DT, ev); assert.equal(ev.hit, undefined); p.hidden = false;
  assert.equal(banish([g], g.x, g.y, 120), 1); ev = {}; updateGhost(g, p, DT, ev); assert.equal(ev.hit, undefined);
  for (let i = 0; i < 60 * 7; i++) updateGhost(g, makePlayer(0, 0), DT, {});
  assert.ok(g.away <= 0, 'il revient');
});

test('studio : un tapis roulant pousse Dex immobile, sans bruit, et freine celui qui remonte', () => {
  const L = buildStudio(), b = L.belts[0], p = makePlayer(12 * T, 13 * T - 28);
  play(p, L, [[5]]); const x0 = p.x; play(p, L, [[30]]);
  assert.ok(p.x < x0 - 15, 'poussé vers la gauche de ' + (x0 - p.x)); assert.equal(p.noise, 0); assert.equal(p.vx, 0);
  const x1 = p.x; play(p, L, [[30, 'r']]); const gain = p.x - x1;
  assert.ok(gain > 10 && gain < 40, 'avance ralentie : ' + gain);
  const q = makePlayer(2 * T, 13 * T - 28); play(q, L, [[5]]); const y0 = q.x; play(q, L, [[30]]); assert.equal(q.x, y0, 'hors du tapis, rien ne bouge');
  assert.ok(b.x1 > b.x0);
});

test('labo : un portail transporte vers son jumeau, puis laisse le temps de repartir', () => {
  const L = buildLab(), o = L.portals[0], p = makePlayer(o.a.x - 30, 13 * T - 28);
  const ev = {}; for (let i = 0; i < 60 && !ev.tp; i++) updatePlayer(p, { held: { r: 1 }, pressed: {} }, L, DT, ev);
  assert.equal(ev.tp, true); assert.ok(Math.abs(p.x + 5 - o.b.x) < 1, 'arrivé sur le jumeau'); assert.ok(p.x > 32 * T, 'de l\'autre côté du mur');
  const ev2 = {}; for (let i = 0; i < 30; i++) updatePlayer(p, { held: {}, pressed: {} }, L, DT, ev2);
  assert.equal(ev2.tp, undefined, 'pas de retour immédiat');
  for (let i = 0; i < 60; i++) updatePlayer(p, { held: {}, pressed: {} }, L, DT, ev2);
  assert.equal(ev2.tp, true, 'resté dessus, il renvoie'); assert.ok(p.x < 31 * T);
});
test('labo : une dalle ne blesse que sous tension et les pieds dessus', () => {
  const L = buildLab(), z = L.zaps[0], p = makePlayer(z.x0 + 20, 13 * T - 28); p.ground = true;
  assert.equal(zapOn(z, 0), true); assert.equal(zapOn(z, 2), false);
  assert.equal(zapHits(z, 0, p), true); assert.equal(zapHits(z, 2, p), false);
  assert.equal(zapHits(z, 0, { ...p, ground: false, y: p.y - 30 }), false, 'en l\'air');
  assert.equal(zapHits(z, 0, { ...p, x: z.x1 + 20 }), false);
});
test('labo : la Sentinelle voit Dex à découvert, pas à l\'ombre accroupi, et s\'arrête une fois hors service', () => {
  const L = buildLab(), s = makeSentinel(L.sentinel); s.active = true;
  const open = makePlayer(L.sentinel.ax - 5, 13 * T - 28); let ev = {}, n = 0;
  while (!ev.zap && n < 600) { s.t = 0; updateSentinel(s, L, open, 0, DT, ev); n++; }
  assert.equal(ev.zap, true, 'foudroyé après ' + n + ' pas'); assert.ok(n > 20, 'pas instantané');
  const hid = makePlayer(80 * T, 13 * T - 14); hid.h = 14; hid.hidden = true; ev = {};
  for (let i = 0; i < 900; i++) updateSentinel(s, L, hid, 0, DT, ev);
  assert.equal(ev.zap, undefined);
  const a = makeSentinel(L.sentinel), b = makeSentinel(L.sentinel); a.active = b.active = true;
  for (let i = 0; i < 60; i++) { updateSentinel(a, L, hid, 0, DT, {}); updateSentinel(b, L, hid, 2, DT, {}); }
  assert.ok(b.t > a.t, 'les consoles l\'accélèrent');
  s.down = true; ev = {}; for (let i = 0; i < 300; i++) updateSentinel(s, L, open, 3, DT, ev); assert.equal(ev.zap, undefined);
});

test('toits : entre les immeubles il n\'y a pas de sol, et on y tombe jusqu\'en bas', () => {
  const L = buildRoofs();
  for (let i = 0; i < L.roofs.length - 1; i++) for (let x = L.roofs[i][1] + 1; x < L.roofs[i + 1][0]; x++) assert.equal(solidAt(L, x, 13), false, 'vide en colonne ' + x);
  const p = makePlayer(16 * T, 6 * T); play(p, L, [[120]]);
  assert.ok(p.y + p.h >= L.h * T - 1, 'au fond du vide');
});
test('toits : le premier vide se saute, le plus large se traverse en nacelle', () => {
  const L = buildRoofs(), p = makePlayer(13 * T, 10 * T - 28);
  play(p, L, [[5], [1, 'r', 'jump'], [60, 'r'], [10]]);
  assert.equal(p.y + p.h, 10 * T); assert.ok(p.x > 18 * T, 'x=' + p.x);
  const q = makePlayer(72 * T, 9 * T - 28); L.movers[1].t = 0;
  play(q, L, [[5]]); assert.ok(q.on, 'sur la nacelle');
  let n = 0; while (q.x < 77 * T && n++ < 600) play(q, L, [[1]]);
  play(q, L, [[40, 'r'], [10]]);
  assert.equal(q.y + q.h, 9 * T, 'arrivé sur le toit suivant, x=' + q.x); assert.ok(q.x > 79 * T - 10);
});
test('finale : la scène du Producteur est dégagée, en haut comme en bas', () => {
  const L = buildFinale(), d = L.producer;
  assert.ok(d && !L.boss && !L.sentinel);
  for (let x = d.a; x <= d.b - 20; x += 8) assert.equal(boxHits(L, x, d.top, 20, 32), false, 'nacelle libre en x=' + x);
  assert.equal(boxHits(L, d.x, d.low, 20, 32), false); assert.equal(boxHits(L, d.x, d.low + 2, 20, 32), true);
});
