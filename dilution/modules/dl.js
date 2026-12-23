/* ============================================================
   Dilution d'une solution : simulateur sur un écran (objet DL)
   À charger en fin de page (zone #dl-zone), après assets/dilution.js
   (outil partagé DILUTION : figure à gauche, panneau à onglets Schéma,
   Matériel, Protocole, Gestes, Bilan à droite).
   Styles : dl.css (préfixe dl-), en plus de assets/dilution.css.

   Situations de difficulté croissante :
     1-2. trouver la concentration de la solution fille ;
     3-4. trouver le volume à prélever ;
     5-6. choisir pipette jaugée et fiole jaugée pour un facteur de dilution donné ;
     7-8. choisir pipette jaugée et fiole jaugée pour obtenir une concentration donnée ;
     puis deux situations tirées au hasard.
   Bascule « mol/L | g/L » : tout le simulateur passe en concentrations molaires
   (c, c′, c₀…) ou massiques (cₘ, c′ₘ, cₘ₀…) ; les situations commencées le restent.
   Choix gardé dans le navigateur : localStorage 'dilution-unite'.
   Situations commencées et réussies : localStorage 'dilution-situations' (bouton « Tout remettre à zéro »).

   API de test : DL.unite('g/L' | 'mol/L'), DL.manip()
   ============================================================ */
