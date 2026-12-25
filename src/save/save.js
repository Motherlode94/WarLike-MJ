// Sauvegarde locale versionnée. Le stockage est injecté pour pouvoir être testé hors navigateur.
const KEY = 'warlike-groove-save';
export const SAVE_VERSION = 3;
export const defaults = () => ({ v: SAVE_VERSION, best: 0, bestTime: 0, secretFound: false, cleared: false, unlocked: 0, last: 0, outfit: 'scene', levels: {}, keys: null, settings: { music: 0.6, sfx: 0.8, lights: true, difficulty: 'easy', hints: true, pad: 'buttons', big: false } });

export function migrate(raw) {
  const d = defaults();
  if (!raw || typeof raw !== 'object') return d;
  if (raw.v === 1) raw = { ...raw, v: 2, settings: { ...d.settings, music: raw.music ?? d.settings.music, sfx: raw.sfx ?? d.settings.sfx } };
  // v3 : difficulté rééquilibrée, tout le monde repart en « Tranquille » ; les anciennes touches sont abandonnées.
  if (raw.v === 2) raw = { ...raw, v: 3, keys: null, settings: { ...(raw.settings || {}), difficulty: 'easy' } };
  if (raw.v !== SAVE_VERSION) return d;
  return { ...d, ...raw, settings: { ...d.settings, ...(raw.settings || {}) } };
}
export function load(storage) {
  try { return migrate(JSON.parse(storage.getItem(KEY))); } catch (e) { return defaults(); }
}
export function store(storage, data) {
  try { storage.setItem(KEY, JSON.stringify(data)); return true; } catch (e) { return false; }
}
