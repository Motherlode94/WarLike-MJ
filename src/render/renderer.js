import { T, VW, VH, TILE } from '../core/config.js';
import { castRay, tileAt } from '../physics/physics.js';
import { eyeOf, VISION } from '../ai/guard.js';
import { buildAtlas, CELL_W, CELL_H } from './sprites.js';

const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

function farLayer(doc) {                       // mur du fond : panneaux et tubes néon
  const c = doc.createElement('canvas'); c.width = 400; c.height = VH; const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, VH); grad.addColorStop(0, '#160c28'); grad.addColorStop(1, '#2b1244');
  g.fillStyle = grad; g.fillRect(0, 0, 400, VH);
  for (let i = 0; i < 8; i++) { R(g, i * 50, 16, 1, 192, '#22143a'); R(g, i * 50 + 6, 40, 38, 60, '#1d1133'); R(g, i * 50 + 6, 40, 38, 1, '#34205a'); }
  const tube = (x, y, w, h, c) => { g.globalAlpha = 0.18; R(g, x - 2, y - 2, w + 4, h + 4, c); g.globalAlpha = 0.9; R(g, x, y, w, h, c); g.globalAlpha = 1; };
  tube(30, 120, 44, 2, '#ff4fa3'); tube(30, 126, 30, 2, '#2fd6c3'); tube(140, 30, 2, 50, '#ffd23f');
  tube(210, 130, 60, 2, '#2fd6c3'); tube(226, 122, 28, 2, '#ff4fa3'); tube(330, 28, 2, 40, '#ff4fa3'); tube(338, 28, 2, 26, '#2fd6c3');
  for (let i = 0; i < 6; i++) { tube(108 + i * 4, 150 - (i % 3) * 6, 2, 10 + (i % 3) * 6, '#ffd23f'); }   // égaliseur néon
  return c;
}
function midLayer(doc) {                       // silhouettes : bar, enceintes, public
  const c = doc.createElement('canvas'); c.width = 400; c.height = VH; const g = c.getContext('2d');
  const D = '#120a20';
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
  const c = doc.createElement('canvas'); c.width = level.w * T; c.height = level.h * T; const g = c.getContext('2d');
  for (let ty = 0; ty < level.h; ty++) for (let tx = 0; tx < level.w; tx++) {
    const t = tileAt(level, tx, ty), x = tx * T, y = ty * T, above = ty > 0 ? tileAt(level, tx, ty - 1) : 1;
    if (t === TILE.WALL || t === TILE.VENT) {
      if (ty === level.h - 1) {                 // piste de danse
        R(g, x, y, T, T, tx % 2 ? '#3b2a63' : '#4a2f7a'); R(g, x + 2, y + 4, 12, 10, tx % 2 ? '#463374' : '#573a8c');
        R(g, x, y, T, 2, '#ff4fa3'); R(g, x, y + 2, T, 1, '#7a2a5c');
      } else {
        R(g, x, y, T, T, '#2a1b3d'); R(g, x, y + 7, T, 1, '#1c1130'); R(g, x, y + 15, T, 1, '#1c1130');
        const o = (tx + ty) % 2; R(g, x + (o ? 4 : 12), y, 1, 7, '#1c1130'); R(g, x + (o ? 12 : 4), y + 8, 1, 7, '#1c1130');
        R(g, x + 1, y + 1, 5, 1, '#3a2754'); R(g, x + 9, y + 9, 4, 1, '#3a2754');
        if (above === TILE.EMPTY) R(g, x, y, T, 2, '#6b4fa0');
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
  const atlas = buildAtlas(doc), far = farLayer(doc), mid = midLayer(doc);
  let tiles = null;
  const pool = Array.from({ length: 80 }, () => ({ live: 0 }));       // particules réutilisées (object pooling)
  const sprite = (name, x, y, w, h, flip) => {
    const sx = atlas.idx[name] * CELL_W, dx = Math.round(x + w / 2 - CELL_W / 2), dy = Math.round(y + h - CELL_H + 1);
    if (flip) { g.save(); g.translate(dx + CELL_W, dy); g.scale(-1, 1); g.drawImage(atlas.img, sx, 0, CELL_W, CELL_H, 0, 0, CELL_W, CELL_H); g.restore(); }
    else g.drawImage(atlas.img, sx, 0, CELL_W, CELL_H, dx, dy, CELL_W, CELL_H);
  };
  const cone = (level, ox, oy, ang, half, range, hot) => {
    g.beginPath(); g.moveTo(ox, oy);
    for (let i = 0; i <= 12; i++) { const a = ang - half + 2 * half * i / 12, d = castRay(level, ox, oy, a, range); g.lineTo(ox + Math.cos(a) * d, oy + Math.sin(a) * d); }
    g.closePath(); g.fillStyle = hot ? 'rgba(255,90,77,.4)' : 'rgba(255,210,63,.18)'; g.fill();
  };
  const cassette = (x, y, c) => { R(g, x - 6, y - 4, 12, 8, '#150c22'); R(g, x - 5, y - 3, 10, 6, c); R(g, x - 4, y - 2, 8, 2, '#ff4fa3'); R(g, x - 3, y + 1, 2, 2, '#150c22'); R(g, x + 1, y + 1, 2, 2, '#150c22'); };

  return {
    setLevel(level) { tiles = tileLayer(doc, level); },
    burst(x, y, c, n, up) {
      for (const q of pool) { if (n <= 0) break; if (q.live > 0) continue; n--;
        q.live = q.max = 0.4 + Math.random() * 0.4; q.x = x; q.y = y; q.c = c;
        q.vx = (Math.random() - 0.5) * 90; q.vy = up ? -40 - Math.random() * 70 : (Math.random() - 0.5) * 60; }
    },
    stepParticles(dt) { for (const q of pool) if (q.live > 0) { q.live -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 160 * dt; } },
    draw(game, alpha) {
      const { level, p, guards, cams, time, lights } = game;
      const cx = Math.round(game.cam.px + (game.cam.x - game.cam.px) * alpha);
      for (let i = -1; i < 2; i++) g.drawImage(far, i * 400 - Math.round(cx * 0.25) % 400, 0);
      if (lights) for (let i = -1; i < 2; i++) g.drawImage(mid, i * 400 - Math.round(cx * 0.5) % 400, 0);
      if (lights) {                              // projecteurs mobiles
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
        R(g, h - 12, floor - 34, 24, 2, '#ffd23f');
        for (let i = 0; i < 5; i++) R(g, h - 10 + i * 4, floor - 32, 4, 32, i % 2 ? '#7a1f3d' : '#9c2a50');
      }
      // porte de service, interrupteur, sortie
      if (!level.doorOpen) { R(g, 56 * T, 11 * T, 32, 32, '#6a6f90'); for (let i = 0; i < 4; i++) R(g, 56 * T + 2, 11 * T + 3 + i * 8, 28, 2, '#8a8fb0'); R(g, 56 * T + 14, 11 * T + 12, 4, 4, '#ff5a4d'); }
      R(g, level.sw.x - 4, level.sw.y - 5, 8, 10, '#150c22'); R(g, level.sw.x - 3, level.sw.y - 4, 6, 8, '#55497a');
      R(g, level.sw.x - 1, level.sw.y + (level.switchOn ? 0 : -3), 2, 3, level.switchOn ? '#2fd6c3' : '#ff5a4d');
      const open = game.tapes === level.tapes.length;
      R(g, level.exit - 1, floor - 31, 18, 31, '#150c22'); R(g, level.exit + 1, floor - 29, 14, 29, open ? '#2fd6c3' : '#3a2040');
      R(g, level.exit + 11, floor - 15, 2, 3, '#ffd23f'); R(g, level.exit, floor - 40, 16, 7, '#150c22'); R(g, level.exit + 2, floor - 38, 12, 3, open ? '#9af5e8' : '#ff5a4d');
      // objets
      for (const t of level.tapes) if (t.on) cassette(t.x, t.y + Math.round(Math.sin(time * 4 + t.x) * 2), '#f2ead8');
      if (level.gold.on) cassette(level.gold.x, level.gold.y + Math.round(Math.sin(time * 4) * 2), '#ffd23f');
      for (const n of level.notes) if (n.on) { const y = n.y + Math.round(Math.sin(time * 5 + n.x) * 2); R(g, n.x - 3, y + 1, 4, 3, '#2fd6c3'); R(g, n.x, y - 5, 1, 7, '#2fd6c3'); R(g, n.x + 1, y - 5, 3, 2, '#2fd6c3'); }
      // champs de vision
      for (const m of cams) cone(level, m.x, m.y, m.ang, 0.28, 104, m.sees);
      for (const q of guards) if (q.state !== 'stun' && q.state !== 'groove') { const e = eyeOf(q); cone(level, e.x, e.y, e.ang, VISION.half, VISION.range, q.sees || q.state === 'alert'); }
      for (const m of cams) { R(g, m.x - 6, m.y - 4, 12, 6, '#150c22'); R(g, m.x - 5, m.y - 3, 10, 4, '#c9c2e8'); R(g, m.x - 1 + Math.round(Math.cos(m.ang) * 3), m.y + 1, 3, 3, m.sees ? '#ff5a4d' : '#ffd23f'); }
      // gardes
      g.font = '8px "Press Start 2P", monospace'; g.textAlign = 'center';
      for (const q of guards) {
        const x = q.px + (q.x - q.px) * alpha;
        const f = q.state === 'stun' ? 'g_stun' : q.state === 'groove' ? 'g_groove' + (Math.floor(time * 5) % 2) : q.x !== q.px ? 'g_walk' + (Math.floor(q.walk) % 2) : 'g_stand';
        sprite(f, x, q.y, q.w, q.h, q.dir < 0);
        const mark = q.state === 'alert' ? '!' : q.state === 'suspect' || q.state === 'investigate' ? '?' : q.state === 'groove' ? '♪' : q.state === 'stun' ? 'z' : '';
        if (mark) { g.fillStyle = q.state === 'alert' ? '#ff5a4d' : q.state === 'groove' ? '#2fd6c3' : '#ffd23f'; g.fillText(mark, x + 6, q.y - 4 - (q.state === 'stun' ? -16 : 0)); }
      }
      // Dex
      const x = p.px + (p.x - p.px) * alpha, y = p.py + (p.y - p.py) * alpha;
      if (!(p.inv > 0 && Math.floor(time * 20) % 2)) {
        const f = p.inv > 1.2 ? 'hurt' : p.sliding ? 'slide' : p.crouch ? 'crouch' + (p.vx ? Math.floor(p.run) % 2 : 0) : p.dance > 0 ? 'dance' + (Math.floor((1.1 - p.dance) * 8) % 4)
          : !p.ground ? (p.vy < 0 ? 'jump' : 'fall') : p.vx ? 'run' + (Math.floor(p.run) % 4) : 'idle' + (Math.floor(time * 2) % 2);
        g.globalAlpha = p.hidden ? 0.4 : 1; sprite(f, x, y, p.w, p.h, p.face < 0); g.globalAlpha = 1;
        if (p.hidden) for (let i = 0; i < 3; i++) R(g, Math.round(x) - 5 + i * 8, floor - 32, 4, 32, '#9c2a50');
      }
      const dk = game.disc;
      if (dk) { R(g, Math.round(dk.x) - 4, Math.round(dk.y) - 2, 8, 4, '#150c22'); R(g, Math.round(dk.x) - 3, Math.round(dk.y) - 1, 6, 2, '#3a3350'); R(g, Math.round(dk.x) - 1, Math.round(dk.y) - 1, 2, 2, '#ff4fa3'); }
      if (game.ring > 0) { g.globalAlpha = game.ring; g.strokeStyle = '#ffd23f'; g.beginPath(); g.arc(game.ringX, game.ringY, (1 - game.ring) * 110, 0, 7); g.stroke(); g.globalAlpha = 1; }
      // grille du conduit (premier plan) et particules
      for (let ty = 2; ty < 4; ty++) for (let tx = 56; tx < 58; tx++) { g.globalAlpha = 0.82; R(g, tx * T, ty * T, T, T, '#2a1b3d'); g.globalAlpha = 1; for (let i = 0; i < 4; i++) R(g, tx * T, ty * T + 2 + i * 4, T, 1, '#4a3570'); }
      for (const q of pool) if (q.live > 0) { g.globalAlpha = Math.min(1, q.live / q.max * 1.5); R(g, Math.round(q.x), Math.round(q.y), 2, 2, q.c); }
      g.globalAlpha = 1; g.restore();
      if (game.flash > 0) { g.globalAlpha = game.flash * 0.5; R(g, 0, 0, VW, VH, '#ff5a4d'); g.globalAlpha = 1; }
    },
  };
}
