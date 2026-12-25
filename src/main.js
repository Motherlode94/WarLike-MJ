import { T, VW, DT, VERSION } from './core/config.js';
import { createInput, DEFAULT_KEYS, rebind } from './input/input.js';
import { buildClub } from './level/club.js';
import { buildStreet } from './level/street.js';
import { buildMetro, laserHits } from './level/metro.js';
import { OUTFITS } from './render/sprites.js';
import { buildManor } from './level/manor.js';
import { buildStudio } from './level/studio.js';
import { buildLab, zapHits } from './level/lab.js';
import { buildRoofs } from './level/roofs.js';
import { buildFinale } from './level/finale.js';
import { makeSentinel, updateSentinel } from './ai/sentinel.js';
import { makeProducer, updateProducer, hitProducer, tired } from './ai/producer.js';
import { makeGhost, updateGhost, banish } from './ai/ghost.js';
import { makePlayer, updatePlayer } from './player/player.js';
import { makeGuard, updateGuard, canSee, distract } from './ai/guard.js';
import { makeBoss, updateBoss, hitBoss, vulnerable } from './ai/boss.js';
import { solidAt, updateMovers } from './physics/physics.js';
import { createRenderer } from './render/renderer.js';
import { audio } from './audio/audio.js';
import { load, store } from './save/save.js';
import { createUI, fmtTime } from './ui/ui.js';

