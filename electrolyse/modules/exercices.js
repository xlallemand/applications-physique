/* ============================================================
   Exercices du module 5 (application « Électrolyse ») : les exercices 1 à 11 de la feuille
   du chapitre 23, regroupés par thème, même numérotation, guidés à partir des corrections.

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML), parties: () => [p] } ;
   chaque partie suit le format de ELY.PARTIES (modules/ely.js) avec p.q (question)
   et p.correction (correction détaillée, toujours disponible). Les questions
   « écrire », « justifier », « qualifier » deviennent des choix ; les schémas d'électrolyseurs
   (ex. 2, 6, 7, 8) se complètent avec l'outil de modules/schema.js (partie « perso ») ;
   les problèmes des ex. 10 et 11 sont des questions complexes : une réponse, ou
   « Je ne sais pas par où commencer » qui affiche le réflexe puis les étapes.

   Valeurs vérifiées par un script. Écarts avec la feuille et les corrections :
     ex. 8 : la correction arrondit n(Cu²⁺ restant) à 0,11 mol et trouve [Cu²⁺] = 3,6 × 10⁻⁴ mol·L⁻¹,
       C_m = 23 mg·L⁻¹ ; sans arrondi intermédiaire : 3,7 × 10⁻⁴ mol·L⁻¹ et 23,5 mg·L⁻¹ (les deux acceptés) ;
     ex. 9 : la correction écrit n(PbO₂) = 40 × 3,6.10⁻³ / (4 × 96 500) : c'est 40 × 3,6 × 10³ C
       (1 A·h = 3,6 kC) ; le résultat 0,37 mol, puis 89 g, est juste ;
     ex. 10 : la feuille donne ρ(Au) = 21,4 g·cm⁻³ (c'est celle du platine) : on prend 19,3 g·cm⁻³,
       d'où Δt ≈ 1,6 × 10² s (la correction trouve 1,7 × 10² s) ;
     ex. 11 : la masse molaire de l'oxygène, utilisée par la correction (M(ClO⁻) = 35,5 + 16,0),
       manque dans les données : elle est ajoutée (M(O) = 16,0 g·mol⁻¹).
   ============================================================ */
