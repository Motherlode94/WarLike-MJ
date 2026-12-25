import { VERSION } from '../core/config.js';

// Écrans en surimpression. Les écrans « racine » (menu, pause, fin) remettent la pile à zéro ;
// les autres s'empilent et « Retour » revient au précédent.
export const MEDALS = ['', 'bronze', 'argent', 'or'];
const fmtTime = (t) => { const s = Math.floor(t); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
export { fmtTime };
const ROOTS = ['menu', 'pause', 'over', 'result'];

export function createUI(doc, handlers) {
  const ov = doc.getElementById('overlay'), box = doc.getElementById('panel');
  let stack = [], data = null;
  const btn = (act, label, main) => `<button type="button" data-act="${act}"${main ? ' class="main"' : ''}>${label}</button>`;
  const back = (main) => btn('back', 'Retour', main);
  const screens = {
    menu: (s) => `<h2>WarLike Groove</h2><p class="tag">Infiltration en rythme · ${handlers.levels().length} niveaux</p>
      <div class="col">${btn('continue', s.last ? 'Continuer : niveau ' + (s.last + 1) : 'Jouer', 1)}${btn('levels', 'Choisir un niveau')}${btn('outfits', 'Tenues')}${btn('options', 'Options')}</div>
      <p class="tag">v${VERSION}${s.best ? ' · record ' + s.best : ''}</p>`,
    levels: (s) => `<h2>Niveaux</h2><div class="grid2">${handlers.levels().map((n, i) => { const r = (s.levels || {})[i];
      return `<button type="button" data-act="level:${i}"${i === (s.last || 0) ? ' class="main"' : ''}><b>${i + 1}</b> ${n}<small>${r ? 'médaille ' + MEDALS[r.medal] : 'pas encore terminé'}</small></button>`; }).join('')}</div><div class="col">${back()}</div>`,
    options: () => `<h2>Options</h2><div class="col">${btn('settings', 'Paramètres', 1)}${btn('help', 'Commandes')}${btn('records', 'Records')}${btn('credits', 'Crédits')}${back()}</div>`,
    records: (s) => `<h2>Records</h2><p>Meilleur score : <b>${s.best || '—'}</b> · Passage secret : <b>${s.secretFound ? 'trouvé' : 'pas encore'}</b></p>
      <p class="keys">${handlers.levels().map((n, i) => { const r = (s.levels || {})[i]; return `<b>${n}</b> ${r ? MEDALS[r.medal] + ' · ' + r.best + ' pts · ' + fmtTime(r.time) : '—'}`; }).join('<br>')}</p><div class="col">${back(1)}</div>`,
    settings: (s) => `<h2>Paramètres</h2>
      <label for="setDiff">Difficulté <select id="setDiff">${[['easy', 'Tranquille (5 cœurs, vies illimitées)'], ['normal', 'Normale (4 cœurs, 5 vies)'], ['hard', 'Corsée (3 cœurs, 3 vies)']].map(([v, l]) => `<option value="${v}"${s.settings.difficulty === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
      <label for="setPad">Commandes tactiles <select id="setPad">${[['buttons', 'Flèches'], ['stick', 'Joystick']].map(([v, l]) => `<option value="${v}"${(s.settings.pad || 'buttons') === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
      <label for="setBig"><input id="setBig" type="checkbox" ${s.settings.big ? 'checked' : ''}> Grands boutons tactiles</label>
      <label for="setMusic">Musique <input id="setMusic" type="range" min="0" max="1" step="0.1" value="${s.settings.music}"></label>
      <label for="setSfx">Bruitages <input id="setSfx" type="range" min="0" max="1" step="0.1" value="${s.settings.sfx}"></label>
      <label for="setHints"><input id="setHints" type="checkbox" ${s.settings.hints ? 'checked' : ''}> Aide en jeu (conseils et rappel des touches)</label>
      <label for="setLights"><input id="setLights" type="checkbox" ${s.settings.lights ? 'checked' : ''}> Décor animé (à couper sur appareil modeste)</label>
      <div class="col">${btn('keys', 'Touches du clavier')}${btn('fullscreen', 'Plein écran')}${back(1)}</div>`,
    keys: () => `<h2>Touches</h2><p>Choisis une action, puis appuie sur la touche voulue. Échap annule.</p><div class="rows">${handlers.keys().map((k) =>
      `<span>${k.label}</span><button type="button" data-act="key:${k.id}">${k.waiting ? 'Appuie…' : k.keys}</button>`).join('')}</div><div class="col">${btn('key:reset', 'Touches par défaut')}${back(1)}</div>`,
    outfits: (s) => `<h2>Tenues</h2><p>La tenue change l'allure de Dex, pas ses capacités.</p><div class="col">${handlers.outfits().map((o) =>
      o.open ? btn('outfit:' + o.id, o.label + (o.id === s.outfit ? ' · portée' : ''), o.id === s.outfit) : `<button type="button" disabled>${o.label} · ${o.hint}</button>`).join('')}${back()}</div>`,
    credits: () => `<h2>Crédits</h2><p>WarLike Groove est un jeu original.</p><p class="keys"><b>Héros</b> Dex, créé pour ce jeu<br><b>Niveaux, ennemis, boss</b> créés pour ce jeu<br><b>Pixel art</b> dessiné par le code, sans image externe<br><b>Musique et bruitages</b> compositions originales générées dans le navigateur<br><b>Moteur</b> Canvas 2D et JavaScript, sans dépendance</p><p>Merci d'avoir joué.</p><div class="col">${back(1)}</div>`,
    help: () => `<h2>Commandes</h2><p class="keys">
      <b>Bouger</b> flèches ou A/D · manche · flèches tactiles<br><b>Sauter (deux fois en l'air), monter à l'échelle en maintenant</b> Espace · bouton A<br>
      <b>Se baisser</b> bas : à l'arrêt Dex s'accroupit (ou se cache devant un rideau), en courant il glisse · bouton B pour glisser à la manette<br>
      <b>Action : assommer de dos, activer, sinon lancer un disque</b> X · bouton X<br><b>Danser pour charmer (40 de groove)</b> C · bouton Y<br><b>Pause</b> Échap · Start</p>
      <p class="keys">En jeu, un rappel s'affiche au-dessus de Dex quand une action est possible.<br><b>Ombre</b> accroupi dans une zone sombre, Dex est invisible.<br><b>Spectres</b> la danse les éloigne.<br><b>Lasers, drones, caméras</b> ils appellent les gardes.<br>
      <b>Le Chef</b> fais-le s'écraser contre un mur, puis frappe.<br><b>La Sentinelle</b> active les trois consoles hors de son faisceau.<br><b>Le Producteur</b> abrite-toi de ses disques, frappe quand il descend.</p>
      <div class="col">${back(1)}</div>`,
    pause: () => `<h2>Pause</h2><div class="col">${btn('resume', 'Reprendre', 1)}${btn('retry', 'Recommencer le niveau')}${btn('options', 'Options')}${btn('quit', 'Menu principal')}</div>`,
    over: (s, d) => `<h2>Rideau !</h2><p>Dex s'est fait sortir. Score : <b>${d.score}</b>.</p><div class="col">${btn('retry', 'Recommencer le niveau', 1)}${btn('quit', 'Menu principal')}</div>`,
    result: (s, d) => `<h2>${d.next ? d.name + ' : réussi' : 'Mission réussie'}</h2><p class="keys">Bandes et objets : <b>${d.base}</b><br>Bonus de temps (${fmtTime(d.time)}) : <b>+${d.timeBonus}</b><br>
      Bonus fantôme (aucune alerte) : <b>+${d.ghost}</b><br>Santé et vies : <b>+${d.health}</b><br>Médaille : <b>${MEDALS[d.medal]}</b>${d.medal < 3 ? ' (or : aucune alerte et la bande d\'or)' : ''}<br>
      Score final : <b>${d.score}</b>${d.record ? ' · nouveau record' : ''}</p>
      ${d.next ? '' : `<p>Les bandes sont récupérées et la Grande Scène est à toi. Campagne : <b>${d.total}</b> points cumulés, <b>${d.medals}</b> médaille${d.medals > 1 ? 's' : ''} d'or sur ${d.count}.</p>`}
      <div class="col">${d.next ? btn('next', 'Niveau suivant', 1) : btn('credits', 'Crédits', 1)}${btn('retry', 'Rejouer ce niveau')}${btn('quit', 'Menu principal')}</div>`,
  };
  const render = () => {
    const name = stack[stack.length - 1];
    api.current = name; box.innerHTML = screens[name](handlers.save(), data); ov.hidden = false;
    const first = box.querySelector('button.main'); if (first) first.focus({ preventScroll: true });
  };
  const api = {
    current: null,
    show(name, d) {
      if (d) data = d;
      if (ROOTS.includes(name)) stack = [name]; else if (stack[stack.length - 1] !== name) stack.push(name);
      render();
    },
    hide() { api.current = null; stack = []; ov.hidden = true; },
    // Navigation sans souris ni tactile : bas passe au bouton suivant, saut valide.
    nav(next, confirm) {
      if (ov.hidden) return;
      const bs = [...box.querySelectorAll('button:not(:disabled)')], i = bs.indexOf(doc.activeElement);
      if (next && bs.length) bs[(i + 1) % bs.length].focus({ preventScroll: true });
      else if (confirm) (i >= 0 ? bs[i] : box.querySelector('button.main') || bs[0])?.click();
    },
  };
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'back') { if (stack.length > 1) stack.pop(); render(); }
    else if (screens[a]) api.show(a);
    else handlers.action(a);
  });
  box.addEventListener('input', (e) => {
    const s = handlers.save().settings, t = e.target;
    if (t.id === 'setMusic') s.music = +t.value;
    if (t.id === 'setSfx') s.sfx = +t.value;
    if (t.id === 'setLights') s.lights = t.checked;
    if (t.id === 'setHints') s.hints = t.checked;
    if (t.id === 'setBig') s.big = t.checked;
    if (t.id === 'setDiff') s.difficulty = t.value;
    if (t.id === 'setPad') s.pad = t.value;
    handlers.settings();
  });
  return api;
}
