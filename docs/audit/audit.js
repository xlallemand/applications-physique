/* ============================================================
   Moteur commun des rapports d'audit (docs/audit/<dossier>/).
   window.AUDIT = { dossier, titre, date, resume (HTML), verifie: [HTML],
     props: [{ id, t (titre), type, prio ('haute' | 'moyenne' | 'basse'), cout,
       constat, prop, ou, page (page à ouvrir), avant, apres (captures), commit, fait (ce qui a été réalisé) }],
     serie (facultatif : 'audit2' pour le second audit, sinon 'audit'),
     phase (facultatif : 'resultat' pour un second tour de choix, sur les modifications faites) }
   « apres » et « commit » se remplissent une fois la modification faite :
   les deux captures s'affichent alors côte à côte.
   choix, commentaire (premier tour), choix2, commentaire2 (second tour) : écrits par docs/outils/audit/suivi.py.
   Choix gardés dans le navigateur (clé audit-<dossier>), copiés en texte
   par « Copier mes choix ».
   ============================================================ */
(function () {
  'use strict';
  const A = window.AUDIT, SERIE = A.serie || 'audit', CLE = SERIE + '-' + A.dossier + (A.phase ? '-' + A.phase : ''), zone = document.getElementById('app');
  let etat = {};
  try { etat = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { /* stockage indisponible */ }
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* idem */ } };
  const CHOIX = [['valider', 'Valider'], ['modifier', 'Modifier'], ['refuser', 'Refuser']];
  const fig = (src, t) => src ? `<figure><figcaption>${t}</figcaption><a href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="Capture ${t.toLowerCase()}" loading="lazy"></a></figure>` : '';
  // second tour : une proposition refusée au premier, ou dont le résultat est validé, n'attend plus de choix
  const clos = p => !!A.phase && (p.choix === 'refuser' || (p.choix2 === 'valider' && !p.commentaire2)), props = A.props.filter(p => !clos(p));
  const dit = (c, m, t) => c ? `<p class="au-ou"><b>${t}</b> ${{ valider: 'validée', modifier: 'à modifier', refuser: 'refusée' }[c]}${m ? ` (${m.replace(/</g, '&lt;')})` : ''}</p>` : '';
  const dejaDit = p => dit(p.choix, p.commentaire, 'Ton choix :') + dit(p.choix2, p.commentaire2, 'Après modification :');
  zone.innerHTML = `<h1>${A.titre}</h1><p class="au-ou">${A.date}</p>
    <div class="au-carte">${A.resume}</div>
    <details class="au-carte"><summary><b>Ce qui a été vérifié</b></summary><ul>${A.verifie.map(x => `<li>${x}</li>`).join('')}</ul></details>
    <div class="au-filtres" role="group" aria-label="Filtrer les propositions"></div>
    ${A.props.map(p => `<article class="au-carte" id="${p.id}">
      <span class="au-eti">${p.id}</span><span class="au-eti type">${p.type}</span><span class="au-eti ${p.prio}">Priorité ${p.prio}</span><span class="au-eti">Coût ${p.cout}</span>
      <h2>${p.t}</h2><p><span class="au-lab">Constat.</span> ${p.constat}</p><p><span class="au-lab">Proposition.</span> ${p.prop}</p>${p.fait ? `<p><span class="au-lab">Résultat.</span> ${p.fait}</p>` : ''}
      ${p.avant || p.apres ? `<div class="au-figs">${fig(p.avant, 'Avant')}${fig(p.apres, 'Après')}</div>` : ''}
      <p class="au-ou">${p.ou}${p.page ? ` · <a href="../../../${A.dossier}/${p.page}" target="_blank" rel="noopener">ouvrir la page ↗</a>` : ''}${p.commit ? p.commit.split(' ').map(c => ` · <a href="https://github.com/xlallemand/applications-physique/commit/${c}" target="_blank" rel="noopener">commit ${c}</a>`).join('') : ''}</p>
      ${dejaDit(p)}${clos(p) ? '' : `<div class="au-choix" role="group" aria-label="Choix pour ${p.id}">${CHOIX.map(c => `<button type="button" data-c="${c[0]}">${c[1]}</button>`).join('')}</div>
      <textarea aria-label="Commentaire pour ${p.id}" placeholder="Commentaire, modification souhaitée…"></textarea>`}</article>`).join('')}
    <div class="au-barre"><span data-a="compte" aria-live="polite"></span><button type="button" class="principal" data-a="copier">Copier mes choix</button></div>`;
  const $ = a => zone.querySelector(`[data-a="${a}"]`);
  function maj() {
    let n = 0;
    props.forEach(p => {
      const c = (etat[p.id] || {}).c, art = document.getElementById(p.id);
      if (c) n++;
      art.className = 'au-carte ' + (c || '');
      art.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === c)));
    });
    $('compte').textContent = `${n}\u00a0/\u00a0${props.length} propositions traitées`;
  }
  props.forEach(p => {
    const art = document.getElementById(p.id), t = art.querySelector('textarea');
    t.value = (etat[p.id] || {}).m || '';
    t.oninput = () => { etat[p.id] = Object.assign({}, etat[p.id], { m: t.value }); garder(); };
    art.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => {
      // un second appui sur le même choix l'annule
      const e = etat[p.id] || {};
      etat[p.id] = Object.assign({}, e, { c: e.c === b.dataset.c ? '' : b.dataset.c }); garder(); maj();
    }; });
  });
  // filtre par type
  const types = ['Tout'].concat(A.props.map(p => p.type).filter((x, i, l) => l.indexOf(x) === i)), f = zone.querySelector('.au-filtres');
  f.innerHTML = types.map((t, i) => `<button type="button" aria-pressed="${!i}">${t}</button>`).join('');
  f.querySelectorAll('button').forEach((b, i) => { b.onclick = () => {
    f.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    A.props.forEach(p => { document.getElementById(p.id).hidden = i > 0 && p.type !== types[i]; });
  }; });
  function texte() {
    // la deuxième ligne permet de coller le texte dans n'importe quelle session, sans rien ajouter
    const l = [`Audit ${A.dossier} : ${A.phase ? 'mes choix après modification' : 'mes choix'}`,
      `(Dépôt xlallemand/applications-physique, branche ${A.branche || 'TSpe'}, travaille et pousse dessus : lis docs/${SERIE}/METHODE.md, enregistre ces choix puis applique-les.)`];
    props.forEach(p => { const e = etat[p.id] || {}; if (e.c || e.m) l.push(`${p.id} : ${e.c ? e.c.toUpperCase() : 'SANS CHOIX'}${e.m ? ' ; ' + e.m.replace(/\s*\n\s*/g, ' / ') : ''}`); });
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
    if (!ok) window.prompt('Copie ce texte :', t);
    b.textContent = ok ? '✓ Copié' : 'Copier mes choix';
    setTimeout(() => { b.textContent = 'Copier mes choix'; }, 1800);
  };
  maj();
})();
