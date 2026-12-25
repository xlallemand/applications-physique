/* ============================================================
   Document unique des points à valider (docs/a-valider/).
   window.AVALIDER = { date, apps: [{ dossier, titre, groupe, points: [{ id, t, type, prio, constat, prop, fait, ou, page,
     avant, apres, commit, choix, commentaire (premier tour), depuis (compatibilité entre les deux audits),
     serie ('audit' | 'audit2'), tour ('resultat' : modification faite | 'choix' : proposition sans choix) }] }] }
   Fichier donnees.js produit par docs/outils/audit/a-valider.py.
   Choix gardés dans le navigateur (clé a-valider) ; ceux déjà faits dans les rapports séparés sont repris.
   ============================================================ */
(function () {
  'use strict';
  const D = window.AVALIDER, zone = document.getElementById('app'), nb = '\u00a0', CLE = 'a-valider';
  const lireCle = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const etat = lireCle(CLE), garder = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* stockage indisponible */ } };
  const P = D.apps.flatMap(a => a.points.map(p => Object.assign(p, { app: a })));
  // un choix ne vaut que pour la version affichée : après une retouche (nouveau commit), le point est à revoir
  P.forEach(p => { p.k = p.id + '|' + p.tour + '|' + (p.commit || ''); });
  // reprise des choix déjà faits dans les rapports séparés, jamais envoyés
  P.forEach(p => {
    if (etat[p.k]) return;
    const v = lireCle(`${p.serie}-${p.app.dossier}${p.tour === 'resultat' ? '-resultat' : ''}`)[p.id];
    if (v && (v.c || v.m)) etat[p.k] = { c: v.c || '', m: v.m || '' };
  });
  garder();

  const CHOIX = [['valider', 'Valider'], ['modifier', 'Modifier'], ['refuser', 'Refuser']];
  // espaces insécables des textes des rapports : ponctuation double, guillemets, = et /
  const typo = t => t && t.replace(/(\S) (?=[:;!?](?:[\s<]|$))/g, '$1' + nb).replace(/« /g, '«' + nb).replace(/ »/g, nb + '»').replace(/ ([=/≈]) (?![^<]*>)/g, nb + '$1' + nb);
  P.forEach(p => { ['t', 'constat', 'prop', 'fait', 'ou', 'depuis', 'commentaire'].forEach(k => { p[k] = typo(p[k]); }); });
  const net = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const fig = (src, t) => src ? `<figure><figcaption>${t}</figcaption><a href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="Capture ${t.toLowerCase()}" loading="lazy"></a></figure>` : '';
  const nR = P.filter(p => p.tour === 'resultat').length, nC = P.length - nR;
  const options = l => l.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  zone.innerHTML = `<h1>Audits${nb}: tout ce qui reste à valider</h1>
    <p class="au-ou">Audits 1 et 2 réunis, ${D.date}, branche TSpe</p>
    <div class="au-carte">
      <p><b>${nR} modifications faites</b>${nb}: tu valides le résultat, tu demandes une retouche (Modifier) ou tu fais annuler (Refuser).</p>
      <p><b>${nC} propositions de priorité basse</b>${nb}: rien n'est fait, tu choisis.</p>
      <p>Clique sur une application pour voir ses points. Tes choix restent dans ce navigateur${nb}; tu peux les envoyer en plusieurs fois.</p>
    </div>
    <div class="av-filtres" role="group" aria-label="Filtres">
      <label>Afficher<select data-f="reste">${options([['', 'Tout'], ['1', 'Reste à traiter'], ['0', 'Déjà traité']])}</select></label>
      <label>Nature<select data-f="tour">${options([['', 'Toutes'], ['resultat', 'Modifications faites'], ['choix', 'Propositions à choisir']])}</select></label>
      <label>Priorité<select data-f="prio">${options([['', 'Toutes'], ['haute', 'Haute'], ['moyenne', 'Moyenne'], ['basse', 'Basse']])}</select></label>
      <label>Type<select data-f="type">${options([['', 'Tous']].concat([...new Set(P.map(p => p.type))].map(t => [t, t])))}</select></label>
      <label>Origine<select data-f="origine">${options([['', 'Toutes'], ['audit', 'Audit 1'], ['audit2', 'Audit 2'], ['relecture', 'Relecture ligne à ligne'], ['depuis', 'Audit 1, retouché depuis'], ['modifier', 'Tu avais choisi Modifier']])}</select></label>
      <label>Rechercher<input type="search" data-f="mot" placeholder="Texte ou identifiant"></label>
    </div>
    <p data-a="vide" hidden>Aucun point ne correspond à ces filtres.</p>
    ${D.apps.map((a, i) => `${i && D.apps[i - 1].groupe === a.groupe ? '' : `<h2 class="av-groupe">${a.groupe}</h2>`}<details class="av-app" data-app="${a.dossier}"><summary><span>${a.titre}</span><span class="av-n"></span></summary><div class="av-dedans"></div></details>`).join('')}
    <div class="au-barre"><span data-a="compte" aria-live="polite"></span><button type="button" class="principal" data-a="copier">Copier mes choix</button></div>`;
  const $ = a => zone.querySelector(`[data-a="${a}"]`), blocs = [...zone.querySelectorAll('.av-app')];
  const F = {}, champs = [...zone.querySelectorAll('[data-f]')];

  // --- filtres ---
  const simple = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u00a0/g, ' ').toLowerCase();
  P.forEach(p => { p.cherche = simple([p.id, p.t, p.constat, p.prop, p.fait || '', p.ou].join(' ').replace(/<[^>]+>/g, '')); });
  const choisi = p => (etat[p.k] || {}).c || '';
  function visible(p) {
    return (!F.reste || (F.reste === '1') === !choisi(p)) && (!F.tour || p.tour === F.tour) && (!F.prio || p.prio === F.prio) && (!F.type || p.type === F.type)
      && (!F.origine || (F.origine === 'relecture' ? p.relecture : F.origine === 'depuis' ? p.depuis : F.origine === 'modifier' ? p.choix === 'modifier' : p.serie === F.origine))
      && (!F.mot || p.cherche.includes(simple(F.mot.trim())));
  }

  // --- une fiche ---
  function fiche(p) {
    const fait = p.tour === 'resultat', d = document.createElement('article');
    d.id = p.id;
    d.innerHTML = `<span class="au-eti">${p.id}</span><span class="au-eti av-tour ${fait ? '' : 'choix'}">${fait ? 'Fait, à valider' : 'À choisir'}</span><span class="au-eti type">${p.type}</span><span class="au-eti ${p.prio}">Priorité ${p.prio}</span><span class="au-eti">${p.relecture ? 'Relecture' : p.serie === 'audit' ? 'Audit 1' : 'Audit 2'}</span>
      <h2>${p.t}</h2><p><span class="au-lab">Constat.</span> ${p.constat}</p>${p.relecture && fait ? '' : `<p><span class="au-lab">Proposition.</span> ${p.prop}</p>`}
      ${fait ? `<p><span class="au-lab">Résultat.</span> ${p.fait}</p>` : ''}${p.depuis ? `<p class="av-depuis"><span class="au-lab">Depuis.</span> ${p.depuis}</p>` : ''}
      ${p.avant || p.apres ? `<div class="au-figs">${fig(p.avant, 'Avant')}${fig(p.apres, 'Après')}</div>` : ''}
      <p class="au-ou">${p.ou}${p.page ? ` · <a href="../../${p.app.dossier}/${p.page}" target="_blank" rel="noopener">ouvrir la page ↗</a>` : ''}${(p.commit || '').split(' ').filter(Boolean).map(c => ` · <a href="https://github.com/xlallemand/applications-physique/commit/${c}" target="_blank" rel="noopener">commit ${c}</a>`).join('')}</p>
      ${fait && (p.choix === 'modifier' || p.commentaire) ? `<p class="au-ou"><b>Ton premier choix${nb}:</b> ${p.choix === 'modifier' ? 'à modifier' : 'validée'}${p.commentaire ? ` (${net(p.commentaire)})` : ''}</p>` : ''}
      <div class="au-choix" role="group" aria-label="Choix pour ${p.id}">${CHOIX.map(c => `<button type="button" data-c="${c[0]}">${c[1]}</button>`).join('')}</div>
      <textarea aria-label="Commentaire pour ${p.id}" placeholder="Commentaire, modification souhaitée…"></textarea>`;
    const t = d.querySelector('textarea'), peindre = () => {
      d.className = 'au-carte ' + choisi(p);
      d.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === choisi(p))));
    };
    t.value = (etat[p.k] || {}).m || '';
    t.oninput = () => { etat[p.k] = Object.assign({}, etat[p.k], { m: t.value }); garder(); compter(); };
    // un second appui sur le même choix l'annule
    d.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { etat[p.k] = Object.assign({}, etat[p.k], { c: choisi(p) === b.dataset.c ? '' : b.dataset.c }); garder(); peindre(); compter(); }; });
    peindre();
    return d;
  }

  // --- une application : ses fiches ne sont créées qu'à l'ouverture (plusieurs centaines d'images) ---
  const lister = i => D.apps[i].points.filter(visible);
  function remplir(i) {
    const z = blocs[i].querySelector('.av-dedans');
    z.textContent = '';
    if (!blocs[i].open) return;
    const l = lister(i);
    l.forEach(p => z.appendChild(fiche(p)));
    // « Valider » d'un coup : seulement les modifications déjà faites, jamais les propositions à choisir
    const r = l.filter(p => p.tour === 'resultat');
    if (r.length > 1) {
      const b = document.createElement('button');
      b.type = 'button';
      let pris = null;
      b.textContent = 'Valider les modifications sans choix de cette application';
      b.onclick = () => {
        if (pris) { pris.forEach(p => { etat[p.k].c = ''; }); pris = null; } else { pris = r.filter(p => !choisi(p)); pris.forEach(p => { etat[p.k] = Object.assign({}, etat[p.k], { c: 'valider' }); }); }
        garder(); compter();
        r.forEach(p => z.replaceChild(fiche(p), z.querySelector('#' + p.id)));
        b.textContent = pris ? `✓ ${pris.length} validée${pris.length > 1 ? 's' : ''}. Annuler` : 'Valider les modifications sans choix de cette application';
      };
      z.appendChild(b);
    }
  }
  function compter() {
    blocs.forEach((b, i) => {
      const l = D.apps[i].points, n = l.filter(choisi).length;
      b.querySelector('.av-n').textContent = `${n}${nb}/${nb}${l.length}`;
      b.classList.toggle('fini', n === l.length);
    });
    $('compte').textContent = `${P.filter(choisi).length}${nb}/${nb}${P.length} points traités`;
  }
  function filtrer() {
    champs.forEach(c => { F[c.dataset.f] = c.value; });
    let n = 0;
    blocs.forEach((b, i) => { const k = lister(i).length; b.hidden = !k; n += k; if (b.open) remplir(i); });
    // un titre de groupe sans application visible disparaît
    zone.querySelectorAll('.av-groupe').forEach(t => { let e = t.nextElementSibling, v = false; while (e && e.classList.contains('av-app')) { v = v || !e.hidden; e = e.nextElementSibling; } t.hidden = !v; });
    $('vide').hidden = n > 0;
  }
  blocs.forEach((b, i) => b.addEventListener('toggle', () => remplir(i)));
  champs.forEach(c => c.addEventListener(c.type === 'search' ? 'input' : 'change', filtrer));

  // --- copie des choix ---
  function texte() {
    const l = ['Audits 1 et 2 : mes choix', '(Dépôt xlallemand/applications-physique, branche TSpe, travaille et pousse dessus : lis docs/a-valider/METHODE.md, enregistre ces choix puis applique-les.)'];
    P.forEach(p => { const e = etat[p.k] || {}, m = (e.m || '').trim(); if (e.c || m) l.push(`${p.id} : ${e.c ? e.c.toUpperCase() : 'SANS CHOIX'}${m ? ' ; ' + m.replace(/\s*\n\s*/g, ' / ') : ''}`); });
    return l.join('\n');
  }
  $('copier').onclick = async () => {
    const t = texte(), b = $('copier');
    let ok = false;
    try { await navigator.clipboard.writeText(t); ok = true; } catch (e) {
      // fichier ouvert sans serveur : copie par une zone de texte
      const z = document.createElement('textarea'); z.value = t; document.body.appendChild(z); z.select();
      try { ok = document.execCommand('copy'); } catch (er) { /* refusée */ }
      z.remove();
    }
    if (!ok) window.prompt('Copie ce texte' + nb + ':', t);
    b.textContent = ok ? '✓ Copié' : 'Copier mes choix';
    setTimeout(() => { b.textContent = 'Copier mes choix'; }, 1800);
  };
  compter(); filtrer();
})();