const LEVELS = [buildClub, buildStreet, buildMetro, buildManor, buildStudio, buildLab, buildRoofs, buildFinale];
const NAMES = LEVELS.map((f) => f().name);
const $ = (id) => document.getElementById(id);
const storage = (() => { try { return window.localStorage; } catch (e) { return { getItem: () => null, setItem() {} }; } })();
const save = load(storage);
let keys = save.keys || DEFAULT_KEYS, waitingKey = null;
const input = createInput(document, window, keys);
// Tranquille : gardes lents à repérer, cinq cœurs, vies illimitées, boss vulnérables plus longtemps.
const DIFF = { easy: { aware: 0.5, hp: 5, lives: Infinity, ease: 1.5 }, normal: { aware: 0.8, hp: 4, lives: 5, ease: 1.2 }, hard: { aware: 1.3, hp: 3, lives: 3, ease: 1 } };
const diff = () => DIFF[save.settings.difficulty] || DIFF.easy;
const tune = (L) => { L.aware = diff().aware; L.ease = diff().ease; };
const KEY_LABELS = { l: 'Gauche', r: 'Droite', d: 'Bas (cacher, s\'accroupir, glisser)', jump: 'Saut, monter', slide: 'Glissade (touche directe)', act: 'Action', dance: 'Danse', pause: 'Pause' };
const keyName = (c) => ({ ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Espace', ShiftLeft: 'Maj gauche', ShiftRight: 'Maj droite', Escape: 'Échap' })[c] || c.replace(/^Key|^Digit/, '');
const renderer = createRenderer($('cv'), document);
if (!OUTFITS[save.outfit]) save.outfit = 'scene';
renderer.setOutfit(save.outfit);
const game = { state: 'menu', idx: 0, level: null, p: null, guards: [], cams: [], ghosts: [], boss: null, sentinel: null, producer: null, cam: { x: 0, px: 0 }, time: 0, score: 0, lives: 3, tapes: 0, cp: -1,
  alarms: 0, flash: 0, lights: save.settings.lights, disc: null, ring: 0, ringX: 0, ringY: 0, exitOpen: false };
let toastT = 0;
const say = (t) => { $('toast').textContent = t; $('toast').hidden = false; toastT = 1.8; };

function loadLevel(i) {
  game.idx = i; game.level = LEVELS[i](); tune(game.level); game.startScore = game.score;
  renderer.setLevel(game.level);
  game.guards = game.level.guards.map(makeGuard);
  game.cams = game.level.cams.map((c, n) => ({ ...c, ph: n * 1.7, ang: Math.PI / 2, aw: 0, cool: 0, sees: false }));
  game.boss = game.level.boss ? makeBoss(game.level.boss) : null;
  game.ghosts = (game.level.ghosts || []).map(makeGhost);
  game.sentinel = game.level.sentinel ? makeSentinel(game.level.sentinel) : null;
  game.producer = game.level.producer ? makeProducer(game.level.producer) : null;
  game.p = makePlayer(game.level.spawn.x, game.level.spawn.y); game.p.hp = diff().hp;
  game.safe = null; game.time = 0; game.tapes = 0; game.cp = -1; game.alarms = 0; game.disc = null; game.ring = 0; game.exitOpen = false; game.cam.x = game.cam.px = 0;
}
function newGame(i) { game.score = 0; game.lives = diff().lives; loadLevel(i); start(); }
function start() { game.state = 'play'; ui.hide(); audio.unlock(save.settings); audio.music(true, game.idx); if (save.last !== game.idx) { save.last = game.idx; store(storage, save); } }
// Rappel affiché au-dessus de Dex quand une action est possible à cet endroit.
function promptFor() {
  const p = game.p, L = game.level, pc = p.x + p.w / 2, feet = p.y + p.h, mid = p.y + p.h / 2, b = game.boss, pr = game.producer;
  if (p.hidden || p.climb || p.dance > 0 || p.sliding) return '';
  if (pr && tired(pr) && Math.abs(pr.x + 10 - pc) < 30) return 'ACTION: frapper';
  if (b && vulnerable(b) && Math.abs(b.x + 10 - pc) < 30 && Math.abs(b.y + b.h - feet) < 8) return 'ACTION: frapper';
  if (game.guards.some((q) => q.state !== 'stun' && Math.abs(q.x + 6 - pc) < 22 && Math.abs(q.y + q.h - feet) < 6 && (q.state === 'groove' || (q.state !== 'alert' && (pc - q.x - 6) * q.dir < 0)))) return 'ACTION: assommer';
  if ((L.consoles || []).some((c) => !c.on && Math.hypot(c.x - pc, c.y - mid) < 22) || (L.sw && !L.switchOn && Math.hypot(L.sw.x - pc, L.sw.y - mid) < 22)) return 'ACTION: activer';
  if (p.ground && !p.crouch && L.hides.some((h) => Math.abs(pc - h.x) < 8 && Math.abs(feet - h.y) < 2)) return 'BAS: se cacher';
  if ((L.ladders || []).some((l) => Math.abs(pc - l.x) < 8 && feet > l.y0 + 1 && p.y < l.y1)) return 'SAUT: monter';
  if (p.ground && !p.crouch && (L.shadows || []).some((s) => pc > s.x0 && pc < s.x1 && Math.abs(feet - s.y) < 2)) return 'BAS: invisible';
  return '';
}
// Rappel permanent des touches sous l'image, sur ordinateur, avec les touches réellement affectées.
function keysBar() {
  const k = (id) => (keys[id] || []).slice(0, 1).map(keyName).join('') || '—';
  $('keysbar').innerHTML = [[k('l') + ' ' + k('r'), 'bouger'], [k('jump'), 'sauter, monter'], [k('d'), 'se baisser, se cacher ; en courant : glisser'], [k('act'), 'action'], [k('dance'), 'danser'], [k('pause'), 'pause']]
    .map(([a, b]) => `<span><kbd>${a}</kbd> ${b}</span>`).join('');
}
function applyPad() { document.body.classList.toggle('pad-stick', save.settings.pad === 'stick'); document.body.classList.toggle('pad-big', !!save.settings.big); }
function fullscreen() {
  try {
    if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
    const done = () => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} };
    const r = document.documentElement.requestFullscreen(); if (r && r.then) r.then(done).catch(() => {});
  } catch (e) {}
}
function respawn() {
  const L = game.level, at = game.cp < 0 ? L.spawn : L.checkpoints[game.cp], groove = Math.max(50, game.p.groove);
  game.p = makePlayer(at.x, at.y); game.p.groove = groove; game.p.inv = 2; game.p.hp = diff().hp;
  game.guards.forEach((g) => { g.x = g.px = g.home; g.state = 'patrol'; g.aw = 0; g.timer = 0; });
  if (game.sentinel && !game.sentinel.down) { game.sentinel.active = false; game.sentinel.aw = 0; }
  if (game.producer && game.producer.state !== 'down') { const hp = game.producer.hp; game.producer = makeProducer(L.producer); game.producer.hp = hp; }
  if (game.boss && game.boss.state !== 'down') { game.boss.x = game.boss.px = L.boss.x; game.boss.state = 'idle'; game.boss.active = false; }
}
function hurt(from) {
  const p = game.p; if (p.inv > 0) return;
  p.hp--; p.inv = 2; p.vy = -180; p.vx = (p.x < from.x ? -1 : 1) * 60; game.flash = 1; audio.sfx('hurt');
  renderer.burst(p.x + 5, p.y + 10, '#ff5a4d', 10);
  if (p.hp > 0) return;
  game.lives--;
  if (game.lives <= 0) { game.state = 'over'; audio.music(false); persist(); ui.show('over', { score: game.score }); }
  else { respawn(); say('Vie perdue : retour au dernier repère'); }
}
function persist() { if (game.score > save.best) save.best = game.score; store(storage, save); }
function finish() {
  const p = game.p, base = game.score, timeBonus = Math.max(0, 600 - Math.round(game.time * 4)), ghost = game.alarms ? 0 : 300, health = p.hp * 50 + (isFinite(game.lives) ? game.lives * 100 : 0);
  game.score += timeBonus + ghost + health;
  const record = game.score > save.best, last = game.idx === LEVELS.length - 1;
  save.unlocked = Math.max(save.unlocked || 0, Math.min(game.idx + 1, LEVELS.length - 1));
  if (last) { save.cleared = true; if (!save.bestTime || game.time < save.bestTime) save.bestTime = Math.round(game.time); }
  const secret = !game.level.gold.on, medal = !game.alarms && secret ? 3 : !game.alarms || secret ? 2 : 1, gained = game.score - (game.startScore || 0);
  const old = (save.levels || {})[game.idx] || { best: 0, time: 0, medal: 0 };
  save.levels = { ...(save.levels || {}), [game.idx]: { best: Math.max(old.best, gained), time: old.time ? Math.min(old.time, Math.round(game.time)) : Math.round(game.time), medal: Math.max(old.medal, medal) } };
  persist(); game.state = 'result'; audio.music(false); audio.sfx('win');
  ui.show('result', { medal, base, timeBonus, ghost, health, time: game.time, score: game.score, record, secret, name: game.level.name, next: !last, total: Object.values(save.levels).reduce((n, r) => n + r.best, 0), medals: Object.values(save.levels).filter((r) => r.medal === 3).length, count: LEVELS.length });
}
function simulate(inp, dt) {
  const { level: L, p, boss } = game, ev = {};
  game.time += dt;
  updateMovers(L, dt);
  updatePlayer(p, inp, L, dt, ev);
  if (L.pits) {                                // le vide : on perd un point de santé et on revient au dernier appui
    if (p.ground && !p.on && p.y + p.h < L.h * T - 2) game.safe = { x: p.x, y: p.y + p.h - 28 };
    else if (p.y + p.h >= L.h * T - 1 && game.safe) {
      hurt({ x: p.x });
      if (game.p !== p || game.state !== 'play') return;
      Object.assign(p, { x: game.safe.x, px: game.safe.x, y: game.safe.y, py: game.safe.y, h: 28, crouch: false, sliding: false, vx: 0, vy: 0, on: null }); say('Tombé dans le vide');
    }
  }
  const pc = p.x + p.w / 2;
  if (ev.jump) { audio.sfx(ev.jump === 2 ? 'jump2' : 'jump'); if (ev.jump === 2) renderer.burst(pc, p.y + p.h, '#9af5e8', 6); }
  if (ev.land) renderer.burst(pc, p.y + p.h - 1, '#c9c2e8', 4, true);
  if (ev.slide) audio.sfx('slide');
  if (ev.tp) { audio.sfx('dance'); renderer.burst(p.x + 5, p.y + 14, '#b07aff', 14, true); }
  if (p.sliding && p.ground) renderer.burst(pc - p.face * 6, p.y + p.h - 2, '#ffd0e6', 1, true);
  if (ev.noGroove) { audio.sfx('no'); say('Pas assez de groove'); }
  if (ev.dance) {
    audio.sfx('dance'); renderer.burst(pc, p.y, '#2fd6c3', 14, true); renderer.burst(pc, p.y + 8, '#ff4fa3', 10, true);
    let n = 0;
    for (const g of game.guards) if (g.state !== 'stun' && Math.abs(g.x + 6 - pc) < 120 && Math.abs(g.y - p.y) < 50) { g.state = 'groove'; g.timer = 5; g.aw = 0; n++; }
    game.score += n * 20;
    const sp = banish(game.ghosts, pc, p.y + p.h / 2, 120);
    if (boss && boss.active && (boss.state === 'idle' || boss.state === 'windup') && Math.abs(boss.x + 10 - pc) < 120) { boss.state = 'groove'; boss.timer = 1.8; say('Le Chef danse : frappe !'); }
    else say(sp ? 'Spectre éloigné' : n ? n + ' garde' + (n > 1 ? 's' : '') + ' dans le rythme' : 'Personne à portée');
  }
  if (ev.act) {
    const g = game.guards.find((q) => q.state !== 'stun' && Math.abs(q.x + 6 - pc) < 22 && Math.abs(q.y + q.h - p.y - p.h) < 6);
    const nearBoss = boss && boss.state !== 'down' && Math.abs(boss.x + 10 - pc) < 30 && Math.abs(boss.y + boss.h - p.y - p.h) < 8;
    const pr = game.producer, nearPr = pr && pr.state !== 'down' && Math.abs(pr.x + 10 - pc) < 30 && Math.abs(pr.y + pr.h - p.y - p.h) < 10;
    if (nearPr && tired(pr)) {
      hitProducer(pr); audio.sfx('ko'); renderer.burst(pr.x + 10, pr.y + 8, '#ffd23f', 14); game.flash = 0.4;
      if (pr.state === 'down') { game.score += 2000; audio.sfx('win'); say('Le Producteur est hors jeu +2000'); } else say('Touché ! Encore ' + pr.hp);
    } else if (nearPr) say('Attends qu\'il souffle');
    else if (nearBoss && vulnerable(boss)) {
      hitBoss(boss); audio.sfx('ko'); renderer.burst(boss.x + 10, boss.y + 8, '#ffd23f', 14); game.flash = 0.4;
      if (boss.state === 'down') { game.score += 1000; audio.sfx('win'); say('Le Chef est hors jeu +1000'); } else say('Touché ! Encore ' + boss.hp);
    } else if (nearBoss) say('Il faut d\'abord le sonner');
    else if (g && (g.state === 'groove' || (g.state !== 'alert' && (pc - g.x - 6) * g.dir < 0))) { g.state = 'stun'; g.timer = 10; g.aw = 0; game.score += 50; audio.sfx('ko'); renderer.burst(g.x + 6, g.y + 6, '#ffd23f', 8); say('Garde assommé +50'); }
    else if (g) say('Seulement de dos');
    else if (L.consoles && L.consoles.some((c) => !c.on && Math.hypot(c.x - pc, c.y - p.y - p.h / 2) < 22)) {
      const c = L.consoles.find((q) => !q.on && Math.hypot(q.x - pc, q.y - p.y - p.h / 2) < 22); c.on = true; audio.sfx('door'); renderer.burst(c.x, c.y, '#7fe0c0', 10, true);
      const left = L.consoles.filter((q) => !q.on).length;
      if (!left) { game.sentinel.down = true; game.score += 1000; audio.sfx('win'); game.flash = 0.4; say('Sentinelle hors service +1000'); } else say('Console activée : encore ' + left + ', elle accélère');
    }
    else if (L.sw && !L.switchOn && Math.hypot(L.sw.x - pc, L.sw.y - p.y - p.h / 2) < 22) { L.switchOn = L.doorOpen = true; audio.sfx('door'); say('Porte de service ouverte'); }
    else if (!game.disc && !p.hidden) {
      if (p.groove >= 15) { p.groove -= 15; game.disc = { x: pc + p.face * 6, y: p.y + 4, vx: p.face * 170, vy: -150 }; audio.sfx('jump2'); }
      else { audio.sfx('no'); say('Pas assez de groove'); }
    }
  }
  const dk = game.disc;
  if (dk) {                                    // le disque retombe, fait du bruit et attire les gardes proches
    dk.vy += 600 * dt; dk.x += dk.vx * dt; dk.y += dk.vy * dt;
    if (solidAt(L, Math.floor(dk.x / T), Math.floor(dk.y / T))) {
      dk.x -= dk.vx * dt; dk.y -= dk.vy * dt;
      const n = distract(game.guards, dk.x, dk.y, 110);
      game.ring = 1; game.ringX = dk.x; game.ringY = dk.y; game.disc = null; audio.sfx('ko'); renderer.burst(dk.x, dk.y, '#ff4fa3', 8);
      say(n ? n + ' garde' + (n > 1 ? 's' : '') + ' attiré' + (n > 1 ? 's' : '') + ' par le bruit' : 'Le disque tombe dans le vide');
    }
  }
  if (game.ring > 0) game.ring -= dt * 2;
  const gev = {};
  for (const g of game.guards) updateGuard(g, L, p, dt, gev);
  if (gev.alarm) { game.alarms++; audio.sfx('alarm'); say('Repéré !'); }
  if (gev.hit) hurt(gev.hit);
  const hev = {}; for (const q of game.ghosts) updateGhost(q, p, dt, hev);
  if (hev.hit) hurt(hev.hit);
  if (boss) {
    if (!boss.active && boss.state !== 'down' && p.x > L.boss.arena) { boss.active = true; say('Le Chef garde la sortie'); audio.sfx('alarm'); }
    const bev = {}; updateBoss(boss, L, p, dt, bev);
    if (bev.windup) audio.sfx('no');
    if (bev.crash) { audio.sfx('door'); game.flash = 0.3; renderer.burst(boss.x + 10, boss.y + 30, '#c9c2e8', 12, true); say('Sonné : frappe maintenant !'); }
    if (bev.hit) hurt(bev.hit);
  }
  const callGuards = (text) => {
    game.alarms++; audio.sfx('alarm'); say(text);
    game.guards.filter((g) => g.state === 'patrol' || g.state === 'suspect').sort((a, b) => Math.abs(a.x - pc) - Math.abs(b.x - pc)).slice(0, 2)
      .forEach((g) => { if (Math.abs(g.x - pc) < 320) { g.state = 'investigate'; g.tx = pc; g.timer = 0; g.aw = 0.5; } });
  };
  const pr = game.producer;
  if (pr) {
    if (!pr.active && pr.state !== 'down' && p.x > L.producer.arena) { pr.active = true; say('Le Producteur garde les bandes'); audio.sfx('alarm'); }
    const pev = {}; updateProducer(pr, L, p, dt, pev);
    if (pev.aim) audio.sfx('no');
    if (pev.throw) audio.sfx('jump2');
    if (pev.clack) renderer.burst(pev.clack.x, pev.clack.y, '#ffd23f', 5);
    if (pev.land) { audio.sfx('door'); say('Il souffle : frappe maintenant !'); }
    if (pev.hit) hurt(pev.hit);
    if (game.p !== p || game.state !== 'play') return;
  }
  for (const z of L.zaps || []) if (zapHits(z, game.time, p)) hurt({ x: p.x - p.face });
  const sn = game.sentinel;
  if (sn) {
    if (!sn.active && !sn.down && p.x > L.sentinel.arena) { sn.active = true; say('La Sentinelle surveille la salle'); audio.sfx('alarm'); }
    const sev = {}; updateSentinel(sn, L, p, L.consoles.filter((c) => c.on).length, dt, sev);
    if (sev.zap) { game.alarms++; hurt({ x: sn.x }); }
  }
  for (const l of L.lasers || []) {
    if (l.cool > 0) l.cool -= dt;
    else if (laserHits(l, game.time, p)) { l.cool = 3; game.flash = 0.3; callGuards('Laser franchi : les gardes arrivent'); }
  }
  for (const m of game.cams) {
    if (m.ax != null) m.x = m.ax + (m.bx - m.ax) * (1 - Math.cos(game.time * m.speed)) / 2;
    m.ang = Math.PI / 2 + Math.sin(game.time * 0.8 + m.ph) * 0.8;
    if (m.cool > 0) { m.cool -= dt; m.sees = false; continue; }
    m.sees = canSee(L, m.x, m.y, m.ang, 0.28, 104, p);
    m.aw = m.sees ? m.aw + 1.2 * (L.aware || 1) * dt : Math.max(0, m.aw - 0.4 * dt);
    if (m.aw >= 1) {
      m.aw = 0; m.cool = 4; callGuards(m.ax != null ? 'Drone : les gardes arrivent' : 'Caméra : les gardes arrivent');
    }
  }
  const near = (o, r) => o.on && Math.hypot(o.x - pc, o.y - p.y - p.h / 2) < r;
  for (const t of L.tapes) if (near(t, 14)) { t.on = false; game.tapes++; game.score += 100; audio.sfx('tape'); renderer.burst(t.x, t.y, '#ffd23f', 8); say(game.tapes === L.tapes.length ? 'Toutes les bandes : file vers la sortie' : 'Bande récupérée +100'); }
  for (const n of L.notes) {
    if (near(n, 14)) { n.on = false; n.t = 10; p.groove = Math.min(100, p.groove + 30); game.score += 25; audio.sfx('note'); renderer.burst(n.x, n.y, '#2fd6c3', 6); }
    else if (!n.on && n.respawn) { n.t -= dt; if (n.t <= 0) n.on = true; }
  }
  if (near(L.gold, 14)) { L.gold.on = false; game.score += 500; save.secretFound = true; audio.sfx('win'); renderer.burst(L.gold.x, L.gold.y, '#ffd23f', 16); say('Passage secret : bande d\'or +500'); }
  p.groove = Math.min(100, p.groove + 5 * dt);
  L.checkpoints.forEach((c, i) => { if (i > game.cp && p.x > c.x && Math.abs(p.y - c.y) < 40) { game.cp = i; p.hp = diff().hp; say('Repère atteint : santé rendue'); } });
  game.exitOpen = game.tapes === L.tapes.length && (!boss || boss.state === 'down') && (!sn || sn.down) && (!pr || pr.state === 'down');
  if (game.exitOpen && p.ground && Math.abs(pc - L.exit - 8) < 9 && Math.abs(p.y + p.h - (L.exitY ?? (L.h - 1) * T)) < 2) finish();
  game.cam.px = game.cam.x;
  const want = Math.max(0, Math.min(L.w * T - VW, pc - VW / 2 + p.face * 30));
  game.cam.x += (want - game.cam.x) * Math.min(1, dt * 6);
  if (game.flash > 0) game.flash -= dt * 2;
  renderer.stepParticles(dt);
}
function hud() {
  const { p, level: L, boss } = game;
  $('hHp').textContent = '♥'.repeat(Math.max(0, p.hp)) + '♡'.repeat(Math.max(0, diff().hp - Math.max(0, p.hp)));
  $('hLives').textContent = isFinite(game.lives) ? game.lives : '∞';
  const verb = game.prompt && game.prompt.startsWith('ACTION') ? game.prompt.slice(8).toUpperCase() : 'DISQUE';
  if ($('btnAct').textContent !== verb) $('btnAct').textContent = verb; $('hScore').textContent = game.score;
  $('hTapes').textContent = game.tapes + '/' + L.tapes.length; $('hTime').textContent = fmtTime(game.time);
  $('hGroove').style.width = p.groove + '%';
  const al = Math.max(0, ...game.guards.map((g) => (g.state === 'alert' ? 1 : g.aw)), ...game.cams.map((m) => m.aw));
  $('hAlert').style.width = al * 100 + '%'; $('hAlert').style.background = al > 0.6 ? 'var(--alarm)' : 'var(--gold)';
  game.prompt = save.settings.hints && game.state === 'play' ? promptFor() : '';
  const hint = save.settings.hints && game.state === 'play' && (L.hints || []).find((h) => p.x >= h.x0 && p.x < h.x1);
  $('hint').hidden = !hint; if (hint) $('hint').textContent = hint.text;
  const sn = game.sentinel;
  const pr = game.producer;
  $('hObj').textContent = pr && pr.active && pr.state !== 'down' ? 'Objectif : s\'abriter des disques, frapper Le Producteur quand il descend (' + pr.hp + ')'
    : sn && sn.active && !sn.down ? 'Objectif : activer les consoles (' + L.consoles.filter((c) => c.on).length + '/3) sans rester dans le faisceau'
    : boss && boss.active && boss.state !== 'down' ? 'Objectif : sonner Le Chef, puis le frapper (' + boss.hp + ')'
    : game.tapes < L.tapes.length ? 'Objectif : récupérer les bandes' : boss && boss.state !== 'down' ? 'Objectif : passer Le Chef' : 'Objectif : rejoindre la sortie';
}
const ui = createUI(document, {
  save: () => save,
  levels: () => NAMES,
  outfits: () => Object.entries(OUTFITS).map(([id, o]) => ({ id, label: o.label, open: !o.need || !!save[o.need] || (o.need === 'unlocked' && !!(save.levels || {})[0]),
    hint: o.need === 'secretFound' ? 'trouve une bande d\'or' : 'termine le niveau 1' })),
  settings() { audio.volume(save.settings.music, save.settings.sfx); game.lights = save.settings.lights; if (game.level) tune(game.level); applyPad(); keysBar(); store(storage, save); },
  keys: () => Object.keys(KEY_LABELS).map((id) => ({ id, label: KEY_LABELS[id], keys: (keys[id] || []).map(keyName).join(' · ') || 'aucune', waiting: waitingKey === id })),
  action(a) {
    if (a === 'play') newGame(0);
    else if (a === 'continue') newGame(Math.min(save.last || 0, LEVELS.length - 1));
    else if (a === 'retry') newGame(game.idx);
    else if (a === 'key:reset') { keys = DEFAULT_KEYS; save.keys = null; input.setKeys(keys); store(storage, save); keysBar(); ui.show('keys'); }
    else if (a.startsWith('key:')) {
      waitingKey = a.slice(4); ui.show('keys');
      input.capture((code) => { if (code) { keys = rebind(keys, waitingKey, code); save.keys = keys; input.setKeys(keys); store(storage, save); keysBar(); } waitingKey = null; ui.show('keys'); });
    }
    else if (a.startsWith('level:')) newGame(+a.slice(6));
    else if (a.startsWith('outfit:')) { save.outfit = a.slice(7); renderer.setOutfit(save.outfit); store(storage, save); ui.show('outfits'); }
    else if (a === 'next') { loadLevel(game.idx + 1); start(); }
    else if (a === 'resume') start();
    else if (a === 'quit') { game.state = 'menu'; audio.music(false); loadLevel(0); ui.show('menu'); }
    else if (a === 'fullscreen') fullscreen();
  },
});
function pause() { if (game.state !== 'play') return; game.state = 'pause'; audio.music(false); ui.show('pause'); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); audio.suspend(); } else audio.resume(); });
$('btnPause').addEventListener('click', pause);
$('btnFull').addEventListener('click', fullscreen);
applyPad(); keysBar();

