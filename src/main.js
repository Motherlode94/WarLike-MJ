import { T, VW, DT, VERSION } from './core/config.js';
import { createInput } from './input/input.js';
import { buildClub } from './level/club.js';
import { makePlayer, updatePlayer } from './player/player.js';
import { makeGuard, updateGuard, canSee, distract } from './ai/guard.js';
import { solidAt } from './physics/physics.js';
import { createRenderer } from './render/renderer.js';
import { audio } from './audio/audio.js';
import { load, store } from './save/save.js';
import { createUI, fmtTime } from './ui/ui.js';

const $ = (id) => document.getElementById(id);
const storage = (() => { try { return window.localStorage; } catch (e) { return { getItem: () => null, setItem() {} }; } })();
const save = load(storage);
const input = createInput(document, window);
const renderer = createRenderer($('cv'), document);
const game = { state: 'menu', level: null, p: null, guards: [], cams: [], cam: { x: 0, px: 0 }, time: 0, score: 0, lives: 3, tapes: 0, cp: -1,
  alarms: 0, flash: 0, lights: save.settings.lights, disc: null, ring: 0, ringX: 0, ringY: 0 };
let toastT = 0;
const say = (t) => { $('toast').textContent = t; $('toast').hidden = false; toastT = 1.8; };

function loadLevel() {
  game.level = buildClub();
  renderer.setLevel(game.level);
  game.guards = game.level.guards.map(makeGuard);
  game.cams = game.level.cams.map((c, i) => ({ ...c, ph: i * 1.7, ang: Math.PI / 2, aw: 0, cool: 0, sees: false }));
  game.p = makePlayer(game.level.spawn.x, game.level.spawn.y);
  game.time = 0; game.tapes = 0; game.cp = -1; game.alarms = 0; game.disc = null; game.ring = 0; game.cam.x = game.cam.px = 0;
}
function newGame() { game.score = 0; game.lives = 3; loadLevel(); start(); }
function start() { game.state = 'play'; ui.hide(); audio.unlock(save.settings); audio.music(true); }
function respawn() {
  const L = game.level, groove = Math.max(50, game.p.groove);
  game.p = makePlayer(game.cp < 0 ? L.spawn.x : L.checkpoints[game.cp], L.spawn.y); game.p.groove = groove; game.p.inv = 1.5;
  game.guards.forEach((g) => { g.x = g.px = g.home; g.state = 'patrol'; g.aw = 0; g.timer = 0; });
}
function hurt(from) {
  const p = game.p; if (p.inv > 0) return;
  p.hp--; p.inv = 1.5; p.vy = -180; p.vx = (p.x < from.x ? -1 : 1) * 60; game.flash = 1; audio.sfx('hurt');
  renderer.burst(p.x + 5, p.y + 10, '#ff5a4d', 10);
  if (p.hp > 0) return;
  game.lives--;
  if (game.lives <= 0) { game.state = 'over'; audio.music(false); persist(); ui.show('over', { score: game.score }); }
  else { respawn(); say('Vie perdue : retour au dernier repère'); }
}
function persist() { if (game.score > save.best) save.best = game.score; store(storage, save); }
function finish() {
  const p = game.p, base = game.score, timeBonus = Math.max(0, 600 - Math.round(game.time * 4)), ghost = game.alarms ? 0 : 300, health = p.hp * 50 + game.lives * 100;
  game.score += timeBonus + ghost + health;
  const record = game.score > save.best;
  save.cleared = true; if (!save.bestTime || game.time < save.bestTime) save.bestTime = Math.round(game.time);
  persist(); game.state = 'result'; audio.music(false); audio.sfx('win');
  ui.show('result', { base, timeBonus, ghost, health, time: game.time, score: game.score, record, secret: !game.level.gold.on });
}
function simulate(inp, dt) {
  const { level: L, p } = game, ev = {};
  game.time += dt;
  updatePlayer(p, inp, L, dt, ev);
  const pc = p.x + p.w / 2;
  if (ev.jump) { audio.sfx(ev.jump === 2 ? 'jump2' : 'jump'); if (ev.jump === 2) renderer.burst(pc, p.y + p.h, '#9af5e8', 6); }
  if (ev.land) renderer.burst(pc, p.y + p.h - 1, '#c9c2e8', 4, true);
  if (ev.slide) audio.sfx('slide');
  if (p.sliding && p.ground) renderer.burst(pc - p.face * 6, p.y + p.h - 2, '#ffd0e6', 1, true);
  if (ev.noGroove) { audio.sfx('no'); say('Pas assez de groove'); }
  if (ev.dance) {
    audio.sfx('dance'); renderer.burst(pc, p.y, '#2fd6c3', 14, true); renderer.burst(pc, p.y + 8, '#ff4fa3', 10, true);
    let n = 0;
    for (const g of game.guards) if (g.state !== 'stun' && Math.abs(g.x + 6 - pc) < 120 && Math.abs(g.y - p.y) < 50) { g.state = 'groove'; g.timer = 5; g.aw = 0; n++; }
    game.score += n * 20; say(n ? n + ' garde' + (n > 1 ? 's' : '') + ' dans le rythme' : 'Personne à portée');
  }
  if (ev.act) {
    const g = game.guards.find((q) => q.state !== 'stun' && Math.abs(q.x + 6 - pc) < 22 && Math.abs(q.y + q.h - p.y - p.h) < 6);
    if (g && (g.state === 'groove' || (g.state !== 'alert' && (pc - g.x - 6) * g.dir < 0))) { g.state = 'stun'; g.timer = 10; g.aw = 0; game.score += 50; audio.sfx('ko'); renderer.burst(g.x + 6, g.y + 6, '#ffd23f', 8); say('Garde assommé +50'); }
    else if (g) say('Seulement de dos');
    else if (!L.switchOn && Math.hypot(L.sw.x - pc, L.sw.y - p.y - p.h / 2) < 22) { L.switchOn = L.doorOpen = true; audio.sfx('door'); say('Porte de service ouverte'); }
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
  for (const m of game.cams) {
    m.ang = Math.PI / 2 + Math.sin(game.time * 0.8 + m.ph) * 0.8;
    if (m.cool > 0) { m.cool -= dt; m.sees = false; continue; }
    m.sees = canSee(L, m.x, m.y, m.ang, 0.28, 104, p);
    m.aw = m.sees ? m.aw + 1.2 * dt : Math.max(0, m.aw - 0.4 * dt);
    if (m.aw >= 1) {
      m.aw = 0; m.cool = 4; game.alarms++; audio.sfx('alarm'); say('Caméra : les gardes arrivent');
      game.guards.filter((g) => g.state === 'patrol' || g.state === 'suspect').sort((a, b) => Math.abs(a.x - pc) - Math.abs(b.x - pc)).slice(0, 2)
        .forEach((g) => { if (Math.abs(g.x - pc) < 320) { g.state = 'investigate'; g.tx = pc; g.timer = 0; g.aw = 0.5; } });
    }
  }
  const near = (o, r) => o.on && Math.hypot(o.x - pc, o.y - p.y - p.h / 2) < r;
  for (const t of L.tapes) if (near(t, 14)) { t.on = false; game.tapes++; game.score += 100; audio.sfx('tape'); renderer.burst(t.x, t.y, '#ffd23f', 8); say(game.tapes === L.tapes.length ? 'Toutes les bandes : file vers la sortie' : 'Bande récupérée +100'); }
  for (const n of L.notes) if (near(n, 14)) { n.on = false; p.groove = Math.min(100, p.groove + 30); game.score += 25; audio.sfx('note'); renderer.burst(n.x, n.y, '#2fd6c3', 6); }
  if (near(L.gold, 14)) { L.gold.on = false; game.score += 500; save.secretFound = true; audio.sfx('win'); renderer.burst(L.gold.x, L.gold.y, '#ffd23f', 16); say('Passage secret : bande d\'or +500'); }
  p.groove = Math.min(100, p.groove + 3 * dt);
  L.checkpoints.forEach((x, i) => { if (i > game.cp && p.x > x) { game.cp = i; say('Repère atteint'); } });
  if (game.tapes === L.tapes.length && p.ground && Math.abs(pc - L.exit - 8) < 9) finish();
  game.cam.px = game.cam.x;
  const want = Math.max(0, Math.min(L.w * T - VW, pc - VW / 2 + p.face * 30));
  game.cam.x += (want - game.cam.x) * Math.min(1, dt * 6);
  if (game.flash > 0) game.flash -= dt * 2;
  renderer.stepParticles(dt);
}
function hud() {
  const { p, level: L } = game;
  $('hHp').textContent = '♥'.repeat(Math.max(0, p.hp)) + '♡'.repeat(3 - Math.max(0, p.hp));
  $('hLives').textContent = game.lives; $('hScore').textContent = game.score;
  $('hTapes').textContent = game.tapes + '/' + L.tapes.length; $('hTime').textContent = fmtTime(game.time);
  $('hGroove').style.width = p.groove + '%';
  const al = Math.max(0, ...game.guards.map((g) => (g.state === 'alert' ? 1 : g.aw)), ...game.cams.map((m) => m.aw));
  $('hAlert').style.width = al * 100 + '%'; $('hAlert').style.background = al > 0.6 ? 'var(--alarm)' : 'var(--gold)';
  $('hObj').textContent = game.tapes < L.tapes.length ? 'Objectif : récupérer les bandes' : 'Objectif : sortie des artistes';
}
const ui = createUI(document, {
  save: () => save,
  settings() { audio.volume(save.settings.music, save.settings.sfx); game.lights = save.settings.lights; store(storage, save); },
  action(a) {
    if (a === 'play') newGame();
    else if (a === 'resume') start();
    else if (a === 'quit') { game.state = 'menu'; audio.music(false); loadLevel(); ui.show('menu'); }
    else if (a === 'fullscreen') { try { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); } catch (e) {} }
  },
});
function pause() { if (game.state !== 'play') return; game.state = 'pause'; audio.music(false); ui.show('pause'); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); audio.suspend(); } else audio.resume(); });
$('btnPause').addEventListener('click', pause);

