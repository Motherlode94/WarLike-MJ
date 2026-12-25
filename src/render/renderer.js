import { T, VW, VH, TILE } from '../core/config.js';
import { castRay, tileAt } from '../physics/physics.js';
import { eyeOf, VISION } from '../ai/guard.js';
import { SENTINEL } from '../ai/sentinel.js';
import { buildAtlas, buildBossAtlas, CELL_W, CELL_H, BOSS_W, BOSS_H } from './sprites.js';

const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const THEMES = {
  club: { wall: '#2a1b3d', mortar: '#1c1130', hi: '#3a2754', top: '#6b4fa0', beams: true },
  street: { wall: '#27304f', mortar: '#182038', hi: '#36426a', top: '#8fa0d8', beams: false },
  metro: { wall: '#1f3d44', mortar: '#142a30', hi: '#2d555e', top: '#9ad8d0', beams: false },
  lab: { wall: '#22323a', mortar: '#14212a', hi: '#31464f', top: '#7fe0c0', beams: false },
  studio: { wall: '#2b2b33', mortar: '#1a1a20', hi: '#3c3c48', top: '#a8a8c0', beams: true },
  manor: { wall: '#3a2a22', mortar: '#241812', hi: '#4f3a2e', top: '#b08a5a', beams: false },
};
const canvas = (doc, w, h) => { const c = doc.createElement('canvas'); c.width = w; c.height = h; return c; };