// Boucle : simulation à pas fixe, rendu interpolé.
const showFps = new URLSearchParams(location.search).has('fps');
let last = 0, acc = 0, frames = 0, fpsT = 0, steps = 0;
function frame(t) {
  const d = Math.min(0.1, (t - last) / 1000 || 0); last = t; acc += d;
  while (acc >= DT) {
    const inp = input.sample();
    if (inp.pressed.pause) { if (game.state === 'play') pause(); else if (game.state === 'pause') start(); }
    if (game.state === 'play') simulate(inp, DT);
    else { if (game.state === 'menu') game.time += DT; ui.nav(inp.pressed.d, inp.pressed.jump); }
    acc -= DT; steps++;
  }
  renderer.draw(game, game.state === 'play' ? acc / DT : 1);
  hud();
  if (toastT > 0) { toastT -= d; if (toastT <= 0) $('toast').hidden = true; }
  if (showFps) { frames++; fpsT += d; if (fpsT >= 0.5) { $('fps').hidden = false; $('fps').textContent = Math.round(frames / fpsT) + ' i/s · ' + Math.round(steps / fpsT) + ' pas/s · v' + VERSION; frames = steps = 0; fpsT = 0; } }
  requestAnimationFrame(frame);
}
// Reprise après rechargement de la page hébergée : on retrouve niveau, score, vies et repère.
const hot = window.claude && window.claude.hot;
function boot(d) {
  loadLevel(d && d.playing ? Math.min(d.idx | 0, LEVELS.length - 1) : 0);
  if (d && d.playing) {
    const L = game.level;
    game.score = d.score | 0; game.lives = d.lives == null ? diff().lives : d.lives; game.cp = Math.min(d.cp ?? -1, L.checkpoints.length - 1); game.time = d.time || 0;
    (d.tapes || []).forEach((on, i) => { if (L.tapes[i] && !on) { L.tapes[i].on = false; game.tapes++; } });
    if (d.door) L.doorOpen = L.switchOn = true;
    if (d.gold === false) L.gold.on = false;
    (d.consoles || []).forEach((on, i) => { if (L.consoles && L.consoles[i]) L.consoles[i].on = on; });
    if (game.sentinel && L.consoles.every((c) => c.on)) game.sentinel.down = true;
    if (game.producer && d.prodHp != null) { game.producer.hp = d.prodHp; if (d.prodHp <= 0) { game.producer.state = 'down'; game.producer.y = game.producer.low; } }
    if (game.boss && d.bossHp != null) { game.boss.hp = d.bossHp; if (d.bossHp <= 0) game.boss.state = 'down'; }
    respawn(); game.state = 'pause'; ui.show('pause');
  } else ui.show('menu');
  requestAnimationFrame(frame);
}
if (hot && hot.snapshot) hot.snapshot(() => ({ playing: game.state === 'play' || game.state === 'pause', idx: game.idx, score: game.score, lives: isFinite(game.lives) ? game.lives : null, cp: game.cp, time: game.time,
  tapes: game.level.tapes.map((t) => t.on), door: game.level.doorOpen, gold: game.level.gold.on, bossHp: game.boss ? game.boss.hp : null,
  consoles: (game.level.consoles || []).map((c) => c.on), prodHp: game.producer ? game.producer.hp : null }));
if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) { try { navigator.serviceWorker.register('./sw.js').catch(() => {}); } catch (e) {} }
window.__game = game;   // utilisé par les tests navigateur
