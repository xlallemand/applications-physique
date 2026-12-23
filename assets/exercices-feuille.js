/* ============================================================
   Exercices d'une feuille (objet FEUILLE), page commune à plusieurs
   applications (Mouvement dans un champ uniforme, Énergie et travail,
   Satellites et planètes, Cinématique…) : la liste des exercices, puis un exercice à
   la fois, énoncé puis questions successives. La correction détaillée
   de chaque question est toujours disponible (0 point).

   FEUILLE.init({
     app:     élément de la page,
     moteur:  CU, ET, SPL… : EXERCICES, GROUPES_EX, question(), confettis(),
     cle:     'champ-uniforme-exercices'   (meilleurs résultats, lus aussi par le sommaire),
     badge:   'MODULE 6',
     intro:   phrase de présentation de la liste (HTML),
     facultatif :
     titre:   titre de la liste (défaut : « Les exercices de la feuille »),
     nu:      true : la liste écrit le titre de l'exercice seul, sans « Exercice n : »,
     num:     e => numéro affiché (défaut : e.id),
     badgeEx: e => texte du badge d'un exercice (défaut : « EXERCICE n »),
     nom:     e => nom de l'exercice sur le bouton de la fin (défaut : « Exercice n »),
     avant:   fonction appelée avant chaque changement d'écran,
     mot:     nom d'une étape (défaut : « question » ; « partie » dans Nomenclature),
   })
   Une figure sous l'énoncé : e.figure(zone).

   Exercice : { id, groupe, titre, desc, contexte, parties: [p] }, ou
   découpé en parties séparées, chacune avec son score :
     sous: [{ k: '1', titre, parties: [p], rappel (HTML, facultatif : ce
              qui est établi avant), bilan (HTML, facultatif : affiché à la fin) }]
   L'exercice découpé est compté quand toutes ses parties sont faites.

   Barème par question : 2 points juste du premier coup, 1 point après au
   moins une erreur, 0 point si la correction est affichée.

   Gardé dans le navigateur :
     <cle>          { id: { pts, max } }        meilleur résultat de chaque exercice
     <cle>-parties  { 'id.k': { pts, max } }    meilleur résultat de chaque partie
     <cle>-encours  { 'id.k': { n, d: [[vue, erreurs], …] } }  questions déjà faites
                    d'un exercice commencé : « Reprendre à la question … »

   moteur.question reçoit q.reprise (détails des questions déjà faites) et
   appelle cb.apres(etat) après chaque question.
   ============================================================ */