function farLayer(doc, theme) {
  const c = canvas(doc, 400, VH), g = c.getContext('2d'), grad = g.createLinearGradient(0, 0, 0, VH);
  if (theme === 'street') {                     // ciel nocturne, lune, ligne d'immeubles lointains
    grad.addColorStop(0, '#0b1030'); grad.addColorStop(1, '#3a1d55'); g.fillStyle = grad; g.fillRect(0, 0, 400, VH);
    for (let i = 0; i < 40; i++) R(g, (i * 97) % 400, (i * 53) % 110, 1, 1, i % 3 ? '#8fa0d8' : '#ffffff');
    g.fillStyle = '#f3e3c0'; g.beginPath(); g.arc(310, 44, 16, 0, 7); g.fill(); g.fillStyle = '#d9c79c'; g.beginPath(); g.arc(315, 40, 4, 0, 7); g.fill();
    for (let i = 0; i < 12; i++) {
      const x = i * 34, h = 50 + ((i * 37) % 6) * 14; R(g, x, VH - 16 - h, 30, h, '#141a3a');
      for (let j = 0; j < 6; j++) if ((i * 5 + j * 3) % 4 === 0) R(g, x + 5 + (j % 3) * 8, VH - 10 - h + 8 + Math.floor(j / 3) * 14, 3, 4, '#ffd27a');
    }
    return c;
  }
  if (theme === 'lab') {                        // panneaux techniques, cuves, voyants
    grad.addColorStop(0, '#0b1a20'); grad.addColorStop(1, '#16303a'); g.fillStyle = grad; g.fillRect(0, 0, 400, VH);
    for (let i = 0; i < 8; i++) { R(g, i * 50, 16, 1, 192, '#10242c'); R(g, i * 50 + 4, 30, 42, 50, '#0f2028'); R(g, i * 50 + 4, 30, 42, 1, '#1e3a44'); R(g, i * 50 + 8, 36, 3, 3, i % 3 ? '#7fe0c0' : '#ff5a4d'); R(g, i * 50 + 14, 36, 18, 1, '#1e3a44'); R(g, i * 50 + 14, 40, 12, 1, '#1e3a44'); }
    [[60, 110], [210, 104], [330, 112]].forEach(([x, y]) => { R(g, x, y, 30, 80, '#0c1c22'); R(g, x + 3, y + 6, 24, 66, '#12333a'); g.globalAlpha = 0.35; R(g, x + 3, y + 30, 24, 42, '#7fe0c0'); g.globalAlpha = 1; R(g, x - 2, y, 34, 4, '#1e3a44'); R(g, x - 2, y + 76, 34, 6, '#1e3a44'); });
    R(g, 0, 150, 400, 2, '#1e3a44'); R(g, 0, 156, 400, 1, '#14262e');
    return c;
  }
  if (theme === 'studio') {                     // toile de fond peinte, châssis de décor, grill technique
    grad.addColorStop(0, '#2a1a4a'); grad.addColorStop(0.6, '#c2557a'); grad.addColorStop(1, '#f2a65a'); g.fillStyle = grad; g.fillRect(0, 0, 400, VH);
    g.fillStyle = '#ffe0a0'; g.beginPath(); g.arc(200, 150, 26, 0, 7); g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = '#3a2248'; g.beginPath(); g.moveTo(i * 80 - 40, 208); g.lineTo(i * 80, 150 - (i % 2) * 20); g.lineTo(i * 80 + 50, 208); g.fill(); }
    R(g, 0, 0, 400, 30, '#15151c'); for (let i = 0; i < 20; i++) { R(g, i * 20, 22, 20, 2, '#2e2e3a'); R(g, i * 20 + 9, 0, 2, 22, '#22222c'); }
    [0, 133, 266, 398].forEach((x) => R(g, x, 30, 2, 178, '#15151c'));
    return c;
  }
  if (theme === 'manor') {                      // papier peint, cadres vides, fenêtres sur la lune
    grad.addColorStop(0, '#1a1f1c'); grad.addColorStop(1, '#232b22'); g.fillStyle = grad; g.fillRect(0, 0, 400, VH);
    for (let i = 0; i < 20; i++) { R(g, i * 20 + 9, 16, 1, 192, '#1f2620'); for (let j = 0; j < 8; j++) R(g, i * 20 + 8, 24 + j * 24 + (i % 2) * 12, 3, 3, '#2c372c'); }
    [[40, 130], [240, 126]].forEach(([x, y]) => { R(g, x, y, 34, 44, '#0f1310'); R(g, x + 2, y + 2, 30, 40, '#1c2a3c'); R(g, x + 16, y + 2, 2, 40, '#0f1310'); R(g, x + 2, y + 22, 30, 2, '#0f1310'); g.fillStyle = '#d9dcc0'; g.beginPath(); g.arc(x + 25, y + 12, 5, 0, 7); g.fill(); });
    [[130, 136, 26, 32], [320, 132, 22, 28], [176, 142, 16, 20]].forEach(([x, y, w, h]) => { R(g, x, y, w, h, '#6a5230'); R(g, x + 2, y + 2, w - 4, h - 4, '#141a16'); });
    R(g, 0, 190, 400, 18, '#2a1e18'); R(g, 0, 190, 400, 2, '#4f3a2e');
    return c;
  }
  if (theme === 'metro') {                      // tunnel : voûtes, câbles, feux de signalisation
    grad.addColorStop(0, '#07151a'); grad.addColorStop(1, '#12303a'); g.fillStyle = grad; g.fillRect(0, 0, 400, VH);
    for (let i = 0; i < 5; i++) { R(g, i * 80, 16, 6, 192, '#0c2228'); R(g, i * 80 + 6, 16, 2, 192, '#183a44'); g.strokeStyle = '#183a44'; g.beginPath(); g.arc(i * 80 + 43, 90, 37, Math.PI, 0); g.stroke(); }
    R(g, 0, 60, 400, 1, '#2d555e'); R(g, 0, 66, 400, 1, '#1a3a44'); R(g, 0, 150, 400, 10, '#0c2228'); R(g, 0, 150, 400, 2, '#ffd23f');
    [[30, 100, '#ff5a4d'], [190, 104, '#2fd6c3'], [350, 98, '#ffd23f']].forEach(([x, y, col]) => { R(g, x - 2, y - 2, 7, 7, '#07151a'); R(g, x, y, 3, 3, col); });
    return c;
  }
  grad.addColorStop(0, '#160c28'); grad.addColorStop(1, '#2b1244'); g.fillStyle = grad; g.fillRect(0, 0, 400, VH);
  for (let i = 0; i < 8; i++) { R(g, i * 50, 16, 1, 192, '#22143a'); R(g, i * 50 + 6, 40, 38, 60, '#1d1133'); R(g, i * 50 + 6, 40, 38, 1, '#34205a'); }
  const tube = (x, y, w, h, col) => { g.globalAlpha = 0.18; R(g, x - 2, y - 2, w + 4, h + 4, col); g.globalAlpha = 0.9; R(g, x, y, w, h, col); g.globalAlpha = 1; };
  tube(30, 120, 44, 2, '#ff4fa3'); tube(30, 126, 30, 2, '#2fd6c3'); tube(140, 30, 2, 50, '#ffd23f');
  tube(210, 130, 60, 2, '#2fd6c3'); tube(226, 122, 28, 2, '#ff4fa3'); tube(330, 28, 2, 40, '#ff4fa3'); tube(338, 28, 2, 26, '#2fd6c3');
  for (let i = 0; i < 6; i++) tube(108 + i * 4, 150 - (i % 3) * 6, 2, 10 + (i % 3) * 6, '#ffd23f');
  return c;
}
function midLayer(doc, theme) {
  const c = canvas(doc, 400, VH), g = c.getContext('2d'), D = theme === 'street' ? '#0e1228' : '#120a20';
  if (theme === 'street') {                     // immeubles proches, enseignes, château d'eau
    [[0, 90, 70], [90, 120, 60], [170, 70, 90], [280, 110, 80]].forEach(([x, y, w], i) => {
      R(g, x, y, w, VH - y, D); R(g, x, y, w, 2, '#1c2446');
      for (let j = 0; j < 12; j++) if ((i + j) % 3) R(g, x + 8 + (j % 4) * 14, y + 12 + Math.floor(j / 4) * 22, 6, 8, (i * 3 + j) % 5 === 0 ? '#ffd27a' : '#161d3c');
    });
    R(g, 196, 48, 20, 16, D); R(g, 200, 64, 2, 8, D); R(g, 210, 64, 2, 8, D); R(g, 194, 44, 24, 4, D);
    g.globalAlpha = 0.85; R(g, 100, 132, 2, 30, '#ff4fa3'); R(g, 106, 132, 2, 20, '#2fd6c3'); R(g, 300, 124, 40, 2, '#ffd23f'); R(g, 300, 130, 26, 2, '#ff4fa3'); g.globalAlpha = 1;
    return c;
  }
  if (theme === 'lab') {                        // paillasses et bras articulés en silhouette
    const D2 = '#08141a';
    R(g, 20, 180, 70, 6, D2); R(g, 24, 186, 4, 22, D2); R(g, 82, 186, 4, 22, D2); R(g, 40, 168, 8, 12, D2); R(g, 56, 172, 5, 8, D2); R(g, 68, 164, 6, 16, D2);
    R(g, 190, 120, 4, 88, D2); R(g, 190, 120, 40, 4, D2); R(g, 226, 120, 4, 26, D2); R(g, 220, 146, 16, 4, D2);
    R(g, 300, 184, 60, 6, D2); R(g, 304, 190, 4, 18, D2); R(g, 352, 190, 4, 18, D2); R(g, 320, 170, 20, 14, D2); R(g, 323, 173, 14, 8, '#12333a');
    return c;
  }
  if (theme === 'studio') {                     // pieds de projecteurs, caméra sur trépied, fauteuil pliant
    const D2 = '#0d0d12';
    [[50, 120], [250, 110]].forEach(([x, y]) => { R(g, x, y, 2, 88, D2); R(g, x - 8, y - 12, 18, 12, D2); R(g, x - 6, y - 10, 14, 8, '#ffe9a8'); g.fillStyle = D2; g.beginPath(); g.moveTo(x - 10, 208); g.lineTo(x + 1, 190); g.lineTo(x + 12, 208); g.fill(); });
    R(g, 150, 150, 22, 14, D2); R(g, 172, 154, 8, 6, D2); R(g, 144, 146, 8, 8, D2); g.fillStyle = D2; g.beginPath(); g.moveTo(146, 208); g.lineTo(160, 164); g.lineTo(176, 208); g.lineTo(172, 208); g.lineTo(160, 172); g.lineTo(150, 208); g.fill();
    R(g, 330, 176, 20, 3, D2); R(g, 330, 160, 20, 3, D2); R(g, 330, 160, 2, 48, D2); R(g, 348, 160, 2, 48, D2);
    return c;
  }
  if (theme === 'manor') {                      // meubles et chandeliers en silhouette
    const D2 = '#0e0f0c';
    R(g, 20, 170, 50, 38, D2); R(g, 16, 166, 58, 5, D2); R(g, 200, 150, 30, 58, D2); R(g, 196, 146, 38, 5, D2); R(g, 208, 160, 14, 14, '#1c1a14');
    [[110, 160], [300, 156]].forEach(([x, y]) => { R(g, x, y, 2, 48, D2); R(g, x - 8, y, 18, 2, D2); [-8, 0, 8].forEach((d) => { R(g, x + d, y - 6, 2, 6, D2); R(g, x + d, y - 9, 2, 3, '#ffd27a'); }); });
    R(g, 340, 176, 44, 32, D2); R(g, 340, 168, 6, 10, D2); R(g, 378, 168, 6, 10, D2);
    return c;
  }
  if (theme === 'metro') {                      // piliers du quai et bancs
    for (let i = 0; i < 4; i++) { R(g, i * 100 + 40, 16, 14, 192, '#0a1c22'); R(g, i * 100 + 36, 16, 22, 6, '#0a1c22'); R(g, i * 100 + 36, 196, 22, 12, '#0a1c22'); R(g, i * 100 + 42, 30, 2, 160, '#14323a'); }
    R(g, 120, 188, 40, 4, '#0a1c22'); R(g, 124, 192, 3, 16, '#0a1c22'); R(g, 153, 192, 3, 16, '#0a1c22');
    return c;
  }
  R(g, 0, 176, 400, 32, D);
  [[20, 150, 26, 58], [150, 134, 30, 74], [300, 146, 24, 62]].forEach(([x, y, w, h]) => {
    R(g, x, y, w, h, D); R(g, x + 2, y + 2, w - 4, 1, '#2a1b3d');
    g.fillStyle = '#241536'; g.beginPath(); g.arc(x + w / 2, y + h * 0.35, w * 0.3, 0, 7); g.fill(); g.beginPath(); g.arc(x + w / 2, y + h * 0.75, w * 0.22, 0, 7); g.fill();
    R(g, x + w - 5, y + 4, 2, 2, '#ff4fa3');
  });
  for (let i = 0; i < 14; i++) { const x = 60 + i * 23 + (i % 3) * 5, y = 170 + (i % 4) * 3; g.fillStyle = D; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); R(g, x - 6, y + 4, 12, 30, D); }
  return c;
}
function tileLayer(doc, level) {
  const c = canvas(doc, level.w * T, level.h * T), g = c.getContext('2d'), th = THEMES[level.theme], street = level.theme === 'street';
  for (let ty = 0; ty < level.h; ty++) for (let tx = 0; tx < level.w; tx++) {
    const t = tileAt(level, tx, ty), x = tx * T, y = ty * T, above = ty > 0 ? tileAt(level, tx, ty - 1) : 1;
    if (t === TILE.WALL || t === TILE.VENT) {
      if (ty === level.h - 1 && street) {       // chaussée
        R(g, x, y, T, T, '#2a2a38'); R(g, x, y, T, 2, '#6a6f90'); R(g, x, y + 2, T, 1, '#1a1a26'); if (tx % 2) R(g, x + 3, y + 8, 10, 2, '#ffd23f');
      } else if (ty === level.h - 1 && level.theme === 'lab') {     // dalles techniques
        R(g, x, y, T, T, '#2c3e46'); R(g, x, y, T, 2, '#7fe0c0'); R(g, x, y + 2, T, 1, '#14212a'); R(g, x + 15, y + 3, 1, 13, '#1c2c33'); R(g, x + 2, y + 6, 2, 2, '#3d555f');
      } else if (ty === level.h - 1 && level.theme === 'studio') {  // sol de plateau, marques au ruban
        R(g, x, y, T, T, '#3a3a44'); R(g, x, y, T, 2, '#a8a8c0'); R(g, x, y + 2, T, 1, '#1a1a20'); if (tx % 5 === 2) { R(g, x + 3, y + 7, 9, 2, '#ffd23f'); R(g, x + 7, y + 4, 2, 8, '#ffd23f'); }
      } else if (ty === level.h - 1 && level.theme === 'manor') {   // parquet
        R(g, x, y, T, T, '#5a3f28'); R(g, x, y, T, 2, '#b08a5a'); R(g, x, y + 2, T, 1, '#2e1f14'); R(g, x + (tx % 2 ? 4 : 11), y + 3, 1, 13, '#3e2a1a'); R(g, x + 2, y + 9, 5, 1, '#6e4f34');
      } else if (ty === level.h - 1 && level.theme === 'metro') {   // quai
        R(g, x, y, T, T, '#3a4a50'); R(g, x, y, T, 3, '#ffd23f'); R(g, x, y + 3, T, 1, '#8a6a10'); R(g, x + 7, y + 4, 1, 12, '#2a383d');
      } else if (ty === level.h - 1) {          // piste de danse
        R(g, x, y, T, T, tx % 2 ? '#3b2a63' : '#4a2f7a'); R(g, x + 2, y + 4, 12, 10, tx % 2 ? '#463374' : '#573a8c');
        R(g, x, y, T, 2, '#ff4fa3'); R(g, x, y + 2, T, 1, '#7a2a5c');
      } else {
        R(g, x, y, T, T, th.wall); R(g, x, y + 7, T, 1, th.mortar); R(g, x, y + 15, T, 1, th.mortar);
        const o = (tx + ty) % 2; R(g, x + (o ? 4 : 12), y, 1, 7, th.mortar); R(g, x + (o ? 12 : 4), y + 8, 1, 7, th.mortar);
        R(g, x + 1, y + 1, 5, 1, th.hi); R(g, x + 9, y + 9, 4, 1, th.hi);
        if (street && tx % 3 === 1 && ty % 2 === 0 && above !== TILE.EMPTY) { R(g, x + 4, y + 4, 8, 9, '#0c1024'); R(g, x + 5, y + 5, 6, 7, (tx * 7 + ty * 13) % 5 < 2 ? '#ffd27a' : '#161d3c'); }
        if (above === TILE.EMPTY) R(g, x, y, T, 2, th.top);
      }
    } else if (t === TILE.PLAT) {
      R(g, x, y, T, T, '#3b3560'); R(g, x, y, T, 3, '#c9c2e8'); R(g, x, y, T, 1, '#ffffff');
      for (let i = 0; i < 6; i++) { R(g, x + i * 2 + 2, y + 5 + i, 2, 1, '#23203f'); R(g, x + 12 - i * 2, y + 5 + i, 2, 1, '#23203f'); }
      R(g, x, y + 13, T, 1, '#2fd6c3'); R(g, x, y + 14, T, 2, '#1d1a36');
    } else if (t === TILE.SPEAKER) {
      R(g, x, y, T, T, '#55497a'); R(g, x + 1, y + 1, 14, 14, '#1a1424');
      g.fillStyle = '#3a3350'; g.beginPath(); g.arc(x + 8, y + 9, 5, 0, 7); g.fill();
      g.fillStyle = '#0d0a14'; g.beginPath(); g.arc(x + 8, y + 9, 2.5, 0, 7); g.fill(); R(g, x + 3, y + 2, 2, 2, '#2fd6c3');
    }
  }
  return c;
}

