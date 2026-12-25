// Clavier (touches physiques : WASD = ZQSD en AZERTY), manette (Gamepad API) et tactile multitouch.
const NAMES = ['l', 'r', 'd', 'jump', 'slide', 'act', 'dance', 'pause'];
export const DEFAULT_KEYS = { l: ['ArrowLeft', 'KeyA'], r: ['ArrowRight', 'KeyD'], d: ['ArrowDown', 'KeyS'], jump: ['Space', 'ArrowUp', 'KeyW'],
  slide: ['ShiftLeft', 'ShiftRight', 'KeyL'], act: ['KeyX', 'KeyE', 'KeyJ', 'Enter'], dance: ['KeyC', 'KeyF', 'KeyK'], pause: ['Escape', 'KeyP'] };
// Affecte une touche à une action : elle remplace les touches de cette action et quitte les autres.
export function rebind(keys, action, code) {
  const out = {};
  for (const n of NAMES) out[n] = (keys[n] || []).filter((c) => c !== code);
  out[action] = [code];
  return out;
}

export function createInput(doc, win, keys) {
  const kb = {}, touch = {}, pad = {}, held = {}, pressed = {}, prev = {};
  let KEY = {}, cap = null;
  const setKeys = (b) => { KEY = {}; for (const n of NAMES) for (const c of b[n] || []) KEY[c] = n; for (const n of NAMES) kb[n] = 0; };
  setKeys(keys || DEFAULT_KEYS);
  // Dans un champ de réglage (curseur, case), les touches gardent leur rôle habituel.
  const inField = (e) => e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT');
  win.addEventListener('keydown', (e) => {
    if (cap) { e.preventDefault(); const f = cap; cap = null; f(e.code === 'Escape' ? null : e.code); return; }
    const n = KEY[e.code]; if (n && !inField(e)) { kb[n] = 1; e.preventDefault(); }
  });
  win.addEventListener('keyup', (e) => { const n = KEY[e.code]; if (n) kb[n] = 0; });
  win.addEventListener('blur', () => { for (const n of NAMES) kb[n] = touch[n] = 0; });

  doc.querySelectorAll('[data-b]').forEach((b) => {
    const n = b.dataset.b;
    const on = (e) => { e.preventDefault(); touch[n] = 1; b.classList.add('on'); };
    const off = (e) => { e.preventDefault(); touch[n] = 0; b.classList.remove('on'); };
    b.addEventListener('pointerdown', on);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => b.addEventListener(t, off));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });
  // Flèches tactiles : le pouce peut glisser d'une flèche à l'autre sans se lever.
  doc.querySelectorAll('[data-slide]').forEach((grp) => {
    const pts = {}, btns = [...grp.querySelectorAll('[data-s]')];
    const upd = () => {
      const on = {};
      for (const id in pts) { const el = doc.elementFromPoint(pts[id].x, pts[id].y), n = el && el.dataset && el.dataset.s; if (n) on[n] = 1; }
      for (const b of btns) { touch[b.dataset.s] = on[b.dataset.s] ? 1 : 0; b.classList.toggle('on', !!on[b.dataset.s]); }
    };
    grp.addEventListener('pointerdown', (e) => { e.preventDefault(); try { grp.setPointerCapture(e.pointerId); } catch (x) {} pts[e.pointerId] = { x: e.clientX, y: e.clientY }; upd(); });
    grp.addEventListener('pointermove', (e) => { if (pts[e.pointerId]) { pts[e.pointerId] = { x: e.clientX, y: e.clientY }; upd(); } });
    ['pointerup', 'pointercancel'].forEach((t) => grp.addEventListener(t, (e) => { delete pts[e.pointerId]; upd(); }));
    grp.addEventListener('contextmenu', (e) => e.preventDefault());
  });
  const stick = doc.getElementById('stick'), knob = doc.getElementById('knob');
  if (stick) {
    let id = null;
    const move = (e) => {
      if (e.pointerId !== id) return;
      const r = stick.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
      touch.l = dx < -14 ? 1 : 0; touch.r = dx > 14 ? 1 : 0; touch.d = dy > 22 ? 1 : 0;
      const m = Math.min(1, 30 / (Math.hypot(dx, dy) || 1));
      knob.style.transform = `translate(${dx * m}px,${dy * m}px)`;
    };
    const end = (e) => { if (e.pointerId !== id) return; id = null; touch.l = touch.r = touch.d = 0; knob.style.transform = ''; };
    stick.addEventListener('pointerdown', (e) => { e.preventDefault(); id = e.pointerId; try { stick.setPointerCapture(id); } catch (x) {} move(e); });
    stick.addEventListener('pointermove', move);
    ['pointerup', 'pointercancel'].forEach((t) => stick.addEventListener(t, end));
  }
  function pollPad() {
    for (const n of NAMES) pad[n] = 0;
    const pads = win.navigator.getGamepads ? win.navigator.getGamepads() : [];
    for (const g of pads) {
      if (!g) continue;
      const b = (i) => g.buttons[i] && g.buttons[i].pressed;
      if (g.axes[0] < -0.4 || b(14)) pad.l = 1;
      if (g.axes[0] > 0.4 || b(15)) pad.r = 1;
      if (g.axes[1] > 0.5 || b(13)) pad.d = 1;
      if (b(0)) pad.jump = 1; if (b(1)) pad.slide = 1; if (b(2)) pad.act = 1; if (b(3)) pad.dance = 1; if (b(9)) pad.pause = 1;
    }
  }
  return {
    setKeys,
    capture(f) { cap = f; },                    // la prochaine touche enfoncée est transmise à f (null si Échap)
    // À appeler une fois par pas de simulation : pressed ne vaut vrai que sur le pas où la touche s'enfonce.
    sample() {
      pollPad();
      for (const n of NAMES) { const cur = !!(kb[n] || touch[n] || pad[n]); pressed[n] = cur && !prev[n]; prev[n] = cur; held[n] = cur; }
      return { held, pressed };
    },
  };
}
