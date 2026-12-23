/* ============================================================
   DILUTION : manipulation de dilution (outil partagé, docs/prompts-tspe/00-commun.md §9)
   Utilisé par le simulateur « Dilution d'une solution » (dilution/ : concentrations molaires
   ou massiques au choix, gestes facultatifs), par les pages du module 4 de « Rappels de
   chimie » (schéma seul) et prévu pour « Dissolution, dilution et échelle de
   teinte » (Seconde : concentration massique seulement, gestes obligatoires, notations
   c_pipette, V_pipette, c_fiole, V_fiole). Aucun texte propre à une application.

   À charger après assets/paillasse.js et assets/etapes.js (gestes), et assets/dragdrop.js
   (étiquettes à glisser ; sans lui, elles se placent en deux appuis) ; styles assets/dilution.css
   et assets/paillasse.css.

   DILUTION.schema(zone, o) → { etat(), montrer(), formule() }
     Schéma des deux solutions : pipette jaugée (solution mère) → fiole jaugée (solution fille),
     chacune avec une étiquette à deux lignes « c… = … » et « V… = … », puis la formule.
     o = { mere: { c, V, noms: { c, V } }, fille: { c, V, noms: { c, V } },   c en mol/L ou g/L, V en mL ;
           unite: 'mol/L' | 'g/L', textes: { c: {mere, fille}, V: {mere, fille} } (valeurs écrites, facultatif),
           aPlacer: false (valeurs déjà écrites) | true (étiquettes à placer),
           reserve: élément où mettre les étiquettes à placer (par défaut sous le schéma),
           intrus: [HTML] (données qui ne servent pas), onPlace(nbPlaces, total), onFini(), onRefus(message),
           noms: { mere, fille } (titres des deux solutions) }
     Une valeur inconnue (c ou V null) s'écrit « ? ». La formule se construit avec les noms de l'énoncé :
     « c × V = c′ × V′ » et f = V′ / V = c / c′.

   DILUTION.manip(zone, opts)  page sur un écran (figure à gauche, panneau à onglets à droite ;
     téléphone : figure en haut, panneau dessous), situations en pastilles dans n'importe quel ordre.
     opts = {
       badge, titre,
       situations: [situation],     situations écrites (énoncés des exercices), voir plus bas
       aleatoires: 3,               nombre de situations tirées au hasard (bouton « Autre situation »)
       concentration: 'massique' | 'molaire' | 'les deux',   unités des situations tirées au hasard
       notations: [{ cM, VM, cF, VF, sM, sF }],              noms tirés au hasard (par défaut : c₀ / c₁, c / c′…)
       gestes: true | false | 'facultatifs',   gestes de la fiche méthode (PAILLASSE + ETAPES) :
                                     obligatoires pour réussir la situation, absents, ou onglet facultatif
       materiel: [{ type: 'pipette' | 'fiole' | 'eprouvette' | 'becher' | 'erlenmeyer', volume }],
       bilan: HTML de l'onglet Bilan (par défaut : méthodes et protocole),
       textes: { mere, fille },     noms des deux solutions (par défaut « solution mère », « solution fille »)
       hasard: [situations],        situations au hasard d'une visite précédente (sinon elles sont tirées)
       garder(situations),          appelé à chaque changement : la page peut garder l'avancement
       effacer(),                   bouton « Tout remettre à zéro » (onglet Bilan, dès qu'une situation est commencée)
       surReussite(situation),      une situation réussie
       fait(),                      page à marquer comme faite (toutes les situations réussies, ou Bilan affiché)
     }
     situation = { nom (pastille), enonce (HTML), unite, cherche: 'cF' | 'VM' | 'cM' | null,
                   mere: { c, V, noms }, fille: { c, V, noms }  (V null : volume libre, au choix du matériel),
                   f, fDonne: true (f écrit dans l'énoncé : « diluer 20 fois »),
                   materiel: [ids parmi le matériel] (liste de l'énoncé), textes (valeurs écrites, facultatif),
                   etat (facultatif : état d'une situation déjà commencée, gardé quand la page est reconstruite) }
     Renvoie { situations, choisir(k), onglet(id), courant() → { k, onglet } }.
   ============================================================ */