// Boucle : simulation à pas fixe, rendu interpolé.
const showFps = new URLSearchParams(location.search).has('fps');
let last = 0, acc = 0, frames = 0, fpsT = 0, steps = 0;
function frame(t) {
  const d = Math.min(0.1, (t - last) / 1000 || 0); last = t; acc += d;
  while (acc >= DT) {
    const inp = input.sample();
    if (inp.pressed.pause) { if (game.state === 'play') pause(); else if (game.state === 'pause') start(); }
    if (game.state === 'play') simulate(inp, DT);
    else if (game.state === 'menu') game.time += DT;
    acc -= DT; steps++;
  }
  renderer.draw(game, game.state === 'play' ? acc / DT : 1);
  hud();
  if (toastT > 0) { toastT -= d; if (toastT <= 0) $('toast').hidden = true; }
  if (showFps) { frames++; fpsT += d; if (fpsT >= 0.5) { $('fps').hidden = false; $('fps').textContent = Math.round(frames / fpsT) + ' i/s · ' + Math.round(steps / fpsT) + ' pas/s · v' + VERSION; frames = steps = 0; fpsT = 0; } }
  requestAnimationFrame(frame);
}
// Reprise après rechargement de la page hébergée : on retrouve score, vies et repère.
const hot = window.claude && window.claude.hot;
function boot(d) {
  loadLevel();
  if (d && d.playing) {
    game.score = d.score | 0; game.lives = d.lives || 3; game.cp = Math.min(d.cp ?? -1, 1); game.time = d.time || 0;
    (d.tapes || []).forEach((on, i) => { if (game.level.tapes[i] && !on) { game.level.tapes[i].on = false; game.tapes++; } });
    if (d.door) game.level.doorOpen = game.level.switchOn = true;
    if (d.gold === false) game.level.gold.on = false;
    respawn(); game.state = 'pause'; ui.show('pause');
  } else ui.show('menu');
  requestAnimationFrame(frame);
}
if (hot && hot.snapshot) hot.snapshot(() => ({ playing: game.state === 'play' || game.state === 'pause', score: game.score, lives: game.lives, cp: game.cp, time: game.time,
  tapes: game.level.tapes.map((t) => t.on), door: game.level.doorOpen, gold: game.level.gold.on }));
if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});
if ('serviceWorker' in navigator && location.protocol === 'https:') { try { navigator.serviceWorker.register('./sw.js').catch(() => {}); } catch (e) {} }
window.__game = game;   // utilisé par les tests navigateur
