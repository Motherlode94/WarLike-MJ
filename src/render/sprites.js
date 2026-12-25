// Sprites originaux, dessinés pixel par pixel dans un atlas au chargement (aucune image externe).
// Repère local : 24 px de large, pieds à y = 28. Chaque pièce reçoit un contour sombre, les détails non.
const OUT = '#150c22';
export const CELL_W = 26, CELL_H = 32;

const DEX = { skin: '#9c5a3c', skin2: '#7a4129', hair: '#2fd6c3', hairL: '#9af5e8', top: '#ffd23f', top2: '#d99a1c', trim: '#ffffff',
  legs: '#2b3a8c', shoe: '#ff4fa3', sole: '#ffffff', phones: '#ff4fa3', eye: '#150c22' };
const GUARD = { skin: '#d9a07a', skin2: '#b57c58', hair: '#2b1d14', hairL: '#4a3324', top: '#2a2f45', top2: '#1c2033', trim: '#ff5a4d',
  legs: '#1c2033', shoe: '#0c0c12', sole: '#3a3f58', phones: null, eye: '#0c0c12' };

function sheet() {
  const parts = [];
  return {
    add(x, y, w, h, c, detail) { parts.push([x, y, w, h, c, detail]); },
    flush(g, ox, oy) {
      g.fillStyle = OUT;
      for (const p of parts) if (!p[5]) g.fillRect(ox + p[0] - 1, oy + p[1] - 1, p[2] + 2, p[3] + 2);
      for (const p of parts) { g.fillStyle = p[4]; g.fillRect(ox + p[0], oy + p[1], p[2], p[3]); }
    },
  };
}
// o : bob, l1/l2 = [dx, levée] des jambes, a1/a2 = [dx, dy, levé] des bras, face = pose de face (pas de danse), ko = yeux fermés
function body(s, o, c) {
  const b = o.bob || 0, [l1x, l1u] = o.l1 || [0, 0], [l2x, l2u] = o.l2 || [0, 0];
  const leg = (x, up) => {
    s.add(x, 20, 3, 6 - up, c.legs);
    s.add(x, 26 - up, 4, 2, c.shoe); s.add(x, 27 - up, 4, 1, c.sole, true);
  };
  const arm = (x, a, back) => {
    const [dx, dy, up] = a || [0, 0, 0];
    if (o.face) { s.add(back ? 3 : 17, 12 + b, 5, 2, back ? c.top2 : c.top); s.add(back ? 2 : 21, 12 + b, 2, 2, c.skin, true); return; }
    if (up) { s.add(x + dx, 4 + b, 2, 8, back ? c.top2 : c.top); s.add(x + dx, 3 + b, 2, 2, c.skin, true); }
    else { s.add(x + dx, 12 + b + dy, 2, 6, back ? c.top2 : c.top); s.add(x + dx, 17 + b + dy, 2, 2, c.skin, true); }
  };
  arm(7, o.a1, true);
  leg(9 + l1x, l1u); leg(12 + l2x, l2u);
  s.add(8, 11 + b, 8, 9, c.top);
  s.add(14, 11 + b, 2, 9, c.top2, true);
  if (c.phones) { s.add(8, 15 + b, 8, 1, c.trim, true); s.add(10, 11 + b, 3, 2, c.hair, true); }
  else { s.add(11, 11 + b, 2, 3, '#e8e8f0', true); s.add(11, 12 + b, 1, 5, c.trim, true); }
  s.add(9, 5 + b, 6, 6, c.skin); s.add(9, 10 + b, 6, 1, c.skin2, true);
  if (c.phones) {                                   // Dex : coupe haute turquoise et casque audio
    s.add(8, 1 + b, 8, 4, c.hair); s.add(8, 1 + b, 8, 1, c.hairL, true); s.add(8, 5 + b, 1, 2, c.hair, true);
    s.add(10, 0 + b, 4, 1, c.phones); s.add(o.face ? 7 : 7, 6 + b, 2, 4, c.phones); s.add(7, 7 + b, 1, 1, '#ffc1de', true);
    if (o.face) s.add(15, 6 + b, 2, 4, c.phones);
  } else { s.add(9, 4 + b, 6, 2, c.hair); s.add(9, 4 + b, 6, 1, c.hairL, true); }
  if (o.ko) { s.add(11, 8 + b, 4, 1, c.eye, true); }
  else if (o.face) { s.add(10, 7 + b, 1, 2, c.eye, true); s.add(13, 7 + b, 1, 2, c.eye, true); s.add(11, 9 + b, 2, 1, '#ffffff', true); }
  else if (c.phones) { s.add(13, 7 + b, 1, 2, c.eye, true); s.add(12, 7 + b, 1, 1, '#ffffff', true); }
  else { s.add(11, 7 + b, 4, 1, c.eye, true); s.add(15, 17 + b, 3, 2, '#ffb547', true); }   // lunettes noires et lampe
  arm(15, o.a2, false);
}
function slidePose(s, c) {
  s.add(2, 15, 7, 3, c.hair); s.add(2, 15, 7, 1, c.hairL, true);
  s.add(3, 18, 6, 5, c.skin); s.add(7, 19, 1, 2, c.eye, true); s.add(2, 19, 2, 3, c.phones);
  s.add(8, 20, 8, 6, c.top); s.add(8, 23, 8, 1, c.trim, true);
  s.add(5, 25, 5, 2, c.top2); s.add(15, 22, 6, 4, c.legs);
  s.add(20, 22, 3, 5, c.shoe); s.add(22, 22, 1, 5, c.sole, true);
}
function crouchPose(s, c, k) {
  s.add(6 + k, 26, 4, 2, c.shoe); s.add(14 - k, 26, 4, 2, c.shoe);
  s.add(7 + k, 24, 4, 2, c.legs); s.add(13 - k, 24, 4, 2, c.legs);
  s.add(8, 21, 8, 4, c.top); s.add(8, 23, 8, 1, c.trim, true); s.add(14, 21, 2, 4, c.top2, true);
  s.add(9, 16, 6, 5, c.skin); s.add(13, 17, 1, 2, c.eye, true); s.add(12, 17, 1, 1, '#ffffff', true);
  s.add(8, 13, 8, 3, c.hair); s.add(8, 13, 8, 1, c.hairL, true); s.add(7, 17, 2, 3, c.phones);
  s.add(16, 21, 2, 4, c.top); s.add(16, 24, 2, 2, c.skin, true);
}
function downPose(s, c) {
  s.add(2, 22, 16, 6, c.top); s.add(2, 26, 16, 2, c.top2, true); s.add(9, 22, 1, 4, c.trim, true);
  s.add(18, 21, 5, 6, c.skin); s.add(18, 21, 5, 1, c.hair, true); s.add(19, 24, 3, 1, c.eye, true);
  s.add(0, 23, 3, 5, c.legs);
}
// Tenues de Dex : variantes de palette.
export const OUTFITS = {
  scene: { label: 'Scène', need: null },
  nuit: { label: 'Nuit', need: 'unlocked', top: '#3b2f8c', top2: '#261e63', trim: '#2fd6c3', legs: '#1a1a2e', shoe: '#2fd6c3', hair: '#ff4fa3', hairL: '#ffc1de', phones: '#ffd23f' },
  or: { label: 'Or', need: 'secretFound', top: '#e8b923', top2: '#a87f10', trim: '#fff6c9', legs: '#f2ead8', shoe: '#e8b923', hair: '#f2ead8', hairL: '#ffffff', phones: '#2fd6c3' },
};
const R = [[[-3, 0], [3, 1]], [[-1, 2], [1, 0]], [[3, 1], [-3, 0]], [[1, 0], [-1, 2]]];
const makeFrames = (DEX) => [
  ['idle0', (s) => body(s, {}, DEX)],
  ['idle1', (s) => body(s, { bob: 1 }, DEX)],
  ...R.map((l, i) => ['run' + i, (s) => body(s, { l1: l[0], l2: l[1], bob: i % 2, a1: [l[1][0] > 0 ? 1 : -1, 0, 0], a2: [l[0][0] > 0 ? 1 : -1, 0, 0] }, DEX)]),
  ['jump', (s) => body(s, { l1: [-1, 2], l2: [2, 3], a1: [0, 0, 1], a2: [0, 0, 1] }, DEX)],
  ['fall', (s) => body(s, { l1: [-2, 0], l2: [2, 1], a1: [-2, -2, 0], a2: [2, -2, 0] }, DEX)],
  ['slide', (s) => slidePose(s, DEX)],
  ['crouch0', (s) => crouchPose(s, DEX, 0)],
  ['crouch1', (s) => crouchPose(s, DEX, 1)],
  ['dance0', (s) => body(s, { l1: [-3, 0], l2: [3, 0], a1: [0, 0, 1], a2: [1, 1, 0] }, DEX)],
  ['dance1', (s) => body(s, { face: 1, l1: [-2, 0], l2: [2, 0] }, DEX)],
  ['dance2', (s) => body(s, { bob: 1, l1: [-1, 0], l2: [1, 2], a1: [-1, 1, 0], a2: [0, 0, 1] }, DEX)],
  ['dance3', (s) => body(s, { face: 1, bob: 1, l1: [-3, 1], l2: [3, 0] }, DEX)],
  ['hurt', (s) => body(s, { ko: 1, l1: [-2, 1], l2: [2, 0], a1: [0, 0, 1], a2: [0, 0, 1] }, DEX)],
  ['g_stand', (s) => body(s, {}, GUARD)],
  ['g_walk0', (s) => body(s, { l1: [-2, 0], l2: [2, 1] }, GUARD)],
  ['g_walk1', (s) => body(s, { l1: [2, 1], l2: [-2, 0], bob: 1 }, GUARD)],
  ['g_groove0', (s) => body(s, { a1: [0, 0, 1], l1: [-2, 0], l2: [2, 0] }, GUARD)],
  ['g_groove1', (s) => body(s, { a2: [0, 0, 1], bob: 1, l1: [-1, 0], l2: [1, 1] }, GUARD)],
  ['g_stun', (s) => downPose(s, GUARD)],
];
// Le Chef : survêtement bordeaux, chaîne dorée, crâne rasé. Repère 32 px de large, pieds à y = 38.
export const BOSS_W = 34, BOSS_H = 42;
function bossPose(s, k, mode) {
  const skin = '#c98a64', suit = '#8c1f3d', suit2 = '#6a1530', gold = '#ffd23f', f = mode === 'charge' ? 2 : 0, up = mode === 'windup' || mode === 'groove';
  if (mode === 'down') { s.add(2, 28, 26, 10, suit); s.add(2, 34, 26, 2, gold, true); s.add(27, 27, 5, 10, skin); s.add(28, 31, 3, 1, '#0c0c12', true); return; }
  s.add(8 + k, 36, 7, 2, '#f2ead8'); s.add(16 - k, 36, 7, 2, '#f2ead8');
  s.add(9 + k, 28, 5, 8, '#3a1020'); s.add(17 - k, 28, 5, 8, '#3a1020');
  if (up) { s.add(3, 4, 4, 12, suit2); s.add(3, 2, 4, 3, skin, true); } else { s.add(3, 14, 4, 12, suit2); s.add(3, 25, 4, 3, skin, true); }
  s.add(6 + f, 13, 20, 16, suit); s.add(22 + f, 13, 4, 16, suit2, true); s.add(6 + f, 21, 20, 2, gold, true);
  s.add(13 + f, 14, 7, 1, gold, true); s.add(15 + f, 15, 3, 2, gold, true);
  s.add(11 + f * 2, 3, 10, 10, skin); s.add(11 + f * 2, 3, 10, 1, '#e0a680', true); s.add(11 + f * 2, 12, 10, 1, '#a56a48', true);
  if (mode === 'dazed') { s.add(14, 6, 2, 2, '#ffffff', true); s.add(18, 6, 2, 2, '#ffffff', true); s.add(15, 10, 4, 2, '#6a3a2a', true); }
  else { s.add(14 + f * 2, 6, 7, 2, '#0c0c12', true); s.add(16 + f * 2, 10, 4, 1, '#6a3a2a', true); }
  if (up && mode === 'windup' || mode === 'groove' && k) { s.add(25, 4, 4, 12, suit); s.add(25, 2, 4, 3, skin, true); } else { s.add(25 + f, 14, 4, 12, suit); s.add(25 + f, 25, 4, 3, skin, true); }
}
const BOSS_FRAMES = [['walk0', 0, 'walk'], ['walk1', 1, 'walk'], ['windup', 0, 'windup'], ['charge0', 0, 'charge'], ['charge1', 2, 'charge'],
  ['dazed', 0, 'dazed'], ['groove0', 0, 'groove'], ['groove1', 1, 'groove'], ['down', 0, 'down']];
export function buildBossAtlas(doc) {
  const img = doc.createElement('canvas');
  img.width = BOSS_W * BOSS_FRAMES.length; img.height = BOSS_H;
  const g = img.getContext('2d'), idx = {};
  BOSS_FRAMES.forEach(([name, k, mode], i) => { const s = sheet(); bossPose(s, k, mode); s.flush(g, i * BOSS_W + 1, 3); idx[name] = i; });
  return { img, idx };
}
export function buildAtlas(doc, outfit) {
  const FRAMES = makeFrames({ ...DEX, ...(OUTFITS[outfit] || {}) });
  const img = doc.createElement('canvas');
  img.width = CELL_W * FRAMES.length; img.height = CELL_H;
  const g = img.getContext('2d'), idx = {};
  FRAMES.forEach(([name, fn], i) => { const s = sheet(); fn(s); s.flush(g, i * CELL_W + 1, 3); idx[name] = i; });
  return { img, idx };
}