(function () {
  'use strict';

  const NB = ' ', MOINS = '−';
  let compteur = 0;

  /* ---------- nombres ---------- */
  function fmt(v, dec) {
    if (dec == null) { const s = String(+(+v).toPrecision(6)); return s.replace('-', MOINS).replace('.', ','); }
    return v.toFixed(dec).replace('-', MOINS).replace('.', ',');
  }
  function sci(v, n) {
    let e = Math.floor(Math.log10(Math.abs(v)) + 1e-12), m = +(v / Math.pow(10, e)).toFixed(n - 1);
    if (Math.abs(m) >= 10) { m /= 10; e++; }
    return `${fmt(m, n - 1)}${NB}×${NB}10<sup>${String(e).replace('-', MOINS)}</sup>`;
  }
  // concentration écrite avec 2 chiffres significatifs (écriture scientifique si elle est petite)
  function texteC(v) {
    if (v == null) return '?';
    if (v < 0.0105 || v >= 1000) return sci(v, 2);
    const e = Math.floor(Math.log10(v) + 1e-12);
    return fmt(+v.toPrecision(2), Math.max(0, 1 - e));
  }
  const texteV = v => (v == null ? '?' : fmt(v, 1));
  function lire(s) {
    const t = String(s == null ? '' : s).trim().replace(/[\s  ]/g, '').replace(',', '.').replace(/[−–]/g, '-');
    return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? parseFloat(t) : NaN;
  }
  const proche = (a, b, rel) => Math.abs(a - b) <= (rel || .02) * Math.abs(b);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const hasard = t => t[Math.floor(Math.random() * t.length)];
  const fr = (a, b) => `<span class="som-fr"><span>${a}</span><span>${b}</span></span>`;
  const CALC = '<span class="calc-icone" role="img" aria-label="À calculer à la calculatrice" title="À calculer à la calculatrice"></span>';
  
  // flèche droite (pointe alignée sur le trait) de (x1, y1) à (x2, y2)
  function fleche(x1, y1, x2, y2, cls) {
    const L = 10, w = 5, d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    const bx = x2 - ux * L, by = y2 - uy * L;
    return `<path d="M${x1},${y1} L${bx.toFixed(1)},${by.toFixed(1)}" class="${cls}"/><path d="M${(bx - uy * w).toFixed(1)},${(by + ux * w).toFixed(1)} L${x2},${y2} L${(bx + uy * w).toFixed(1)},${(by - ux * w).toFixed(1)} Z" class="${cls}-pointe"/>`;
  }

  /* ============================================================
     SCHÉMA DES DEUX SOLUTIONS
     ============================================================ */
  function schema(zone, o) {
    const id = 'dil' + (++compteur);
    const unite = o.unite || 'mol/L';
    const noms = { mere: (o.noms && o.noms.mere) || 'Solution mère', fille: (o.noms && o.noms.fille) || 'Solution fille' };
    const tx = o.textes || {};
    const val = (sol, g) => {
      const s = o[sol], v = s[g];
      const t = tx[g] && tx[g][sol];
      return `${s.noms[g]}${NB}=${NB}${t || (g === 'c' ? (v == null ? '?' : `${texteC(v)}${NB}${unite}`) : (v == null ? '?' : `${texteV(v)}${NB}mL`))}`;
    };
    const cases = ['mere-c', 'mere-V', 'fille-c', 'fille-V'];
    const etiquettes = cases.map(k => { const [sol, g] = k.split('-'); return { id: k, sol, g, html: val(sol, g) }; })
      .concat((o.intrus || []).map((h, k) => ({ id: 'intrus' + k, sol: null, html: h })));
    const places = {};
    if (!o.aPlacer) cases.forEach(k => { places[k] = true; });
    const P = window.PAILLASSE;
    const pip = P ? P.icone('pipette', { volume: o.mere.V || 10, niveau: 1 }, 150) : '';
    const fio = P ? P.icone('fiole', { volume: o.fille.V || 100, niveau: 1 }, 150) : '';
    zone.innerHTML = `<div class="dil-schema" id="${id}">
        <div class="dil-sol"><div class="dil-dessin">${pip}</div>
          <div class="dil-etiq"><p class="dil-etiq-t">${noms.mere}<small>pipette jaugée</small></p>
            <div class="dil-case" data-case="mere-c"></div><div class="dil-case" data-case="mere-V"></div></div></div>
        <div class="dil-fl"><svg viewBox="0 0 70 40" aria-hidden="true">${fleche(4, 20, 66, 20, 'dil-trait')}</svg><small>+ eau distillée jusqu'au trait de jauge</small></div>
        <div class="dil-sol"><div class="dil-dessin">${fio}</div>
          <div class="dil-etiq"><p class="dil-etiq-t">${noms.fille}<small>fiole jaugée</small></p>
            <div class="dil-case" data-case="fille-c"></div><div class="dil-case" data-case="fille-V"></div></div></div>
      </div>
      <div class="dil-formule" aria-live="polite"></div>
      ${o.aPlacer && !o.reserve ? '<div class="dil-reserve"></div>' : ''}`;
    const reserve = o.aPlacer ? (o.reserve || zone.querySelector('.dil-reserve')) : null;
    let choisie = null;

    function majCases() {
      cases.forEach(k => {
        const c = zone.querySelector(`[data-case="${k}"]`), [sol, g] = k.split('-');
        c.classList.toggle('pose', !!places[k]);
        c.innerHTML = places[k] ? `<span class="dil-val">${val(sol, g)}</span>` : `<span class="dil-vide">${g === 'c' ? 'concentration' : 'volume'}${NB}=${NB}…</span>`;
        c.setAttribute('role', o.aPlacer && !places[k] ? 'button' : 'note');
        if (o.aPlacer && !places[k]) { c.tabIndex = 0; c.setAttribute('aria-label', `Case ${g === 'c' ? 'concentration' : 'volume'} de la ${sol === 'mere' ? 'solution mère' : 'solution fille'}`); }
        else c.removeAttribute('tabindex');
      });
      formule();
    }
    // la formule se construit avec les noms posés (noms génériques en attendant)
    function formule() {
      const n = (k, def) => (places[k] ? o[k.split('-')[0]].noms[k.split('-')[1]] : `<span class="dil-gris">${def}</span>`);
      const m = unite === 'g/L' ? `m${NB}` : '';   // concentration massique : c<sub>m mère</sub>
      const cM = n('mere-c', `c<sub>${m}mère</sub>`), VM = n('mere-V', 'V<sub>mère</sub>'), cF = n('fille-c', `c<sub>${m}fille</sub>`), VF = n('fille-V', 'V<sub>fille</sub>');
      const f = zone.querySelector('.dil-formule');
      f.innerHTML = `<p>${cM} × ${VM} = ${cF} × ${VF}</p><p>f = ${fr(VF, VM)} = ${fr(cM, cF)}</p>`;
      return f.innerHTML;
    }
    function nbPlaces() { return cases.filter(k => places[k]).length; }
    function placer(idEt, k) {
      const e = etiquettes.find(x => x.id === idEt);
      if (!e || places[k] === true && e.id === k) return;
      const [sol, g] = k.split('-');
      let msg = null;
      if (!e.sol) msg = `${e.html} : cette donnée ne sert pas pour la dilution.`;
      else if (e.sol !== sol) msg = e.sol === 'mere' ? `${e.html} concerne la ${noms.mere.toLowerCase()}, prélevée à la pipette jaugée.` : `${e.html} concerne la ${noms.fille.toLowerCase()}, préparée dans la fiole jaugée.`;
      else if (e.g !== g) msg = `${e.html} est ${e.g === 'c' ? 'une concentration' : 'un volume'} : ligne ${e.g === 'c' ? '« concentration »' : '« volume »'}.`;
      if (msg) { if (o.onRefus) o.onRefus(msg); const c = zone.querySelector(`[data-case="${k}"]`); secouer(c); return; }
      places[k] = true;
      choisie = null;
      majCases(); majReserve();
      if (o.onPlace) o.onPlace(nbPlaces(), cases.length);
      if (nbPlaces() === cases.length && o.onFini) o.onFini();
    }
    function majReserve() {
      if (!reserve) return;
      reserve.innerHTML = '';
      const restantes = etiquettes.filter(e => !places[e.id]);
      restantes.forEach(e => {
        const b = el('button', 'dil-chip' + (choisie === e.id ? ' choisie' : ''), e.html);
        b.type = 'button'; b.dataset.id = e.id;
        b.setAttribute('aria-pressed', choisie === e.id ? 'true' : 'false');
        b.onclick = () => { choisie = choisie === e.id ? null : e.id; majReserve(); };
        if (window.DragDrop) window.DragDrop.enable(b, { zoneSelector: '.dil-case:not(.pose)', dragOverClass: 'survol', seuil: 8, onDrop: (item, z) => { if (z) placer(e.id, z.dataset.case); } });
        reserve.appendChild(b);
      });
    }
    zone.querySelectorAll('.dil-case').forEach(c => {
      const go = () => { if (choisie && !places[c.dataset.case]) placer(choisie, c.dataset.case); };
      c.addEventListener('click', go);
      c.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
    });
    majCases(); majReserve();
    return {
      etat: () => ({ places: nbPlaces(), total: cases.length }),
      montrer() { cases.forEach(k => { places[k] = true; }); majCases(); majReserve(); },
      formule,
    };
  }
  function secouer(e) { if (!e) return; e.classList.remove('er-secoue'); void e.offsetWidth; e.classList.add('er-secoue'); }

  /* ============================================================
     MATÉRIEL
     ============================================================ */
  const MATERIEL = [
    { type: 'eprouvette', volume: 10 }, { type: 'eprouvette', volume: 50 },
    { type: 'pipette', volume: 5 }, { type: 'pipette', volume: 10 }, { type: 'pipette', volume: 20 }, { type: 'pipette', volume: 25 },
    { type: 'becher', volume: 50 }, { type: 'becher', volume: 100 }, { type: 'erlenmeyer', volume: 50 }, { type: 'erlenmeyer', volume: 100 },
    { type: 'fiole', volume: 50 }, { type: 'fiole', volume: 100 }, { type: 'fiole', volume: 200 }, { type: 'fiole', volume: 250 },
  ].map(m => Object.assign(m, { id: `${m.type}-${m.volume}` }));
  const NOMS_MAT = { eprouvette: 'éprouvette graduée', pipette: 'pipette jaugée', becher: 'bécher', erlenmeyer: 'erlenmeyer', fiole: 'fiole jaugée' };
  const nomMat = m => `${NOMS_MAT[m.type]} de ${m.volume}${NB}mL`;

  // couples (pipette, fiole) qui conviennent à une situation
  function couples(sit, liste) {
    const pip = liste.filter(m => m.type === 'pipette'), fio = liste.filter(m => m.type === 'fiole');
    const res = [];
    pip.forEach(p => fio.forEach(F => {
      if (Math.abs(F.volume / p.volume - sit.f) > 1e-9) return;
      if (sit.fille.V != null && sit.fille.V !== F.volume) return;
      if (sit.mere.V != null && sit.mere.V !== p.volume) return;
      res.push([p.volume, F.volume]);
    }));
    return res;
  }

  /* ============================================================
     SITUATIONS TIRÉES AU HASARD
     ============================================================ */
  const NOTATIONS = [
    { cM: 'c<sub>0</sub>', VM: 'V<sub>0</sub>', cF: 'c<sub>1</sub>', VF: 'V<sub>1</sub>', sM: 'S<sub>0</sub>', sF: 'S<sub>1</sub>' },
    { cM: 'c<sub>mère</sub>', VM: 'V<sub>mère</sub>', cF: 'c<sub>fille</sub>', VF: 'V<sub>fille</sub>', sM: 'S<sub>mère</sub>', sF: 'S<sub>fille</sub>' },
    { cM: 'c', VM: 'V', cF: 'c′', VF: 'V′', sM: 'S', sF: 'S′' },
    { cM: 'c<sub>i</sub>', VM: 'V<sub>i</sub>', cF: 'c<sub>f</sub>', VF: 'V<sub>f</sub>', sM: 'S<sub>i</sub>', sF: 'S<sub>f</sub>' },
    { cM: 'c<sub>A</sub>', VM: 'V<sub>A</sub>', cF: 'c<sub>B</sub>', VF: 'V<sub>B</sub>', sM: 'A', sF: 'B' },
  ];
  const NOTATIONS_M = [
    { cM: 'c<sub>m0</sub>', VM: 'V<sub>0</sub>', cF: 'c<sub>m1</sub>', VF: 'V<sub>1</sub>', sM: 'S<sub>0</sub>', sF: 'S<sub>1</sub>' },
    { cM: 'c<sub>m</sub>', VM: 'V', cF: 'c′<sub>m</sub>', VF: 'V′', sM: 'S', sF: 'S′' },
    { cM: 't<sub>0</sub>', VM: 'V<sub>0</sub>', cF: 't<sub>1</sub>', VF: 'V<sub>1</sub>', sM: 'S<sub>0</sub>', sF: 'S<sub>1</sub>' },
    { cM: 'c<sub>initiale</sub>', VM: 'V<sub>initial</sub>', cF: 'c<sub>finale</sub>', VF: 'V<sub>final</sub>', sM: 'S<sub>i</sub>', sF: 'S<sub>f</sub>' },
  ];
  function aleatoire(opts, k) {
    const liste = opts.materielListe, pip = liste.filter(m => m.type === 'pipette').map(m => m.volume), fio = liste.filter(m => m.type === 'fiole').map(m => m.volume);
    const cpl = [];
    pip.forEach(p => fio.forEach(F => { if (F > p && F % p === 0) cpl.push([p, F]); }));
    const [VM, VF] = hasard(cpl), f = VF / VM;
    const massique = opts.concentration === 'massique' || (opts.concentration === 'les deux' && Math.random() < .5);
    const unite = massique ? 'g/L' : 'mol/L';
    const N = hasard(opts.notations || (massique ? NOTATIONS_M : NOTATIONS));
    // concentrations « rondes » : c mère et c fille s'écrivent exactement avec 2 chiffres significatifs
    let cM, cF, essai = 0;
    do {
      cM = +(hasard([1.0, 2.0, 5.0, 1.5, 4.0, 2.5, 3.0, 6.0, 8.0]) * Math.pow(10, massique ? hasard([-1, 0, 1]) : hasard([-3, -2, -1]))).toPrecision(2);
      cF = cM / f;
    } while (Math.abs(+cF.toPrecision(2) - cF) > 1e-9 * cF && ++essai < 200);
    // 'f' : diluer f fois ; 'c' : obtenir une concentration donnée ; dans ces deux cas pipette et fiole sont à choisir
    const cas = hasard(['cF', 'VM', 'cM', 'f', 'c']), choix = cas === 'f' || cas === 'c';
    const cherche = cas === 'f' ? 'cF' : cas === 'c' ? 'VM' : cas;
    const sit = {
      nom: `Au hasard ${k + 1}`, aleatoire: true, unite, f, cherche, fDonne: cas === 'f',
      mere: { c: cherche === 'cM' ? null : cM, V: choix || cherche === 'VM' ? null : VM, noms: { c: N.cM, V: N.VM }, vrai: { c: cM, V: VM } },
      fille: { c: cherche === 'cF' ? null : cF, V: choix ? null : VF, noms: { c: N.cF, V: N.VF }, vrai: { c: cF, V: VF } },
    };
    const C = v => `${texteC(v)}${NB}${unite}`;
    if (cas === 'f') sit.enonce = `<p>On veut <b>diluer ${fmt(f)} fois</b> une solution ${N.sM} de concentration ${N.cM} = ${C(cM)}, pour obtenir une solution ${N.sF}.</p><p><b>Quelle pipette jaugée et quelle fiole jaugée choisir ? Quelle sera la concentration ${N.cF} ?</b></p>`;
    if (cas === 'c') sit.enonce = `<p>On dispose d'une solution ${N.sM} de concentration ${N.cM} = ${C(cM)}. On veut préparer une solution ${N.sF} de concentration ${N.cF} = ${C(cF)}.</p><p><b>Quel matériel choisir ? Quel volume ${N.VM} prélever ?</b></p>`;
    if (cas === 'cF') sit.enonce = `<p>On prélève ${N.VM} = ${texteV(VM)} mL d'une solution ${N.sM} de concentration ${N.cM} = ${C(cM)}. On la verse dans une fiole jaugée de ${N.VF} = ${texteV(VF)} mL, que l'on complète avec de l'eau distillée.</p><p><b>Quelle est la concentration ${N.cF} de la solution ${N.sF} obtenue ?</b></p>`;
    if (cas === 'VM') sit.enonce = `<p>On dispose d'une solution ${N.sM} de concentration ${N.cM} = ${C(cM)}. On veut préparer ${N.VF} = ${texteV(VF)} mL d'une solution ${N.sF} de concentration ${N.cF} = ${C(cF)}.</p><p><b>Quel volume ${N.VM} de ${N.sM} faut-il prélever ?</b></p>`;
    if (cas === 'cM') sit.enonce = `<p>On a obtenu ${N.VF} = ${texteV(VF)} mL d'une solution ${N.sF} de concentration ${N.cF} = ${C(cF)} en diluant ${N.VM} = ${texteV(VM)} mL d'une solution ${N.sM}.</p><p><b>Quelle était la concentration ${N.cM} de ${N.sM} ?</b></p>`;
    return sit;
  }

  /* ============================================================
     PAGE DE MANIPULATION SUR UN ÉCRAN
     ============================================================ */
  function manip(zone, opts) {
    opts = Object.assign({ aleatoires: 3, concentration: 'molaire', gestes: 'facultatifs' }, opts);
    opts.materielListe = (opts.materiel || MATERIEL).map(m => Object.assign({ id: `${m.type}-${m.volume}` }, m));
    const textes = Object.assign({ mere: 'Solution mère', fille: 'Solution fille' }, opts.textes);
    const sits = (opts.situations || []).map(s => preparer(s));
    const nEcrites = sits.length;
    for (let k = 0; k < opts.aleatoires; k++) sits.push(preparer((opts.hasard && opts.hasard[k]) || aleatoire(opts, k)));
    function preparer(s) {
      s.mere.vrai = s.mere.vrai || { c: s.mere.c, V: s.mere.V };
      s.fille.vrai = s.fille.vrai || { c: s.fille.c, V: s.fille.V };
      if (s.f == null) s.f = s.mere.vrai.c && s.fille.vrai.c ? s.mere.vrai.c / s.fille.vrai.c : s.fille.vrai.V / s.mere.vrai.V;
      s.f = Math.round(s.f * 1000) / 1000;
      s.liste = s.materiel ? opts.materielListe.filter(m => s.materiel.indexOf(m.id) !== -1) : opts.materielListe;
      s.couples = couples(s, s.liste);
      s.etat = s.etat || { materiel: null, materielOk: false, places: false, calcul: 0, calculOk: false, protocoleOk: false, gestesOk: false };
      return s;
    }
    const gestesOn = opts.gestes !== false && window.PAILLASSE && window.ETAPES;
    const onglets = [{ id: 'schema', nom: 'Schéma' }, { id: 'materiel', nom: 'Matériel' }, { id: 'protocole', nom: 'Protocole' }]
      .concat(gestesOn ? [{ id: 'gestes', nom: 'Gestes' }] : []).concat([{ id: 'bilan', nom: 'Bilan' }]);
    zone.innerHTML = `<div class="dil-sim">
      <div class="er-card dil-sim-tete">
        <div class="dil-sim-titre"><span class="er-badge">${opts.badge || ''}</span><h2 class="er-titre">${opts.titre || ''}</h2></div>
        <span data-plein></span>
      </div>
      <div class="dil-sim-corps">
        <div class="er-card dil-sim-scene">
          <div class="dil-sits" role="tablist" aria-label="Situations"></div>
          <div class="dil-sim-fig" data-a="fig"></div>
          <div class="dil-sim-msg" data-a="msg" aria-live="polite"></div>
        </div>
        <aside class="er-card dil-sim-panneau" aria-label="Panneau">
          <div class="dil-sim-onglets" role="tablist">${onglets.map(o => `<button type="button" role="tab" data-o="${o.id}" aria-selected="false">${o.nom}<span class="dil-coche" data-c="${o.id}"></span></button>`).join('')}</div>
          <div class="dil-sim-blocs" data-a="panneau"></div>
        </aside>
      </div></div>`;
    const $ = a => zone.querySelector(`[data-a="${a}"]`);
    const fig = $('fig'), pan = $('panneau'), msgZ = $('msg');
    const mq = matchMedia('(max-width: 899px)');
    let sit = sits[0], onglet = 'schema', marque = false, paillasse = null, selection = [];

    function message(h, type) {
      if (!h) { msgZ.innerHTML = ''; return; }
      const cls = type === 'refus' ? 'callout-danger' : type === 'ok' ? 'callout-success' : 'callout-accent';
      msgZ.innerHTML = `<div class="${cls} dil-sim-msg-in">${h}</div>`;
    }
    function marquer() { if (!marque) { marque = true; if (opts.fait) opts.fait(); } }
    const reussie = s => s.etat.materielOk && s.etat.calculOk && s.etat.protocoleOk && (opts.gestes === true && gestesOn ? s.etat.gestesOk : true);
    const commencee = s => s.etat.places || s.etat.materielOk || s.etat.protocoleOk;
    // nouvelle situation tirée à la place de celle qui est réussie
    function autreSituation() {
      const k = sits.indexOf(sit);
      sits[k] = preparer(aleatoire(opts, k - nEcrites));
      sit = sits[k]; selection = []; onglet = 'schema';
      message(''); afficher();
    }
    function pastilles() {
      const b = zone.querySelector('.dil-sits');
      b.innerHTML = sits.map((s, k) => `<button type="button" role="tab" data-sit="${k}" aria-selected="${s === sit}" class="${reussie(s) ? 'fait' : ''}">${reussie(s) ? '✓ ' : ''}${s.nom}</button>`).join('')
        + (sit.aleatoire && reussie(sit) ? '<button type="button" class="dil-autre" data-autre>↻ Autre situation</button>' : '');
      const autre = b.querySelector('[data-autre]');
      if (autre) autre.onclick = autreSituation;
      if (opts.garder) opts.garder(sits);
      b.querySelectorAll('[data-sit]').forEach(x => { x.onclick = () => { sit = sits[+x.dataset.sit]; selection = []; message(''); afficher(); }; });
      zone.querySelectorAll('[data-c]').forEach(c => {
        const e = sit.etat, ok = { materiel: e.materielOk, schema: e.calculOk, protocole: e.protocoleOk, gestes: e.gestesOk }[c.dataset.c];
        c.textContent = ok ? ' ✓' : '';
      });
      if (sits.every(reussie)) marquer();
    }
    function reussite() {
      pastilles();
      if (reussie(sit) && !sit.etat.annonce) {
        sit.etat.annonce = true;
        message(`<b>Situation réussie.</b> ${sits.every(reussie) ? 'Toutes les situations sont réussies : bravo !' : sit.aleatoire ? 'Touche « Autre situation » pour en avoir une nouvelle.' : 'Choisis une autre situation (pastilles au-dessus de la figure).'}${sit.aleatoire ? ' <button type="button" class="btn-small" data-autre2>↻ Autre situation</button>' : ''}`, 'ok');
        const a2 = msgZ.querySelector('[data-autre2]');
        if (a2) a2.onclick = autreSituation;
        if (opts.surReussite) opts.surReussite(sit);
      }
    }
    function choisirOnglet(id) {
      onglet = id;
      zone.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-selected', b.dataset.o === id ? 'true' : 'false'));
      if (id === 'bilan') marquer();
      afficher();
    }
    zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { message(''); choisirOnglet(b.dataset.o); }; });
    const placer = () => {
      // bouton plein écran : dans l'en-tête sur ordinateur, au bout des onglets sur téléphone (l'en-tête y est caché)
      const pe = zone.querySelector('.pe-bouton');
      if (pe) (mq.matches ? zone.querySelector('.dil-sim-onglets') : zone.querySelector('.dil-sim-tete')).appendChild(pe);
    };
    setTimeout(placer, 0);
    if (mq.addEventListener) mq.addEventListener('change', placer); else mq.addListener(placer);

    function afficher() {
      if (paillasse) { paillasse.detruire(); paillasse = null; }
      pastilles();
      ({ materiel: ongletMateriel, schema: ongletSchema, protocole: ongletProtocole, gestes: ongletGestes, bilan: ongletBilan })[onglet]();
      zone.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-selected', b.dataset.o === onglet ? 'true' : 'false'));
    }
    const enonce = () => `<div class="dil-enonce">${sit.enonce || ''}</div>`;
    // volumes retenus (matériel choisi, ou premier couple qui convient)
    function volumes() {
      const c = (sit.etat.materielOk && sit.etat.materiel) || sit.couples[0] || [sit.mere.vrai.V, sit.fille.vrai.V];
      return { VM: sit.mere.V != null ? sit.mere.V : c[0], VF: sit.fille.V != null ? sit.fille.V : c[1] };
    }
    const N = () => ({ cM: sit.mere.noms.c, VM: sit.mere.noms.V, cF: sit.fille.noms.c, VF: sit.fille.noms.V });

    /* ---------- onglet Matériel ---------- */
    function ongletMateriel() {
      if (sit.etat.materielOk) selection = ['pipette-' + sit.etat.materiel[0], 'fiole-' + sit.etat.materiel[1]];
      fig.innerHTML = `<div class="dil-etagere" role="group" aria-label="Matériel disponible">${sit.liste.map(m => `<button type="button" class="dil-mat${selection.indexOf(m.id) !== -1 ? ' choisi' : ''}" data-m="${m.id}" aria-pressed="${selection.indexOf(m.id) !== -1}">${window.PAILLASSE ? window.PAILLASSE.icone(m.type, { volume: m.volume }, 64) : ''}<span>${NOMS_MAT[m.type]}<br><b>${m.volume}${NB}mL</b></span></button>`).join('')}</div>`;
      fig.querySelectorAll('[data-m]').forEach(b => {
        b.onclick = () => {
          if (sit.etat.materielOk) return;
          const i = selection.indexOf(b.dataset.m);
          if (i === -1) selection.push(b.dataset.m); else selection.splice(i, 1);
          if (selection.length > 2) selection.shift();
          message(''); ongletMateriel();
        };
      });
      const sel = selection.map(id => sit.liste.find(m => m.id === id));
      pan.innerHTML = `${enonce()}<p class="dil-q">Choisis la verrerie : de quoi <b>prélever</b> la solution mère et de quoi <b>préparer</b> la solution fille (touche deux objets).</p>
        <p class="dil-choix">${sel.length ? sel.map(nomMat).join(' + ') : '<span class="dil-gris">Aucun objet choisi</span>'}</p>
        ${sit.etat.materielOk ? `<div class="${sit.etat.materielVu ? 'callout-accent' : 'callout-success'} dil-ok"><p><b>${sit.etat.materielVu ? 'Réponse :' : 'Juste !'}</b> ${solMateriel()}</p></div><p class="dil-suite">${sit.etat.calculOk ? 'Ensuite : rédige le protocole (onglet <b>Protocole</b>).' : 'Ensuite : reviens au schéma pour finir le calcul (onglet <b>Schéma</b>).'}</p>` : `<div class="er-actions"><button type="button" class="btn-primary" data-a="valMat">Valider</button>${sit.etat.fauxMat >= 2 ? '<button type="button" class="btn-small" data-a="repMat">Afficher la réponse</button>' : ''}</div>`}`;
      const v = $('valMat'), rep = $('repMat');
      if (v) v.onclick = validerMateriel;
      if (rep) rep.onclick = () => { sit.etat.materiel = sit.couples[0]; sit.etat.materielOk = true; sit.etat.materielVu = true; message(''); ongletMateriel(); reussite(); };
    }
    function solMateriel() {
      const c = sit.etat.materiel;
      return `Pipette jaugée de ${c[0]}${NB}mL et fiole jaugée de ${c[1]}${NB}mL : f = ${fr(c[1], c[0])} = ${fmt(sit.f)}.${sit.couples.length > 1 ? ` Autre${sit.couples.length > 2 ? 's' : ''} choix possible${sit.couples.length > 2 ? 's' : ''} : ${sit.couples.filter(x => x[0] !== c[0]).map(x => `${x[0]}${NB}mL et ${x[1]}${NB}mL`).join(' ; ')}.` : ''}`;
    }
    function validerMateriel() {
      const sel = selection.map(id => sit.liste.find(m => m.id === id));
      let msg = null;
      const pip = sel.filter(m => m.type === 'pipette'), fio = sel.filter(m => m.type === 'fiole');
      if (sel.length < 2) msg = 'Choisis deux objets : de quoi prélever la solution mère, et de quoi préparer la solution fille.';
      else if (sel.some(m => m.type === 'eprouvette')) msg = 'Une éprouvette graduée n\'est pas assez précise : pour prélever un volume précis, on utilise une <b>pipette jaugée</b>.';
      else if (sel.some(m => m.type === 'becher' || m.type === 'erlenmeyer')) msg = 'Un bécher ou un erlenmeyer n\'est pas précis : pour préparer un volume précis de solution, on utilise une <b>fiole jaugée</b>.';
      else if (pip.length !== 1 || fio.length !== 1) msg = 'Il faut une pipette jaugée (pour prélever) et une fiole jaugée (pour la solution fille).';
      else {
        const p = pip[0].volume, F = fio[0].volume;
        if (sit.fille.V != null && F !== sit.fille.V) msg = `Il faut préparer ${texteV(sit.fille.V)}${NB}mL de solution fille : fiole jaugée de ${sit.fille.V}${NB}mL.`;
        else if (sit.mere.V != null && p !== sit.mere.V) msg = `On prélève ${texteV(sit.mere.V)}${NB}mL de solution mère : pipette jaugée de ${sit.mere.V}${NB}mL.`;
        else if (Math.abs(F / p - sit.f) > 1e-9) msg = `f = ${fr('V<sub>fiole</sub>', 'V<sub>pipette</sub>')} = ${fr(F, p)} = ${fmt(F / p)} : il faut f = ${fmt(sit.f)}${sit.mere.vrai.c && sit.fille.vrai.c ? ` (f = ${fr(sit.mere.noms.c, sit.fille.noms.c)})` : ''}.`;
        else { sit.etat.materiel = [p, F]; sit.etat.materielOk = true; }
      }
      if (msg) {
        if (sel.length === 2) sit.etat.fauxMat = (sit.etat.fauxMat || 0) + 1;      // « Afficher la réponse » après deux essais faux
        ongletMateriel();
        message(`<b>Ce n'est pas ça.</b> ${msg}`, 'refus'); secouer(fig.querySelector('.dil-etagere')); return;
      }
      message('');
      ongletMateriel(); reussite();
    }

    /* ---------- onglet Schéma : données à placer, formule, calcul ---------- */
    function ongletSchema() {
      const v = volumes();
      const mere = Object.assign({}, sit.mere, { V: sit.cherche === 'VM' || (sit.mere.V == null && !sit.etat.materielOk) ? null : v.VM });
      const fille = Object.assign({}, sit.fille, { V: sit.fille.V == null && !sit.etat.materielOk ? null : v.VF });
      pan.innerHTML = `${enonce()}<p class="dil-q">Place les données sur le schéma, avec les noms de l'énoncé : touche une étiquette puis sa case, ou glisse-la.</p><div class="dil-reserve" data-a="reserve"></div><div data-a="calcul"></div>`;
      fig.innerHTML = '<div class="dil-fig-schema"></div>';
      const sch = schema(fig.firstChild, {
        mere, fille, unite: sit.unite, aPlacer: !sit.etat.places, reserve: $('reserve'), textes: sit.textes, noms: textes,
        onRefus: m => message(`<b>Ce n'est pas ça.</b> ${m}`, 'refus'),
        onPlace: () => message(''),
        onFini: () => { sit.etat.places = true; calcul(); if (opts.garder) opts.garder(sits); },
      });
      if (sit.etat.places) { $('reserve').remove(); calcul(); }
      return sch;
    }
    // questions de calcul : f, puis la grandeur cherchée
    function questionsCalcul() {
      const n = N(), v = volumes(), qs = [];
      qs.push({ id: 'f', label: 'f =', valeur: sit.f, unite: '', sol: sit.fDonne ? `f = ${fmt(sit.f)} : la solution est diluée ${fmt(sit.f)} fois.` : sit.mere.vrai.c && sit.fille.c != null && sit.mere.c != null ? `f = ${fr(n.cM, n.cF)} = ${fr(texteC(sit.mere.vrai.c), texteC(sit.fille.vrai.c))} = ${fmt(sit.f)}` : `f = ${fr(n.VF, n.VM)} = ${fr(texteV(v.VF), texteV(v.VM))} = ${fmt(sit.f)}`,
        diag: x => (proche(x, 1 / sit.f) ? `f = ${fr(n.VF, n.VM)} (grand V / petit V) : f est plus grand que 1.` : null) });
      const cM = sit.mere.vrai.c, cF = sit.fille.vrai.c;
      if (sit.cherche === 'cF') qs.push({ id: 'cF', label: `${n.cF} =`, valeur: cF, unite: sit.unite, sci: cF < .01, sol: `${n.cF} = ${fr(n.cM, 'f')} = ${fr(texteC(cM), fmt(sit.f))} = ${texteC(cF)}${NB}${sit.unite}`,
        diag: x => (proche(x, cM * sit.f) ? `Diluer, c'est diminuer la concentration : ${n.cF} = ${n.cM} / f.` : proche(x, cM) ? 'La concentration change : divise par f.' : null) });
      if (sit.cherche === 'cM') qs.push({ id: 'cM', label: `${n.cM} =`, valeur: cM, unite: sit.unite, sci: cM < .01, sol: `${n.cM} = f × ${n.cF} = ${fmt(sit.f)} × ${texteC(cF)} = ${texteC(cM)}${NB}${sit.unite}`,
        diag: x => (proche(x, cF / sit.f) ? `La solution mère est la plus concentrée : ${n.cM} = f × ${n.cF}.` : null) });
      // volume à prélever : il dépend de la fiole si l'énoncé ne la donne pas (matériel à choisir d'abord)
      if (sit.cherche === 'VM' && sit.fille.V == null && !sit.etat.materielOk) qs.push({ attente: true });
      else if (sit.cherche === 'VM') qs.push({ id: 'VM', label: `${n.VM} =`, valeur: v.VF / sit.f, unite: 'mL', sol: `${n.VM} = ${fr(n.VF, 'f')} = ${fr(texteV(v.VF), fmt(sit.f))} = ${texteV(v.VF / sit.f)}${NB}mL`,
        diag: x => (proche(x, v.VF * sit.f) ? `Le volume prélevé est plus petit que celui de la fiole : ${n.VM} = ${n.VF} / f.` : proche(x, v.VF) ? `${texteV(v.VF)}${NB}mL est le volume de la fiole : on n'en prélève qu'une partie.` : null) });
      return qs;
    }
    function calcul() {
      const z = $('calcul');
      if (!z) return;
      const qs = questionsCalcul();
      z.innerHTML = '';
      qs.forEach((q, k) => {
        if (k > sit.etat.calcul) return;
        if (q.attente) { const n = N(); z.insertAdjacentHTML('beforeend', `<p class="dil-suite">${n.VF} dépend de la fiole jaugée : choisis le matériel (onglet <b>Matériel</b>), puis reviens au schéma pour calculer ${n.VM}.</p>`); return; }
        const d = el('div', 'dil-calc');
        const fait = k < sit.etat.calcul;
        d.innerHTML = `<p class="dil-q">${k === 0 ? 'Calcule le facteur de dilution.' : 'Calcule la grandeur cherchée.'}</p>
          <div class="dil-valeur"><span class="dil-lab">${q.label}</span>${q.sci ? `<span class="dil-sci"><input class="dil-champ" data-x="a" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="Nombre devant la puissance de 10"><span>×${NB}10</span><span class="dil-exp"><button type="button" class="dil-pm" aria-label="Changer le signe">±</button><input class="dil-champ petit" data-x="n" inputmode="numeric" autocomplete="off" spellcheck="false" aria-label="Exposant"></span></span>` : '<input class="dil-champ" data-x="a" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="Réponse">'}<span>${q.unite}</span>${CALC}</div>
          <div data-x="ret">${fait ? `<div class="callout-success dil-ok"><p><b>Juste !</b> ${q.sol}</p></div>` : ''}</div>
          ${fait ? '' : '<div class="er-actions"><button type="button" class="btn-primary" data-x="val">Valider</button><button type="button" class="btn-small" data-x="rep">Afficher la réponse</button></div>'}`;
        z.appendChild(d);
        const a = d.querySelector('[data-x="a"]'), nn = d.querySelector('[data-x="n"]'), ret = d.querySelector('[data-x="ret"]');
        if (fait) { d.querySelectorAll('input, button').forEach(i => { i.disabled = true; }); remplir(); return; }
        const pm = d.querySelector('.dil-pm');
        if (pm) pm.onclick = () => { const t = nn.value.trim(); nn.value = /^[-−]/.test(t) ? t.replace(/^[-−]/, '') : MOINS + t; if (matchMedia('(hover: hover)').matches) nn.focus(); };
        function remplir() {
          if (q.sci) { const e = Math.floor(Math.log10(q.valeur) + 1e-12); a.value = fmt(+(q.valeur / Math.pow(10, e)).toFixed(1), 1); nn.value = String(e).replace('-', MOINS); }
          else a.value = fmt(+q.valeur.toPrecision(3));
        }
        function valider() {
          const va = lire(a.value), vn = nn ? lire(nn.value) : 0;
          if (isNaN(va) || (nn && (isNaN(vn) || !Number.isInteger(vn)))) { ret.innerHTML = '<p class="dil-msg">Écris un nombre (avec une virgule si besoin).</p>'; return; }
          const x = va * Math.pow(10, vn);
          if (proche(x, q.valeur)) { sit.etat.calcul = k + 1; if (sit.etat.calcul >= qs.length) sit.etat.calculOk = true; calcul(); reussite(); defiler(); return; }
          ret.innerHTML = `<div class="callout-danger dil-ok"><p><b>Ce n'est pas ça.</b> ${q.diag(x) || 'Vérifie ton calcul.'}</p></div>`;
          secouer(d.querySelector('.dil-valeur'));
        }
        d.querySelector('[data-x="val"]').onclick = valider;
        d.querySelector('[data-x="rep"]').onclick = () => { remplir(); sit.etat.calcul = k + 1; if (sit.etat.calcul >= qs.length) sit.etat.calculOk = true; calcul(); reussite(); defiler(); };
        d.querySelectorAll('input').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); valider(); } }));
      });
      if (sit.etat.calculOk) z.insertAdjacentHTML('beforeend', sit.etat.materielOk ? '<p class="dil-suite">Ensuite : rédige le protocole (onglet <b>Protocole</b>).</p>' : '<p class="dil-suite">Ensuite : choisis le matériel (onglet <b>Matériel</b>).</p>');
    }
    // après une réponse, la suite est amenée à l'écran dans le panneau (jamais remonter)
    function defiler() {
      const der = pan.querySelector('[data-a="calcul"]') && pan.querySelector('[data-a="calcul"]').lastElementChild;
      if (der) setTimeout(() => der.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
    }

    // schéma où ne sont écrites que les valeurs données ou déjà trouvées (calcul, matériel) : « ? » pour les autres
    function schemaConnu() {
      const v = volumes(), e = sit.etat;
      const VMconnu = sit.mere.V != null || e.materielOk || (sit.cherche === 'VM' && e.calculOk), VFconnu = sit.fille.V != null || e.materielOk;
      const cMconnu = sit.mere.c != null || e.calculOk, cFconnu = sit.fille.c != null || e.calculOk;
      fig.innerHTML = '<div class="dil-fig-schema"></div>';
      schema(fig.firstChild, { mere: Object.assign({}, sit.mere, { V: VMconnu ? v.VM : null, c: cMconnu ? sit.mere.vrai.c : null }),
        fille: Object.assign({}, sit.fille, { V: VFconnu ? v.VF : null, c: cFconnu ? sit.fille.vrai.c : null }), unite: sit.unite, noms: textes });
      return VMconnu && VFconnu && cMconnu && cFconnu;                 // tout est trouvé
    }

    /* ---------- onglet Protocole : phrase à compléter ---------- */
    function ongletProtocole() {
      schemaConnu();
      const pip = sit.liste.filter(m => m.type === 'pipette').map(m => m.volume), fio = sit.liste.filter(m => m.type === 'fiole').map(m => m.volume);
      const sel = (x, options) => `<select class="dil-select" data-p="${x}" aria-label="Case à compléter"><option value="">…</option>${options.map(o => `<option value="${o}">${o}</option>`).join('')}</select>`;
      const volsP = Array.from(new Set(pip.concat([5, 10, 20, 25]))).sort((a, b) => a - b).map(x => fmt(x, 1));
      const volsF = Array.from(new Set(fio.concat([50, 100, 200, 250]))).sort((a, b) => a - b).map(x => fmt(x, 1));
      pan.innerHTML = `${enonce()}<p class="dil-q">Complète le protocole ♡ (à savoir par cœur).</p>
        <p class="dil-protocole">Prélever à l'aide d'une ${sel('i1', ['pipette jaugée', 'éprouvette graduée', 'bécher'])} ${sel('v1', volsP)}${NB}mL de la solution mère, les introduire dans une ${sel('i2', ['fiole jaugée', 'bécher', 'erlenmeyer'])} de ${sel('v2', volsF)}${NB}mL et compléter avec de l'eau distillée jusqu'au trait de jauge.</p>
        <div data-a="retP"></div>${sit.etat.protocoleOk ? '' : '<div class="er-actions"><button type="button" class="btn-primary" data-a="valP">Valider</button><button type="button" class="btn-small" data-a="repP" hidden>Afficher la réponse</button></div>'}`;
      const S = x => pan.querySelector(`[data-p="${x}"]`);
      if (sit.etat.protocoleOk) {
        const c = sit.etat.protocole;
        S('i1').value = 'pipette jaugée'; S('v1').value = fmt(c[0], 1); S('i2').value = 'fiole jaugée'; S('v2').value = fmt(c[1], 1);
        pan.querySelectorAll('select').forEach(s => { s.disabled = true; });
        $('retP').innerHTML = `<div class="${sit.etat.protocoleVu ? 'callout-accent' : 'callout-success'} dil-ok"><p><b>${sit.etat.protocoleVu ? 'Réponse.' : 'Juste !'}</b> C'est le protocole à savoir par cœur.</p></div>`;
        return;
      }
      pan.querySelectorAll('select').forEach(s => s.addEventListener('change', () => { $('retP').innerHTML = ''; }));
      const repP = $('repP');
      repP.hidden = !(sit.etat.fauxProt >= 2);
      repP.onclick = () => {
        sit.etat.protocole = (sit.etat.materielOk && sit.etat.materiel) || sit.couples[0];
        sit.etat.protocoleOk = true; sit.etat.protocoleVu = true;
        ongletProtocole(); reussite();
      };
      $('valP').onclick = () => {
        const i1 = S('i1').value, v1 = lire(S('v1').value), i2 = S('i2').value, v2 = lire(S('v2').value);
        let msg = null;
        if (!i1 || !i2 || isNaN(v1) || isNaN(v2)) msg = 'Complète les quatre cases.';
        else if (i1 !== 'pipette jaugée') msg = `Pour prélever un volume précis, on utilise une <b>pipette jaugée</b>, pas ${i1 === 'bécher' ? 'un bécher' : 'une éprouvette graduée'}.`;
        else if (i2 !== 'fiole jaugée') msg = `Pour préparer un volume précis de solution, on utilise une <b>fiole jaugée</b>, pas ${i2 === 'bécher' ? 'un bécher' : 'un erlenmeyer'}.`;
        else if (v1 >= v2) msg = 'Le volume prélevé est plus petit que celui de la fiole : on dilue.';
        else if (!sit.couples.some(c => c[0] === v1 && c[1] === v2)) {
          if (sit.fille.V != null && v2 !== sit.fille.V) msg = `La fiole jaugée a le volume de la solution fille : ${texteV(sit.fille.V)}${NB}mL.`;
          else if (sit.mere.V != null && v1 !== sit.mere.V) msg = `On prélève ${texteV(sit.mere.V)}${NB}mL de solution mère.`;
          else msg = `Avec ces volumes, f = ${fr(fmt(v2, 1), fmt(v1, 1))} = ${fmt(v2 / v1)} : il faut f = ${fmt(sit.f)}.`;
        }
        if (msg && msg !== 'Complète les quatre cases.') { sit.etat.fauxProt = (sit.etat.fauxProt || 0) + 1; repP.hidden = sit.etat.fauxProt < 2; }
        if (msg) { $('retP').innerHTML = `<div class="callout-danger dil-ok"><p><b>Ce n'est pas ça.</b> ${msg}</p></div>`; secouer(pan.querySelector('.dil-protocole')); return; }
        sit.etat.protocoleOk = true; sit.etat.protocole = [v1, v2];
        ongletProtocole(); reussite();
      };
    }

    /* ---------- onglet Gestes : fiche méthode, sur la paillasse ---------- */
    const ETAPES_FICHE = [
      { n: 1, t: 'Faire une réserve secondaire dans un bécher.', ids: ['reserve'] },
      { n: 2, t: 'Rincer la pipette jaugée à l\'eau distillée, puis avec la solution à prélever.', ids: ['rinceEau', 'rinceSol'] },
      { n: 3, t: 'Prélever avec la pipette jaugée tenue au niveau de l\'œil, puis verser dans la fiole jaugée.', ids: ['prelever', 'deposer'] },
      { n: 4, t: 'Compléter avec de l\'eau distillée jusqu\'à la moitié.', ids: ['moitie'] },
      { n: 5, t: 'Agiter pour homogénéiser.', ids: ['agiter1'] },
      { n: 6, t: 'Compléter avec de l\'eau distillée, jusqu\'en dessous du trait de jauge.', ids: ['completer'] },
      { n: 7, t: 'Ajuster au trait de jauge en levant la fiole au niveau de l\'œil.', ids: ['ajuster'] },
      { n: 8, t: 'Boucher, puis agiter pour homogénéiser.', ids: ['boucher', 'agiter2'] },
    ];
    function ongletGestes() {
      const v = volumes(), e = sit.etat;
      e.gestes = e.gestes || {};
      const est = (s, c) => g => g.type === 'verser' && g.source === s && g.cible === c;
      const estAct = nom => g => g.type === 'action' && g.nom === nom;
      const ou = (...fs) => g => fs.some(f => f(g));
      // refus expliqués (un geste connu fait au mauvais moment)
      function refus(courante) {
        return g => {
          if (g.type === 'verser' && g.source === 'pipette' && g.cible === 'flacon') return 'On ne pipette jamais dans le flacon : on fait une réserve secondaire dans un bécher.';
          if (g.type === 'verser' && g.source === 'flacon' && g.cible === 'fiole') return 'On ne verse pas directement le flacon dans la fiole : on prélève un volume précis avec la pipette jaugée.';
          if (g.type === 'verser' && (g.source === 'pissette' || g.source === 'bouchon') && g.cible === 'becher') return 'Le bécher contient la réserve de solution mère : on n\'y ajoute rien.';
          if (courante === 'agiter1' && g.type === 'verser' && g.cible === 'fiole') return 'Agite d\'abord pour homogénéiser, avant de compléter.';
          if ((courante === 'rinceEau' || courante === 'rinceSol') && g.type === 'verser' && g.source === 'pipette' && g.cible === 'fiole') return 'La pipette est vide : rince-la, puis prélève la solution dans le bécher.';
          if (courante === 'boucher' && g.type === 'action' && g.nom === 'agiter') return 'Bouche d\'abord la fiole, puis agite.';
          const ok = ETAPES_DEF.find(x => x.id === courante);
          return `Pas maintenant : la fiche méthode demande d'abord : « ${ok.t} »`;
        };
      }
      const ETAPES_DEF = [
        { id: 'reserve', t: 'verser un peu de solution mère du flacon dans le bécher', a: est('flacon', 'becher') },
        { id: 'rinceEau', t: 'rincer la pipette à l\'eau distillée (pissette sur la pipette)', a: est('pissette', 'pipette') },
        { id: 'rinceSol', t: 'rincer la pipette avec la solution (pipette dans le bécher)', a: ou(est('pipette', 'becher'), est('becher', 'pipette')) },
        { id: 'prelever', t: 'prélever la solution au trait de jauge (pipette dans le bécher)', a: ou(est('pipette', 'becher'), est('becher', 'pipette')) },
        { id: 'deposer', t: 'verser le contenu de la pipette dans la fiole jaugée', a: est('pipette', 'fiole') },
        { id: 'moitie', t: 'compléter à moitié avec de l\'eau distillée (pissette sur la fiole)', a: est('pissette', 'fiole') },
        { id: 'agiter1', t: 'agiter pour homogénéiser', a: estAct('agiter') },
        { id: 'completer', t: 'compléter jusqu\'en dessous du trait de jauge', a: est('pissette', 'fiole') },
        { id: 'ajuster', t: 'ajuster au trait de jauge, goutte à goutte, l\'œil au niveau du trait', a: ou(est('pissette', 'fiole'), estAct('ajuster')) },
        { id: 'boucher', t: 'boucher la fiole', a: est('bouchon', 'fiole') },
        { id: 'agiter2', t: 'agiter pour homogénéiser', a: estAct('agiter') },
      ];
      const niveaux = { becher: 0, pipette: 0, fiole: 0, bouchon: false };
      // état des objets après chaque étape faite
      const EFFETS = {
        reserve: () => { niveaux.becher = .55; }, rinceEau: () => {}, rinceSol: () => {}, prelever: () => { niveaux.pipette = 1; niveaux.becher = .4; },
        deposer: () => { niveaux.pipette = 0; niveaux.fiole = v.VM / v.VF; }, moitie: () => { niveaux.fiole = .5; }, agiter1: () => {},
        completer: () => { niveaux.fiole = .9; }, ajuster: () => { niveaux.fiole = 1; }, boucher: () => { niveaux.bouchon = true; }, agiter2: () => {},
      };
      fig.innerHTML = '<div class="dil-paillasse"></div>';
      const faites = () => (paillasse && paillasse.etapes ? paillasse.etapes.faites() : []);
      function objetsDe() {
        return [
          { id: 'flacon', type: 'flacon', x: .08, etiquette: textes.flacon || 'mère', nom: 'flacon de solution mère' },
          { id: 'becher', type: 'becher', volume: 100, x: .25, niveau: niveaux.becher, etiquette: 'réserve', nom: 'bécher' },
          { id: 'pipette', type: 'pipette', volume: v.VM, x: .42, niveau: niveaux.pipette, nom: `pipette jaugée de ${v.VM} mL` },
          { id: 'fiole', type: 'fiole', volume: v.VF, x: .62, niveau: niveaux.fiole, bouchon: niveaux.bouchon, nom: `fiole jaugée de ${v.VF} mL` },
          { id: 'pissette', type: 'pissette', x: .82, nom: 'pissette d\'eau distillée' },
          { id: 'bouchon', type: 'bouchon', x: .95, nom: 'bouchon' },
        ];
      }
      let rejeu = false;
      function creer() {
        Object.keys(niveaux).forEach(k => { niveaux[k] = k === 'bouchon' ? false : 0; });
        paillasse = window.PAILLASSE.monter(fig.firstChild, {
          objets: objetsDe(),
          etapes: ETAPES_DEF.map(d => ({ id: d.id, accepte: g => d.a(g), refus: g => (g.type === 'etat' ? null : refus(d.id)(g)) })),
          onAvance: et => {
            EFFETS[et.id]();
            e.gestesFaits = faites();
            ['becher', 'pipette', 'fiole'].forEach(id => paillasse.maj(id, { niveau: niveaux[id] }));
            paillasse.maj('fiole', { bouchon: niveaux.bouchon });
            if (rejeu) return;
            if (et.id === 'agiter1' || et.id === 'agiter2') paillasse.secouer('fiole');
            message(`✓ ${ETAPES_DEF.find(x => x.id === et.id).t.replace(/^./, c => c.toUpperCase())}.`, 'ok');
            liste();
          },
          onRefus: m => message(`<b>Refusé.</b> ${m}`, 'refus'),
          onFin: () => { e.gestesOk = true; if (rejeu) return; message('<b>Solution fille prête</b> : tous les gestes de la fiche méthode sont faits, dans l\'ordre.', 'ok'); liste(); reussite(); },
        });
        // reprise : étapes déjà faites dans cette situation (changement d'onglet ou de situation)
        if (e.gestesFaits && e.gestesFaits.length) { rejeu = true; rejouer(e.gestesFaits.slice()); rejeu = false; }
      }
      // rejoue les étapes déjà faites (changement d'onglet ou de situation)
      function rejouer(ids) {
        const g = { reserve: ['flacon', 'becher'], rinceEau: ['pissette', 'pipette'], rinceSol: ['pipette', 'becher'], prelever: ['pipette', 'becher'], deposer: ['pipette', 'fiole'],
          moitie: ['pissette', 'fiole'], completer: ['pissette', 'fiole'], ajuster: ['pissette', 'fiole'], boucher: ['bouchon', 'fiole'] };
        ids.forEach(id => {
          const geste = g[id] ? { type: 'verser', source: g[id][0], cible: g[id][1] } : { type: 'action', nom: 'agiter' };
          paillasse.etapes.proposer(geste);
        });
      }
      function liste() {
        const f = faites();
        pan.querySelector('[data-a="fiche"]').innerHTML = ETAPES_FICHE.map(x => {
          const ok = x.ids.every(id => f.indexOf(id) !== -1), part = x.ids.some(id => f.indexOf(id) !== -1);
          return `<li class="${ok ? 'fait' : part ? 'encours' : ''}"><span class="dil-num">${ok ? '✓' : x.n}</span>${x.t}</li>`;
        }).join('');
        const cour = paillasse && paillasse.etapes.courante();
        pan.querySelector('[data-a="cour"]').innerHTML = cour ? `À faire : ${ETAPES_DEF.find(x => x.id === cour.id).t}.` : '<b>Tous les gestes sont faits.</b>';
      }
      pan.innerHTML = `${opts.gestes === 'facultatifs' ? '<p class="dil-petit">Facultatif : les gestes de la fiche méthode, dans l\'ordre.</p>' : ''}
        <p class="dil-q">Glisse un objet sur un autre (ou touche-les l'un après l'autre).</p>
        <p class="dil-cour" data-a="cour"></p>
        <div class="dil-actions"><button type="button" class="btn-secondary" data-a="agiter">Agiter la fiole</button><button type="button" class="btn-secondary" data-a="ajuster">Ajuster au trait (œil au niveau du trait)</button></div>
        <ol class="dil-fiche" data-a="fiche"></ol>
        <div class="er-actions"><button type="button" class="btn-small" data-a="reprendre">↺ Recommencer les gestes</button></div>`;
      creer(); liste();
      $('agiter').onclick = () => paillasse.proposer({ type: 'action', nom: 'agiter', objet: 'fiole' });
      $('ajuster').onclick = () => paillasse.proposer({ type: 'action', nom: 'ajuster', objet: 'fiole' });
      $('reprendre').onclick = () => { e.gestesFaits = []; e.gestesOk = false; e.annonce = false; paillasse.detruire(); creer(); liste(); message(''); pastilles(); };
      if (!e.gestesFaits || !e.gestesFaits.length) message('Commence par la réserve : glisse le flacon sur le bécher.', 'info');
    }

    /* ---------- onglet Bilan ---------- */
    function ongletBilan() {
      const tout = schemaConnu();
      const note = tout ? '' : '<p class="dil-petit">Sur le schéma, « ? » : valeur que tu n\'as pas encore trouvée.</p>';
      pan.innerHTML = note + (opts.bilan || `<div class="dil-bilan">
        <div class="cle"><p><b>Schéma d'abord</b> : écris sur la pipette et sur la fiole les noms et les valeurs de l'énoncé ; la formule s'écrit alors avec ces noms.</p></div>
        <div class="cle"><p><b>Facteur de dilution</b> : f = ${fr('c<sub>mère</sub>', 'c<sub>fille</sub>')} = ${fr('V<sub>fille</sub>', 'V<sub>mère</sub>')} (plus grand que 1).</p></div>
        <div class="cle"><p><b>OU conservation de la quantité de matière</b> : c<sub>mère</sub> × V<sub>mère</sub> = c<sub>fille</sub> × V<sub>fille</sub>.</p></div>
        <div class="cle"><p><b>Matériel</b> : pipette jaugée pour prélever, fiole jaugée pour la solution fille ; ni bécher, ni éprouvette, ni erlenmeyer (pas assez précis).</p></div>
        <div class="cle"><p><b>Protocole ♡</b> : prélever à l'aide d'une pipette jaugée 10,0 mL de la solution mère, les introduire dans une fiole jaugée de 50,0 mL et compléter avec de l'eau distillée jusqu'au trait de jauge.</p></div></div>`);
      // remise à zéro des situations, en deux appuis (le premier demande confirmation)
      if (opts.effacer && sits.some(commencee)) {
        pan.insertAdjacentHTML('beforeend', '<div class="er-actions"><button type="button" class="btn-small" data-zero>↺ Tout remettre à zéro</button></div>');
        const zero = pan.querySelector('[data-zero]');
        zero.onclick = () => {
          if (zero.dataset.sur) { opts.effacer(); return; }
          zero.dataset.sur = '1'; zero.textContent = 'Effacer toutes les réussites ? Touche encore';
          setTimeout(() => { delete zero.dataset.sur; zero.textContent = '↺ Tout remettre à zéro'; }, 4000);
        };
      }
    }

    afficher();
    return { situations: sits, choisir: k => { sit = sits[k]; afficher(); }, onglet: choisirOnglet, courant: () => ({ k: sits.indexOf(sit), onglet }) };
  }

  window.DILUTION = { schema, manip, MATERIEL, couples, texteC };
})();