(function () {
  'use strict';
  const NB = ' ';   // espace insécable (U+00A0)
  const CLE = 'dilution-unite';
  const zone = document.getElementById('dl-zone');

  let unite = 'mol/L';
  try { if (localStorage.getItem(CLE) === '"g/L"') unite = 'g/L'; } catch (e) { /* stockage indisponible */ }

  /* ---------- notations : c, c′, c₀, cmère… et leur version massique cₘ, c′ₘ, cₘ₀, cₘ mère ---------- */
  function c(ind) {
    const m = unite === 'g/L';
    if (ind === '′') return m ? 'c′<sub>m</sub>' : 'c′';
    if (!ind) return m ? 'c<sub>m</sub>' : 'c';
    return `c<sub>${m ? 'm' + (ind.length > 2 ? NB : '') : ''}${ind}</sub>`;
  }
  const V = ind => (ind ? `V<sub>${ind}</sub>` : 'V');
  const C = v => `${DILUTION.texteC(v)}${NB}${unite}`;

  /* ---------- les huit situations (mêmes valeurs dans les deux unités) ---------- */
  function situations() {
    const u = unite;
    return [
      // 1-2 : concentration de la solution fille
      { nom: 'Situation 1', unite: u, cherche: 'cF',
        enonce: `<p>On prélève à l'aide d'une pipette jaugée 10,0${NB}mL d'une solution mère de concentration ${c('mère')} = ${C(0.20)}, on les introduit dans une fiole jaugée de 50,0${NB}mL et on complète avec de l'eau distillée jusqu'au trait de jauge.</p><p><b>Quelle est la concentration ${c('fille')} de la solution fille ?</b></p>`,
        mere: { c: 0.20, V: 10, noms: { c: c('mère'), V: V('mère') } },
        fille: { c: null, V: 50, noms: { c: c('fille'), V: V('fille') }, vrai: { c: 0.040, V: 50 } } },
      { nom: 'Situation 2', unite: u, cherche: 'cF',
        enonce: `<p>On prélève à la pipette jaugée V = 10,0${NB}mL d'une solution de saccharose de concentration ${c()} = ${C(1.0e-2)}. On la verse dans une fiole jaugée de volume V<sub>fiole</sub> = 250${NB}mL et on complète avec de l'eau.</p><p><b>Quelle est la concentration ${c('′')} de la solution obtenue ?</b></p>`,
        mere: { c: 1.0e-2, V: 10, noms: { c: c(), V: 'V' } },
        fille: { c: null, V: 250, noms: { c: c('′'), V: 'V<sub>fiole</sub>' }, vrai: { c: 4.0e-4, V: 250 } } },
      // 3-4 : volume à prélever
      { nom: 'Situation 3', unite: u, cherche: 'VM', f: 10,
        enonce: `<p>On dispose d'une solution de concentration ${c()} = ${C(1.0e-2)}. On veut obtenir V′ = 50${NB}mL d'une solution <b>dix fois moins concentrée</b> (${c('′')} = ${c()} / 10).</p><p><b>Quel volume V faut-il prélever ? Avec quel matériel ?</b></p>`,
        materiel: ['eprouvette-50', 'eprouvette-10', 'pipette-5', 'pipette-10', 'pipette-20', 'erlenmeyer-100', 'erlenmeyer-50', 'fiole-50', 'fiole-100'],
        mere: { c: 1.0e-2, V: null, noms: { c: c(), V: 'V' }, vrai: { c: 1.0e-2, V: 5 } },
        fille: { c: 1.0e-3, V: 50, noms: { c: c('′'), V: 'V′' } } },
      { nom: 'Situation 4', unite: u, cherche: 'VM',
        enonce: `<p>On dispose d'une solution S<sub>0</sub> de concentration ${c('0')} = ${C(0.20)}. On veut préparer V<sub>1</sub> = 100,0${NB}mL d'une solution S<sub>1</sub> de concentration ${c('1')} = ${C(0.050)}.</p><p><b>Quel volume V<sub>0</sub> de S<sub>0</sub> faut-il prélever ?</b></p>`,
        mere: { c: 0.20, V: null, noms: { c: c('0'), V: V('0') }, vrai: { c: 0.20, V: 25 } },
        fille: { c: 0.050, V: 100, noms: { c: c('1'), V: V('1') } } },
      // 5-6 : matériel pour un facteur de dilution donné
      { nom: 'Situation 5', unite: u, cherche: 'cF', f: 20, fDonne: true,
        enonce: `<p>On veut <b>diluer 20 fois</b> une solution S<sub>A</sub> de concentration ${c('A')} = ${C(0.50)}, pour obtenir une solution S<sub>B</sub>.</p><p><b>Quelle pipette jaugée et quelle fiole jaugée choisir ? Quelle sera la concentration ${c('B')} ?</b></p>`,
        mere: { c: 0.50, V: null, noms: { c: c('A'), V: V('A') }, vrai: { c: 0.50, V: 5 } },
        fille: { c: null, V: null, noms: { c: c('B'), V: V('B') }, vrai: { c: 0.025, V: 100 } } },
      { nom: 'Situation 6', unite: u, cherche: 'cF', f: 25, fDonne: true,
        enonce: `<p>On veut <b>diluer 25 fois</b> une solution S<sub>i</sub> de concentration ${c('i')} = ${C(5.0e-2)}, pour obtenir une solution S<sub>f</sub>.</p><p><b>Quelle pipette jaugée et quelle fiole jaugée choisir ? Quelle sera la concentration ${c('f')} ?</b></p>`,
        mere: { c: 5.0e-2, V: null, noms: { c: c('i'), V: V('i') }, vrai: { c: 5.0e-2, V: 10 } },
        fille: { c: null, V: null, noms: { c: c('f'), V: V('f') }, vrai: { c: 2.0e-3, V: 250 } } },
      // 7-8 : matériel pour obtenir une concentration donnée
      { nom: 'Situation 7', unite: u, cherche: 'VM',
        enonce: `<p>On veut obtenir une solution de concentration ${c('2')} = ${C(5.0e-4)} à partir de la solution de saccharose de concentration ${c()} = ${C(1.0e-2)}.</p><p><b>Quel matériel choisir ? Quel volume V prélever ?</b></p>`,
        mere: { c: 1.0e-2, V: null, noms: { c: c(), V: 'V' }, vrai: { c: 1.0e-2, V: 10 } },
        fille: { c: 5.0e-4, V: null, noms: { c: c('2'), V: V('2') }, vrai: { c: 5.0e-4, V: 200 } } },
      { nom: 'Situation 8', unite: u, cherche: 'VM',
        enonce: `<p>On dispose d'une solution mère de concentration ${c('mère')} = ${C(0.40)}. On veut préparer une solution fille de concentration ${c('fille')} = ${C(0.080)}.</p><p><b>Quel matériel choisir ? Quel volume ${V('mère')} prélever ?</b></p>`,
        mere: { c: 0.40, V: null, noms: { c: c('mère'), V: V('mère') }, vrai: { c: 0.40, V: 10 } },
        fille: { c: 0.080, V: null, noms: { c: c('fille'), V: V('fille') }, vrai: { c: 0.080, V: 50 } } },
    ];
  }

  /* ---------- onglet Bilan, écrit dans l'unité choisie ---------- */
  function bilan() {
    const fr = (a, b) => `<span class="som-fr"><span>${a}</span><span>${b}</span></span>`;
    const cM = c('mère'), cF = c('fille');
    const conserve = unite === 'g/L' ? 'conservation de la masse de soluté' : 'conservation de la quantité de matière';
    return `<div class="dil-bilan">
      <div class="cle"><p><b>Schéma d'abord</b> : écris sur la pipette et sur la fiole les noms et les valeurs de l'énoncé ; la formule s'écrit alors avec ces noms.</p></div>
      <div class="cle"><p><b>Facteur de dilution</b> : f = ${fr(cM, cF)} = ${fr('V<sub>fille</sub>', 'V<sub>mère</sub>')} (plus grand que 1).</p></div>
      <div class="cle"><p><b>OU ${conserve}</b> : ${cM} × V<sub>mère</sub> = ${cF} × V<sub>fille</sub>.</p></div>
      <div class="cle"><p><b>Matériel</b> : pipette jaugée pour prélever, fiole jaugée pour la solution fille ; ni bécher, ni éprouvette, ni erlenmeyer (pas assez précis). V<sub>fiole</sub> / V<sub>pipette</sub> = f.</p></div>
      <div class="cle"><p><b>Protocole ♡</b> : prélever à l'aide d'une pipette jaugée 10,0${NB}mL de la solution mère, les introduire dans une fiole jaugée de 50,0${NB}mL et compléter avec de l'eau distillée jusqu'au trait de jauge.</p></div></div>`;
  }

  /* ---------- construction (et reconstruction au changement d'unité) ---------- */
  let manip = null, pe = null;
  /* ---------- avancement gardé dans le navigateur (localStorage 'dilution-situations') ----------
     { etats: [états des huit situations], unite, hasard: [situations tirées, avec leur état] } */
  const CLE_SITS = 'dilution-situations';
  let garde = null;
  try { garde = JSON.parse(localStorage.getItem(CLE_SITS)); } catch (e) { /* stockage indisponible */ }
  function garder(sits) {
    const v = { unite, etats: sits.filter(s => !s.aleatoire).map(s => s.etat),
      hasard: sits.filter(s => s.aleatoire).map(s => Object.assign({}, s, { liste: undefined, couples: undefined })) };
    try { localStorage.setItem(CLE_SITS, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ }
  }
  function effacer() {
    try { localStorage.removeItem(CLE_SITS); } catch (e) { /* stockage indisponible */ }
    manip = null; garde = null;
    construire();
  }
  function construire() {
    const avant = manip ? { etats: manip.situations.map(s => s.etat), courant: manip.courant() } : null;
    const sits = situations();
    // les situations écrites gardent leur avancement (mêmes valeurs dans les deux unités)
    if (avant) sits.forEach((s, k) => { s.etat = avant.etats[k]; });
    else if (garde && Array.isArray(garde.etats)) sits.forEach((s, k) => { if (garde.etats[k]) s.etat = garde.etats[k]; });
    const hasard = !avant && garde && garde.unite === unite ? garde.hasard : null;
    manip = DILUTION.manip(zone, {
      badge: 'SIMULATEUR', titre: "Dilution d'une solution",
      concentration: unite === 'g/L' ? 'massique' : 'molaire', gestes: 'facultatifs', aleatoires: 2,
      situations: sits, hasard, garder, effacer, bilan: bilan(),
    });
    // bascule mol/L | g/L dans l'en-tête, avant le bouton plein écran
    const tete = zone.querySelector('.dil-sim-tete');
    const b = document.createElement('div');
    b.className = 'dl-unite';
    b.innerHTML = `<span class="dl-unite-t">Concentrations${NB}:</span><div class="dl-bascule" role="group" aria-label="Unité des concentrations">
      <button type="button" data-u="mol/L" aria-pressed="${unite === 'mol/L'}" title="Concentrations molaires (c)">mol/L</button>
      <button type="button" data-u="g/L" aria-pressed="${unite === 'g/L'}" title="Concentrations massiques (cₘ)">g/L</button></div>`;
    tete.insertBefore(b, tete.querySelector('[data-plein]'));
    b.querySelectorAll('[data-u]').forEach(x => { x.onclick = () => changer(x.dataset.u); });
    // bouton plein écran commun : créé une fois, remis à sa place à chaque reconstruction
    const place = zone.querySelector('[data-plein]');
    if (!pe) pe = PLEIN.bouton();
    else if (place) place.replaceWith(pe);
    if (!pe && place) place.remove();
    if (avant) {
      if (avant.courant.k >= 0 && avant.courant.k < sits.length) manip.choisir(avant.courant.k);
      manip.onglet(avant.courant.onglet);
    }
  }
  function changer(u) {
    if (u === unite) return;
    unite = u;
    try { localStorage.setItem(CLE, JSON.stringify(u)); } catch (e) { /* stockage indisponible */ }
    construire();
  }
  construire();

  window.DL = { unite: changer, manip: () => manip };
})();
