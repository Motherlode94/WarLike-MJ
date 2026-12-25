import { T, TILE } from '../core/config.js';

export function tileAt(level, tx, ty) {
  if (tx < 0 || ty < 0 || tx >= level.w || ty >= level.h) return TILE.WALL;
  return level.tiles[ty * level.w + tx];
}
export function solidAt(level, tx, ty) {
  const t = tileAt(level, tx, ty);
  return t === TILE.WALL || t === TILE.PLAT || t === TILE.SPEAKER || (t === TILE.DOOR && !level.doorOpen);
}
export function boxHits(level, x, y, w, h) {
  const x0 = Math.floor(x / T), x1 = Math.floor((x + w - 0.01) / T);
  const y0 = Math.floor(y / T), y1 = Math.floor((y + h - 0.01) / T);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (solidAt(level, tx, ty)) return true;
  return false;
}
// Déplace un corps {x,y,w,h,vx,vy} axe par axe et le recale contre les tuiles solides.
export function moveBody(level, b, dt) {
  let nx = b.x + b.vx * dt;
  if (boxHits(level, nx, b.y, b.w, b.h)) {
    nx = b.vx > 0 ? Math.floor((nx + b.w) / T) * T - b.w : Math.floor(nx / T) * T + T;
    b.vx = 0; b.wall = true;
  } else b.wall = false;
  b.x = nx;
  let ny = b.y + b.vy * dt;
  b.ground = false;
  if (boxHits(level, b.x, ny, b.w, b.h)) {
    if (b.vy > 0) { ny = Math.floor((ny + b.h) / T) * T - b.h; b.ground = true; }
    else ny = Math.floor(ny / T) * T + T;
    b.vy = 0;
  }
  b.y = ny;
}
// Plateformes mobiles : va-et-vient lissé entre (ax, ay) et (bx, by).
export function updateMovers(level, dt) {
  for (const m of level.movers || []) {
    m.px = m.x; m.py = m.y; m.t += dt * m.speed;
    const k = (1 - Math.cos(m.t)) / 2;
    m.x = m.ax + (m.bx - m.ax) * k; m.y = m.ay + (m.by - m.ay) * k; m.dx = m.x - m.px; m.dy = m.y - m.py;
  }
}
// À appeler avant de déplacer le corps : il suit la plateforme sur laquelle il se tient.
export function carry(level, b) {
  const m = b.on; if (!m) return;
  if (!boxHits(level, b.x + m.dx, b.y, b.w, b.h)) b.x += m.dx;
  b.y = m.y - b.h;
}
// À appeler après moveBody : on ne se pose sur une plateforme mobile que par le dessus.
export function landOnMovers(level, b, prevBottom) {
  b.on = null;
  if (b.vy < 0) return;
  for (const m of level.movers || []) {
    const bottom = b.y + b.h;
    if (b.x + b.w > m.x && b.x < m.x + m.w && prevBottom <= m.y + 3 && bottom >= m.y && bottom <= m.y + 12) {
      b.y = m.y - b.h; b.vy = 0; b.ground = true; b.on = m; return;
    }
  }
}
// Distance parcourue par un rayon avant le premier obstacle (max si rien).
export function castRay(level, ox, oy, ang, max) {
  const dx = Math.cos(ang) * 2, dy = Math.sin(ang) * 2;
  let d = 0, x = ox, y = oy;
  while (d < max) {
    x += dx; y += dy; d += 2;
    if (solidAt(level, Math.floor(x / T), Math.floor(y / T))) return d;
  }
  return max;
}
