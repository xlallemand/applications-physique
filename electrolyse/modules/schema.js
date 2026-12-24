/* ============================================================
   Outil « schéma d'un électrolyseur » de l'application « Électrolyse » (à charger
   après ely.js et figures.js). Sur le schéma (ELY.cuveSVG), l'élève touche les « ? »
   pour les compléter (chaque appui change la valeur) : signes des bornes du
   générateur, sens des électrons dans chaque fil, nom de chaque électrode ; sous
   le schéma, il choisit la demi-équation de chaque électrode. « Valider » vérifie
   tout et donne un diagnostic ciblé ; les cases fausses sont entourées de rouge.
   Montable en plusieurs exemplaires (pas d'id, état propre à chaque outil).

   ELY.SITUATIONS            banque de situations : chromage, argenture, eau, saumure, affinage
     { id, nom, enonce (HTML), g, d (électrodes, voir ELY.figCuve), sol, couleur, anode ('g' | 'd'),
       forme { g, d } (ce qui se forme ou se consomme à chaque électrode, pour les diagnostics),
       demi: [{ id, h (HTML), sens: 'ox' | 'red' }], bon { g, d } (id des bonnes demi-équations),
       bilan { q, options: [[id, HTML]], bonne, indices, solution } (réaction forcée) }
   ELY.schema(zone, sit, api, opts) → { montrer(), valider(), fini() }
     api = { reussi(), erreur(html), effacer(), message(html) } (celle du moteur de questions)
     opts.quoi : ce qui est à compléter, parmi 'demi', 'roles', 'e', 'pol' (tout par défaut) ;
                 ce qui n'est pas demandé est montré, déjà complété
     opts.surChange() : appelé à chaque appui (atelier)
     opts.ctrl (élément) : page sur un écran ; le schéma remplit la zone, les demi-équations et « Valider » vont dans opts.ctrl
   ELY.partieSchema(sit, opts) → partie 'perso' (cours, séries, exercices) ; opts.q, opts.solution
   ELY.solutionSchema(sit)     figure complète de la situation (HTML)
   ============================================================ */
