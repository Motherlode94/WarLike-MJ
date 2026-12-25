import { PH } from '../core/config.js';
import { boxHits, moveBody, carry, landOnMovers } from '../physics/physics.js';

export const NOISE = { run: 36, land: 80 };   // rayon du bruit, en pixels

export function makePlayer(x, y) {
  return { x, y, px: x, py: y, w: 10, h: 28, vx: 0, vy: 0, ground: false, face: 1, jumps: 0, coy: 0, buf: 0,
    sliding: false, slideT: 0, crouch: false, climb: false, hidden: false, dance: 0, inv: 0, hp: 3, groove: 50, run: 0, noise: 0, tp: 0 };
}
const canStand = (p, level) => !boxHits(level, p.x, p.y - 14, p.w, 28);
// inp = { held, pressed } ; ev reçoit jump, land, slide, dance, noGroove, act.
export function updatePlayer(p, inp, level, dt, ev) {
  const { held, pressed } = inp;
  p.px = p.x; p.py = p.y; p.noise = 0;
  carry(level, p);
  if (p.inv > 0) p.inv -= dt;
  const mv = (held.r ? 1 : 0) - (held.l ? 1 : 0);
  const pc0 = p.x + p.w / 2;
  const lad = (level.ladders || []).find((l) => Math.abs(pc0 - l.x) < 8 && p.y + p.h > l.y0 - 4 && p.y < l.y1);
  if (p.climb && (!lad || mv)) { p.climb = false; p.coy = 0.09; }          // on lâche l'échelle en partant de côté
  else if (!p.climb && lad && !p.sliding && !p.crouch && p.dance <= 0 && ((held.jump && p.y + p.h > lad.y0 + 1) || (held.d && !p.ground))) { p.climb = true; p.hidden = false; }
  if (p.climb) {                                // haut (saut maintenu) pour monter, bas pour descendre
    p.x = lad.x - p.w / 2; p.vx = 0; p.vy = held.jump ? -70 : held.d ? 70 : 0; p.buf = 0; p.jumps = 0;
    moveBody(level, p, dt); p.on = null;
    if (p.y + p.h < lad.y0 - 3) p.y = lad.y0 - 3 - p.h;
    if (p.ground) p.climb = false;
    if (p.vy) p.run += dt * 8;
    return;
  }
  if (p.dance > 0) { p.dance -= dt; p.vx = 0; }
  else {
    if (p.sliding) {
      p.hidden = false; p.slideT -= dt;
      if (p.slideT <= 0) {
        if (canStand(p, level)) { p.sliding = false; p.y -= 14; p.h = 28; }
        else { if (mv) p.face = mv; p.vx = p.face * 110; }   // coincé sous un plafond bas : on continue de glisser
      }
    } else {
      const curtain = level.hides.some((h) => Math.abs(p.x + p.w / 2 - h.x) < 8 && Math.abs(p.y + p.h - h.y) < 2);
      // Bas appuyé en pleine course déclenche la glissade ; bas à l'arrêt accroupit (ou cache devant un rideau).
      const slideNow = !p.crouch && p.ground && (pressed.slide || (pressed.d && mv !== 0 && !curtain));
      const wantLow = !!held.d && p.ground && !curtain && !slideNow;
      if (p.crouch && !wantLow && canStand(p, level)) { p.crouch = false; p.y -= 14; p.h = 28; }
      else if (!p.crouch && wantLow) { p.crouch = true; p.h = 14; p.y += 14; }
      const hideCurtain = !!held.d && p.ground && curtain && !p.crouch;
      const shade = p.crouch && (level.shadows || []).some((s) => p.x + p.w / 2 > s.x0 && p.x + p.w / 2 < s.x1 && Math.abs(p.y + p.h - s.y) < 2);
      p.hidden = hideCurtain || shade;          // derrière un rideau on ne bouge plus, dans l'ombre on avance accroupi
      if (hideCurtain) p.vx = 0;
      else {
        p.vx = mv * (p.crouch ? PH.run * 0.45 : PH.run); if (mv) p.face = mv;
        if (slideNow) { p.sliding = true; p.slideT = 0.42; p.h = 14; p.y += 14; p.vx = p.face * PH.slide; ev.slide = true; }
        else if (!p.crouch && pressed.dance && p.ground) {
          if (p.groove >= 40) { p.groove -= 40; p.dance = 1.1; p.vx = 0; ev.dance = true; } else ev.noGroove = true;
        }
        if (pressed.act) ev.act = true;
      }
    }
    if (pressed.jump) p.buf = 0.12;
    if (p.buf > 0 && !p.sliding && !p.crouch && !p.hidden && p.dance <= 0) {
      if (p.coy > 0) { p.vy = -PH.jump; p.jumps = 1; p.coy = 0; p.buf = 0; ev.jump = 1; }
      else if (p.jumps < 2) { p.vy = -PH.jump2; p.jumps = 2; p.buf = 0; ev.jump = 2; }
    }
  }
  p.buf -= dt;
  p.vy = Math.min(p.vy + PH.g * dt, PH.maxFall);
  const wasAir = !p.ground, fall = p.vy, bottom = p.y + p.h;
  // Tapis roulant : il pousse Dex tant qu'il a les pieds dessus (la poussée n'est pas un bruit de course).
  const belt = p.ground && (level.belts || []).find((b) => Math.abs(bottom - b.y) < 2 && p.x + p.w / 2 > b.x0 && p.x + p.w / 2 < b.x1);
  const own = p.vx; if (belt) p.vx += belt.speed;
  moveBody(level, p, dt);
  if (belt && p.vx) p.vx = own;
  if (!p.ground) landOnMovers(level, p, bottom); else p.on = null;
  if (p.ground) {
    p.coy = 0.09; p.jumps = 0;
    if (wasAir) { ev.land = true; if (fall > 330) p.noise = NOISE.land; }
    if (!p.noise && !p.crouch && Math.abs(p.vx) >= PH.run) p.noise = NOISE.run;   // courir ou glisser s'entend, marcher accroupi non
  } else { p.coy -= dt; if (p.jumps === 0 && p.coy <= 0) p.jumps = 1; }
  if (p.ground && p.vx) p.run += dt * (p.crouch ? 6 : 12);
  // Portails jumelés : poser le pied sur l'un transporte sur l'autre, avec un court délai avant de pouvoir repartir.
  if (p.tp > 0) p.tp -= dt;
  else if (p.ground) for (const o of level.portals || []) for (const [a, b] of [[o.a, o.b], [o.b, o.a]]) {
    if (Math.abs(p.x + p.w / 2 - a.x) < 6 && Math.abs(p.y + p.h - a.y) < 3) { p.x = p.px = b.x - p.w / 2; p.y = p.py = b.y - p.h; p.tp = 1.2; p.on = null; ev.tp = true; return; }
  }
}