(function () {
  'use strict';
  let O = null, EX = [];

  /* ---------- mémoire du navigateur ---------- */
  function lire(suffixe) {
    try { return JSON.parse(localStorage.getItem(O.cle + (suffixe || ''))) || {}; } catch (e) { return {}; }
  }
  function ecrire(suffixe, v) {
    try { localStorage.setItem(O.cle + (suffixe || ''), JSON.stringify(v)); } catch (e) { /* stockage indisponible : rien à faire */ }
  }
  // on garde le meilleur résultat
  function noter(id, pts, max, suffixe) {
    const r = lire(suffixe);
    if (!r[id] || pts / max > r[id].pts / r[id].max) { r[id] = { pts, max }; ecrire(suffixe, r); }
  }
  // questions déjà faites d'un exercice commencé ; null si rien, ou si l'exercice a changé depuis
  function enCours(id, n) {
    const x = lire('-encours')[id];
    return x && x.n === n && Array.isArray(x.d) && x.d.length && x.d.length < n ? x.d.map(d => ({ vue: !!d[0], erreurs: +d[1] || 0 })) : null;
  }
  function garder(id, n, details) {
    const r = lire('-encours');
    if (details && details.length && details.length < n) r[id] = { n, d: details.map(x => [x.vue ? 1 : 0, x.erreurs]) };
    else delete r[id];
    ecrire('-encours', r);
  }

  const num = e => (O.num ? O.num(e) : e.id), mot = () => O.mot || 'question', avant = () => { if (O.avant) O.avant(); };
  const cleDe = (e, so) => (so ? e.id + '.' + so.k : e.id);
  const partiesDe = x => (typeof x.parties === 'function' ? x.parties() : x.parties);
  // parties faites d'un exercice découpé : { n, pts, max }
  function bilanSous(e) {
    const r = lire('-parties'), l = e.sous.map(s => r[cleDe(e, s)]).filter(Boolean);
    return { n: l.length, pts: l.reduce((t, x) => t + x.pts, 0), max: l.reduce((t, x) => t + x.max, 0) };
  }
  // « En cours : question 5 / 9 »
  function texteEnCours(e, so) {
    const n = partiesDe(so || e).length, d = enCours(cleDe(e, so), n);
    return d ? `En cours : ${mot()} ${d.length + 1} / ${n}` : '';
  }
  // évite qu'un double appui sur « Exercice suivant » réponde à la nouvelle question
  function pause() {
    O.app.style.pointerEvents = 'none';
    setTimeout(() => { O.app.style.pointerEvents = ''; }, 350);
  }
  const score = t => (t ? `<span class="ph-ex-score" style="display:block">${t}</span>` : '');

  /* ---------- liste des exercices ---------- */
  function liste() {
    avant();
    const res = lire();
    O.app.innerHTML = `<div class="er-card"><span class="er-badge">${O.badge} · EXERCICES</span><h2 class="er-titre">${O.titre || 'Les exercices de la feuille'}</h2>
        <p class="er-contexte">${O.intro}</p>
        <p class="er-petit" style="margin-top:8px">Barème de chaque ${mot()} : 2 points juste du premier coup, 1 point après une erreur, 0 point si tu regardes la correction. Si tu t'arrêtes en route, tu pourras reprendre à la même ${mot()}.</p></div>
      ${O.moteur.GROUPES_EX.map(g => `<div class="er-card ph-ex-groupe"><h3 class="cours-titre">${g.titre}</h3><div class="ph-ex-liste">
        ${EX.filter(e => e.groupe === g.id).map(e => {
          const r = res[e.id], b = e.sous ? bilanSous(e) : null;
          return `<button type="button" class="ph-ex-carte${r ? ' fait' : ''}" data-id="${e.id}">
            <span class="ph-ex-num">${r ? '✓' : num(e)}</span>
            <span><span class="ph-ex-titre" style="display:block">${O.nu ? '' : `Exercice ${num(e)} : `}${e.titre}</span><span class="ph-ex-desc" style="display:block">${e.desc}</span>
            ${score(r ? `Meilleur score : ${r.pts} / ${r.max}` : b && b.n ? `${b.n} partie${b.n > 1 ? 's' : ''} faite${b.n > 1 ? 's' : ''} sur ${e.sous.length}` : '')}${e.sous ? '' : score(texteEnCours(e))}</span></button>`;
        }).join('')}</div></div>`).join('')}`;
    O.app.querySelectorAll('.ph-ex-carte').forEach(b => { b.onclick = () => ouvrir(EX.findIndex(e => e.id === b.dataset.id)); });
    window.scrollTo(0, 0);
  }

  const entete = (e, so, retour) => `<div class="er-card"><div class="ph-ex-nav"><span class="er-badge" style="margin:0">${O.badge} · ${O.badgeEx ? O.badgeEx(e) : `EXERCICE ${num(e)}`}${so ? ` · PARTIE ${so.k}` : ''}</span>
      <button type="button" class="ph-retour-liste" data-a="liste">← ${retour}</button></div>
      <h2 class="er-titre" style="margin-top:8px">${e.titre}${so ? ` : ${so.titre}` : ''}</h2></div>`;

  // exercice découpé : le choix de la partie
  function sommaireParties(i) {
    avant();
    const e = EX[i], res = lire('-parties');
    O.app.innerHTML = `${entete(e, null, 'Liste des exercices')}
      <div class="er-card ph-contexte">${e.contexte}</div>
      <div class="er-card ph-ex-groupe"><h3 class="cours-titre">Choisis une partie</h3><div class="ph-ex-liste">
        ${e.sous.map((s, k) => {
          const r = res[cleDe(e, s)];
          return `<button type="button" class="ph-ex-carte${r ? ' fait' : ''}" data-s="${k}"><span class="ph-ex-num">${r ? '✓' : s.k}</span>
            <span><span class="ph-ex-titre" style="display:block">Partie ${s.k} : ${s.titre}</span>${s.desc ? `<span class="ph-ex-desc" style="display:block">${s.desc}</span>` : ''}${score(r ? `Meilleur score : ${r.pts} / ${r.max}` : '')}${score(texteEnCours(e, s))}</span></button>`;
        }).join('')}</div></div>`;
    O.app.querySelector('[data-a="liste"]').onclick = liste;
    O.app.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => ouvrir(i, +b.dataset.s); });
    pause();
    window.scrollTo(0, 0);
  }

  /* ---------- un exercice (j : rang de la partie, pour un exercice découpé) ---------- */
  function ouvrir(i, j) {
    const e = EX[i];
    if (e.sous && j == null) { sommaireParties(i); return; }
    avant();
    const so = e.sous ? e.sous[j] : null, retour = so ? () => sommaireParties(i) : liste;
    // les parties sont recopiées à chaque fois : chaque essai repart de zéro
    const parties = partiesDe(so || e).map(p => Object.assign({}, p)), n = parties.length, deja = enCours(cleDe(e, so), n);
    O.app.innerHTML = `${entete(e, so, so ? 'Les parties' : 'Liste des exercices')}
      <div class="er-card ph-contexte">${e.contexte}<div data-a="fig"></div>${so && so.rappel ? `<div class="cle ph-ex-rappel">${so.rappel}</div>` : ''}</div>
      <div class="er-card ph-question"><div data-a="parties"></div><div data-a="bilan"></div></div>`;
    window.scrollTo(0, 0);
    if (e.figure) e.figure(O.app.querySelector('[data-a="fig"]'));
    O.app.querySelector('[data-a="liste"]').onclick = retour;
    pause();
    if (!deja) { questions(i, j, parties, null); return; }
    // exercice commencé : reprendre, ou tout refaire
    const z = O.app.querySelector('[data-a="parties"]');
    z.innerHTML = `<p class="ph-partie-q">Tu en étais à la ${mot()} ${deja.length + 1} sur ${n}.</p>
      <div class="er-actions"><button type="button" class="btn-primary" data-a="reprendre">Reprendre à la ${mot()} ${deja.length + 1} →</button>
        <button type="button" class="btn-secondary" data-a="zero">↺ Recommencer depuis le début</button></div>`;
    z.querySelector('[data-a="reprendre"]').onclick = () => { z.innerHTML = ''; questions(i, j, parties, deja); };
    z.querySelector('[data-a="zero"]').onclick = () => { garder(cleDe(e, so), n, null); z.innerHTML = ''; questions(i, j, parties, null); };
  }

  function questions(i, j, parties, reprise) {
    const e = EX[i], so = e.sous ? e.sous[j] : null, n = parties.length, max = 2 * n, id = cleDe(e, so);
    O.moteur.question(O.app.querySelector('[data-a="parties"]'), { parties, reprise }, {
      apres(etat) { garder(id, n, etat.details); },
      fin(_, etat) {
        garder(id, n, null);
        const pts = etat.details.reduce((s, d) => s + (d.vue ? 0 : d.erreurs ? 1 : 2), 0);
        if (so) {
          noter(id, pts, max, '-parties');
          const t = bilanSous(e);
          if (t.n === e.sous.length) noter(e.id, t.pts, t.max);      // toutes les parties faites : l'exercice compte
        } else noter(e.id, pts, max);
        // la suite : partie suivante, puis exercice suivant
        const autre = so && e.sous[j + 1], exSuiv = EX[i + 1];
        const suivant = autre ? { nom: `Partie ${autre.k} : ${autre.titre} →`, aller: () => ouvrir(i, j + 1) } : exSuiv ? { nom: `${O.nom ? O.nom(exSuiv) : `Exercice ${num(exSuiv)}`} →`, aller: () => ouvrir(i + 1) } : null;
        const b = O.app.querySelector('[data-a="bilan"]');
        b.innerHTML = `<div class="${pts ? 'callout-success' : 'callout'} er-retour ph-bilan"><p><b class="${pts ? 'er-ok' : ''}">${so ? `Partie ${so.k} terminée` : 'Exercice terminé'} : ${pts} / ${max} points.</b></p>
            ${pts === max ? '<p>Tout juste du premier coup, bravo !</p>' : `<p>Relis les corrections, puis refais ${so ? 'cette partie' : 'l\'exercice'} plus tard pour vérifier.</p>`}</div>
          ${so && so.bilan ? `<div class="cle">${so.bilan}</div>` : ''}
          <div class="er-actions"><button type="button" class="btn-secondary" data-a="re">↺ Refaire</button>
            <button type="button" class="btn-secondary" data-a="liste2">${so ? 'Les parties' : 'Liste des exercices'}</button>
            ${suivant ? `<button type="button" class="btn-primary" data-a="suiv">${suivant.nom}</button>` : ''}</div>`;
        b.querySelector('[data-a="re"]').onclick = () => ouvrir(i, j);
        b.querySelector('[data-a="liste2"]').onclick = so ? () => sommaireParties(i) : liste;
        if (suivant) b.querySelector('[data-a="suiv"]').onclick = suivant.aller;
        if (pts === max) O.moteur.confettis();
        setTimeout(() => b.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
      },
    }, 'exercice');
  }

  window.FEUILLE = { init(opts) { O = opts; EX = opts.moteur.EXERCICES; liste(); }, ouvrir };
})();