(function () {
  'use strict';
  const ELY = window.ELY;
  const { o, fmt, cs, sci, fr, demo, E, MOLL, CALC, champ, lire, question, partieSchema, solutionSchema, figCuve, figChaine, figTore, figPiscine, COUL } = ELY;
  const sans = h => String(h).replace(/<[^>]+>/g, '');
  // fabriques de parties
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, colonne: options.some(x => sans(x[1]).length > 22) }, opts);
  const nombre = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false, rel: .03, calc: true, cs: 2 }, opts);
  const scient = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'sci', q, label, valeur, unite, correction, cs: 2, rel: .03, calc: true }, opts);
  const proche = (a, b, r) => Math.abs(a - b) <= r * Math.abs(b);
  const c = h => `<span class="c">${h}</span>`;
  const donnees = l => `<div class="ely-donnees"><p><b>Données :</b></p><ul class="er-liste">${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
  const F = 96500, NE = `n(${E})`, FTXT = 'Constante de Faraday : F = 96 500 C·mol<sup>−1</sup>';
  const H2O = 'H<sub>2</sub>O', HP = 'H<sup>+</sup>', O2 = 'O<sub>2</sub>', H2 = 'H<sub>2</sub>', HO = 'HO<sup>−</sup>';
  const d = (id, h, sens) => ({ id, h, sens });

  /* Question complexe : un champ, « Valider », et « Je ne sais pas par où commencer »
     qui affiche le réflexe puis les étapes (p.reflexe, p.etapes) ; 1 point au mieux après les étapes
     (repris de circuit-rc/modules/exercices.js) */
  function complexe(p) {
    return Object.assign({ type: 'perso', monter(zone, api) {
      const dv = document.createElement('div');
      dv.className = 'ely-complexe';
      dv.innerHTML = `<div class="ph-valeur"><span class="ph-lab">${p.label}</span><span data-ch></span><span class="ph-unite">${p.unite}</span>${CALC}</div>
        <div class="er-actions"><button type="button" class="btn-primary" data-v>Valider</button><button type="button" class="btn-secondary" data-e>Je ne sais pas par où commencer</button></div>
        <div class="ely-complexe-etapes" hidden></div>`;
      zone.appendChild(dv);
      const ch = champ({ signe: false });
      dv.querySelector('[data-ch]').appendChild(ch.el);
      const bV = dv.querySelector('[data-v]'), bE = dv.querySelector('[data-e]'), et = dv.querySelector('.ely-complexe-etapes');
      const finir = () => { ch.desactiver(true); bV.disabled = true; bE.disabled = true; };
      const valider = () => {
        if (api.fini()) return;
        const v = lire(ch.input.value);
        if (isNaN(v)) { api.message('Écris un nombre (avec une virgule si besoin).'); return; }
        if (proche(v, p.valeur, p.rel)) { finir(); et.hidden = true; api.reussi(); return; }
        api.erreur((p.diag && p.diag(v)) || 'Vérifie ton raisonnement, ou demande les étapes.');
      };
      bV.onclick = valider;
      ch.input.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); valider(); } });
      ch.input.addEventListener('input', () => api.effacer());
      bE.onclick = () => {
        if (api.fini() || !et.hidden) return;
        api.compterErreur();
        et.hidden = false; bE.disabled = true;
        et.innerHTML = `<p class="ph-msg"><b>Le réflexe :</b> ${p.reflexe}</p><div></div>`;
        question(et.lastElementChild, { parties: p.etapes.map(x => Object.assign({}, x)) }, { fin() { finir(); api.reussi(); } }, 'exercice');
        setTimeout(() => et.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
      };
      return { montrer() { ch.input.value = p.affiche || fmt(p.valeur); finir(); et.hidden = true; } };
    } }, p);
  }

  const GROUPES_EX = [
    { id: 'forcee', titre: 'Transformations forcées et électrolyseurs' },
    { id: 'quantites', titre: 'Quantités de matière et durée' },
    { id: 'stockage', titre: 'Stockage de l\'énergie' },
  ];

  /* ---------- valeurs (vérifiées par un script) ---------- */
  // ex. 1 : bromure de cuivre
  const E1 = { C: 2.0e-1, Cuf: 1.0e-1, Brf: 2.0e-1, Br2f: 1.0e-1, K: 8.2e-26 };
  E1.Cui = E1.C; E1.Bri = 2 * E1.C; E1.Qf = E1.Br2f / (E1.Cuf * E1.Brf * E1.Brf);
  // ex. 3 : argenture (15 min, 0,50 A)
  const E3 = { I: 0.50, dt: 15 * 60, M: 107.9, Vm: 24.0 };
  E3.Q = E3.I * E3.dt; E3.ne = E3.Q / F; E3.nAg = E3.ne; E3.nO2 = E3.ne / 4; E3.m = E3.nAg * E3.M; E3.V = E3.nO2 * E3.Vm;
  // ex. 4 : rhodium (20 min, 0,40 A)
  const E4 = { I: 0.40, dt: 20 * 60, M: 102.9, Vm: 24.0 };
  E4.Q = E4.I * E4.dt; E4.ne = E4.Q / F; E4.nRh = E4.ne / 3; E4.nO2 = E4.ne / 4; E4.m = E4.nRh * E4.M; E4.V = E4.nO2 * E4.Vm;
  // ex. 6 : étamage (3,0 A, 10 min)
  const E6 = { I: 3.0, dt: 10 * 60, M: 119.0, Vm: 24.0 };
  E6.ne = E6.I * E6.dt / F; E6.m = E6.ne / 2 * E6.M; E6.V = E6.ne / 2 * E6.Vm;
  // ex. 7 : dioxygène de l'ISS (50 A, 24 h ; 0,91 kg par astronaute et par jour)
  const E7 = { I: 50, dt: 24 * 3600, M: 32.0, conso: 0.91, astro: 9 };
  E7.nO2 = E7.I * E7.dt / (4 * F); E7.m = E7.nO2 * E7.M / 1000; E7.N = E7.astro * E7.conso / E7.m;
  // ex. 8 : effluent cuivré (300 L, 900 mg·L⁻¹, 37 A pendant 6 h)
  const E8 = { V: 300, Cm: 900e-3, I: 37, dt: 6 * 3600, M: 63.5, lim: 0.5 };
  E8.ni = E8.Cm * E8.V / E8.M; E8.ne = E8.I * E8.dt / F; E8.ntr = E8.ne / 2; E8.nr = E8.ni - E8.ntr; E8.c = E8.nr / E8.V; E8.Cmr = E8.c * E8.M * 1000;
  // ex. 9 : batterie au plomb (40 A·h en 10 h)
  const E9 = { Qah: 40, h: 10, M: 239.2 };
  E9.Q = E9.Qah * 3600; E9.I = E9.Q / (E9.h * 3600); E9.n = E9.Q / (4 * F); E9.m = E9.n * E9.M;
  // ex. 10 : vermeil (tore D = 17,5 mm, a = 2,50 mm, b = 1,30 mm ; 5 µm d'or ; I = 0,30 A)
  const E10 = { D: 17.5, a: 2.50, b: 1.30, ep: 5e-3, rho: 19.3, M: 197.0, I: 0.30 };
  E10.k = Math.PI * Math.PI * E10.D / 4; E10.V = E10.k * ((E10.a + 2 * E10.ep) * (E10.b + 2 * E10.ep) - E10.a * E10.b);   // mm³
  E10.m = E10.rho * E10.V * 1e-3; E10.n = E10.m / E10.M; E10.ne = 3 * E10.n; E10.dt = E10.ne * F / E10.I;
  // ex. 11 : piscine (15 m × 25 m × 2,5 m ; 10 cellules de 4,0 A pendant 24 h)
  const E11 = { l: 15, L: 25, p: 2.5, nb: 10, i: 4.0, dt: 24 * 3600, M: 35.5 + 16.0 };
  E11.I = E11.nb * E11.i; E11.ne = E11.I * E11.dt / F; E11.n = E11.ne / 2; E11.m = E11.n * E11.M; E11.Vp = E11.l * E11.L * E11.p * 1000; E11.Cm = E11.m / E11.Vp * 1000;   // mg·L⁻¹

  /* ---------- situations des schémas (format de ELY.SITUATIONS, schema.js) ---------- */
  const O2ox = d('o2', `2 ${H2O} → ${O2} + 4 ${HP} + 4 ${E}`, 'ox'), O2red = d('o2r', `${O2} + 4 ${HP} + 4 ${E} → 2 ${H2O}`, 'red');
  const GRAPH = '#5f6168';
  const SIT2 = { id: 'ex2', nom: 'Électrolyse d\'une solution d\'acide sulfurique', g: { nom: 'électrode A', metal: GRAPH, gaz: O2 }, d: { nom: 'électrode B', metal: GRAPH, gaz: H2 },
    sol: `2 ${HP} + SO<sub>4</sub><sup>2−</sup>`, couleur: COUL.bleu, anode: 'g', forme: { g: 'du dioxygène se forme', d: 'du dihydrogène se forme' },
    demi: [O2ox, O2red, d('h2', `2 ${HP} + 2 ${E} → ${H2}`, 'red'), d('h2r', `${H2} → 2 ${HP} + 2 ${E}`, 'ox')], bon: { g: 'o2', d: 'h2' } };
  const SIT6 = { id: 'ex6', nom: 'Étamage', g: { nom: 'graphite', metal: GRAPH, gaz: 'Cl<sub>2</sub>' }, d: { nom: 'graphite', metal: GRAPH, depot: '#b8bcc4' },
    sol: 'Sn<sup>2+</sup> + 2 Cl<sup>−</sup>', couleur: COUL.solution, anode: 'g', forme: { g: 'du dichlore se forme', d: 'de l\'étain se dépose' },
    demi: [d('cl', `2 Cl<sup>−</sup> → Cl<sub>2</sub> + 2 ${E}`, 'ox'), d('clr', `Cl<sub>2</sub> + 2 ${E} → 2 Cl<sup>−</sup>`, 'red'), d('sn', `Sn<sup>2+</sup> + 2 ${E} → Sn`, 'red'), d('snr', `Sn → Sn<sup>2+</sup> + 2 ${E}`, 'ox')], bon: { g: 'cl', d: 'sn' } };
  const SIT7 = { id: 'ex7', nom: 'Électrolyse de l\'eau dans l\'ISS', g: { nom: 'électrode', metal: GRAPH, gaz: O2 }, d: { nom: 'électrode', metal: GRAPH, gaz: H2 },
    sol: 'eau', couleur: COUL.solution, anode: 'g', forme: { g: 'du dioxygène se forme', d: 'du dihydrogène se forme' },
    demi: [O2ox, d('h2b', `2 ${H2O} + 2 ${E} → ${H2} + 2 ${HO}`, 'red')], bon: { g: 'o2', d: 'h2b' } };
  const SIT8 = { id: 'ex8', nom: 'Traitement d\'un effluent cuivré', g: { nom: 'titane', metal: '#8d8f96', gaz: O2 }, d: { nom: 'carbone', metal: '#3c3e44', depot: COUL.cuivre },
    sol: 'Cu<sup>2+</sup> + …', couleur: COUL.bleu, anode: 'g', forme: { g: 'l\'eau est oxydée (électrode reliée à la borne +)', d: 'du cuivre se dépose' },
    demi: [O2ox, O2red, d('cu', `Cu<sup>2+</sup> + 2 ${E} → Cu`, 'red'), d('cur', `Cu → Cu<sup>2+</sup> + 2 ${E}`, 'ox')], bon: { g: 'o2', d: 'cu' } };

  /* ============================================================
     EXERCICES
     ============================================================ */
  const EXERCICES = [
    /* ---------- Exercice 1 ---------- */
    { id: '1', groupe: 'forcee', titre: 'Transformation spontanée et forcée', desc: 'Q<sub>r,i</sub>, Q<sub>r,f</sub> et critère d\'évolution spontanée',
      contexte: `<p>À partir d'une solution de bromure de cuivre (Cu<sup>2+</sup>(aq) + 2 Br<sup>−</sup>(aq)) de concentration apportée en soluté C = 2,0 × 10<sup>−1</sup> ${MOLL}, on réalise la transformation chimique modélisée par l'équation :</p>
        <p>Cu<sup>2+</sup>(aq) + 2 Br<sup>−</sup>(aq) ⇄ Cu(s) + Br<sub>2</sub>(aq)</p>
        <p>La constante d'équilibre à 25 °C associée à cette réaction vaut K(T) = 8,2 × 10<sup>−26</sup>.</p>
        <p>Au bout de quelques minutes, l'état final est atteint et les concentrations en quantité de matière sont : [Cu<sup>2+</sup>]<sub>f</sub> = 1,0 × 10<sup>−1</sup> ${MOLL} ; [Br<sup>−</sup>]<sub>f</sub> = 2,0 × 10<sup>−1</sup> ${MOLL} ; [Br<sub>2</sub>]<sub>f</sub> = 1,0 × 10<sup>−1</sup> ${MOLL}.</p>`,
      parties: () => [
        nombre('1. Calcule la concentration initiale en ions cuivre(II).', '[Cu<sup>2+</sup>]<sub>i</sub> =', E1.Cui, MOLL,
          demo(['CuBr<sub>2</sub> → Cu<sup>2+</sup> + 2 Br<sup>−</sup>', '[Cu<sup>2+</sup>]<sub>i</sub> = C', '= 2,0 × 10<sup>−1</sup> ' + MOLL]), { calc: false, affiche: '0,20' }),
        nombre('1. (suite) Calcule la concentration initiale en ions bromure.', '[Br<sup>−</sup>]<sub>i</sub> =', E1.Bri, MOLL,
          demo(['> Un CuBr<sub>2</sub> libère 2 ions Br<sup>−</sup> :', '[Br<sup>−</sup>]<sub>i</sub> = 2 C', '= 4,0 × 10<sup>−1</sup> ' + MOLL]),
          { calc: false, affiche: '0,40', diag: v => (proche(v, E1.C, .02) ? 'Regarde l\'équation de dissolution : un CuBr<sub>2</sub> donne deux ions Br<sup>−</sup>.' : '') }),
        nombre('2. Calcule le quotient de réaction initial Q<sub>r,i</sub>.', 'Q<sub>r,i</sub> =', 0, '',
          demo([`Q<sub>r,i</sub> = ${fr('[Br<sub>2</sub>]<sub>i</sub>', '[Cu<sup>2+</sup>]<sub>i</sub> × [Br<sup>−</sup>]<sub>i</sub><sup>2</sup>')}`, `= ${fr('0', '2,0 × 10<sup>−1</sup> × (4,0 × 10<sup>−1</sup>)<sup>2</sup>')}`, '= 0', '> Il n\'y a pas de dibrome au départ.']),
          { tol: 0, calc: false, affiche: '0', diag: () => 'Il n\'y a pas de dibrome dans l\'état initial : [Br<sub>2</sub>]<sub>i</sub> = 0.' }),
        nombre('3. a. Calcule le quotient de réaction dans l\'état final Q<sub>r,f</sub>.', 'Q<sub>r,f</sub> =', E1.Qf, '',
          demo([`Q<sub>r,f</sub> = ${fr('[Br<sub>2</sub>]<sub>f</sub>', '[Cu<sup>2+</sup>]<sub>f</sub> × [Br<sup>−</sup>]<sub>f</sub><sup>2</sup>')}`, `= ${fr('1,0 × 10<sup>−1</sup>', '1,0 × 10<sup>−1</sup> × (2,0 × 10<sup>−1</sup>)<sup>2</sup>')}`, '= 25']),
          { affiche: '25', diag: v => (proche(v, 5, .03) ? '[Br<sup>−</sup>] est au carré (nombre stœchiométrique 2).' : proche(v, 1 / E1.Qf, .03) ? 'Produits au numérateur, réactifs au dénominateur.' : '') }),
        choix('3. b. Le critère d\'évolution spontanée est-il respecté ?', [['non', 'non : Q<sub>r</sub> passe de 0 à 25 et s\'éloigne de K = 8,2 × 10<sup>−26</sup>'], ['oui', 'oui : Q<sub>r</sub> augmente, comme dans le sens direct']], 'non',
          demo(['> Q<sub>r,i</sub> = 0 ; K = 8,2 × 10<sup>−26</sup> ; Q<sub>r,f</sub> = 25', '> Q<sub>r</sub> part de 0, dépasse K et s\'en éloigne jusqu\'à 25.', c('Le critère d\'évolution spontanée n\'est pas respecté.')]),
          { indices: { oui: 'Spontanément, Q<sub>r</sub> évolue vers K et s\'arrête à K. Ici, il dépasse K et s\'en éloigne.' } }),
        choix('4. Qualifie ce type de transformation.', [['f', 'transformation forcée'], ['s', 'transformation spontanée']], 'f', '<p>Q<sub>r</sub> s\'éloigne de K : il s\'agit d\'une <b>transformation forcée</b> (un générateur impose le sens).</p>', { indices: { s: 'Une transformation spontanée rapproche Q<sub>r</sub> de K. Ici, Q<sub>r</sub> passe de 0 à 25 et s\'éloigne de K.' } }),
      ] },

    /* ---------- Exercice 2 ---------- */
    { id: '2', groupe: 'forcee', titre: 'Électrolyse d\'une solution d\'acide sulfurique', desc: 'Demi-équations, sens des électrons, bornes du générateur',
      contexte: `<p>On considère l'électrolyse d'une solution d'acide sulfurique (2 ${HP}(aq) + SO<sub>4</sub><sup>2−</sup>(aq)) au cours de laquelle on recueille du dihydrogène du côté de l'électrode B et du dioxygène du côté de l'électrode A.</p>
        ${figCuve({ g: { nom: 'électrode A', metal: GRAPH, gaz: '', tube: true }, d: { nom: 'électrode B', metal: GRAPH, gaz: '', tube: true }, sol: 'eau + acide sulfurique', couleur: COUL.bleu, A: true, anode: null, voir: {} })}
        ${donnees([`Couples oxydant/réducteur mis en jeu : ${HP}(aq)/${H2}(g) et ${O2}(g)/${H2O}(ℓ)`])}`,
      parties: () => [
        choix('1. a. Demi-équation à l\'électrode A (du dioxygène s\'y forme) :', [['ok', `2 ${H2O} = ${O2} + 4 ${HP} + 4 ${E}`], ['h', `2 ${HP} + 2 ${E} = ${H2}`], ['e', `2 ${H2O} + 4 ${E} = ${O2} + 4 ${HP}`]], 'ok',
          demo([`2 ${H2O} = ${O2} + 4 ${HP} + 4 ${E}`, '> Des électrons sont produits : oxydation, l\'électrode A est l\'anode.']),
          { indices: { h: 'C\'est la demi-équation de la formation du dihydrogène (électrode B).', e: 'Équilibre les charges : 4 charges + à droite, les 4 électrons sont aussi à droite.' } }),
        choix('1. b. Demi-équation à l\'électrode B (du dihydrogène s\'y forme) :', [['ok', `2 ${HP} + 2 ${E} = ${H2}`], ['inv', `${H2} = 2 ${HP} + 2 ${E}`], ['f', `${HP} + ${E} = ${H2}`]], 'ok',
          demo([`2 ${HP} + 2 ${E} = ${H2}`, '> Des électrons sont consommés : réduction, l\'électrode B est la cathode.']),
          { indices: { inv: 'Le dihydrogène se forme : il est du côté des produits.', f: 'Il faut 2 atomes H pour une molécule H<sub>2</sub>.' } }),
        partieSchema(SIT2, { quoi: ['roles', 'e', 'pol'], q: '2. Complète le schéma : nom des électrodes, sens de déplacement des électrons, bornes du générateur.',
          correction: `${solutionSchema(SIT2)}<p>Anode (A, oxydation) reliée à la borne + ; cathode (B, réduction) reliée à la borne − ; les électrons vont de A vers le générateur, puis du générateur vers B.</p>` }),
      ] },

    /* ---------- Exercice 3 ---------- */
    { id: '3', groupe: 'quantites', titre: 'Argenture : masse et volume', desc: 'Q, n(e<sup>−</sup>), masse d\'argent et volume de dioxygène',
      contexte: `<p>Au laboratoire, on réalise l'électrolyse d'une solution de nitrate d'argent (Ag<sup>+</sup>(aq) + NO<sub>3</sub><sup>−</sup>(aq)) pendant 15 min en faisant circuler une intensité constante I = 0,50 A. On observe un dépôt d'argent sur la cathode en graphite provenant de la réduction des ions argent selon la demi-équation : Ag<sup>+</sup>(aq) + ${E} = Ag(s).</p>
        <p>À l'anode on observe un dégagement de dioxygène gazeux provenant de l'oxydation de l'eau selon la demi-équation : 2 ${H2O}(ℓ) = ${O2}(g) + 4 ${HP}(aq) + 4 ${E}.</p>
        ${donnees([FTXT, 'Masse molaire de l\'argent : M(Ag) = 107,9 g·mol<sup>−1</sup>', 'Volume molaire d\'un gaz à 20 °C et 1 013 hPa : V<sub>m</sub> = 24,0 L·mol<sup>−1</sup>'])}`,
      parties: () => [
        scient('1. Calcule la quantité d\'électricité Q ayant traversé l\'électrolyseur.', 'Q =', E3.Q, 'C',
          demo(['Δt = 15 min', '= 15 × 60 s', '= 900 s', 'Q = I × Δt', '= 0,50 × 900', `= ${sci(E3.Q, 2)} C`]),
          { diag: v => (proche(v, E3.I * 15, .03) ? 'Minutes non converties : Δt en secondes.' : '') }),
        scient('2. Déduis-en la quantité de matière d\'électrons échangés.', `${NE} =`, E3.ne, 'mol',
          demo([`Q = ${NE} × F`, `⟺ ${NE} = ${fr('Q', 'F')}`, `= ${fr(sci(E3.Q, 2), '96 500')}`, `≈ ${sci(E3.ne, 2)} mol`]),
          { diag: v => (proche(v, E3.Q * F, .05) ? `F mal utilisée : ${NE} = Q / F.` : '') }),
        scient('3. a. Quantité de matière d\'argent déposé à la cathode :', 'n(Ag) =', E3.nAg, 'mol',
          demo([`Ag<sup>+</sup> + ${E} = Ag`, `> donc ${NE} = n(Ag)`, `n(Ag) ≈ ${sci(E3.nAg, 2)} mol`])),
        scient('3. b. Quantité de matière de dioxygène formé à l\'anode :', `n(${O2}) =`, E3.nO2, 'mol',
          demo([`2 ${H2O} = ${O2} + 4 ${HP} + 4 ${E}`, `> donc ${NE} = 4 n(${O2})`, `n(${O2}) = ${fr(NE, '4')}`, `≈ ${sci(E3.nO2, 2)} mol`]),
          { diag: v => (proche(v, E3.ne, .03) ? 'Coefficient des électrons oublié : 4 électrons pour une molécule de O<sub>2</sub>.' : proche(v, E3.ne / 2, .03) ? 'La demi-équation échange 4 électrons, pas 2.' : '') }),
        nombre('4. a. Masse d\'argent déposé :', 'm(Ag) =', E3.m, 'g', demo(['m(Ag) = n(Ag) × M(Ag)', '> on garde un chiffre de plus pour le calcul :', `= ${sci(E3.nAg, 3)} × 107,9`, `≈ ${cs(E3.m, 2)} g`]), { affiche: cs(E3.m, 2) }),
        scient('4. b. Volume de dioxygène formé :', `V(${O2}) =`, E3.V, 'L', demo([`V(${O2}) = n(${O2}) × V<sub>m</sub>`, '> on garde un chiffre de plus pour le calcul :', `= ${sci(E3.nO2, 3)} × 24,0`, `≈ ${sci(E3.V, 2)} L`]),
          { diag: v => (proche(v, E3.nO2 / 24, .05) ? 'V = n × V<sub>m</sub> (on multiplie).' : '') }),
      ] },

    /* ---------- Exercice 4 ---------- */
    { id: '4', groupe: 'quantites', titre: 'Rhodiage d\'une bague', desc: 'Q, n(e<sup>−</sup>), masse de rhodium et volume de dioxygène',
      contexte: `<p>Un bijoutier souhaite donner plus d'éclat à une bague en or. Pour cela, il la recouvre de rhodium (un métal très brillant). Il réalise l'électrolyse d'une solution de nitrate de rhodium (Rh<sup>3+</sup>(aq) + 3 NO<sub>3</sub><sup>−</sup>(aq)) pendant 20 min en faisant circuler une intensité constante I = 0,40 A.</p>
        <p>On observe un dépôt de rhodium sur la bague, qui constitue la cathode, provenant de la réduction des ions rhodium(III) selon la demi-équation : Rh<sup>3+</sup>(aq) + 3 ${E} = Rh(s).</p>
        <p>À l'anode, on observe un dégagement de dioxygène gazeux provenant de l'oxydation de l'eau selon la demi-équation : 2 ${H2O}(ℓ) = ${O2}(g) + 4 ${HP}(aq) + 4 ${E}.</p>
        ${donnees([FTXT, 'Masse molaire du rhodium : M(Rh) = 102,9 g·mol<sup>−1</sup>', 'Volume molaire d\'un gaz à 20 °C et 1 013 hPa : V<sub>m</sub> = 24,0 L·mol<sup>−1</sup>'])}`,
      parties: () => [
        scient('1. Calcule la quantité d\'électricité Q ayant traversé l\'électrolyseur.', 'Q =', E4.Q, 'C',
          demo(['Δt = 20 min', '= 20 × 60 s', '= 1 200 s', 'Q = I × Δt', '= 0,40 × 1 200', `= ${sci(E4.Q, 2)} C`]),
          { diag: v => (proche(v, E4.I * 20, .03) ? 'Minutes non converties : Δt en secondes.' : '') }),
        scient('2. Déduis-en la quantité de matière d\'électrons échangés.', `${NE} =`, E4.ne, 'mol',
          demo([`${NE} = ${fr('Q', 'F')}`, `= ${fr(sci(E4.Q, 2), '96 500')}`, `≈ ${sci(E4.ne, 2)} mol`]),
          { diag: v => (proche(v, E4.Q * F, .05) ? `F mal utilisée : ${NE} = Q / F.` : '') }),
        scient('3. a. Quantité de matière de rhodium déposé sur la bague :', 'n(Rh) =', E4.nRh, 'mol',
          demo([`Rh<sup>3+</sup> + 3 ${E} = Rh`, `> donc ${NE} = 3 n(Rh)`, `n(Rh) = ${fr(NE, '3')}`, `= ${fr(sci(E4.ne, 2), '3')}`, `≈ ${sci(E4.nRh, 2)} mol`]),
          { diag: v => (proche(v, E4.ne, .03) ? 'Coefficient des électrons oublié : 3 électrons par atome de rhodium.' : proche(v, 3 * E4.ne, .03) ? `n(Rh) = ${NE} / 3 (on divise).` : '') }),
        scient('3. b. Quantité de matière de dioxygène formé à l\'anode :', `n(${O2}) =`, E4.nO2, 'mol',
          demo([`2 ${H2O} = ${O2} + 4 ${HP} + 4 ${E}`, `n(${O2}) = ${fr(NE, '4')}`, `≈ ${sci(E4.nO2, 2)} mol`]),
          { diag: v => (proche(v, E4.ne, .03) ? 'Coefficient des électrons oublié : 4 électrons pour une molécule de O<sub>2</sub>.' : '') }),
        nombre('4. a. Masse de rhodium déposé :', 'm(Rh) =', E4.m, 'g', demo(['m(Rh) = n(Rh) × M(Rh)', '> on garde un chiffre de plus pour le calcul :', `= ${sci(E4.nRh, 3)} × 102,9`, `≈ ${cs(E4.m, 2)} g`]), { affiche: cs(E4.m, 2) }),
        nombre('4. b. Volume de dioxygène formé, en millilitres :', `V(${O2}) =`, E4.V * 1000, 'mL', demo([`V(${O2}) = n(${O2}) × V<sub>m</sub>`, '> on garde un chiffre de plus pour le calcul :', `= ${sci(E4.nO2, 3)} × 24,0`, `≈ ${sci(E4.V, 2)} L`, `≈ ${fmt(Math.round(E4.V * 1000))} mL`]),
          { affiche: fmt(Math.round(E4.V * 1000)), rel: .04, diag: v => (proche(v, E4.V, .04) ? 'C\'est en litres : 1 L = 1 000 mL.' : '') }),
      ] },

    /* ---------- Exercice 5 ---------- */
    { id: '5', groupe: 'stockage', titre: 'Stocker l\'électricité', desc: 'Accumulateur, chaînes énergétiques, transformation forcée ou spontanée',
      contexte: `<p>Le stockage massif de l'électricité est le principal défi technologique qui se pose actuellement à nos sociétés pour basculer de l'ère du tout-pétrole à celle du zéro carbone.</p>
        <p>En effet les énergies renouvelables provenant des éoliennes ou des panneaux photovoltaïques ont le défaut d'être intermittentes. L'électricité qu'elles produisent doit donc pouvoir être stockée, pour équilibrer l'offre et la demande.</p>`,
      parties: () => [
        choix('1. Un dispositif permettant de stocker l\'énergie électrique sous forme d\'énergie chimique :', [['a', 'un accumulateur'], ['p', 'une pile saline'], ['l', 'une lampe']], 'a',
          '<p>L\'énergie électrique peut être stockée sous forme d\'énergie chimique dans un <b>accumulateur</b>.</p>', { indices: { p: 'Une pile ne se recharge pas : elle ne stocke pas l\'énergie électrique.', l: 'Une lampe convertit l\'énergie électrique en énergie lumineuse (et thermique).' } }),
        choix('2. Schéma des conversions d\'énergie lors du stockage :', [['ec', 'E électrique → accumulateur → E chimique (+ E perdue, principalement thermique)'], ['ce', 'E chimique → accumulateur → E électrique (+ E perdue)'], ['el', 'E électrique → accumulateur → E lumineuse']], 'ec',
          figChaine({ entree: 'E électrique', conv: 'accumulateur', sortie: 'E chimique', pertes: 'E perdue (thermique)' }), { colonne: true, indices: { ce: 'C\'est la restitution de l\'énergie (décharge).', el: 'Stocker, c\'est garder l\'énergie sous forme chimique.' } }),
        choix('3. Quel type de transformation chimique a lieu dans ce dispositif lors du stockage ?', [['f', 'des réactions d\'oxydo-réduction forcées'], ['s', 'des réactions d\'oxydo-réduction spontanées'], ['a', 'des réactions acide-base']], 'f',
          '<p>Lors du stockage, ce sont des réactions d\'oxydo-réduction <b>forcées</b> : le générateur (le chargeur) impose leur sens.</p>', { indices: { s: 'Le stockage nécessite un apport d\'énergie électrique : le sens est imposé.', a: 'Des électrons sont échangés aux électrodes.' } }),
        choix('4. Lors de la restitution de l\'énergie électrique, le dispositif fonctionne :', [['s', 'dans le sens spontané : E chimique → E électrique'], ['f', 'dans le sens forcé : E électrique → E chimique']], 's',
          `<p>Lors de la restitution, les réactions se déroulent dans le sens <b>spontané</b> :</p>${figChaine({ entree: 'E chimique', conv: 'accumulateur', sortie: 'E électrique', pertes: 'E perdue' })}`, { colonne: true, indices: { f: 'C\'est le stockage (la charge). À la restitution, aucun générateur n\'impose le sens et l\'accumulateur fournit l\'énergie électrique.' } }),
      ] },

    /* ---------- Exercice 6 ---------- */
    { id: '6', groupe: 'quantites', titre: 'Étamage des circuits imprimés', desc: 'Schéma annoté, anode et cathode, masse d\'étain et volume de dichlore',
      contexte: `<p>Les solutions de chlorure d'étain sont utilisées pour recouvrir d'étain les circuits imprimés. Cette opération s'appelle l'étamage.</p>
        <p>On réalise l'électrolyse d'une solution de chlorure d'étain (Sn<sup>2+</sup>(aq) + 2 Cl<sup>−</sup>(aq)) à la concentration de 0,10 ${MOLL}, dans un électrolyseur avec des électrodes inertes en graphite. L'intensité du courant est maintenue égale à 3,0 A et l'électrolyse est réalisée pendant une durée de 10 minutes.</p>
        ${donnees(['Couples oxydant/réducteur : Sn<sup>2+</sup>(aq)/Sn(s) et Cl<sub>2</sub>(g)/Cl<sup>−</sup>(aq)', FTXT, 'Masse molaire de l\'étain : M(Sn) = 119,0 g·mol<sup>−1</sup>', 'Volume molaire à 20 °C et 1 013 hPa : V<sub>m</sub> = 24,0 L·mol<sup>−1</sup>'])}`,
      parties: () => [
        partieSchema(SIT6, { q: '1, 2 et 3. Réalise le schéma annoté : demi-équations de chaque électrode, anode et cathode, sens des électrons, bornes du générateur. (L\'étain se dépose à droite, le dichlore se forme à gauche.)',
          correction: `${solutionSchema(SIT6)}${demo(['> Électrons produits : 2 Cl<sup>−</sup> = Cl<sub>2</sub> + 2 ' + E, '> oxydation : anode', `> Électrons qui arrivent : Sn<sup>2+</sup> + 2 ${E} = Sn`, '> réduction : cathode'])}` }),
        choix('4. a. À quelle électrode un métal se forme-t-il ?', [['c', 'à la cathode'], ['a', 'à l\'anode']], 'c', '<p>L\'étain se forme par réduction des ions Sn<sup>2+</sup> : à la <b>cathode</b>.</p>', { indices: { a: 'À l\'anode a lieu une oxydation. Pour obtenir Sn, les ions Sn<sup>2+</sup> gagnent des électrons : c\'est une réduction.' } }),
        choix('4. b. À quelle électrode un gaz se forme-t-il ?', [['c', 'à la cathode'], ['a', 'à l\'anode']], 'a', '<p>Le dichlore se forme par oxydation des ions Cl<sup>−</sup> : à l\'<b>anode</b>.</p>', { indices: { c: 'À la cathode a lieu une réduction. Pour obtenir Cl<sub>2</sub>, les ions Cl<sup>−</sup> perdent des électrons : c\'est une oxydation.' } }),
        scient('5. a. Calcule la quantité de matière d\'électrons échangés.', `${NE} =`, E6.ne, 'mol',
          demo([`Q = I × Δt = ${NE} × F`, `⟺ ${NE} = ${fr('I × Δt', 'F')}`, `= ${fr('3,0 × 10 × 60', '96 500')}`, `≈ ${sci(E6.ne, 2)} mol`]),
          { diag: v => (proche(v, 3 * 10 / F, .05) ? 'Minutes non converties : Δt en secondes.' : proche(v, E6.I * E6.dt * F, .05) ? `F mal utilisée : ${NE} = Q / F.` : '') }),
        nombre('5. b. Masse d\'étain formé :', 'm(Sn) =', E6.m, 'g',
          demo([`Sn<sup>2+</sup> + 2 ${E} = Sn`, `n(Sn) = ${fr(NE, '2')}`, `m(Sn) = ${fr(NE, '2')} × M(Sn)`, '> on garde un chiffre de plus pour le calcul :', `= ${fr(sci(E6.ne, 3), '2')} × 119,0`, `≈ ${cs(E6.m, 2)} g`]),
          { affiche: cs(E6.m, 2), diag: v => (proche(v, E6.ne * E6.M, .04) ? 'Coefficient des électrons oublié : n(Sn) = n(e<sup>−</sup>) / 2.' : '') }),
        nombre('5. c. Volume de dichlore formé :', 'V(Cl<sub>2</sub>) =', E6.V, 'L',
          demo([`2 Cl<sup>−</sup> = Cl<sub>2</sub> + 2 ${E}`, `V(Cl<sub>2</sub>) = ${fr(NE, '2')} × V<sub>m</sub>`, '> on garde un chiffre de plus pour le calcul :', `= ${fr(sci(E6.ne, 3), '2')} × 24,0`, `≈ ${cs(E6.V, 2)} L`]),
          { affiche: cs(E6.V, 2), diag: v => (proche(v, E6.ne * 24, .04) ? 'Coefficient des électrons oublié : n(Cl<sub>2</sub>) = n(e<sup>−</sup>) / 2.' : '') }),
      ] },

    /* ---------- Exercice 7 ---------- */
    { id: '7', groupe: 'quantites', titre: 'Le dioxygène de la station spatiale', desc: 'Schéma, n(O<sub>2</sub>) par jour, nombre de cellules',
      contexte: `<p>Ne pouvant pas envisager d'acheminer de manière quotidienne le dioxygène nécessaire aux astronautes de la station spatiale internationale (ISS), celui-ci doit y être produit sur place.</p>
        <p>L'<i>Oxygen Generation System</i> réalise l'électrolyse de l'eau pour produire le dioxygène nécessaire. Les équations aux électrodes sont : 2 ${H2O}(ℓ) = ${O2}(g) + 4 ${HP}(aq) + 4 ${E} et 2 ${H2O}(ℓ) + 2 ${E} = ${H2}(g) + 2 ${HO}(aq).</p>
        <p>Au repos, un adulte consomme environ 0,91 kg de dioxygène par jour. L'ISS dispose de plusieurs cellules d'électrolyse, ayant des caractéristiques de fonctionnement identiques, permettant de générer le dioxygène. Chaque cellule utilise un courant d'intensité I = 50 A.</p>
        ${donnees([FTXT, 'Masse molaire du dioxygène : M(O<sub>2</sub>) = 32,0 g·mol<sup>−1</sup>'])}`,
      parties: () => [
        partieSchema(SIT7, { quoi: ['roles', 'e', 'pol'], q: '1. Réalise le schéma de l\'électrolyse : indique l\'anode et la cathode, le sens des électrons et les bornes du générateur. (Le dioxygène se forme à gauche.)',
          correction: `${solutionSchema(SIT7)}<p>2 ${H2O} = ${O2} + 4 ${HP} + 4 ${E} : oxydation, anode. 2 ${H2O} + 2 ${E} = ${H2} + 2 ${HO} : réduction (les électrons arrivent), cathode.</p>` }),
        nombre('2. Calcule la quantité de matière de dioxygène produite par jour par une cellule.', `n(${O2}) =`, E7.nO2, 'mol',
          demo([`Q = I × Δt = ${NE} × F`, `⟺ ${NE} = ${fr('I × Δt', 'F')}`, `> ${NE} = 4 n(${O2}) (demi-équation)`, `n(${O2}) = ${fr('I × Δt', '4 F')}`, `= ${fr('50 × 24 × 3 600', '4 × 96 500')}`, `≈ ${fmt(Math.round(E7.nO2))} mol`]),
          { affiche: fmt(Math.round(E7.nO2)), rel: .04, diag: v => (proche(v, 4 * E7.nO2, .04) ? 'Coefficient des électrons oublié : n(O<sub>2</sub>) = n(e<sup>−</sup>) / 4.' : proche(v, E7.nO2 / 3600, .04) || proche(v, E7.nO2 / 60, .04) ? 'Durée : 24 h = 24 × 3 600 s.' : '') }),
        nombre('3. Déduis-en la masse de dioxygène correspondante, en kilogrammes.', `m(${O2}) =`, E7.m, 'kg',
          demo([`m(${O2}) = n(${O2}) × M(${O2})`, '> on garde un chiffre de plus pour le calcul :', `= ${fmt(E7.nO2, 1)} × 32,0`, `≈ ${sci(E7.m * 1000, 2)} g`, `≈ ${cs(E7.m, 2)} kg`]),
          { affiche: cs(E7.m, 2), rel: .04, diag: v => (proche(v, E7.m * 1000, .04) ? 'C\'est en grammes : 1 kg = 1 000 g.' : '') }),
        nombre('4. Combien de cellules sont nécessaires pour assurer la survie de neuf astronautes dans l\'ISS ?', 'N =', 23, 'cellules',
          demo(['m(O<sub>2</sub> total) = 9 × 0,91 kg', `N = ${fr('m(O<sub>2</sub> total)', 'm(O<sub>2</sub> produit par 1 cellule)')}`, '> on garde un chiffre de plus pour le calcul :', `= ${fr('9 × 0,91', cs(E7.m, 3))}`, `≈ ${fmt(E7.N, 1)}`, '> soit 23 cellules.']),
          { tol: .2, affiche: '23', diag: v => (proche(v, E7.conso / E7.m, .05) ? 'Il y a neuf astronautes.' : '') }),
      ] },

    /* ---------- Exercice 8 ---------- */
    { id: '8', groupe: 'quantites', titre: 'Traitement d\'un effluent cuivré', desc: 'Demi-équations, quantités de matière, valeur limite de rejet',
      contexte: `<p>Les eaux de rinçage industrielles appelées effluents contiennent souvent des ions cuivre(II) Cu<sup>2+</sup>. Avant leur rejet dans le milieu naturel, les effluents doivent respecter une valeur limite de concentration en ions cuivre(II) Cu<sup>2+</sup> de 0,5 mg·L<sup>−1</sup>.</p>
        <p>Pour respecter cette valeur limite un industriel souhaite réaliser l'électrolyse de l'effluent afin de diminuer la concentration en ion cuivre et de récupérer du cuivre métal qui sera valorisé par la suite.</p>
        <p>La cuve d'électrolyse contient 300 L d'effluent de concentration en masse en ions cuivre C<sub>m,i</sub> = 900 mg·L<sup>−1</sup> dans lequel plonge une électrode en titane reliée à la borne positive du générateur et une électrode en carbone reliée à la borne négative.</p>
        <p>Le générateur fait circuler un courant constant I = 37 A pendant 6 h.</p>
        ${donnees([`Couples oxydant/réducteur mis en jeu dans l'électrolyse : Cu<sup>2+</sup>(aq)/Cu(s) et ${O2}(g)/${H2O}(ℓ)`, FTXT, 'Masse molaire : M(Cu) = 63,5 g·mol<sup>−1</sup>'])}`,
      parties: () => [
        partieSchema(SIT8, { quoi: ['demi', 'roles'], q: '1. Écris les demi-équations se produisant sur chaque électrode (titane à gauche, carbone à droite), et nomme les électrodes.',
          correction: `${solutionSchema(SIT8)}${demo(['> Titane, relié à la borne + : les électrons en partent, oxydation (anode).', `2 ${H2O} = ${O2} + 4 ${HP} + 4 ${E}`, '> Carbone, relié à la borne − : les électrons y arrivent, réduction (cathode).', `Cu<sup>2+</sup> + 2 ${E} = Cu`])}` }),
        choix('2. Sur quelle électrode le cuivre métal sera-t-il récupéré ?', [['c', 'l\'électrode en carbone (cathode, borne −)'], ['t', 'l\'électrode en titane (anode, borne +)']], 'c',
          '<p>Le cuivre se forme par réduction (Cu<sup>2+</sup> + 2 e<sup>−</sup> = Cu) : sur la cathode, l\'électrode en carbone reliée à la borne − du générateur.</p>', { indices: { t: 'Le cuivre s\'obtient par réduction des ions Cu<sup>2+</sup>, qui gagnent des électrons. L\'électrode en titane, reliée à la borne +, est l\'anode : il s\'y produit une oxydation.' } }),
        nombre('3. a. Calcule la quantité de matière initiale en ions cuivre.', 'n<sub>i</sub>(Cu<sup>2+</sup>) =', E8.ni, 'mol',
          demo(['n<sub>i</sub>(Cu<sup>2+</sup>) = [Cu<sup>2+</sup>]<sub>i</sub> × V', `= ${fr('C<sub>m,i</sub>', 'M(Cu)')} × V`, `= ${fr('900 × 10<sup>−3</sup> × 300', '63,5')}`, `≈ ${cs(E8.ni, 3)} mol`]),
          { affiche: cs(E8.ni, 3), diag: v => (proche(v, E8.ni * 1000, .04) ? 'C<sub>m,i</sub> en g·L<sup>−1</sup> : 900 mg·L<sup>−1</sup> = 0,900 g·L<sup>−1</sup>.' : '') }),
        nombre('3. b. Calcule la quantité de matière d\'électrons transférés au cours de l\'électrolyse.', `${NE} =`, E8.ne, 'mol',
          demo([`${NE} = ${fr('I × Δt', 'F')}`, `= ${fr('37 × 6 × 3 600', '96 500')}`, `≈ ${cs(E8.ne, 2)} mol`]),
          { affiche: cs(E8.ne, 2), diag: v => (proche(v, 37 * 6 / F, .05) || proche(v, 37 * 360 / F, .05) ? 'Durée en secondes : 6 h = 6 × 3 600 s.' : '') }),
        nombre('4. a. Concentration en masse des ions cuivre restants à la fin du traitement, en mg·L<sup>−1</sup> :', 'C<sub>m</sub> =', E8.Cmr, 'mg·L<sup>−1</sup>',
          demo([`Cu<sup>2+</sup> + 2 ${E} = Cu`, `n(Cu<sup>2+</sup> traité) = ${fr(NE, '2')}`, `≈ ${cs(E8.ntr, 2)} mol`, 'n(Cu<sup>2+</sup> restant) = n<sub>i</sub>(Cu<sup>2+</sup>) − n(Cu<sup>2+</sup> traité)', `≈ ${cs(E8.nr, 2)} mol`,
            `[Cu<sup>2+</sup>]<sub>restant</sub> = ${fr('n(Cu<sup>2+</sup> restant)', 'V')}`, `≈ ${sci(E8.c, 2)} ${MOLL}`, 'C<sub>m</sub> = [Cu<sup>2+</sup>] × M(Cu)', `≈ ${sci(E8.c, 2)} × 63,5`, `≈ ${sci(E8.Cmr / 1000, 2)} g·L<sup>−1</sup>`, `≈ ${fmt(E8.Cmr, 1)} mg·L<sup>−1</sup>`]),
          { affiche: fmt(E8.Cmr, 1), rel: .05, diag: v => (proche(v, E8.Cmr / 1000, .06) ? 'C\'est en g·L<sup>−1</sup> : multiplie par 1 000.' : proche(v, (E8.ni - E8.ne) / E8.V * E8.M * 1000, .1) || v < 0 ? 'Coefficient des électrons oublié : n(Cu<sup>2+</sup> traité) = n(e<sup>−</sup>) / 2.' : 'n traité = n(e<sup>−</sup>) / 2, n restant = n<sub>i</sub> − n traité, puis [Cu<sup>2+</sup>] = n / V et C<sub>m</sub> = [Cu<sup>2+</sup>] × M.') }),
        choix('4. b. L\'effluent peut-il être rejeté dans le milieu naturel à la fin du traitement ?', [['non', 'non : 23 mg·L<sup>−1</sup> > 0,5 mg·L<sup>−1</sup>'], ['oui', 'oui : la concentration a beaucoup diminué']], 'non',
          '<p>C<sub>m</sub> ≈ 23 mg·L<sup>−1</sup> > 0,5 mg·L<sup>−1</sup> : l\'effluent ne peut pas être rejeté.</p>', { indices: { oui: 'Compare à la valeur limite : 0,5 mg·L<sup>−1</sup>.' } }),
      ] },

    /* ---------- Exercice 9 ---------- */
    { id: '9', groupe: 'stockage', titre: 'Recharger une batterie au plomb', desc: 'Intensité de recharge, demi-équations, masse de PbO<sub>2</sub>',
      contexte: `<p>Les voitures à moteur thermiques sont équipées d'une batterie contenant six accumulateurs au plomb, permettant de démarrer le moteur.</p>
        <p>L'anode et la cathode sont constituées de plomb Pb(s), plongeant dans une solution diluée d'acide sulfurique (2 ${HP}(aq) + SO<sub>4</sub><sup>2−</sup>(aq)). Sur la batterie, on peut lire qu'elle contient une quantité d'électricité Q = 40 A·h.</p>
        ${donnees(['1 A·h = 3,6 kC', FTXT, 'Masse molaire : M(PbO<sub>2</sub>) = 239,2 g·mol<sup>−1</sup>'])}`,
      parties: () => [
        nombre('1. Détermine l\'intensité du courant nécessaire à cette recharge, sachant qu\'elle doit s\'étaler sur une durée de 10 h.', 'I =', E9.I, 'A',
          demo(['Q = I × Δt', `⟺ I = ${fr('Q', 'Δt')}`, `= ${fr('40 × 3,6 × 10<sup>3</sup>', '10 × 3 600')}`, '= 4,0 A']), { affiche: '4,0', diag: v => (proche(v, 40 * 3.6 / 10, .03) ? '1 A·h = 3,6 kC = 3,6 × 10<sup>3</sup> C.' : '') }),
        choix('2. a. Les couples sont H<sup>+</sup>(aq)/H<sub>2</sub>(g) et PbO<sub>2</sub>(s)/Pb(s). Demi-équation à l\'anode lors de la première charge :', [['ok', `Pb + 2 ${H2O} = PbO<sub>2</sub> + 4 ${HP} + 4 ${E}`], ['red', `PbO<sub>2</sub> + 4 ${HP} + 4 ${E} = Pb + 2 ${H2O}`], ['h', `${H2} = 2 ${HP} + 2 ${E}`]], 'ok',
          demo(['> Les réactifs sont H<sup>+</sup> et Pb(s).', '> Anode : oxydation de Pb :', `2 ${H2O} + Pb = PbO<sub>2</sub> + 4 ${HP} + 4 ${E}`]),
          { indices: { red: 'C\'est une réduction (électrons consommés) : elle ne peut pas avoir lieu à l\'anode.', h: 'Il n\'y a pas de dihydrogène au départ : les réactifs sont H<sup>+</sup> et Pb.' } }),
        choix('2. b. Demi-équation à la cathode :', [['ok', `2 ${HP} + 2 ${E} = ${H2}`], ['ox', `${H2} = 2 ${HP} + 2 ${E}`], ['pb', `PbO<sub>2</sub> + 4 ${HP} + 4 ${E} = Pb + 2 ${H2O}`]], 'ok',
          demo(['> Cathode : réduction de H<sup>+</sup> :', `2 ${HP} + 2 ${E} = ${H2}(g)`]),
          { indices: { ox: 'C\'est une oxydation : elle a lieu à l\'anode.', pb: 'Il n\'y a pas de PbO<sub>2</sub> au départ : les réactifs sont H<sup>+</sup> et Pb.' } }),
        choix('3. Lorsque l\'accumulateur est en charge, la transformation mise en jeu est :', [['f', 'forcée'], ['s', 'spontanée']], 'f', '<p>En charge, le chargeur impose le sens de la réaction : la transformation est <b>forcée</b>.</p>', { indices: { s: 'C\'est la décharge qui est spontanée. En charge, un générateur (le chargeur) apporte l\'énergie et impose le sens.' } }),
        nombre('4. En considérant la charge totale de l\'accumulateur, calcule la masse d\'oxyde de plomb PbO<sub>2</sub> formée.', 'm(PbO<sub>2</sub>) =', E9.m, 'g',
          demo([`Q = ${NE} × F`, `⟺ ${NE} = ${fr('Q', 'F')}`, `> ${NE} = 4 n(PbO<sub>2</sub>) (demi-équation de l'anode)`, `n(PbO<sub>2</sub>) = ${fr('Q', '4 F')}`, `= ${fr('40 × 3,6 × 10<sup>3</sup>', '4 × 96 500')}`, `≈ ${cs(E9.n, 2)} mol`,
            'm(PbO<sub>2</sub>) = n(PbO<sub>2</sub>) × M(PbO<sub>2</sub>)', `≈ ${cs(E9.n, 2)} × 239,2`, `≈ ${fmt(Math.round(E9.m))} g`]),
          { affiche: fmt(Math.round(E9.m)), rel: .03, diag: v => (proche(v, 4 * E9.m, .03) ? 'Coefficient des électrons oublié : n(PbO<sub>2</sub>) = n(e<sup>−</sup>) / 4.' : proche(v, E9.m / 1000, .05) ? '1 A·h = 3,6 × 10<sup>3</sup> C.' : '') }),
      ] },

    /* ---------- Exercice 10 ---------- */
    { id: '10', groupe: 'quantites', titre: 'Une bague en vermeil', desc: 'Problème : durée de l\'électrolyse pour déposer 5 µm d\'or',
      contexte: `<p><b>1. Calculer le volume d'un objet de forme torique.</b> En mathématiques, un tore est une forme obtenue en courbant un cylindre et en faisant coïncider ses deux bases. Certains joints de robinetterie, certains beignets ou encore une bague, sont des exemples d'objets toriques. En suivant les notations des deux schémas ci-dessous, le volume V d'un objet de forme torique est donné par : V = ${fr('π<sup>2</sup> D a b', '4')}.</p>
        ${figTore()}
        <p><b>2. Électrolyse dans un bain d'or.</b> Le bijoutier dispose d'un bain de dorure, contenant les ions Au<sup>3+</sup>(aq) à la concentration de 3 g·L<sup>−1</sup>. Son appareil est réglé de manière à conserver l'intensité du courant d'électrolyse constante, égale à I = 0,30 A.</p>
        <p><b>3. Les dimensions d'une bague en argent.</b> La bague en argent dont dispose le bijoutier est assimilable à un tore dont les dimensions sont : D = 17,5 mm ; a = 2,50 mm ; b = 1,30 mm.</p>
        <p><b>4. Le vermeil.</b> Selon <i>la réglementation de la garantie du titre des matières et ouvrages en platine, en or et en argent</i>, un objet est constitué de « vermeil », s'il est composé d'argent recouvert d'une couche d'or d'épaisseur minimale égale à 5 µm.</p>
        ${donnees(['Masse volumique de l\'or : ρ(Au) = 19,3 g·cm<sup>−3</sup>', 'Masse molaire de l\'or : M(Au) = 197,0 g·mol<sup>−1</sup>', 'Couple redox de l\'or : Au<sup>3+</sup>(aq)/Au(s)', FTXT])}`,
      parties: () => [
        complexe({ q: '<b>Problème.</b> En supposant que l\'or se dépose sur l\'anneau de manière uniforme, détermine le temps nécessaire pour que le bijoutier obtienne une bague qui respecte la réglementation permettant de la qualifier en « vermeil ».',
          label: 'Δt =', unite: 's', valeur: E10.dt, rel: .05, affiche: cs(E10.dt, 2),
          diag: v => (proche(v, E10.dt / 3, .05) ? 'Coefficient des électrons oublié : Au<sup>3+</sup> + 3 e<sup>−</sup> = Au.' : proche(v, E10.dt / 2, .06) ? 'L\'épaisseur de 5 µm s\'ajoute de chaque côté : a et b augmentent de 2 × 5 µm.' : proche(v, E10.dt * 1000, .06) || proche(v, E10.dt / 1000, .06) ? 'Attention aux unités de volume : 1 mm³ = 10<sup>−3</sup> cm³.' : ''),
          reflexe: 'calculer le volume d\'or à déposer (volume final, avec a et b augmentés de 2 × 5 µm, moins le volume initial), puis la masse d\'or (ρ × V), la quantité d\'or (m / M), la quantité d\'électrons (demi-équation) et enfin Δt = n(e<sup>−</sup>) × F / I.',
          correction: demo([`V<sub>Au</sub> = ${fr('π<sup>2</sup> D (a + 10 × 10<sup>−3</sup>)(b + 10 × 10<sup>−3</sup>)', '4')} − ${fr('π<sup>2</sup> D a b', '4')}`, `= ${fr('π<sup>2</sup> × 17,5', '4')} × [2,51 × 1,31 − 2,50 × 1,30]`, `≈ ${fmt(E10.V, 2)} mm<sup>3</sup>`, `≈ ${sci(E10.V * 1e-3, 3)} cm<sup>3</sup>`,
            'm<sub>Au</sub> = ρ(Au) × V<sub>Au</sub>', `≈ 19,3 × ${sci(E10.V * 1e-3, 3)}`, `≈ ${sci(E10.m, 3)} g`, `n<sub>Au</sub> = ${fr('m<sub>Au</sub>', 'M(Au)')}`, `≈ ${sci(E10.n, 3)} mol`,
            `Au<sup>3+</sup> + 3 ${E} = Au`, `${NE} = 3 n<sub>Au</sub>`, `≈ ${sci(E10.ne, 3)} mol`, `Δt = ${fr(NE + ' × F', 'I')}`, `≈ ${fr(sci(E10.ne, 3) + ' × 96 500', '0,30')}`, `≈ ${c(sci(E10.dt, 2) + ' s')}`, '> soit environ 3 minutes.']),
          etapes: [
            nombre('1. Calcule le volume d\'or à déposer, en mm³ (l\'épaisseur de 5 µm = 5 × 10<sup>−3</sup> mm s\'ajoute de chaque côté : a et b augmentent de 10 × 10<sup>−3</sup> mm).', 'V<sub>Au</sub> =', E10.V, 'mm<sup>3</sup>',
              demo(['V<sub>Au</sub> = V<sub>final</sub> − V<sub>initial</sub>', `= ${fr('π<sup>2</sup> × 17,5', '4')} × [(2,50 + 0,010) × (1,30 + 0,010) − 2,50 × 1,30]`, `≈ ${fmt(E10.V, 2)} mm<sup>3</sup>`]),
              { affiche: fmt(E10.V, 2), rel: .04, diag: v => (proche(v, E10.V / 2, .06) ? 'L\'épaisseur s\'ajoute des deux côtés : 2 × 5 µm.' : proche(v, E10.k * 2.51 * 1.31, .03) ? 'C\'est le volume final : retire le volume initial de la bague.' : '') }),
            scient('2. Masse d\'or à déposer (1 mm³ = 10<sup>−3</sup> cm³) :', 'm<sub>Au</sub> =', E10.m, 'g',
              demo([`V<sub>Au</sub> ≈ ${sci(E10.V * 1e-3, 3)} cm<sup>3</sup>`, 'm<sub>Au</sub> = ρ(Au) × V<sub>Au</sub>', `≈ 19,3 × ${sci(E10.V * 1e-3, 3)}`, `≈ ${sci(E10.m, 3)} g`]), { cs: 3, rel: .04 }),
            scient('3. Quantité de matière d\'or :', 'n<sub>Au</sub> =', E10.n, 'mol', demo([`n<sub>Au</sub> = ${fr('m<sub>Au</sub>', 'M(Au)')}`, `≈ ${fr(sci(E10.m, 3), '197,0')}`, `≈ ${sci(E10.n, 3)} mol`]), { cs: 3, rel: .04 }),
            scient('4. Quantité de matière d\'électrons :', `${NE} =`, E10.ne, 'mol', demo([`Au<sup>3+</sup> + 3 ${E} = Au`, `${NE} = 3 n<sub>Au</sub>`, `≈ ${sci(E10.ne, 3)} mol`]),
              { cs: 3, rel: .04, diag: v => (proche(v, E10.n, .04) ? 'Coefficient des électrons oublié : 3 électrons par atome d\'or.' : '') }),
            scient('5. Durée nécessaire :', 'Δt =', E10.dt, 's', demo([`Δt = ${fr(NE + ' × F', 'I')}`, `≈ ${fr(sci(E10.ne, 3) + ' × 96 500', '0,30')}`, `≈ ${sci(E10.dt, 2)} s`]), { rel: .05 }),
          ] }),
      ] },

    /* ---------- Exercice 11 ---------- */
    { id: '11', groupe: 'quantites', titre: 'Le sel pour traiter l\'eau d\'une piscine', desc: 'Problème : la réglementation sur le chlore est-elle respectée ?',
      contexte: `<p><b>1. Réglementation concernant le chlore dans l'eau d'une piscine publique.</b> Les piscines traitant l'eau au chlore doivent respecter plusieurs normes. La concentration en ion hypochlorite doit être comprise entre 0,1 et 1,4 mg par litre.</p>
        <p><b>2. Les caractéristiques d'une piscine publique.</b> On étudie une piscine ayant une largeur ℓ = 15 m, une longueur L = 25 m et une profondeur de 2,5 m. Cette piscine comprend 10 cellules d'électrolyse, générant chacune un courant I = 4,0 A pour traiter l'eau qu'elle contient.</p>
        ${figPiscine()}
        <p><b>3. Traiter l'eau d'une piscine avec du sel.</b> L'électrolyse du sel permet de nettoyer l'eau d'une piscine en la désinfectant. L'eau doit être légèrement salée (4 grammes de sel par litre) par du sel marin constitué de chlorure de sodium.</p>
        <p>L'eau salée passe dans un appareil, appelé électrolyseur. Cet appareil est fait de plaques de titane polarisées dans lesquelles passe un courant électrique qui permet de transformer les ions chlorure en ions hypochlorite, du chlore naturel non stabilisé. Ce chlore, sous forme ClO<sup>−</sup> va détruire les bactéries (algues, germes, etc.) puis se transformera de nouveau en Cl<sup>−</sup> une fois exposé aux UV.</p>
        ${donnees(['Masse molaire du chlorure de sodium : M(NaCl) = 58,5 g·mol<sup>−1</sup>', 'Masse molaire du chlore : M(Cl) = 35,5 g·mol<sup>−1</sup>', 'Masse molaire de l\'oxygène : M(O) = 16,0 g·mol<sup>−1</sup>', FTXT,
          `Couples redox et demi-équations ayant lieu dans les cellules d'électrolyse, écrites en milieu basique : ${H2O}(ℓ)/${H2}(g) : 2 ${H2O}(ℓ) + 2 ${E} = ${H2}(g) + 2 ${HO}(aq) ; ClO<sup>−</sup>(aq)/Cl<sup>−</sup>(aq) : Cl<sup>−</sup>(aq) + 2 ${HO}(aq) = ClO<sup>−</sup>(aq) + ${H2O}(ℓ) + 2 ${E}`])}`,
      parties: () => [
        complexe({ q: '<b>Problème.</b> Après avoir changé l\'eau de la piscine, l\'employé chargé de la maintenance lance le système de désinfection pendant 24 h. Calcule la concentration en masse en ions hypochlorite obtenue, en mg·L<sup>−1</sup>.',
          label: 'C<sub>m</sub>(ClO<sup>−</sup>) =', unite: 'mg·L<sup>−1</sup>', valeur: E11.Cm, rel: .04, affiche: cs(E11.Cm, 2),
          diag: v => (proche(v, E11.Cm / 10, .05) ? 'Les 10 cellules fonctionnent ensemble : I = 10 × 4,0 A.' : proche(v, 2 * E11.Cm, .05) ? 'Coefficient des électrons oublié : n(ClO<sup>−</sup>) = n(e<sup>−</sup>) / 2.' : proche(v, E11.Cm / 1000, .05) ? 'C\'est en g·L<sup>−1</sup> : 1 g = 1 000 mg.' : proche(v, E11.Cm * 1000, .05) ? 'Volume de la piscine en litres : 1 m³ = 1 000 L.' : ''),
          reflexe: 'calculer la quantité d\'électrons qui a circulé en 24 h dans les 10 cellules, en déduire la quantité puis la masse d\'ions ClO<sup>−</sup> formés, et la diviser par le volume de la piscine (en L).',
          correction: demo([`${NE} = ${fr('I × Δt', 'F')}`, '> avec I = 10 × 4,0 A = 40 A pour les 10 cellules', `Cl<sup>−</sup> + 2 ${HO} = ClO<sup>−</sup> + ${H2O} + 2 ${E}`, `n(ClO<sup>−</sup>) = ${fr(NE, '2')}`, `= ${fr('I × Δt', '2 F')}`,
            `C<sub>m</sub>(ClO<sup>−</sup>) = ${fr('n(ClO<sup>−</sup>) × M(ClO<sup>−</sup>)', 'V<sub>piscine</sub>')}`, `= ${fr('I × Δt × M(ClO<sup>−</sup>)', '2 F × V<sub>piscine</sub>')}`,
            `= ${fr('40 × 24 × 3 600 × (35,5 + 16,0)', '2 × 96 500 × (15 × 25 × 2,5) × 10<sup>3</sup>')}`, `≈ ${sci(E11.Cm / 1000, 2)} g·L<sup>−1</sup>`, `≈ ${c(cs(E11.Cm, 2) + ' mg·L<sup>−1</sup>')}`]),
          etapes: [
            nombre('1. Intensité totale du courant dans les 10 cellules :', 'I =', E11.I, 'A', demo(['I = 10 × 4,0', '= 40 A']), { calc: false, affiche: '40' }),
            nombre('2. Quantité de matière d\'électrons qui a circulé en 24 h :', `${NE} =`, E11.ne, 'mol', demo([`${NE} = ${fr('I × Δt', 'F')}`, `= ${fr('40 × 24 × 3 600', '96 500')}`, `≈ ${fmt(E11.ne, 1)} mol`]),
              { affiche: fmt(E11.ne, 1), diag: v => (proche(v, E11.ne / 3600, .04) ? 'Durée en secondes : 24 h = 24 × 3 600 s.' : proche(v, E11.ne / 10, .04) ? 'Prends l\'intensité des 10 cellules : 40 A.' : '') }),
            nombre('3. Masse d\'ions hypochlorite formés :', 'm(ClO<sup>−</sup>) =', E11.m, 'g',
              demo([`n(ClO<sup>−</sup>) = ${fr(NE, '2')}`, `≈ ${fmt(E11.n, 1)} mol`, 'M(ClO<sup>−</sup>) = 35,5 + 16,0', '= 51,5 g·mol<sup>−1</sup>', 'm(ClO<sup>−</sup>) = n × M', `≈ ${fmt(E11.n, 1)} × 51,5`, `≈ ${sci(E11.m, 2)} g`]),
              { affiche: fmt(Math.round(E11.m)), rel: .04, diag: v => (proche(v, 2 * E11.m, .04) ? 'Coefficient des électrons oublié : n(ClO<sup>−</sup>) = n(e<sup>−</sup>) / 2.' : '') }),
            scient('4. Volume de la piscine, en litres :', 'V =', E11.Vp, 'L', demo(['V = 15 × 25 × 2,5', '= 937,5 m<sup>3</sup>', `= ${sci(E11.Vp, 4)} L`]), { calc: true, cs: 4, rel: .01, diag: v => (proche(v, E11.Vp / 1000, .01) ? '1 m³ = 1 000 L.' : '') }),
            nombre('5. Concentration en masse des ions hypochlorite, en mg·L<sup>−1</sup> :', 'C<sub>m</sub> =', E11.Cm, 'mg·L<sup>−1</sup>',
              demo([`C<sub>m</sub> = ${fr('m(ClO<sup>−</sup>)', 'V')}`, `≈ ${fr(sci(E11.m, 2) + ' g', sci(E11.Vp, 4) + ' L')}`, `≈ ${sci(E11.Cm / 1000, 2)} g·L<sup>−1</sup>`, `≈ ${cs(E11.Cm, 2)} mg·L<sup>−1</sup>`]),
              { affiche: cs(E11.Cm, 2), rel: .04, diag: v => (proche(v, E11.Cm / 1000, .05) ? '1 g = 1 000 mg.' : '') }),
          ] }),
        choix('La réglementation concernant la présence de chlore dans l\'eau est-elle respectée à l\'issue de cette durée ?', [['oui', 'oui : 0,1 mg·L<sup>−1</sup> < 0,98 mg·L<sup>−1</sup> < 1,4 mg·L<sup>−1</sup>'], ['non', 'non : la concentration dépasse 1,4 mg·L<sup>−1</sup>'], ['peu', 'non : la concentration est inférieure à 0,1 mg·L<sup>−1</sup>']], 'oui',
          `<p>C<sub>m</sub>(ClO<sup>−</sup>) ≈ ${cs(E11.Cm, 2)} mg·L<sup>−1</sup> est bien comprise entre 0,1 et 1,4 mg·L<sup>−1</sup> : la réglementation est <b>respectée</b>.</p>`, { colonne: true, indices: { non: 'Compare la concentration que tu as calculée à 1,4 mg·L<sup>−1</sup>, la limite haute : elle est plus petite.', peu: 'Compare la concentration que tu as calculée à 0,1 mg·L<sup>−1</sup>, la limite basse : elle est plus grande.' } }),
      ] },
  ];

  Object.assign(ELY, { EXERCICES, GROUPES_EX, VALEURS_EX: { E1, E3, E4, E6, E7, E8, E9, E10, E11 } });
})();