export function createRenderer(cv, doc) {
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  let atlas = buildAtlas(doc, 'scene');
  const bossAtlas = buildBossAtlas(doc);
  let tiles = null, far = null, mid = null, special = [];
  const pool = Array.from({ length: 80 }, () => ({ live: 0 }));       // particules réutilisées (object pooling)
  const blit = (a, cw, ch, name, x, y, w, h, flip) => {
    const sx = a.idx[name] * cw, dx = Math.round(x + w / 2 - cw / 2), dy = Math.round(y + h - ch + 1);
    if (flip) { g.save(); g.translate(dx + cw, dy); g.scale(-1, 1); g.drawImage(a.img, sx, 0, cw, ch, 0, 0, cw, ch); g.restore(); }
    else g.drawImage(a.img, sx, 0, cw, ch, dx, dy, cw, ch);
  };
  const sprite = (name, x, y, w, h, flip) => blit(atlas, CELL_W, CELL_H, name, x, y, w, h, flip);
  const cone = (level, ox, oy, ang, half, range, hot) => {
    g.beginPath(); g.moveTo(ox, oy);
    for (let i = 0; i <= 12; i++) { const a = ang - half + 2 * half * i / 12, d = castRay(level, ox, oy, a, range); g.lineTo(ox + Math.cos(a) * d, oy + Math.sin(a) * d); }
    g.closePath(); g.fillStyle = hot ? 'rgba(255,90,77,.4)' : 'rgba(255,210,63,.18)'; g.fill();
  };
  const cassette = (x, y, c) => { R(g, x - 6, y - 4, 12, 8, '#150c22'); R(g, x - 5, y - 3, 10, 6, c); R(g, x - 4, y - 2, 8, 2, '#ff4fa3'); R(g, x - 3, y + 1, 2, 2, '#150c22'); R(g, x + 1, y + 1, 2, 2, '#150c22'); };

  return {
    setOutfit(name) { atlas = buildAtlas(doc, name); },
    setLevel(level) {
      tiles = tileLayer(doc, level); far = farLayer(doc, level.theme); mid = midLayer(doc, level.theme); special = [];
      for (let ty = 0; ty < level.h; ty++) for (let tx = 0; tx < level.w; tx++) { const t = tileAt(level, tx, ty); if (t === TILE.DOOR || t === TILE.VENT) special.push([tx, ty, t]); }
    },
    burst(x, y, c, n, up) {
      for (const q of pool) { if (n <= 0) break; if (q.live > 0) continue; n--;
        q.live = q.max = 0.4 + Math.random() * 0.4; q.x = x; q.y = y; q.c = c;
        q.vx = (Math.random() - 0.5) * 90; q.vy = up ? -40 - Math.random() * 70 : (Math.random() - 0.5) * 60; }
    },
    stepParticles(dt) { for (const q of pool) if (q.live > 0) { q.live -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 160 * dt; } },
    draw(game, alpha) {
      const { level, p, guards, cams, time, lights, boss } = game, th = THEMES[level.theme];
      const cx = Math.round(game.cam.px + (game.cam.x - game.cam.px) * alpha);
      for (let i = -1; i < 2; i++) g.drawImage(far, i * 400 - Math.round(cx * 0.25) % 400, 0);
      if (lights) for (let i = -1; i < 2; i++) g.drawImage(mid, i * 400 - Math.round(cx * 0.5) % 400, 0);
      if (lights && th.beams) {                  // projecteurs mobiles
        g.globalCompositeOperation = 'lighter';
        ['#ff4fa3', '#2fd6c3', '#ffd23f', '#7a6bff'].forEach((c, i) => {
          const bx = 50 + i * 100 - (cx * 0.6) % 100, a = Math.sin(time * 0.9 + i * 1.9) * 0.5;
          g.globalAlpha = 0.1; g.fillStyle = c; g.beginPath(); g.moveTo(bx, 14);
          g.lineTo(bx + Math.sin(a - 0.16) * 230, 14 + Math.cos(a - 0.16) * 230); g.lineTo(bx + Math.sin(a + 0.16) * 230, 14 + Math.cos(a + 0.16) * 230); g.fill();
        });
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      }
      g.save(); g.translate(-cx, 0);
      g.drawImage(tiles, cx, 0, VW, VH, cx, 0, VW, VH);
      const floor = (level.h - 1) * T;
      for (const h of level.hides) {             // rideaux (cachettes)
        R(g, h.x - 12, h.y - 34, 24, 2, '#ffd23f');
        for (let i = 0; i < 5; i++) R(g, h.x - 10 + i * 4, h.y - 32, 4, 32, i % 2 ? '#7a1f3d' : '#9c2a50');
      }
      for (const [tx, ty, t] of special) if (t === TILE.DOOR && !level.doorOpen) { R(g, tx * T, ty * T, T, T, '#6a6f90'); R(g, tx * T + 1, ty * T + 3, 14, 2, '#8a8fb0'); R(g, tx * T + 1, ty * T + 11, 14, 2, '#8a8fb0'); }
      if (level.sw) {
        R(g, level.sw.x - 4, level.sw.y - 5, 8, 10, '#150c22'); R(g, level.sw.x - 3, level.sw.y - 4, 6, 8, '#55497a');
        R(g, level.sw.x - 1, level.sw.y + (level.switchOn ? 0 : -3), 2, 3, level.switchOn ? '#2fd6c3' : '#ff5a4d');
      }
      const open = game.exitOpen, ey = level.exitY ?? floor;
      R(g, level.exit - 1, ey - 31, 18, 31, '#150c22'); R(g, level.exit + 1, ey - 29, 14, 29, open ? '#2fd6c3' : '#3a2040');
      R(g, level.exit + 11, ey - 15, 2, 3, '#ffd23f'); R(g, level.exit, ey - 40, 16, 7, '#150c22'); R(g, level.exit + 2, ey - 38, 12, 3, open ? '#9af5e8' : '#ff5a4d');
      for (const m of level.movers) {            // plateformes mobiles
        const mx = Math.round(m.px + (m.x - m.px) * alpha), my = Math.round(m.py + (m.y - m.py) * alpha);
        R(g, mx - 1, my - 1, m.w + 2, 8, '#150c22'); R(g, mx, my, m.w, 6, '#8a8fb0'); R(g, mx, my, m.w, 1, '#ffffff');
        for (let i = 0; i < m.w; i += 8) R(g, mx + i, my + 3, 4, 3, '#ffd23f');
      }
      for (const z of level.zaps || []) {        // dalles électrifiées
        const on = ((time + z.ph) % 3) < 1.5, soon = ((time + z.ph) % 3) > 2.5;
        R(g, z.x0, z.y, z.x1 - z.x0, 4, '#150c22'); R(g, z.x0 + 1, z.y + 1, z.x1 - z.x0 - 2, 2, on ? '#fff6a0' : soon ? '#8a7a20' : '#3d555f');
        if (on) for (let x = z.x0 + 3; x < z.x1 - 2; x += 7) { const hh = 3 + ((Math.floor(time * 18) + x) % 5) * 2; R(g, x, z.y - hh, 1, hh, '#fff6a0'); R(g, x + 1, z.y - hh + 2, 1, 2, '#ffffff'); }
      }
      for (const o of level.portals || []) for (const q of [o.a, o.b]) {     // portails
        const k = Math.floor(time * 8) % 3;
        R(g, q.x - 8, q.y - 2, 16, 2, '#150c22'); R(g, q.x - 7, q.y - 2, 14, 1, '#b07aff');
        g.globalAlpha = 0.25; R(g, q.x - 6, q.y - 30, 12, 28, '#b07aff'); g.globalAlpha = 0.8;
        for (let i = 0; i < 4; i++) R(g, q.x - 5 + ((i * 3 + k * 2) % 10), q.y - 6 - ((i * 7 + Math.floor(time * 20)) % 24), 1, 3, '#e6d0ff');
        g.globalAlpha = 1;
      }
      for (const c of level.consoles || []) {    // consoles
        R(g, c.x - 6, c.y - 6, 12, 14, '#150c22'); R(g, c.x - 5, c.y - 5, 10, 8, c.on ? '#12333a' : '#3a2040'); R(g, c.x - 3, c.y - 3, 6, 3, c.on ? '#7fe0c0' : '#ff5a4d'); R(g, c.x - 5, c.y + 4, 10, 3, '#55597a');
      }
      for (const b of level.belts || []) {       // tapis roulants : chevrons qui défilent dans le sens de la poussée
        R(g, b.x0, b.y, b.x1 - b.x0, 5, '#150c22'); R(g, b.x0, b.y + 1, b.x1 - b.x0, 3, '#55597a');
        const off = Math.floor(time * b.speed / 2) % 8;
        for (let x = b.x0 + ((off % 8) + 8) % 8; x < b.x1 - 3; x += 8) R(g, x, b.y + 1, 3, 3, '#ffd23f');
        R(g, b.x0, b.y, 3, 5, '#8a8fb0'); R(g, b.x1 - 3, b.y, 3, 5, '#8a8fb0');
      }
      for (const l of level.ladders || []) {     // échelles
        R(g, l.x - 6, l.y0 - 6, 2, l.y1 - l.y0 + 6, '#8a6a3a'); R(g, l.x + 4, l.y0 - 6, 2, l.y1 - l.y0 + 6, '#8a6a3a');
        for (let y = l.y0; y < l.y1; y += 6) R(g, l.x - 4, y, 8, 2, '#b08a5a');
      }
      for (const s of level.shadows || []) { g.globalAlpha = 0.5; R(g, s.x0, s.y - 34, s.x1 - s.x0, 34, '#05060a'); g.globalAlpha = 0.25; R(g, s.x0 - 6, s.y - 34, 6, 34, '#05060a'); R(g, s.x1, s.y - 34, 6, 34, '#05060a'); g.globalAlpha = 1; }
      for (const l of level.lasers || []) {      // faisceaux laser
        R(g, l.x - 3, l.y0 - 2, 6, 3, '#150c22'); R(g, l.x - 3, l.y1 - 1, 6, 3, '#150c22');
        if (((time + l.ph) % 3) < 1.8) { g.globalAlpha = 0.25; R(g, l.x - 2, l.y0, 5, l.y1 - l.y0, '#ff5a4d'); g.globalAlpha = 1; R(g, l.x, l.y0, 1, l.y1 - l.y0, l.cool > 0 ? '#ffffff' : '#ff5a4d'); }
        else if (((time + l.ph) % 3) > 2.6) { g.globalAlpha = 0.3; R(g, l.x, l.y0, 1, l.y1 - l.y0, '#ff5a4d'); g.globalAlpha = 1; }
      }
      for (const t of level.tapes) if (t.on) cassette(t.x, t.y + Math.round(Math.sin(time * 4 + t.x) * 2), '#f2ead8');
      if (level.gold && level.gold.on) cassette(level.gold.x, level.gold.y + Math.round(Math.sin(time * 4) * 2), '#ffd23f');
      for (const n of level.notes) if (n.on) { const y = n.y + Math.round(Math.sin(time * 5 + n.x) * 2); R(g, n.x - 3, y + 1, 4, 3, '#2fd6c3'); R(g, n.x, y - 5, 1, 7, '#2fd6c3'); R(g, n.x + 1, y - 5, 3, 2, '#2fd6c3'); }
      for (const m of cams) cone(level, m.x, m.y, m.ang, 0.28, 104, m.sees);
      for (const q of guards) if (q.state !== 'stun' && q.state !== 'groove') { const e = eyeOf(q); cone(level, e.x, e.y, e.ang, VISION.half, VISION.range, q.sees || q.state === 'alert'); }
      for (const m of cams) { if (m.ax != null) { R(g, m.x - 8, m.y - 7, 16, 2, Math.floor(time * 20) % 2 ? '#c9c2e8' : '#6a6f90'); R(g, m.x - 1, m.y - 6, 2, 3, '#150c22'); }
        R(g, m.x - 6, m.y - 4, 12, 6, '#150c22'); R(g, m.x - 5, m.y - 3, 10, 4, '#c9c2e8'); R(g, m.x - 1 + Math.round(Math.cos(m.ang) * 3), m.y + 1, 3, 3, m.sees ? '#ff5a4d' : '#ffd23f'); }
      g.font = '8px "Press Start 2P", monospace'; g.textAlign = 'center';
      for (const q of guards) {
        const x = q.px + (q.x - q.px) * alpha;
        const f = q.state === 'stun' ? 'g_stun' : q.state === 'groove' ? 'g_groove' + (Math.floor(time * 5) % 2) : q.x !== q.px ? 'g_walk' + (Math.floor(q.walk) % 2) : 'g_stand';
        sprite(f, x, q.y, q.w, q.h, q.dir < 0);
        const mark = q.state === 'alert' ? '!' : q.state === 'suspect' || q.state === 'investigate' ? '?' : q.state === 'groove' ? '♪' : q.state === 'stun' ? 'z' : '';
        if (mark) { g.fillStyle = q.state === 'alert' ? '#ff5a4d' : q.state === 'groove' ? '#2fd6c3' : '#ffd23f'; g.fillText(mark, x + 6, q.y - 4 + (q.state === 'stun' ? 16 : 0)); }
      }
      const sn = game.sentinel;
      if (sn) {                                  // la Sentinelle
        const sx = Math.round(sn.px + (sn.x - sn.px) * alpha);
        if (sn.down) { R(g, sx - 9, floor - 8, 18, 8, '#150c22'); R(g, sx - 8, floor - 7, 16, 6, '#55597a'); R(g, sx - 2, floor - 5, 4, 3, '#3a2040'); }
        else {
          if (sn.active) cone(level, sn.x, sn.y, sn.ang, SENTINEL.half, SENTINEL.range, sn.sees);
          R(g, sx - 1, 16, 2, sn.y - 22, '#55597a'); R(g, sx - 11, sn.y - 8, 22, 14, '#150c22'); R(g, sx - 10, sn.y - 7, 20, 12, '#c9c2e8'); R(g, sx - 10, sn.y - 7, 20, 2, '#ffffff');
          R(g, sx - 4 + Math.round(Math.cos(sn.ang) * 4), sn.y - 3, 8, 6, '#150c22'); R(g, sx - 2 + Math.round(Math.cos(sn.ang) * 4), sn.y - 1, 4, 3, sn.sees ? '#ff5a4d' : sn.active ? '#ffd23f' : '#3d555f');
          if (sn.active) { R(g, sx - 10, sn.y - 13, 20, 3, '#150c22'); R(g, sx - 10, sn.y - 13, Math.round(20 * sn.aw), 3, '#ff5a4d'); }
        }
      }
      const pr = game.producer;
      if (pr) {                                  // Le Producteur et sa nacelle
        const bx = Math.round(pr.px + (pr.x - pr.px) * alpha), by = Math.round(pr.y), s = pr.state;
        if (s === 'down') { R(g, bx - 4, by + 24, 28, 8, '#150c22'); R(g, bx - 3, by + 25, 26, 6, '#6a3fa0'); R(g, bx + 22, by + 23, 6, 8, '#d9a07a'); }
        else if (!(s === 'recoil' && Math.floor(time * 20) % 2)) {
          R(g, bx - 7, by + 31, 34, 5, '#150c22'); R(g, bx - 6, by + 32, 32, 3, s === 'tired' ? '#55597a' : '#2fd6c3');
          if (s !== 'tired') { g.globalAlpha = 0.35; R(g, bx - 2, by + 36, 24, 6 + (Math.floor(time * 12) % 3) * 2, '#9af5e8'); g.globalAlpha = 1; }
          R(g, bx + 3, by + 9, 14, 23, '#150c22'); R(g, bx + 4, by + 10, 12, 14, '#6a3fa0'); R(g, bx + 13, by + 10, 3, 14, '#4a2a78'); R(g, bx + 9, by + 10, 2, 9, '#ffd23f');
          R(g, bx + 5, by + 24, 4, 7, '#2a1a44'); R(g, bx + 11, by + 24, 4, 7, '#2a1a44');
          R(g, bx + 4, by, 12, 11, '#150c22'); R(g, bx + 5, by + 2, 10, 8, '#d9a07a'); R(g, bx + 5, by + 1, 10, 3, '#f2ead8'); R(g, bx + 6, by + 5, 8, 2, s === 'tired' ? '#d9a07a' : '#ffd23f');
          const up = s === 'aim'; R(g, bx + (up ? 17 : 1), by + (up ? 2 : 12), 3, 9, '#6a3fa0'); R(g, bx + (up ? 17 : 1), by + (up ? 0 : 20), 3, 3, '#d9a07a');
          if (up) { R(g, bx + 15, by - 4, 8, 3, '#150c22'); R(g, bx + 18, by - 4, 2, 3, '#ff4fa3'); }
        }
        if (s !== 'down' && pr.active) {
          for (let i = 0; i < 4; i++) R(g, bx + i * 7 - 4, by - 12, 5, 4, i < pr.hp ? '#ff5a4d' : '#3a2040');
          if (s === 'aim') { g.globalAlpha = 0.35; g.strokeStyle = '#ff5a4d'; g.beginPath(); g.moveTo(bx + 10, by + 12); g.lineTo(pr.lx, pr.ly); g.stroke(); g.globalAlpha = 1; }
          if (s === 'tired') { g.fillStyle = '#ffd23f'; g.fillText('* *', bx + 10, by - 16); }
        }
        for (const d of pr.discs) { R(g, Math.round(d.x) - 4, Math.round(d.y) - 2, 8, 4, '#150c22'); R(g, Math.round(d.x) - 3, Math.round(d.y) - 1, 6, 2, '#3a3350'); R(g, Math.round(d.x) - 1, Math.round(d.y) - 1, 2, 2, '#ffd23f'); }
      }
      if (boss) {                                // Le Chef
        const x = boss.px + (boss.x - boss.px) * alpha, s = boss.state;
        const f = s === 'down' ? 'down' : s === 'windup' ? 'windup' : s === 'charge' ? 'charge' + (Math.floor(boss.walk) % 2) : s === 'dazed' ? 'dazed'
          : s === 'groove' ? 'groove' + (Math.floor(time * 5) % 2) : 'walk' + (Math.floor(boss.walk) % 2);
        if (!(s === 'recoil' && Math.floor(time * 20) % 2)) blit(bossAtlas, BOSS_W, BOSS_H, f, x - 6, boss.y, 32, boss.h, boss.dir < 0);
        if (s !== 'down' && boss.active) {
          for (let i = 0; i < 3; i++) R(g, Math.round(x) + i * 8 - 2, boss.y - 16, 6, 4, i < boss.hp ? '#ff5a4d' : '#3a2040');
          const mark = s === 'windup' ? '!' : s === 'dazed' ? '* *' : s === 'groove' ? '♪' : '';
          if (mark) { g.fillStyle = s === 'windup' ? '#ff5a4d' : '#ffd23f'; g.fillText(mark, x + 10, boss.y - 20); }
        }
      }
      const x = p.px + (p.x - p.px) * alpha, y = p.py + (p.y - p.py) * alpha;
      if (!(p.inv > 0 && Math.floor(time * 20) % 2)) {
        const f = p.inv > 1.2 ? 'hurt' : p.sliding ? 'slide' : p.crouch ? 'crouch' + (p.vx ? Math.floor(p.run) % 2 : 0) : p.dance > 0 ? 'dance' + (Math.floor((1.1 - p.dance) * 8) % 4)
          : p.climb ? 'jump' : !p.ground ? (p.vy < 0 ? 'jump' : 'fall') : p.vx ? 'run' + (Math.floor(p.run) % 4) : 'idle' + (Math.floor(time * 2) % 2);
        g.globalAlpha = p.hidden ? 0.4 : 1; sprite(f, x, y, p.w, p.h, p.face < 0); g.globalAlpha = 1;
        if (p.hidden && !p.crouch) for (let i = 0; i < 3; i++) R(g, Math.round(x) - 5 + i * 8, Math.round(y + p.h) - 32, 4, 32, '#9c2a50');
      }
      if (game.prompt) {                         // rappel de l'action possible, au-dessus de Dex
        const tw = Math.ceil(g.measureText(game.prompt).width) + 8, tx = Math.round(x + p.w / 2), ty = Math.round(y) - 20;
        R(g, tx - tw / 2, ty, tw, 12, 'rgba(13,7,24,.88)'); R(g, tx - tw / 2, ty + 11, tw, 1, '#ffd23f'); g.fillStyle = '#ffd23f'; g.fillText(game.prompt, tx, ty + 9);
      }
      for (const q of game.ghosts) if (q.away <= 0) {       // spectres
        const gx = Math.round(q.px + (q.x - q.px) * alpha), gy = Math.round(q.y);
        g.globalAlpha = 0.2; R(g, gx - 2, gy - 2, 18, 22, '#9af5e8'); g.globalAlpha = 0.75;
        R(g, gx + 2, gy, 10, 2, '#e8fff8'); R(g, gx, gy + 2, 14, 12, '#e8fff8');
        for (let i = 0; i < 4; i++) R(g, gx + i * 4 - (Math.floor(time * 6) % 2), gy + 14, 3, 3 + (i % 2), '#e8fff8');
        g.globalAlpha = 1; R(g, gx + 3, gy + 5, 2, 3, '#150c22'); R(g, gx + 9, gy + 5, 2, 3, '#150c22'); R(g, gx + 5, gy + 10, 4, 1, '#150c22');
      }
      const dk = game.disc;
      if (dk) { R(g, Math.round(dk.x) - 4, Math.round(dk.y) - 2, 8, 4, '#150c22'); R(g, Math.round(dk.x) - 3, Math.round(dk.y) - 1, 6, 2, '#3a3350'); R(g, Math.round(dk.x) - 1, Math.round(dk.y) - 1, 2, 2, '#ff4fa3'); }
      if (game.ring > 0) { g.globalAlpha = game.ring; g.strokeStyle = '#ffd23f'; g.beginPath(); g.arc(game.ringX, game.ringY, (1 - game.ring) * 110, 0, 7); g.stroke(); g.globalAlpha = 1; }
      for (const [tx, ty, t] of special) if (t === TILE.VENT) {     // grille du conduit, au premier plan
        g.globalAlpha = 0.82; R(g, tx * T, ty * T, T, T, th.wall); g.globalAlpha = 1; for (let i = 0; i < 4; i++) R(g, tx * T, ty * T + 2 + i * 4, T, 1, '#4a3570');
      }
      for (const q of pool) if (q.live > 0) { g.globalAlpha = Math.min(1, q.live / q.max * 1.5); R(g, Math.round(q.x), Math.round(q.y), 2, 2, q.c); }
      g.globalAlpha = 1; g.restore();
      if (game.flash > 0) { g.globalAlpha = game.flash * 0.5; R(g, 0, 0, VW, VH, '#ff5a4d'); g.globalAlpha = 1; }
    },
  };
}