(function () {
  'use strict';
  const ELY = window.ELY;
  const { COUL, ENCRE, ENCRE2, POLICE, fl, f1, svgTxt, E, el, secouer, melanger, o } = ELY;
  const T = ELY.Tsvg, C = ELY.CUVE;
  const H2O = 'H<sub>2</sub>O', HP = 'H<sup>+</sup>', O2 = 'O<sub>2</sub>', H2 = 'H<sub>2</sub>', HO = 'HO<sup>−</sup>';
  const d = (id, h, sens) => ({ id, h, sens });
  const O2ox = d('o2', `2 ${H2O} → ${O2} + 4 ${HP} + 4 ${E}`, 'ox'), O2red = d('o2r', `${O2} + 4 ${HP} + 4 ${E} → 2 ${H2O}`, 'red');

  /* ---------- Banque de situations ---------- */
  const SITUATIONS = [
    { id: 'chromage', nom: 'Chromage d\'une pièce métallique',
      enonce: `<p>Une pièce métallique (à droite) doit être recouverte de chrome, à partir d'une solution d'ions chrome(III) Cr<sup>3+</sup>. L'électrode de gauche, en graphite, est inerte : du dioxygène s'y dégage.</p><p>Couples : Cr<sup>3+</sup>/Cr et ${O2}/${H2O}.</p>`,
      g: { nom: 'graphite', metal: '#5f6168', gaz: O2 }, d: { nom: 'pièce à chromer', metal: COUL.zinc, depot: '#c7ccd3' },
      sol: 'Cr<sup>3+</sup> + Cl<sup>−</sup>', couleur: '#dfe8dc', anode: 'g', forme: { g: 'du dioxygène se forme', d: 'du chrome se dépose' },
      demi: [O2ox, O2red, d('cr', `Cr<sup>3+</sup> + 3 ${E} → Cr`, 'red'), d('crr', `Cr → Cr<sup>3+</sup> + 3 ${E}`, 'ox')], bon: { g: 'o2', d: 'cr' },
      bilan: { q: 'Quelle est l\'équation de la réaction forcée ?', bonne: 'ok',
        options: [['ok', `4 Cr<sup>3+</sup> + 6 ${H2O} → 4 Cr + 3 ${O2} + 12 ${HP}`], ['e', `Cr<sup>3+</sup> + 2 ${H2O} → Cr + ${O2} + 4 ${HP}`], ['inv', `4 Cr + 3 ${O2} + 12 ${HP} → 4 Cr<sup>3+</sup> + 6 ${H2O}`]],
        indices: { e: 'Les électrons ne sont pas compensés : 3 e<sup>−</sup> d\'un côté, 4 de l\'autre. Multiplie par 4 et par 3 (12 e<sup>−</sup>).', inv: 'C\'est la réaction spontanée : l\'électrolyse force le sens inverse (le chrome se dépose).' },
        solution: `<p>12 électrons échangés : (Cr<sup>3+</sup> + 3 ${E} → Cr) × 4 et (2 ${H2O} → ${O2} + 4 ${HP} + 4 ${E}) × 3 :</p><p><b>4 Cr<sup>3+</sup> + 6 ${H2O} → 4 Cr + 3 ${O2} + 12 ${HP}</b></p>` } },
    { id: 'argenture', nom: 'Argenture d\'une bague en cuivre',
      enonce: `<p>Un bijoutier argente une bague en cuivre (à gauche) en la plongeant dans une solution de nitrate d'argent (Ag<sup>+</sup> + NO<sub>3</sub><sup>−</sup>). L'autre électrode, en graphite, est inerte : du dioxygène s'y dégage.</p><p>Couples : Ag<sup>+</sup>/Ag et ${O2}/${H2O}.</p>`,
      g: { nom: 'bague en cuivre', metal: COUL.cuivre, depot: '#d9dde2' }, d: { nom: 'graphite', metal: '#5f6168', gaz: O2 },
      sol: 'Ag<sup>+</sup> + NO<sub>3</sub><sup>−</sup>', couleur: COUL.solution, anode: 'd', forme: { g: 'de l\'argent se dépose sur la bague', d: 'du dioxygène se forme' },
      demi: [d('ag', `Ag<sup>+</sup> + ${E} → Ag`, 'red'), d('agr', `Ag → Ag<sup>+</sup> + ${E}`, 'ox'), O2ox, O2red], bon: { g: 'ag', d: 'o2' },
      bilan: { q: 'Quelle est l\'équation de la réaction forcée ?', bonne: 'ok',
        options: [['ok', `4 Ag<sup>+</sup> + 2 ${H2O} → 4 Ag + ${O2} + 4 ${HP}`], ['e', `Ag<sup>+</sup> + 2 ${H2O} → Ag + ${O2} + 4 ${HP}`], ['cu', `Cu + 2 Ag<sup>+</sup> → Cu<sup>2+</sup> + 2 Ag`]],
        indices: { e: 'Les électrons ne sont pas compensés : multiplie la réduction de Ag<sup>+</sup> par 4.', cu: 'Le cuivre de la bague ne réagit pas : il sert seulement de support au dépôt (cathode).' },
        solution: `<p>4 électrons échangés : (Ag<sup>+</sup> + ${E} → Ag) × 4 et 2 ${H2O} → ${O2} + 4 ${HP} + 4 ${E} :</p><p><b>4 Ag<sup>+</sup> + 2 ${H2O} → 4 Ag + ${O2} + 4 ${HP}</b></p>` } },
    { id: 'eau', nom: 'Électrolyse de l\'eau acidifiée',
      enonce: `<p>Deux électrodes inertes plongent dans de l'eau acidifiée. Du dihydrogène se dégage à gauche, du dioxygène à droite.</p><p>Couples : ${HP}/${H2} et ${O2}/${H2O}.</p>`,
      g: { nom: 'électrode inerte', metal: '#5f6168', gaz: H2 }, d: { nom: 'électrode inerte', metal: '#5f6168', gaz: O2 },
      sol: `eau + ${HP}`, couleur: COUL.solution, anode: 'd', forme: { g: 'du dihydrogène se forme', d: 'du dioxygène se forme' },
      demi: [d('h2', `2 ${HP} + 2 ${E} → ${H2}`, 'red'), d('h2r', `${H2} → 2 ${HP} + 2 ${E}`, 'ox'), O2ox, O2red], bon: { g: 'h2', d: 'o2' },
      bilan: { q: 'Quelle est l\'équation de la réaction forcée (après simplification) ?', bonne: 'ok',
        options: [['ok', `2 ${H2O} → 2 ${H2} + ${O2}`], ['h', `4 ${HP} + 2 ${H2O} → 2 ${H2} + ${O2} + 4 ${HP}`], ['inv', `2 ${H2} + ${O2} → 2 ${H2O}`]],
        indices: { h: 'C\'est juste avant simplification : 4 H<sup>+</sup> apparaissent des deux côtés, on les simplifie.', inv: 'C\'est la réaction spontanée (celle d\'une pile à combustible) : l\'électrolyse force le sens inverse.' },
        solution: `<p>(2 ${HP} + 2 ${E} → ${H2}) × 2 et 2 ${H2O} → ${O2} + 4 ${HP} + 4 ${E} :</p><p>4 ${HP} + 2 ${H2O} → 2 ${H2} + ${O2} + 4 ${HP}, soit <b>2 ${H2O} → 2 ${H2} + ${O2}</b> : on « coupe » l'eau (lysis).</p>` } },
    { id: 'saumure', nom: 'Électrolyse d\'une solution de chlorure de sodium',
      enonce: `<p>Deux électrodes inertes plongent dans une solution concentrée de chlorure de sodium (Na<sup>+</sup> + Cl<sup>−</sup>). Du dichlore se dégage à gauche, du dihydrogène à droite.</p><p>Couples : Cl<sub>2</sub>/Cl<sup>−</sup> et ${H2O}/${H2}.</p>`,
      g: { nom: 'électrode inerte', metal: '#5f6168', gaz: 'Cl<sub>2</sub>' }, d: { nom: 'électrode inerte', metal: '#5f6168', gaz: H2 },
      sol: 'Na<sup>+</sup> + Cl<sup>−</sup>', couleur: COUL.solution, anode: 'g', forme: { g: 'du dichlore se forme', d: 'du dihydrogène se forme' },
      demi: [d('cl', `2 Cl<sup>−</sup> → Cl<sub>2</sub> + 2 ${E}`, 'ox'), d('clr', `Cl<sub>2</sub> + 2 ${E} → 2 Cl<sup>−</sup>`, 'red'), d('h2b', `2 ${H2O} + 2 ${E} → ${H2} + 2 ${HO}`, 'red'), d('h2br', `${H2} + 2 ${HO} → 2 ${H2O} + 2 ${E}`, 'ox')], bon: { g: 'cl', d: 'h2b' },
      bilan: { q: 'Quelle est l\'équation de la réaction forcée ?', bonne: 'ok',
        options: [['ok', `2 Cl<sup>−</sup> + 2 ${H2O} → Cl<sub>2</sub> + ${H2} + 2 ${HO}`], ['na', `2 Na<sup>+</sup> + 2 Cl<sup>−</sup> → 2 Na + Cl<sub>2</sub>`], ['inv', `Cl<sub>2</sub> + ${H2} + 2 ${HO} → 2 Cl<sup>−</sup> + 2 ${H2O}`]],
        indices: { na: 'Il ne se forme pas de sodium : c\'est l\'eau qui est réduite à la cathode (du dihydrogène se dégage).', inv: 'C\'est la réaction spontanée : l\'électrolyse force le sens inverse.' },
        solution: `<p>2 électrons de chaque côté : on additionne les deux demi-équations :</p><p><b>2 Cl<sup>−</sup> + 2 ${H2O} → Cl<sub>2</sub> + ${H2} + 2 ${HO}</b></p>` } },
    { id: 'affinage', nom: 'Affinage du cuivre (anode soluble)',
      enonce: `<p>Pour purifier du cuivre, on électrolyse une solution de sulfate de cuivre(II) avec une anode en cuivre impur (à gauche), qui se ronge, et une cathode en cuivre pur (à droite), sur laquelle du cuivre se dépose.</p><p>Couple : Cu<sup>2+</sup>/Cu. Ici, l'électrode de gauche participe à la réaction.</p>`,
      g: { nom: 'cuivre impur', metal: '#9a5a26' }, d: { nom: 'cuivre pur', metal: COUL.cuivre, depot: COUL.cuivre },
      sol: 'Cu<sup>2+</sup> + SO<sub>4</sub><sup>2−</sup>', couleur: COUL.bleu, anode: 'g', forme: { g: 'le cuivre impur se ronge (il est consommé)', d: 'du cuivre se dépose' },
      demi: [d('cuo', `Cu → Cu<sup>2+</sup> + 2 ${E}`, 'ox'), d('cur', `Cu<sup>2+</sup> + 2 ${E} → Cu`, 'red')], bon: { g: 'cuo', d: 'cur' },
      bilan: { q: 'Que devient la concentration en ions Cu<sup>2+</sup> de la solution pendant l\'électrolyse ?', bonne: 'ok',
        options: [['ok', 'Elle reste la même : il se forme autant d\'ions Cu<sup>2+</sup> à l\'anode qu\'il en disparaît à la cathode'], ['dim', 'Elle diminue : les ions Cu<sup>2+</sup> se déposent sur la cathode'], ['aug', 'Elle augmente : l\'anode se ronge']],
        indices: { dim: 'Regarde aussi l\'anode : elle fournit des ions Cu<sup>2+</sup>.', aug: 'Regarde aussi la cathode : elle consomme des ions Cu<sup>2+</sup>.' },
        solution: '<p>Pour 2 e<sup>−</sup> échangés, un ion Cu<sup>2+</sup> se forme à l\'anode et un ion Cu<sup>2+</sup> disparaît à la cathode : le cuivre passe de l\'anode (impure) à la cathode (pure), la concentration ne change pas.</p>' } },
  ];

  const ROLES = ['?', 'anode', 'cathode'], SIGNES = ['?', '+', '−'], SENS = ['?', 'haut', 'bas'];
  const coteNom = c => (c === 'g' ? 'de gauche' : 'de droite');

  // figure complète d'une situation (correction)
  function solutionSchema(sit) {
    const dm = id => sit.demi.find(x => x.id === id).h;
    return ELY.figCuve({ g: sit.g, d: sit.d, sol: sit.sol, couleur: sit.couleur, anode: sit.anode, voir: { pol: true, e: true, roles: true }, demiG: dm(sit.bon.g), demiD: dm(sit.bon.d) });
  }

  /* ---------- L'outil ---------- */
  function schema(zone, sit, api, opts) {
    opts = opts || {};
    const quoi = opts.quoi || ['demi', 'roles', 'e', 'pol'];
    const demande = k => quoi.indexOf(k) !== -1;
    const anG = sit.anode === 'g';
    const juste = {
      demi: { g: sit.bon.g, d: sit.bon.d }, roles: { g: anG ? 'anode' : 'cathode', d: anG ? 'cathode' : 'anode' },
      // électrons : ils montent (vers le générateur) au-dessus de l'anode, descendent vers la cathode
      e: { g: anG ? 'haut' : 'bas', d: anG ? 'bas' : 'haut' }, pol: { g: anG ? '+' : '−', d: anG ? '−' : '+' },
    };
    const etat = { demi: { g: null, d: null }, roles: { g: '?', d: '?' }, e: { g: '?', d: '?' }, pol: { g: '?', d: '?' } };
    let fini = false;
    const dm = id => (sit.demi.find(x => x.id === id) || {}).h;
    // fond du schéma : ce qui n'est pas demandé est montré complet
    const r = ELY.cuveSVG({ g: sit.g, d: sit.d, sol: sit.sol, couleur: sit.couleur, anode: sit.anode,
      voir: { pol: !demande('pol'), e: !demande('e'), roles: !demande('roles') }, casesRoles: demande('roles'),
      demiG: demande('demi') ? null : dm(sit.bon.g), demiD: demande('demi') ? null : dm(sit.bon.d) });
    let h = r.h;
    if (demande('roles')) h = Math.max(h, C.yBas + 50);
    const cible = (id, aria, forme) => `<g class="ely-cible" data-c="${id}" role="button" tabindex="0" aria-label="${aria}">${forme}<g data-in></g></g>`;
    let cibles = '';
    if (demande('pol')) ['g', 'd'].forEach(c => {
      const x = C.xGen + (c === 'g' ? -40 : 40), y = C.yFil - 26;
      cibles += cible('pol' + c, `Borne ${c === 'g' ? 'gauche' : 'droite'} du générateur`, `<rect x="${x - 22}" y="${y - 22}" width="44" height="44" rx="22" class="ely-cible-fond"/>`);
    });
    if (demande('e')) ['g', 'd'].forEach(c => {
      const x = c === 'g' ? C.xg : C.xd, y = (C.yFil + C.yElec) / 2 + 4;
      cibles += cible('e' + c, `Sens des électrons dans le fil ${coteNom(c)}`, `<rect x="${x - 26}" y="${y - 30}" width="52" height="60" rx="12" class="ely-cible-fond"/>`);
    });
    if (demande('roles')) ['g', 'd'].forEach(c => {
      const x = c === 'g' ? C.xg : C.xd;
      cibles += cible('roles' + c, `Nom de l'électrode ${coteNom(c)}`, `<rect x="${x - 64}" y="${C.yBas + 8}" width="128" height="38" rx="19" class="ely-cible-fond"/>`);
    });
    // opts.ctrl (élément) : page sur un écran, le schéma remplit la zone et les commandes vont dans opts.ctrl
    const plein = !!opts.ctrl;
    const box = el('div', 'ely-schema' + (plein ? ' ely-schema-plein' : ''));
    const ctl = plein ? el('div', 'ely-schema ely-schema-ctl') : box;
    const aide = quoi.some(k => k !== 'demi') ? '<p class="er-petit ely-schema-aide">Touche les cases en pointillés du schéma : chaque appui change ce qui y est écrit.</p>' : '';
    const figure = `<svg viewBox="0 0 ${C.W} ${h}" class="ely-figure ely-schema-svg"${plein ? '' : ' style="max-width:480px"'} role="group" aria-label="Schéma de l'électrolyseur à compléter">${r.s}${cibles}</svg>`;
    const commandes = `${demande('demi') ? ['g', 'd'].map(c => `<div class="ely-schema-demi" data-demi="${c}"><p class="ely-schema-demi-t">Électrode ${coteNom(c)} (${(c === 'g' ? sit.g : sit.d).nom}) :</p>
        <div class="ely-seg ely-seg-col" role="group" aria-label="Demi-équation à l'électrode ${coteNom(c)}">${melanger(sit.demi).map(x => `<button type="button" data-id="${x.id}" aria-pressed="false">${x.h}</button>`).join('')}</div></div>`).join('') : ''}
      <div class="er-actions ph-actions-partie"><button type="button" class="btn-primary" data-a="val">Valider</button></div>`;
    if (plein) { box.innerHTML = figure; ctl.innerHTML = commandes;   // l'aide est alors donnée par la page
      zone.appendChild(box); opts.ctrl.appendChild(ctl); }
    else { box.innerHTML = `${aide}<div class="ely-fig-cadre">${figure}</div>${commandes}`; zone.appendChild(box); }
    const svg = box.querySelector('svg');

    // contenu d'une case du schéma
    function dessinerCible(id) {
      const g = svg.querySelector(`[data-c="${id}"]`);
      if (!g) return;
      const k = id.slice(0, -1), c = id.slice(-1), v = etat[k][c], x = c === 'g' ? C.xg : C.xd;
      let s = '';
      if (k === 'pol') s = T(C.xGen + (c === 'g' ? -40 : 40), C.yFil - 19, v, { t: v === '?' ? 18 : 22, g: 800, c: v === '?' ? ENCRE2 : ENCRE });
      if (k === 'e') {
        const y = (C.yFil + C.yElec) / 2 + 4;
        if (v === '?') s = T(x, y + 6, '?', { t: 18, g: 800, c: ENCRE2 });
        else s = fl(x, v === 'haut' ? y + 22 : y - 22, x, v === 'haut' ? y - 22 : y + 22, COUL.e, { ep: 3, lt: 12 }) + T(x + 14, y + 4, E, { t: 13, c: COUL.eTexte, a: 'start' });
      }
      if (k === 'roles') s = T(x, C.yBas + 33, v, { t: 15, g: 800, c: v === '?' ? ENCRE2 : COUL.eTexte });
      g.querySelector('[data-in]').innerHTML = s;
      const lib = { pol: { '?': 'à compléter', '+': 'borne +', '−': 'borne −' }, e: { '?': 'à compléter', haut: 'vers le générateur', bas: 'vers l\'électrode' }, roles: { '?': 'à compléter', anode: 'anode', cathode: 'cathode' } };
      g.setAttribute('aria-label', `${g.getAttribute('aria-label').split(' : ')[0]} : ${lib[k][v]}`);
    }
    const LISTES = { pol: SIGNES, e: SENS, roles: ROLES };
    svg.querySelectorAll('.ely-cible').forEach(g => {
      const id = g.dataset.c, k = id.slice(0, -1), c = id.slice(-1);
      dessinerCible(id);
      const tourner = () => {
        if (fini) return;
        const L = LISTES[k];
        etat[k][c] = L[(L.indexOf(etat[k][c]) + 1) % L.length];
        if (etat[k][c] === '?') etat[k][c] = L[1];
        g.classList.remove('ko', 'ok');
        dessinerCible(id);
        api.effacer();
        if (opts.surChange) opts.surChange();
      };
      g.addEventListener('click', tourner);
      g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tourner(); } });
    });
    ctl.querySelectorAll('[data-demi]').forEach(row => {
      const c = row.dataset.demi;
      row.querySelectorAll('button').forEach(b => {
        b.onclick = () => {
          if (fini) return;
          etat.demi[c] = b.dataset.id;
          row.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          row.classList.remove('ko', 'ok');
          api.effacer();
          if (opts.surChange) opts.surChange();
        };
      });
    });

    // diagnostic d'une demi-équation fausse
    function diagDemi(c) {
      const choix = sit.demi.find(x => x.id === etat.demi[c]), bon = sit.demi.find(x => x.id === juste.demi[c]);
      const autre = juste.demi[c === 'g' ? 'd' : 'g'];
      const lu = `À l'électrode ${coteNom(c)}, ${sit.forme[c]}`;
      if (choix.id === autre || choix.id === autre + 'r' || autre === choix.id.replace(/r$/, '')) return `${lu} : choisis la demi-équation de cette espèce.`;
      return `${lu} : ${bon.sens === 'red' ? 'les électrons y sont consommés (réduction)' : 'les électrons y sont produits (oxydation)'} ; écris ce qui se forme du côté des produits.`;
    }
    function valider() {
      if (fini) return;
      // tout doit être rempli
      const manque = quoi.some(k => ['g', 'd'].some(c => etat[k][c] == null || etat[k][c] === '?'));
      if (manque) { secouer(ctl); api.message('Complète tout le schéma (et choisis une demi-équation pour chaque électrode) avant de valider.'); return; }
      const faux = [];
      quoi.forEach(k => ['g', 'd'].forEach(c => { if (etat[k][c] !== juste[k][c]) faux.push([k, c]); }));
      quoi.forEach(k => ['g', 'd'].forEach(c => {
        const ok = etat[k][c] === juste[k][c];
        const cib = k === 'demi' ? ctl.querySelector(`[data-demi="${c}"]`) : svg.querySelector(`[data-c="${k + c}"]`);
        if (cib) { cib.classList.toggle('ko', !ok); cib.classList.toggle('ok', ok); }
      }));
      if (!faux.length) { terminer(); api.reussi(); return; }
      const k = faux[0][0], c = faux[0][1];
      let diag = '';
      if (k === 'demi') diag = diagDemi(c);
      else if (k === 'roles') diag = 'Anode = oxydation (les électrons y sont produits), cathode = réduction (ils y sont consommés), comme dans une pile.';
      else if (k === 'e') diag = 'Les électrons sont produits à l\'anode : ils en partent vers le générateur ; ils arrivent à la cathode, où ils sont consommés.';
      else diag = etat.pol.g === etat.pol.d ? 'Un générateur a une borne + et une borne −.' : 'Les électrons partis de l\'anode entrent dans le générateur par sa borne + ; ils en ressortent par la borne −, vers la cathode. La polarité s\'écrit sur le générateur.';
      api.erreur(`${faux.length > 1 ? `${faux.length} éléments sont faux (en rouge).` : 'Un élément est faux (en rouge).'} ${diag}`);
      secouer(box);
    }
    function terminer() {
      fini = true;
      ctl.querySelectorAll('button').forEach(b => { b.disabled = true; });
      svg.querySelectorAll('.ely-cible').forEach(g => { g.classList.add('fige'); g.removeAttribute('tabindex'); });
      const a = ctl.querySelector('[data-a="val"]');
      if (a) a.parentNode.remove();
    }
    ctl.querySelector('[data-a="val"]').onclick = valider;
    return {
      valider, fini: () => fini, etat,
      montrer() {
        quoi.forEach(k => ['g', 'd'].forEach(c => {
          etat[k][c] = juste[k][c];
          if (k === 'demi') {
            const row = ctl.querySelector(`[data-demi="${c}"]`);
            row.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.id === juste.demi[c])));
            row.classList.remove('ko'); row.classList.add('ok');
          } else { dessinerCible(k + c); const g = svg.querySelector(`[data-c="${k + c}"]`); g.classList.remove('ko'); g.classList.add('ok'); }
        }));
        terminer();
      },
    };
  }

  // partie « perso » pour le moteur de questions et les cours
  const partieSchema = (sit, opts) => {
    opts = opts || {};
    return { type: 'perso', q: opts.q || 'Complète le schéma de l\'électrolyseur.', solution: opts.solution, correction: opts.correction,
      monter: (zone, api) => schema(zone, sit, api, opts) };
  };

  Object.assign(ELY, { SITUATIONS, schema, partieSchema, solutionSchema });
})();
