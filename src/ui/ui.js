// Écrans en surimpression : menu principal, records, paramètres, pause, fin de partie, résultats.
export const MEDALS = ['', 'bronze', 'argent', 'or'];
const fmtTime = (t) => { const s = Math.floor(t); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
export { fmtTime };

export function createUI(doc, handlers) {
  const ov = doc.getElementById('overlay'), box = doc.getElementById('panel');
  let back = 'menu', data = null;
  const btn = (act, label, main) => `<button type="button" data-act="${act}"${main ? ' class="main"' : ''}>${label}</button>`;
  const screens = {
    menu: (s) => `<h2>WarLike Groove</h2><p class="tag">Infiltration en rythme · 8 niveaux</p>
      <p>Dex doit récupérer les bandes volées, du Club Minuit à la Grande Scène, sans se faire prendre. Courir s'entend : accroupis-toi près des gardes.</p>
      <div class="col">${btn('play', 'Nouvelle partie', 1)}${handlers.levels().slice(1, (s.unlocked || 0) + 1).map((n, i) => btn('level:' + (i + 1), 'Niveau ' + (i + 2) + ' : ' + n)).join('')}${btn('outfits', 'Tenues')}${btn('records', 'Records')}${btn('settings', 'Paramètres')}${btn('help', 'Commandes')}${btn('credits', 'Crédits')}</div>
      <p class="tag">v0.10.0${s.best ? ' · record ' + s.best : ''}</p>`,
    records: (s) => `<h2>Records</h2><p>Meilleur score : <b>${s.best || '—'}</b><br>Meilleur temps : <b>${s.bestTime ? fmtTime(s.bestTime) : '—'}</b><br>
      Jeu terminé : <b>${s.cleared ? 'oui' : 'pas encore'}</b><br>Niveaux débloqués : <b>${(s.unlocked || 0) + 1} sur ${handlers.levels().length}</b></p><p class="keys">${handlers.levels().map((n, i) => { const r = (s.levels || {})[i]; return `<b>${n}</b> ${r ? MEDALS[r.medal] + ' · ' + r.best + ' pts · ' + fmtTime(r.time) : '—'}`; }).join('<br>')}<br>Passage secret : <b>${s.secretFound ? 'trouvé' : 'pas encore'}</b></p><div class="col">${btn('back', 'Retour', 1)}</div>`,
    settings: (s) => `<h2>Paramètres</h2>
      <label for="setMusic">Musique <input id="setMusic" type="range" min="0" max="1" step="0.1" value="${s.settings.music}"></label>
      <label for="setSfx">Bruitages <input id="setSfx" type="range" min="0" max="1" step="0.1" value="${s.settings.sfx}"></label>
      <label for="setDiff">Difficulté <select id="setDiff">${[['easy', 'Tranquille'], ['normal', 'Normale'], ['hard', 'Corsée']].map(([v, l]) => `<option value="${v}"${s.settings.difficulty === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
      <label for="setHints"><input id="setHints" type="checkbox" ${s.settings.hints ? 'checked' : ''}> Conseils pendant le premier niveau</label>
      <label for="setLights"><input id="setLights" type="checkbox" ${s.settings.lights ? 'checked' : ''}> Projecteurs et décor animé (à couper sur appareil modeste)</label>
      <div class="col">${btn('keys', 'Touches du clavier')}${btn('fullscreen', 'Plein écran')}${btn('back', 'Retour', 1)}</div>`,
    keys: () => `<h2>Touches</h2><p>Choisis une action, puis appuie sur la touche voulue. Échap annule.</p><div class="rows">${handlers.keys().map((k) =>
      `<span>${k.label}</span><button type="button" data-act="key:${k.id}">${k.waiting ? 'Appuie…' : k.keys}</button>`).join('')}</div><div class="col">${btn('key:reset', 'Touches par défaut')}${btn('settings', 'Retour', 1)}</div>`,
    outfits: (s) => `<h2>Tenues</h2><p>La tenue change l'allure de Dex, pas ses capacités.</p><div class="col">${handlers.outfits().map((o) =>
      o.open ? btn('outfit:' + o.id, o.label + (o.id === s.outfit ? ' · portée' : ''), o.id === s.outfit) : `<button type="button" disabled>${o.label} · ${o.hint}</button>`).join('')}${btn('back', 'Retour')}</div>`,
    credits: () => `<h2>Crédits</h2><p>WarLike Groove est un jeu original.</p><p class="keys"><b>Héros</b> Dex, créé pour ce jeu<br><b>Niveaux, ennemis, boss</b> créés pour ce jeu<br><b>Pixel art</b> dessiné par le code, sans image externe<br><b>Musique et bruitages</b> compositions originales générées dans le navigateur<br><b>Moteur</b> Canvas 2D et JavaScript, sans dépendance</p><p>Merci d'avoir joué.</p><div class="col">${btn('back', 'Retour', 1)}</div>`,
    help: () => `<h2>Commandes</h2><p class="keys">
      <b>Bouger</b> flèches ou A/D · manche · joystick tactile<br><b>Sauter (deux fois en l'air), monter à l'échelle en maintenant</b> Espace · bouton A<br>
      <b>Glisser sous un obstacle</b> Maj · bouton B<br><b>Se cacher derrière un rideau, s'accroupir ailleurs</b> bas<br>
      <b>Assommer de dos, actionner, sinon lancer un disque (15 de groove)</b> X · bouton X<br><b>Danser pour charmer les gardes (40 de groove)</b> C · bouton Y<br><b>Pause</b> Échap · Start</p><p class="keys"><b>Le vide</b> sur les toits, tomber coûte un point de santé et ramène au dernier appui.<br><b>Portails</b> poser le pied dessus transporte vers son jumeau.<br><b>Dalles électrifiées</b> ne marche dessus que lorsqu'elles sont éteintes.<br><b>Tapis roulants</b> ils poussent Dex dans le sens des chevrons.<br><b>Ombre</b> accroupi dans une zone sombre, Dex est invisible et peut avancer.<br><b>Spectres</b> impossibles à assommer : la danse les éloigne.<br><b>Lasers et drones</b> un faisceau franchi ou un drone qui te voit appelle les gardes.<br><b>Le Producteur</b> abrite-toi de ses disques derrière un décor ; après trois lancers il descend, frappe-le.<br><b>La Sentinelle</b> elle ne se frappe pas : active les trois consoles en restant à l'abri de son faisceau.<br><b>Le Chef</b> esquive sa charge pour qu'il s'écrase contre un mur, ou fais-le danser, puis frappe.</p>
      <div class="col">${btn('back', 'Retour', 1)}</div>`,
    pause: () => `<h2>Pause</h2><div class="col">${btn('resume', 'Reprendre', 1)}${btn('settings', 'Paramètres')}${btn('help', 'Commandes')}${btn('quit', 'Menu principal')}</div>`,
    over: (s, d) => `<h2>Rideau !</h2><p>Dex s'est fait sortir du club. Score : <b>${d.score}</b>.</p><div class="col">${btn('retry', 'Recommencer le niveau', 1)}${btn('quit', 'Menu principal')}</div>`,
    result: (s, d) => `<h2>${d.next ? d.name + ' : réussi' : 'Mission réussie'}</h2><p class="keys">Bandes et objets : <b>${d.base}</b><br>Bonus de temps (${fmtTime(d.time)}) : <b>+${d.timeBonus}</b><br>
      Bonus fantôme (aucune alerte) : <b>+${d.ghost}</b><br>Santé et vies : <b>+${d.health}</b><br>Passage secret : <b>${d.secret ? 'trouvé' : 'non trouvé'}</b><br>Médaille : <b>${MEDALS[d.medal]}</b>${d.medal < 3 ? ' (or : aucune alerte et la bande d\'or)' : ''}<br>
      Score final : <b>${d.score}</b>${d.record ? ' · nouveau record' : ''}</p>${d.next ? '' : `<p>Les bandes sont récupérées et la Grande Scène est à toi. Campagne terminée : <b>${d.total}</b> points cumulés, <b>${d.medals}</b> médaille${d.medals > 1 ? 's' : ''} d'or sur ${d.count}.</p>`}<div class="col">${d.next ? btn('next', 'Niveau suivant', 1) : btn('credits', 'Crédits', 1)}${d.next ? '' : btn('play', 'Rejouer')}${btn('quit', 'Menu principal')}</div>`,
  };
  const api = {
    current: null,
    show(name, d) {
      if (!['settings', 'help', 'records', 'outfits', 'keys', 'credits'].includes(name)) back = name;
      if (d) data = d;
      api.current = name; box.innerHTML = screens[name](handlers.save(), data); ov.hidden = false;
      const first = box.querySelector('button.main'); if (first) first.focus({ preventScroll: true });
    },
    hide() { api.current = null; ov.hidden = true; },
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
    if (a === 'back') api.show(back); else if (['records', 'settings', 'help', 'outfits', 'keys', 'credits'].includes(a)) api.show(a); else handlers.action(a);
  });
  box.addEventListener('input', (e) => {
    const s = handlers.save().settings;
    if (e.target.id === 'setMusic') s.music = +e.target.value;
    if (e.target.id === 'setSfx') s.sfx = +e.target.value;
    if (e.target.id === 'setLights') s.lights = e.target.checked;
    if (e.target.id === 'setHints') s.hints = e.target.checked;
    if (e.target.id === 'setDiff') s.difficulty = e.target.value;
    handlers.settings();
  });
  return api;
}
