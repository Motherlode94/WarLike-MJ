// Spectres : ils traversent les murs en va-et-vient, ne voient rien mais blessent au contact.
// On ne peut pas les assommer ; la danse les éloigne quelques secondes.
export function makeGhost(d, i) {
  return { a: d.a, b: d.b, speed: d.speed, x: d.a, px: d.a, base: d.y, y: d.y, t: i * 2, away: 0, w: 14, h: 18 };
}
export function updateGhost(g, p, dt, ev) {
  g.px = g.x;
  if (g.away > 0) { g.away -= dt; return; }
  g.t += dt * g.speed;
  g.x = g.a + (g.b - g.a) * (1 - Math.cos(g.t)) / 2;
  g.y = g.base + Math.sin(g.t * 3) * 3;
  if (!p.hidden && p.x + p.w > g.x + 2 && p.x < g.x + g.w - 2 && p.y + p.h > g.y + 2 && p.y < g.y + g.h - 2) ev.hit = g;
}
export function banish(ghosts, x, y, r) {
  let n = 0;
  for (const g of ghosts) if (g.away <= 0 && Math.hypot(g.x + g.w / 2 - x, g.y + g.h / 2 - y) < r) { g.away = 6; n++; }
  return n;
}
