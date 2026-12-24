import { PH } from '../core/config.js';
import { boxHits, moveBody } from '../physics/physics.js';

export function makePlayer(x, y) {
  return { x, y, px: x, py: y, w: 10, h: 28, vx: 0, vy: 0, ground: false, face: 1, jumps: 0, coy: 0, buf: 0,
    sliding: false, slideT: 0, hidden: false, dance: 0, inv: 0, hp: 3, groove: 50, run: 0 };
}
// inp = { held, pressed } ; ev reçoit jump, land, slide, dance, noGroove, act.
export function updatePlayer(p, inp, level, dt, ev) {
  const { held, pressed } = inp;
  p.px = p.x; p.py = p.y;
  if (p.inv > 0) p.inv -= dt;
  const mv = (held.r ? 1 : 0) - (held.l ? 1 : 0);
  if (p.dance > 0) { p.dance -= dt; p.vx = 0; }
  else {
    p.hidden = !!held.d && p.ground && !p.sliding && level.hides.some((h) => Math.abs(p.x + p.w / 2 - h) < 8);
    if (p.sliding) {
      p.slideT -= dt;
      if (p.slideT <= 0) {
        if (!boxHits(level, p.x, p.y - 14, p.w, 28)) { p.sliding = false; p.y -= 14; p.h = 28; }
        else { if (mv) p.face = mv; p.vx = p.face * 110; }   // coincé sous un plafond bas : on continue de glisser
      }
    } else if (p.hidden) p.vx = 0;
    else {
      p.vx = mv * PH.run; if (mv) p.face = mv;
      if (pressed.slide && p.ground) { p.sliding = true; p.slideT = 0.42; p.h = 14; p.y += 14; p.vx = p.face * PH.slide; ev.slide = true; }
      else if (pressed.dance && p.ground) {
        if (p.groove >= 40) { p.groove -= 40; p.dance = 1.1; p.vx = 0; ev.dance = true; } else ev.noGroove = true;
      }
      if (pressed.act) ev.act = true;
    }
    if (pressed.jump) p.buf = 0.12;
    if (p.buf > 0 && !p.sliding && !p.hidden && p.dance <= 0) {
      if (p.coy > 0) { p.vy = -PH.jump; p.jumps = 1; p.coy = 0; p.buf = 0; ev.jump = 1; }
      else if (p.jumps < 2) { p.vy = -PH.jump2; p.jumps = 2; p.buf = 0; ev.jump = 2; }
    }
  }
  p.buf -= dt;
  p.vy = Math.min(p.vy + PH.g * dt, PH.maxFall);
  const wasAir = !p.ground;
  moveBody(level, p, dt);
  if (p.ground) { p.coy = 0.09; p.jumps = 0; if (wasAir) ev.land = true; }
  else { p.coy -= dt; if (p.jumps === 0 && p.coy <= 0) p.jumps = 1; }
  if (p.ground && p.vx) p.run += dt * 12;
}
