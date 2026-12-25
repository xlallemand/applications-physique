/* ============================================================
   Exercices du module 5 (application « Méthodes physiques d'analyse ») :
   les exercices 1 à 20 de la feuille, même ordre, même numérotation,
   puis l'exercice ajouté A (conductivité d'une solution de concentration c
   en soluté apporté).

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML), parties: [p] } ;
   chaque partie suit le format de AP.PARTIES (modules/ap.js) avec p.q (question)
   et p.correction (correction détaillée, toujours disponible).
   Questions complexes (ex. 16, 19 et 20) : la question est posée telle quelle ;
   « Je ne sais pas par où commencer » donne le réflexe (la concentration
   d'abord), puis les étapes.

   Spectres refaits en SVG à partir des figures de la feuille (positions et
   profondeurs des bandes relevées). Valeurs vérifiées par un script.
   Écarts avec la feuille et les corrections :
     ex. 2 : la correction répond « rouge » (le complexe absorbe le bleu et
       le bleu-vert) : réponse gardée ;
     ex. 16 : la correction écrit k en « mol/µg » et l'axe en « µg/L » :
       k = 2,58 × 10⁻² L·µmol⁻¹ et c en µmol·L⁻¹ ;
     ex. 17 : la droite de la figure a pour coefficient directeur
       0,288 L·mmol⁻¹ (c₁ = 3,6 mmol·L⁻¹, A' = 0,72 comme la correction) ;
     ex. 19 : lecture graphique c_S ≈ 14,5 mmol·L⁻¹ (14,3 par le calcul
       avec la droite) : les deux sont acceptées.
   ============================================================ */
(function () {
  'use strict';
  const AP = window.AP;
  const { o, fmt, cs, sci, fr, demo, CALC, MOLL, MOLM3, SM, LAMBDA, LMOL, gauss, figUV, figIR, figDroite, svgCercle, fig, COUL } = AP;
  const c_ = h => `<span class="c">${h}</span>`;
  const MSCM = 'mS·cm<sup>−1</sup>', MSM = 'mS·m<sup>−1</sup>', MSL = 'mS·m<sup>2</sup>·mol<sup>−1</sup>', GL = 'g·L<sup>−1</sup>', MGL = 'mg·L<sup>−1</sup>', UMOLL = 'µmol·L<sup>−1</sup>', MMOLL = 'mmol·L<sup>−1</sup>';
  const proche = (a, b, r) => Math.abs(a - b) <= r * Math.abs(b);

  // fabriques de parties
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, colonne: options.some(x => x[1].replace(/<[^>]+>/g, '').length > 22) }, opts);
  const nombre = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false, rel: .02, calc: true }, opts);
  const scient = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'sci', q, label, valeur, unite, correction, cs: 2, rel: .03, calc: true }, opts);
  // phrase à choisir (ex. 1 et 4) : deux propositions, dans l'ordre de la feuille
  const phrase = (q, a, b, bonne, correction, indice) => choix(q, [['a', a], ['b', b]], bonne, correction, { melanger: false, indices: { [bonne === 'a' ? 'b' : 'a']: indice } });

  /* Question complexe : un champ, « Valider », et « Je ne sais pas par où commencer »
     qui affiche le réflexe puis les étapes (p.reflexe, p.etapes) ; 1 point au mieux après les étapes,
     0 point si une étape a été corrigée */
  function complexe(p) {
    return Object.assign({ type: 'perso', monter(zone, api) {
      const d = document.createElement('div');
      d.className = 'ap-complexe';
      d.innerHTML = `<div class="ph-valeur"><span class="ph-lab">${p.label}</span><span data-ch></span><span class="ph-unite">${p.unite}</span>${CALC}</div>
        <div class="er-actions"><button type="button" class="btn-primary" data-v>Valider</button><button type="button" class="btn-secondary" data-e>Je ne sais pas par où commencer</button></div>
        <div class="ap-complexe-etapes" hidden></div>`;
      zone.appendChild(d);
      const ch = AP.champ({ signe: false });
      d.querySelector('[data-ch]').appendChild(ch.el);
      const bV = d.querySelector('[data-v]'), bE = d.querySelector('[data-e]'), et = d.querySelector('.ap-complexe-etapes');
      const finir = () => { ch.desactiver(true); bV.disabled = true; bE.disabled = true; };
      bV.onclick = () => {
        if (api.fini()) return;
        const v = AP.lire(ch.input.value);
        if (isNaN(v)) { api.message('Écris un nombre (avec une virgule si besoin).'); return; }
        if (proche(v, p.valeur, p.rel)) { finir(); et.hidden = true; api.reussi(); return; }
        api.erreur((p.diag && p.diag(v)) || 'Vérifie ton raisonnement, ou demande les étapes.');
      };
      bE.onclick = () => {
        if (api.fini() || !et.hidden) return;
        api.compterErreur();
        et.hidden = false; bE.disabled = true;
        et.innerHTML = `<p class="ph-msg"><b>Le réflexe :</b> ${p.reflexe}</p><div></div>`;
        AP.question(et.lastElementChild, { parties: p.etapes.map(x => Object.assign({}, x)) }, { fin(_, e) { finir(); if (e.vue) api.corrige(); else api.reussi(); } }, 'exercice');
        setTimeout(() => et.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
      };
      return { montrer() { ch.input.value = p.affiche || fmt(p.valeur); finir(); et.hidden = true; } };
    } }, p);
  }
  const REFLEXE = 'calcule d\'abord la concentration inconnue (à partir de la mesure et de la droite d\'étalonnage, × f s\'il y a eu dilution), avant même de chercher comment répondre.';

  /* ---------- Tableau de mesures ---------- */
  const tableau = (lignes, titre) => `<div class="som-defile"><table class="som-tab ap-tab-mes">${titre ? `<caption>${titre}</caption>` : ''}<tbody>${lignes.map(l => `<tr><th>${l[0]}</th>${l.slice(1).map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

  /* ---------- Spectres (refaits à partir des figures de la feuille) ---------- */
  // bande IR : profondeur donnée par la transmittance minimale (en %) : a = ln(96 / T)
  const bIR = (s, w, tmin) => ({ s, w, a: Math.log(96 / tmin) });
  const SPEC = {
    // ex. 2 : [Fe(SCN)]²⁺ (maximum 1,6 vers 450 nm, presque nul vers 650 nm)
    fescn: l => gauss(l, 450, 92, 1.62),
    // ex. 3 : vert de bromocrésol à pH 4,6 (maxima 1,25 vers 440 nm et 0,85 vers 620 nm)
    bromo: l => gauss(l, 440, 40, 1.25) + gauss(l, 620, 38, .83) + gauss(l, 700, 30, .04) + .02,
    // ex. 9 : BBT à pH 12 (maximum 0,28 vers 588 nm, bande dissymétrique ; A ≈ 0,25 à 600 nm)
    bbt: l => (l < 588 ? gauss(l, 588, 62, .28) : gauss(l, 588, 28, .28)),
    // ex. 10 : propanone (maximum 2,0 vers 270 nm)
    propanone: l => gauss(l, 270, 30, 2.0),
  };
  const IR = {
    // ex. 5 : hexan-2-ol (bandes a, b, c, d)
    hexanol: [bIR(3350, 170, 18), bIR(2962, 16, 9), bIR(2930, 14, 40), bIR(2872, 15, 22), bIR(1720, 14, 85), bIR(1600, 14, 90), bIR(1460, 16, 30), bIR(1375, 12, 35),
      bIR(1150, 14, 45), bIR(1110, 14, 36), bIR(1060, 12, 42), bIR(950, 14, 55), bIR(820, 16, 70), bIR(500, 30, 77)],
    // ex. 6 : propan-1-ol en solution, puis en phase gazeuse
    propanolL: [bIR(3340, 190, 5), bIR(2962, 16, 25), bIR(2935, 14, 40), bIR(2878, 14, 40), bIR(1460, 16, 40)],
    propanolG: [bIR(3655, 16, 70), bIR(2965, 18, 30), bIR(2935, 15, 50), bIR(2885, 15, 45), bIR(1460, 16, 70)],
    // ex. 7 : espèce E (butanal : C–H d'aldéhyde vers 2 720 et 2 820, C=O vers 1 730)
    butanal: [bIR(2965, 15, 48), bIR(2938, 13, 62), bIR(2878, 13, 60), bIR(2820, 13, 62), bIR(2720, 13, 60), bIR(1730, 16, 22), bIR(1460, 14, 60)],
    // ex. 8 : géraniol (O–H large vers 3 300, C–H vers 2 900, C=C vers 1 670)
    geraniol: [bIR(3320, 170, 22), bIR(2965, 18, 40), bIR(2920, 18, 25), bIR(2860, 16, 35), bIR(1670, 14, 72), bIR(1445, 16, 40)],
  };
  const etiqIR = (l, c) => l.map(([s, t, dy]) => ({ s, t, dy, c: c || 0 }));

  /* ---------- Droites d'étalonnage (figures de la feuille) ---------- */
  const E17 = { k: .288, pts: [[1, .29], [2, .58], [3, .86], [4, 1.15], [5, 1.44]] };
  const E18 = { k: .60, pts: [[.10, .06], [.29, .17], [.50, .31], [.78, .48]] };
  const E19 = { k: .126, pts: [[1, .12], [5, .63], [10, 1.26], [25, 3.2], [50, 6.3]] };

  const GROUPES_EX = [
    { id: 'spectres', titre: 'Spectres UV-visible et infrarouge' },
    { id: 'dosages', titre: 'Conductivité et dosages par étalonnage' },
    { id: 'ajout', titre: 'Exercice ajouté' },
  ];

  /* ---------- valeurs (vérifiées par un script) ---------- */
  const V9 = { A: .25, k: 2.5e4 }; V9.c = V9.A / V9.k;
  const V12 = { c: [50, 250, 750, 1000], A: [.041, .220, .703, .872] };
  V12.k = V12.c.reduce((s, x, i) => s + x * V12.A[i], 0) / V12.c.reduce((s, x) => s + x * x, 0);   // 8,95 × 10⁻⁴
  V12.cx = .514 / 8.95e-4;
  const V13 = { na: 4.8, so4: 2.4 }; V13.s = 5.01e-3 * V13.na + 16.0e-3 * V13.so4;
  const V14 = { ki: (7.35 + 7.70) * 2.00, cu: (10.7 + 2 * 7.63) * 2.00 };
  const V15 = { c: 12.9e-3 / (10.6e-3 + 2 * 7.6e-3) };
  const V16 = { c: [6.6, 13, 20, 26, 33], A: [.175, .342, .510, .670, .851] };
  V16.k = V16.c.reduce((s, x, i) => s + x * V16.A[i], 0) / V16.c.reduce((s, x) => s + x * x, 0);   // 2,58 × 10⁻²
  V16.cx = .241 / 2.58e-2; V16.cm = V16.cx * 1e-6 * 152.0; V16.m = V16.cm * .5000 * 1e3;          // 0,71 mg
  const V17 = { c1: 1.04 / E17.k, A: E17.k * 2.5 };
  const V18 = { c1: .460 / E18.k, c2: .175 / E18.k };
  const V19 = { cS: 14.5 }; V19.c1 = V19.cS * 10 / 1e3; V19.cm = V19.c1 * 58.5; V19.ecart = Math.abs(8.5 - V19.cm) / 8.5 * 100;
  const V20 = { c: [1.0e-3, 2.5e-3, 5.0e-3, 7.5e-3, 1.0e-2], s: [.125, .305, .645, .932, 1.145] };
  V20.k = V20.c.reduce((s, x, i) => s + x * V20.s[i], 0) / V20.c.reduce((s, x) => s + x * x, 0);   // 119,6
  V20.cd = .972 / 119.6; V20.cx = 20 * V20.cd;
  const VA = { som: 2 * 7.35 + 16.0, c: 1.50 }; VA.s = VA.som * 1e-3 * VA.c; VA.s2 = 6.14e-2; VA.c2 = VA.s2 / (VA.som * 1e-3);

  const EXERCICES = [
    /* ===================== Spectres UV-visible et infrarouge ===================== */
    { id: '1', groupe: 'spectres', titre: 'Phrases à choisir : UV-visible', desc: 'Absorbance, domaine UV, Beer-Lambert, espèce incolore ou colorée',
      contexte: '<p>Dans chacune des phrases ci-dessous, choisis la bonne réponse.</p>',
      parties: [
        phrase('a. Dans un spectre UV-visible, on lit généralement en ordonnée…', 'l\'absorbance, et la longueur d\'onde en abscisse', 'la transmittance, et le nombre d\'ondes en abscisse', 'a', '<p>Spectre UV-visible : absorbance A en ordonnée, longueur d\'onde λ en abscisse.</p>', 'Transmittance et nombre d\'onde : c\'est le spectre infrarouge.'),
        phrase('b. Pour les radiations UV :', '200 cm<sup>−1</sup> ≤ λ ≤ 400 cm<sup>−1</sup>', '200 nm ≤ λ ≤ 400 nm', 'b', '<p>UV : 200 nm ≤ λ ≤ 400 nm (une longueur d\'onde s\'exprime en nm, pas en cm<sup>−1</sup>).</p>', 'Une longueur d\'onde est une longueur : en nm. Le cm<sup>−1</sup> est l\'unité du nombre d\'onde.'),
        phrase('c. Un spectre UV-visible est un spectre…', 'd\'absorption', 'd\'émission', 'a', '<p>On mesure ce que la solution <b>absorbe</b> : spectre d\'absorption.</p>', 'La solution est éclairée par la lumière du spectrophotomètre : elle absorbe, elle n\'émet pas.'),
        phrase('d. En spectroscopie UV-visible, on applique…', 'la loi de Wien', 'la loi de Beer-Lambert', 'b', '<p>Loi de Beer-Lambert : A = k × c.</p>', 'La loi de Wien relie la température d\'un corps chaud à la longueur d\'onde de son maximum d\'émission.'),
        phrase('e. Une espèce incolore absorbe…', 'dans le visible', 'dans l\'ultraviolet', 'b', '<p>Incolore : elle n\'absorbe pas dans le visible ; elle peut absorber dans l\'ultraviolet.</p>', 'Si elle absorbait dans le visible, elle serait colorée.'),
        phrase('f. Une espèce colorée, qui n\'absorbe que des radiations bleues, est…' + AP.indicesCouleur(), 'bleue', 'jaune', 'b', '<p>Elle a la couleur complémentaire de celle qu\'elle absorbe : le jaune (diamétralement opposé au bleu sur le cercle chromatique).</p>', 'La couleur perçue est la complémentaire de la couleur absorbée.'),
      ] },

    { id: '2', groupe: 'spectres', titre: 'Couleur du complexe [Fe(SCN)]<sup>2+</sup>', desc: 'Lire le domaine absorbé, en déduire la couleur',
      contexte: `<p>En réagissant avec les ions thiocyanate SCN<sup>−</sup>, les ions fer(III) Fe<sup>3+</sup> donnent un complexe coloré de formule [Fe(SCN)]<sup>2+</sup> qui permet de détecter des traces d'ions Fe<sup>3+</sup>. Le spectre UV-visible d'une solution diluée contenant cet ion est donné ci-contre.</p>
        ${figUV({ f: SPEC.fescn, lmin: 400, lmax: 700, amax: 1.8, pasA: .4, pasL: 100, arc: true, titre: 'Spectre d\'absorption de [Fe(SCN)]2+ : maximum vers 450 nm, presque nul vers 650 nm' })}`,
      parties: [
        choix('Dans quel domaine de longueurs d\'onde la solution absorbe-t-elle surtout ?', [['b', 'de 400 à 550 nm (bleu, bleu-vert, vert)'], ['r', 'de 600 à 700 nm (orange, rouge)'], ['t', 'dans tout le visible, de la même façon']], 'b',
          '<p>L\'absorbance est grande de 400 à 550 nm (maximum vers 450 nm, dans le bleu) et presque nulle au-delà de 600 nm.</p>', { indices: { r: 'Regarde où la courbe est haute : vers 450 nm.', t: 'L\'absorbance passe de 1,6 à presque 0 : l\'absorption n\'est pas la même partout.' } }),
        choix('Quelle est la couleur de cette solution ?' + AP.indicesCouleur(), [['r', 'rouge'], ['b', 'bleue'], ['v', 'verte'], ['vi', 'violette']], 'r',
          '<p>Elle absorbe le bleu (et le bleu-vert) ; elle laisse passer l\'orange et le rouge : la solution apparaît <b>rouge</b>.</p>', { indices: { b: 'Elle <b>absorbe</b> le bleu : la couleur perçue est celle de la lumière qui n\'est pas absorbée.', v: 'Le vert est en partie absorbé ; ce qui passe surtout, ce sont l\'orange et le rouge.', vi: 'Le violet (vers 400 nm) est absorbé.' } }),
      ] },

    { id: '3', groupe: 'spectres', titre: 'Vert de bromocrésol', desc: 'Justifier la couleur d\'une solution à partir de son spectre',
      contexte: `<p>Le vert de bromocrésol est un indicateur coloré acido-basique ; ses solutions sont vertes lorsque leur pH est compris entre 3,8 et 5,4. Le spectre d'une solution de pH = 4,6 est donné ci-contre.</p>
        ${figUV({ f: SPEC.bromo, lmin: 400, lmax: 700, amax: 1.4, pasA: .4, pasL: 100, arc: true, titre: 'Spectre du vert de bromocrésol : maxima vers 440 nm et 620 nm, minimum vers 540 nm' })}`,
      parties: [
        choix('Quelles radiations la solution absorbe-t-elle ?', [['ok', 'le bleu (vers 440 nm) et l\'orange-rouge (vers 620 nm)'], ['v', 'le vert (vers 540 nm)'], ['r', 'seulement le rouge']], 'ok',
          '<p>Deux maxima : vers 440 nm (bleu) et vers 620 nm (orange-rouge). Vers 540 nm (vert), l\'absorbance est presque nulle.</p>', { indices: { v: 'Vers 540 nm, la courbe est au plus bas : le vert n\'est presque pas absorbé.', r: 'Il y a deux maxima : regarde aussi vers 440 nm.' } }),
        choix('Justifie la couleur de la solution :' + AP.indicesCouleur(), [['ok', 'elle absorbe le bleu et le rouge et laisse passer le vert : elle est verte'], ['j', 'elle absorbe le vert : elle est verte'], ['m', 'elle absorbe le vert : elle est magenta']], 'ok',
          '<p>La solution absorbe le bleu et le rouge, et laisse passer le vert : elle apparaît <b>verte</b>.</p>', { indices: { j: 'Une espèce n\'a pas la couleur qu\'elle absorbe.', m: 'Le vert n\'est presque pas absorbé (minimum vers 540 nm).' } }),
      ] },

    { id: '4', groupe: 'spectres', titre: 'Phrases à choisir : infrarouge', desc: 'Transmittance, nombre d\'onde, nature des liaisons',
      contexte: '<p>Dans chacune des phrases ci-dessous, choisis la bonne réponse.</p>',
      parties: [
        phrase('1. Dans un spectre infrarouge, on lit généralement en ordonnée…', 'l\'absorbance, et la longueur d\'onde en abscisse', 'la transmittance, et le nombre d\'ondes en abscisse', 'b', '<p>Spectre IR : transmittance T (en %) en ordonnée, nombre d\'onde σ (en cm<sup>−1</sup>) en abscisse.</p>', 'Absorbance et longueur d\'onde : c\'est le spectre UV-visible.'),
        phrase('2. Pour les spectres infrarouge :', '600 ppm ≤ σ ≤ 4 000 ppm', '600 cm<sup>−1</sup> ≤ σ ≤ 4 000 cm<sup>−1</sup>', 'b', demo(['600 cm<sup>−1</sup> ≤ σ ≤ 4 000 cm<sup>−1</sup>', '> en longueur d\'onde (λ = 1 / σ) :', `${fr('1', '4 000')} cm ≤ λ ≤ ${fr('1', '600')} cm`, '> borne inférieure :', `${fr('1', '4 000')} cm = 2,5 × 10<sup>−4</sup> cm`, '= 2,5 × 10<sup>−6</sup> m', '> borne supérieure :', `${fr('1', '600')} cm ≈ 1,7 × 10<sup>−3</sup> cm`, '≈ 1,7 × 10<sup>−5</sup> m']), 'Le ppm sert en RMN ; le nombre d\'onde s\'exprime en cm<sup>−1</sup>.'),
        phrase('3. Un spectre infrarouge est un spectre…', 'd\'absorption', 'd\'émission', 'a', '<p>On mesure la lumière transmise par l\'échantillon : ce qu\'il n\'a pas absorbé. C\'est un spectre d\'absorption.</p>', 'L\'échantillon est éclairé : il absorbe certaines radiations infrarouges.'),
        phrase('4. Un spectre infrarouge renseigne sur…', 'la nature des liaisons présentes', 'la couleur du composé étudié', 'a', '<p>Chaque type de liaison absorbe dans un domaine de nombres d\'onde : le spectre IR renseigne sur la nature des liaisons (groupes caractéristiques).</p>', 'La couleur se lit sur un spectre visible, pas infrarouge.'),
      ] },

    { id: '5', groupe: 'spectres', titre: 'Spectre de l\'hexan-2-ol', desc: 'Identifier les bandes d\'absorption (a) et (b)',
      contexte: `<p>Le spectre de l'hexan-2-ol est représenté ci-dessous. Identifie les bandes d'absorption notées (a) et (b).</p>
        ${figIR([{ bandes: IR.hexanol }], { smin: 450, etiq: etiqIR([[3350, '(a)'], [2930, '(b)', 26], [1460, '(c)'], [1110, '(d)']]), titre: 'Spectre infrarouge de l\'hexan-2-ol' })}`,
      parties: [
        choix('La bande (a), large et forte vers 3 350 cm<sup>−1</sup>, est due à la liaison :', [['oh', 'O–H d\'un alcool, en phase condensée (liaisons hydrogène)'], ['ohg', 'O–H libre (phase gazeuse)'], ['co', 'C=O'], ['ch', 'C–H']], 'oh',
          '<p>Bande large et forte vers 3 200 – 3 400 cm<sup>−1</sup> : liaison O–H du groupe hydroxyle, élargie par les liaisons hydrogène (phase condensée).</p>', { indices: { ohg: 'O–H libre : bande <b>fine</b> vers 3 600 cm<sup>−1</sup>. Celle-ci est large.', co: 'C=O : bande fine et forte vers 1 700 cm<sup>−1</sup>.', ch: 'C–H : vers 2 900 – 3 100 cm<sup>−1</sup>, ce sont les bandes (b).' } }),
        choix('Les bandes (b), multiples vers 2 900 – 2 950 cm<sup>−1</sup>, sont dues à la liaison :', [['ch', 'C–H'], ['oh', 'O–H'], ['cc', 'C=C'], ['co', 'C=O']], 'ch',
          '<p>Bandes multiples, moyennes à fortes, entre 2 900 et 3 100 cm<sup>−1</sup> : liaisons C–H (présentes dans presque toutes les molécules organiques).</p>', { indices: { oh: 'O–H : c\'est la bande (a), large, vers 3 350 cm<sup>−1</sup>.', cc: 'C=C : bande fine et moyenne vers 1 650 cm<sup>−1</sup>.', co: 'C=O : vers 1 700 cm<sup>−1</sup>.' } }),
        choix('Et les bandes (c) et (d), en dessous de 1 500 cm<sup>−1</sup> ?', [['emp', 'Elles font partie de l\'empreinte de la molécule : on ne les interprète pas.'], ['co', 'Ce sont des liaisons C=O.'], ['oh', 'Ce sont des liaisons O–H.']], 'emp',
          '<p>En dessous de 1 500 cm<sup>−1</sup> : empreinte de la molécule, nombreuses bandes dont l\'interprétation est complexe.</p>', { indices: { co: 'C=O absorbe vers 1 700 cm<sup>−1</sup>, au-dessus de 1 500 cm<sup>−1</sup>.', oh: 'O–H absorbe au-dessus de 3 000 cm<sup>−1</sup>.' } }),
      ] },

    { id: '6', groupe: 'spectres', titre: 'Propan-1-ol : solution ou gaz', desc: 'Forme de la bande O–H, liaisons hydrogène',
      contexte: `<p>Le spectre infrarouge du propan-1-ol en solution est représenté ci-dessous.</p>
        ${figIR([{ bandes: IR.propanolL }], { smin: 1500, fraction: true, titre: 'Spectre infrarouge du propan-1-ol en solution' })}`,
      parties: [
        choix('a. Caractérise la forme de la bande aux alentours de 3 350 cm<sup>−1</sup> :', [['ok', 'large et intense'], ['fi', 'fine et intense'], ['lp', 'large et peu intense'], ['fp', 'fine et peu intense']], 'ok',
          '<p>Bande <b>large</b> (de 3 600 à 3 100 cm<sup>−1</sup> environ) et <b>intense</b> (la transmittance descend vers 0,05).</p>', { indices: { fi: 'Elle s\'étend sur plusieurs centaines de cm<sup>−1</sup> : elle est large.', lp: 'La transmittance descend presque à 0 : elle est intense.', fp: 'Regarde sa largeur et sa profondeur.' } }),
        choix('Quelle liaison au sein du propan-1-ol est responsable de cette bande d\'absorption ?', [['oh', 'O–H (groupe hydroxyle, liée par liaisons hydrogène)'], ['ch', 'C–H'], ['co', 'C–O']], 'oh',
          '<p>La liaison O–H du groupe hydroxyle ; la bande est large à cause des liaisons hydrogène entre molécules (phase condensée).</p>', { indices: { ch: 'C–H : bandes vers 2 950 cm<sup>−1</sup>, plus fines.', co: 'C–O absorbe dans l\'empreinte (vers 1 050 cm<sup>−1</sup>).' } }),
        choix(`b. Le spectre du propan-1-ol en phase gazeuse est représenté ci-dessous. Quelle différence majeure observes-tu avec le spectre précédent, pour les nombres d'onde supérieurs à 1 500 cm<sup>−1</sup> ?
          ${figIR([{ bandes: IR.propanolG }], { smin: 1500, fraction: true, titre: 'Spectre infrarouge du propan-1-ol en phase gazeuse' })}`,
          [['ok', 'La bande large vers 3 350 cm<sup>−1</sup> est remplacée par une bande fine et peu intense vers 3 650 cm<sup>−1</sup>.'], ['ch', 'Les bandes C–H ont disparu.'], ['co', 'Une bande C=O est apparue vers 1 700 cm<sup>−1</sup>.']], 'ok',
          '<p>En phase gazeuse, la bande O–H est <b>fine</b> et <b>peu intense</b>, vers 3 650 cm<sup>−1</sup> ; les bandes C–H restent vers 2 950 cm<sup>−1</sup>.</p>', { indices: { ch: 'Les bandes C–H sont toujours là, vers 2 950 cm<sup>−1</sup>.', co: 'Pas de bande vers 1 700 cm<sup>−1</sup> : il n\'y a pas de C=O dans le propan-1-ol.' } }),
        choix('Comment l\'interpréter ?', [['ok', 'En phase gazeuse, les molécules sont éloignées : plus de liaisons hydrogène, la liaison O–H est « libre ».'], ['c', 'En phase gazeuse, la liaison O–H est cassée.'], ['t', 'En phase gazeuse, il y a davantage de liaisons hydrogène.']], 'ok',
          '<p>En phase gazeuse, les molécules sont trop éloignées pour former des liaisons hydrogène : la bande O–H libre est fine, vers 3 650 cm<sup>−1</sup>. En phase condensée, les liaisons hydrogène l\'élargissent et la déplacent vers 3 200 – 3 400 cm<sup>−1</sup>.</p>', { indices: { c: 'La liaison O–H est toujours là : la bande vers 3 650 cm<sup>−1</sup> lui est due.', t: 'C\'est l\'inverse : les liaisons hydrogène se forment entre molécules proches (phase condensée).' } }),
      ] },

    { id: '7', groupe: 'spectres', titre: 'Identifier l\'espèce E', desc: 'Éliminer des formules à l\'aide des bandes O–H, C=O et C–H d\'aldéhyde',
      contexte: `<p>Le spectre infrarouge d'une espèce chimique E est donné ci-dessous.</p>
        ${figIR([{ bandes: IR.butanal }], { smin: 1500, titre: 'Spectre infrarouge de l\'espèce E' })}
        <p>Parmi les trois propositions, identifie, en justifiant, la formule semi-développée de E :</p>
        <p>ⓐ CH<sub>3</sub>–CH<sub>2</sub>–CH<sub>2</sub>–OH ; ⓑ CH<sub>3</sub>–CH<sub>2</sub>–CO–CH<sub>3</sub> ; ⓒ CH<sub>3</sub>–CH<sub>2</sub>–CH<sub>2</sub>–CHO</p>`,
      parties: [
        choix('Le spectre présente-t-il une bande de la liaison O–H ?', [['non', 'Non : ni bande large vers 3 200 – 3 400 cm<sup>−1</sup>, ni bande fine vers 3 600 cm<sup>−1</sup>. On élimine ⓐ.'], ['oui', 'Oui : la proposition ⓐ convient.']], 'non',
          '<p>Aucune bande au-dessus de 3 100 cm<sup>−1</sup> : pas de liaison O–H, la proposition ⓐ (un alcool) est éliminée.</p>', { indices: { oui: 'Regarde au-dessus de 3 100 cm<sup>−1</sup> : la transmittance reste proche de 100 %.' } }),
        choix('La bande forte et fine vers 1 730 cm<sup>−1</sup> est due à :', [['co', 'la liaison C=O (groupe carbonyle) : compatible avec ⓑ et ⓒ'], ['cc', 'la liaison C=C'], ['oh', 'la liaison O–H']], 'co',
          '<p>Bande forte et fine vers 1 700 – 1 750 cm<sup>−1</sup> : C=O du groupe carbonyle, présent dans ⓑ (cétone) et ⓒ (aldéhyde).</p>', { indices: { cc: 'C=C : bande moyenne vers 1 650 cm<sup>−1</sup>. Celle-ci est forte.', oh: 'O–H absorbe au-dessus de 3 200 cm<sup>−1</sup>.' } }),
        choix('Les bandes multiples entre 2 700 et 3 000 cm<sup>−1</sup> (dont une vers 2 720 cm<sup>−1</sup>) permettent de conclure : E est…', [['c', 'ⓒ, le butanal : bandes C–H d\'aldéhyde (C(=O)–H) vers 2 700 – 2 850 cm<sup>−1</sup>'], ['b', 'ⓑ, la butanone'], ['a', 'ⓐ, le propan-1-ol']], 'c',
          '<p>Les C–H « ordinaires » absorbent vers 2 900 – 3 100 cm<sup>−1</sup> ; les bandes vers 2 720 et 2 820 cm<sup>−1</sup> sont celles de la liaison C–H d\'un aldéhyde (C(=O)–H). E est le <b>butanal</b>, CH<sub>3</sub>–CH<sub>2</sub>–CH<sub>2</sub>–CHO.</p>', { indices: { b: 'Une cétone n\'a pas de C–H sur le carbone du groupe carbonyle : rien vers 2 720 cm<sup>−1</sup>.', a: 'Pas de bande O–H : l\'alcool est éliminé.' } }),
      ] },

    { id: '8', groupe: 'spectres', titre: 'Le géraniol', desc: 'Associer deux bandes aux groupes caractéristiques',
      contexte: `<p>L'un des composants de l'huile essentielle d'ylang-ylang est le géraniol, dont la formule semi-développée est :</p>
        <p style="text-align:center">(CH<sub>3</sub>)<sub>2</sub>C=CH–CH<sub>2</sub>–CH<sub>2</sub>–C(CH<sub>3</sub>)=CH–CH<sub>2</sub>–OH</p>
        <p>Son spectre infrarouge est donné ci-dessous.</p>
        ${figIR([{ bandes: IR.geraniol }], { smin: 1500, titre: 'Spectre infrarouge du géraniol' })}`,
      parties: [
        { type: 'grille', q: 'Identifie deux bandes associées aux deux groupes caractéristiques du géraniol : associe chaque bande à sa liaison.', options: [o('oh', 'O–H'), o('cc', 'C=C'), o('ch', 'C–H'), o('co', 'C=O')],
          lignes: [{ id: 'l1', label: 'bande large et forte vers 3 300 cm<sup>−1</sup>', bonne: 'oh', indices: { ch: 'C–H : vers 2 900 cm<sup>−1</sup>, plus fines.', co: 'Pas de C=O dans le géraniol.', cc: 'C=C : vers 1 650 cm<sup>−1</sup>.' } },
            { id: 'l2', label: 'bande fine et moyenne vers 1 670 cm<sup>−1</sup>', bonne: 'cc', indices: { co: 'Le géraniol n\'a pas de C=O ; et une bande C=O serait forte.', oh: 'O–H absorbe au-dessus de 3 200 cm<sup>−1</sup>.', ch: 'C–H absorbe vers 2 900 – 3 100 cm<sup>−1</sup>.' } }],
          correction: '<p>Bande large et forte vers 3 300 cm<sup>−1</sup> : liaison <b>O–H</b> du groupe hydroxyle (alcool, liaisons hydrogène). Bande fine et moyenne vers 1 670 cm<sup>−1</sup> : liaison <b>C=C</b>. La bande forte un peu en dessous de 3 000 cm<sup>−1</sup> est due aux liaisons C–H.</p>' },
      ] },

    { id: '9', groupe: 'spectres', titre: 'Concentration d\'une solution de BBT', desc: 'Lecture d\'une absorbance, loi de Beer-Lambert',
      contexte: `<p>Le spectre d'absorption ci-dessous est celui d'une solution de bleu de bromothymol (BBT) à pH = 12, obtenue dans des conditions telles que k<sub>600</sub> = 2,5 × 10<sup>4</sup> ${LMOL}.</p>
        ${figUV({ f: SPEC.bbt, lmin: 400, lmax: 800, amax: .3, pasA: .05, pasL: 50, titre: 'Spectre du BBT à pH 12 : maximum 0,28 vers 590 nm' })}`,
      parties: [
        nombre('Lis l\'absorbance de la solution à 600 nm.', 'A<sub>600</sub> =', .25, '', '<p>À 600 nm, on lit A<sub>600</sub> ≈ 0,25 (un peu après le maximum, 0,28).</p>', { tol: .015, rel: undefined, calc: false, diag: v => (Math.abs(v - .28) < .01 ? 'C\'est le maximum : lis à 600 nm, un peu à droite du maximum.' : 'Monte verticalement depuis 600 nm jusqu\'à la courbe, puis lis horizontalement sur l\'axe A.') }),
        scient('Calcule la concentration c de la solution de BBT.', 'c =', V9.c, MOLL,
          demo(['A<sub>600</sub> = k<sub>600</sub> × c', `⟺ c = ${fr('A<sub>600</sub>', 'k<sub>600</sub>')}`, `= ${fr('0,25', '2,5 × 10<sup>4</sup>')}`, `= ${c_('1,0 × 10<sup>−5</sup> ' + MOLL)}`]),
          { rel: .05, diag: v => (proche(v, .25 * 2.5e4, .05) ? 'A = k × c ⟺ c = A / k : on divise.' : 'c = A<sub>600</sub> / k<sub>600</sub>.') }),
      ] },

    { id: '10', groupe: 'spectres', titre: 'Spectre de la propanone', desc: 'Type de spectre, domaine d\'absorption, espèce colorée ou non',
      contexte: `<p>On considère le spectre ci-dessous, associé à la propanone CH<sub>3</sub>–CO–CH<sub>3</sub>.</p>
        ${figUV({ f: SPEC.propanone, lmin: 200, lmax: 800, amax: 2.2, pasA: 1, pasL: 200, titre: 'Spectre de la propanone : maximum 2,0 vers 270 nm' })}`,
      parties: [
        choix('1. De quel type de spectre s\'agit-il ?', [['uv', 'un spectre d\'absorption UV-visible'], ['ir', 'un spectre infrarouge'], ['em', 'un spectre d\'émission']], 'uv',
          '<p>Absorbance en fonction de la longueur d\'onde (200 à 800 nm) : spectre d\'absorption UV-visible.</p>', { indices: { ir: 'Un spectre IR donne la transmittance en fonction du nombre d\'onde.', em: 'L\'ordonnée est une absorbance : spectre d\'absorption.' } }),
        choix('2. Dans quel domaine de longueurs d\'onde la propanone absorbe-t-elle ?', [['uv', 'dans l\'ultraviolet (λ < 400 nm)'], ['vis', 'dans le visible'], ['ir', 'dans l\'infrarouge']], 'uv',
          '<p>Elle absorbe vers 270 nm, en dessous de 400 nm : dans l\'ultraviolet.</p>', { indices: { vis: 'Le visible va de 400 à 800 nm : la courbe y est à 0.', ir: 'L\'infrarouge commence au-delà de 800 nm.' } }),
        choix('3. La propanone est-elle une espèce colorée ?', [['non', 'Non : elle n\'absorbe pas dans le visible, elle est incolore.'], ['oui', 'Oui : elle absorbe fortement (A = 2,0).']], 'non',
          '<p>Entre 400 et 800 nm, l\'absorbance est nulle : la propanone n\'absorbe pas dans le visible, elle est <b>incolore</b>.</p>', { indices: { oui: 'Elle absorbe fortement, mais dans l\'UV, invisible pour l\'œil.' } }),
      ] },

    /* ===================== Conductivité et dosages par étalonnage ===================== */
    { id: '11', groupe: 'dosages', titre: 'Mots manquants et QCM : conductivité', desc: 'Conductivité, droite d\'étalonnage, Kohlrausch',
      contexte: '<p><b>1. Mots manquants.</b> Complète avec un ou plusieurs mots. <b>2. QCM.</b> Choisis la réponse exacte.</p>',
      parties: [
        choix('1.a. En immergeant une cellule conductimétrique dans une solution ionique, on mesure la ……… de la solution, en siemens par mètre.', [['c', 'conductivité'], ['a', 'absorbance'], ['r', 'résistance']], 'c', '<p>La <b>conductivité</b> σ, en S·m<sup>−1</sup>.</p>', { indices: { a: 'L\'absorbance se mesure au spectrophotomètre, sans unité.', r: 'Une résistance s\'exprime en ohms.' } }),
        choix('1.b. La conductivité d\'une solution représente sa capacité à ………', [['c', 'conduire le courant électrique'], ['a', 'absorber la lumière'], ['d', 'dissoudre un solide']], 'c', '<p>À <b>conduire le courant électrique</b>.</p>', { indices: { a: 'C\'est l\'absorbance.', d: 'C\'est la solubilité.' } }),
        choix('1.c. Une solution est d\'autant plus conductrice que sa conductivité est ………', [['e', 'élevée'], ['f', 'faible']], 'e', '<p>Plus la conductivité est <b>élevée</b>, plus la solution conduit le courant.</p>', { indices: { f: 'La conductivité mesure la capacité à conduire : plus elle est grande, mieux la solution conduit.' } }),
        choix('1.d. La courbe représentant la conductivité d\'une solution ionique en fonction de sa concentration en soluté apporté est appelée droite ………', [['e', 'd\'étalonnage'], ['l', 'de Beer-Lambert'], ['t', 'de titrage']], 'e', '<p>Droite <b>d\'étalonnage</b>.</p>', { indices: { l: 'Beer-Lambert relie l\'absorbance à la concentration.', t: 'Un titrage utilise une réaction chimique ; ici, il n\'y en a pas.' } }),
        choix('1.e. En spectrophotométrie, la relation utilisée pour déterminer la concentration molaire c à partir d\'une mesure d\'absorbance est la loi de ………', [['b', 'Beer-Lambert'], ['k', 'Kohlrausch'], ['w', 'Wien']], 'b', '<p>Loi de <b>Beer-Lambert</b> : A = k × c.</p>', { indices: { k: 'Kohlrausch relie la conductivité aux concentrations des ions.', w: 'Wien concerne le rayonnement des corps chauds.' } }),
        choix('2.a. Dans une solution ionique, le passage du courant électrique est dû à un déplacement :', [['m', 'de molécules d\'eau'], ['i', 'd\'ions'], ['e', 'd\'électrons']], 'i', '<p>Dans une solution, ce sont les <b>ions</b> qui se déplacent.</p>', { melanger: false, indices: { m: 'Les molécules d\'eau ne sont pas chargées.', e: 'Les électrons se déplacent dans les métaux, pas dans les solutions.' } }),
        choix('2.b. La conductivité d\'une solution est une grandeur représentant la capacité d\'une solution à :', [['s', 's\'opposer au courant électrique'], ['c', 'conduire le courant électrique'], ['p', 'produire du courant électrique']], 'c', '<p>À <b>conduire</b> le courant électrique.</p>', { melanger: false, indices: { s: 'C\'est la résistance qui traduit l\'opposition au courant.', p: 'Une solution ne produit pas de courant (ce serait une pile).' } }),
        choix('2.c. L\'unité de la conductivité est :', [['sm', 'S·m'], ['smol', 'S·mol<sup>−1</sup>'], ['sm1', 'S·m<sup>−1</sup>']], 'sm1', '<p>σ en <b>S·m<sup>−1</sup></b> (siemens par mètre).</p>', { melanger: false, indices: { sm: 'Siemens <b>par</b> mètre.', smol: 'Ce n\'est pas une grandeur molaire.' } }),
        choix('2.d. Pour calculer la conductivité d\'une solution à partir des conductivités molaires ioniques exprimées en S·m<sup>2</sup>·mol<sup>−1</sup>, la concentration c en soluté apporté doit être exprimée en :', [['m3', MOLM3], ['l', MOLL], ['g', GL]], 'm3', `<p>En <b>${MOLM3}</b> : S·m<sup>2</sup>·mol<sup>−1</sup> × mol·m<sup>−3</sup> = S·m<sup>−1</sup>.</p>`, { melanger: false, indices: { l: 'Vérifie les unités : S·m<sup>2</sup>·mol<sup>−1</sup> × mol·L<sup>−1</sup> ne donne pas S·m<sup>−1</sup>.', g: 'Une concentration massique ne convient pas : λ est une grandeur <b>molaire</b>.' } }),
        choix('2.e. Le tracé de la droite d\'étalonnage, en conductimétrie, s\'obtient en mesurant la conductivité :', [['ok', 'd\'une même solution ionique à des concentrations différentes'], ['d', 'de différentes solutions ioniques ayant la même concentration en soluté apporté'], ['t', 'd\'une même solution ionique à des températures différentes']], 'ok',
          '<p>Les solutions étalons contiennent <b>le même soluté</b>, à des <b>concentrations différentes</b> (et à la même température).</p>', { melanger: false, indices: { d: 'La droite d\'étalonnage est propre à un soluté : on fait varier sa concentration.', t: 'La température doit rester la même pour toutes les mesures.' } }),
        choix('2.f. La concentration d\'un échantillon d\'acide chlorhydrique est c = 2,6 × 10<sup>−3</sup> ' + MOLL + '. La somme des conductivités molaires ioniques des ions chlorure et oxonium vaut 4,3 × 10<sup>−2</sup> ' + LAMBDA + '. La conductivité σ de cette solution est égale à :', [['a', '1,1 × 10<sup>−1</sup> ' + SM], ['b', '1,7 ' + SM], ['c', '6,0 × 10<sup>−2</sup> ' + SM]], 'a',
          demo(['σ = λ<sub>H₃O⁺</sub> [H<sub>3</sub>O<sup>+</sup>] + λ<sub>Cl⁻</sub> [Cl<sup>−</sup>]', '= (λ<sub>H₃O⁺</sub> + λ<sub>Cl⁻</sub>) × c', '> c = 2,6 × 10<sup>−3</sup> mol·L<sup>−1</sup> = 2,6 mol·m<sup>−3</sup>', '= 4,3 × 10<sup>−2</sup> × 2,6', `≈ ${c_('1,1 × 10<sup>−1</sup> ' + SM)}`]),
          { melanger: false, indices: { b: 'Tu as sans doute mal converti c : 2,6 × 10<sup>−3</sup> mol·L<sup>−1</sup> = 2,6 mol·m<sup>−3</sup>.', c: 'σ = (λ<sub>H₃O⁺</sub> + λ<sub>Cl⁻</sub>) × c avec c en mol·m<sup>−3</sup>.' }, colonne: false }),
      ] },

    { id: '12', groupe: 'dosages', titre: 'Dosage d\'une solution de diiode', desc: 'Couleur, équation de la droite d\'étalonnage, concentration',
      contexte: `<p>Le diiode I<sub>2</sub>(aq) est une espèce chimique peu soluble dans l'eau. On procède au dosage par étalonnage d'une solution de diiode par spectrophotométrie.</p>
        ${tableau([['Concentration c (' + UMOLL + ')', '50', '250', '750', '1 000'], ['Absorbance A', '0,041', '0,220', '0,703', '0,872']])}`,
      parties: [
        choix(`1. Les mesures ont été obtenues à λ = 470 nm, longueur d'onde pour laquelle la molécule de diiode présente une absorbance maximale. Déduis-en la couleur de la solution de diiode.
          <div class="ap-cercle-zone">${fig(W => svgCercle(Math.min(W, 300)))}</div>${AP.indicesCouleur()}`, [['j', 'jaune'], ['b', 'bleue'], ['o', 'orange'], ['vi', 'violette']], 'j',
          '<p>470 nm : le diiode absorbe le bleu. Sa couleur est la complémentaire, diamétralement opposée sur le cercle chromatique : <b>jaune</b> (vert + rouge). Plus concentrée, la solution devient marron.</p>', { indices: { b: 'Elle <b>absorbe</b> le bleu : elle a la couleur complémentaire.', o: 'Le complémentaire du bleu est juste en face sur le cercle.', vi: 'Le violet est voisin du bleu : il est absorbé lui aussi.' } }),
        scient('2. À l\'aide de la calculatrice (régression linéaire, droite passant par l\'origine), détermine le coefficient directeur k de la droite A = k × c (c en ' + UMOLL + ').', 'k =', 8.95e-4, 'L·µmol<sup>−1</sup>',
          demo(['> les points sont alignés avec l\'origine : A = k × c', '> régression linéaire (droite par l\'origine) :', 'k ≈ 8,95 × 10<sup>−4</sup> L·µmol<sup>−1</sup>', '> vérification avec un point : 0,703 / 750 = 9,4 × 10<sup>−4</sup>', `A = ${c_('8,95 × 10<sup>−4</sup> × c')} (c en µmol·L<sup>−1</sup>)`]),
          { cs: 3, rel: .05, diag: v => (proche(v, 1 / 8.95e-4, .1) ? 'k = A / c, pas c / A.' : 'k ≈ A / c pour chaque point, ou régression linéaire.') }),
        nombre('3. La solution de diiode analysée présente une absorbance A = 0,514. Détermine sa concentration en quantité de matière.', 'c =', V12.cx, UMOLL,
          demo(['A = k × c', `⟺ c = ${fr('A', 'k')}`, `= ${fr('0,514', '8,95 × 10<sup>−4</sup>')}`, `≈ ${c_('574 ' + UMOLL)}`]),
          { cs: 3, diag: v => (proche(v, .514 * 8.95e-4, .1) ? 'c = A / k : on divise.' : 'c = A / k avec k = 8,95 × 10<sup>−4</sup> L·µmol<sup>−1</sup>.') }),
      ] },

    { id: '13', groupe: 'dosages', titre: 'Conductivité d\'une solution de sulfate de sodium', desc: 'Loi de Kohlrausch, conversion en mol·m<sup>−3</sup>',
      contexte: `<p>Une solution est obtenue par dissolution dans un litre d'eau de 2,4 mmol de sulfate de sodium selon la réaction d'équation :</p>
        <p style="text-align:center">Na<sub>2</sub>SO<sub>4</sub>(s) → 2 Na<sup>+</sup>(aq) + SO<sub>4</sub><sup>2−</sup>(aq)</p>
        <p>Les concentrations molaires effectives des ions présents sont : [Na<sup>+</sup>] = 4,8 × 10<sup>−3</sup> ${MOLL} ; [SO<sub>4</sub><sup>2−</sup>] = 2,4 × 10<sup>−3</sup> ${MOLL}.</p>
        <p><b>Données :</b> λ<sub>Na⁺</sub> = 5,01 × 10<sup>−3</sup> ${LAMBDA} ; λ<sub>SO₄²⁻</sub> = 16,0 × 10<sup>−3</sup> ${LAMBDA}.</p>`,
      parties: [
        nombre('Convertis [Na<sup>+</sup>] en ' + MOLM3 + '.', '[Na<sup>+</sup>] =', 4.8, MOLM3, demo(['1 mol·L<sup>−1</sup> = 10<sup>3</sup> mol·m<sup>−3</sup>', '[Na<sup>+</sup>] = 4,8 × 10<sup>−3</sup> × 10<sup>3</sup>', `= ${c_('4,8 ' + MOLM3)}`]),
          { calc: false, diag: v => (proche(v, 4.8e-6, .05) ? '1 m<sup>3</sup> = 1 000 L : il y a 1 000 fois plus de moles dans un m<sup>3</sup> que dans un litre.' : '1 mol·L<sup>−1</sup> = 10<sup>3</sup> mol·m<sup>−3</sup>.') }),
        nombre('Convertis [SO<sub>4</sub><sup>2−</sup>] en ' + MOLM3 + '.', '[SO<sub>4</sub><sup>2−</sup>] =', 2.4, MOLM3, demo(['[SO<sub>4</sub><sup>2−</sup>] = 2,4 × 10<sup>−3</sup> × 10<sup>3</sup>', `= ${c_('2,4 ' + MOLM3)}`]), { calc: false }),
        scient('Calcule la conductivité σ de cette solution.', 'σ =', V13.s, SM,
          demo(['σ = λ<sub>Na⁺</sub> [Na<sup>+</sup>]', '+ λ<sub>SO₄²⁻</sub> [SO<sub>4</sub><sup>2−</sup>]', '= 5,01 × 10<sup>−3</sup> × 4,8', '+ 16,0 × 10<sup>−3</sup> × 2,4', `≈ ${c_('6,2 × 10<sup>−2</sup> ' + SM)}`]),
          { diag: v => (proche(v, V13.s * 1e-3, .05) ? 'Les concentrations doivent être en mol·m<sup>−3</sup> (4,8 et 2,4).' : proche(v, 5.01e-3 * 2.4 + 16.0e-3 * 2.4, .03) ? '[Na<sup>+</sup>] = 2c = 4,8 mol·m<sup>−3</sup> : il y a deux ions sodium par Na<sub>2</sub>SO<sub>4</sub>.' : 'σ = λ<sub>Na⁺</sub> [Na<sup>+</sup>] + λ<sub>SO₄²⁻</sub> [SO<sub>4</sub><sup>2−</sup>], concentrations en mol·m<sup>−3</sup>.') }),
      ] },

    { id: '14', groupe: 'dosages', titre: 'Iodure de potassium et chlorure de cuivre', desc: 'Dissolution, concentrations des ions, conductivités',
      contexte: `<p>On considère deux solutions aqueuses : une solution d'iodure de potassium KI ; une solution de chlorure de cuivre CuCl<sub>2</sub>. Ces deux solutions ont la même concentration molaire en soluté apporté : c = 2,00 × 10<sup>−3</sup> ${MOLL}.</p>
        <p><b>Conductivités molaires ioniques</b> (en ${MSL}) : λ<sub>K⁺</sub> = 7,35 ; λ<sub>I⁻</sub> = 7,70 ; λ<sub>Cu²⁺</sub> = 10,7 ; λ<sub>Cl⁻</sub> = 7,63.</p>`,
      parties: [
        choix('a. Équation de dissolution du chlorure de cuivre dans l\'eau :', [['ok', 'CuCl<sub>2</sub>(s) → Cu<sup>2+</sup>(aq) + 2 Cl<sup>−</sup>(aq)'], ['a', 'CuCl<sub>2</sub>(s) → Cu<sup>+</sup>(aq) + Cl<sub>2</sub><sup>−</sup>(aq)'], ['b', 'CuCl<sub>2</sub>(s) → Cu<sup>2+</sup>(aq) + Cl<sup>−</sup>(aq)']], 'ok',
          '<p>KI(s) → K<sup>+</sup>(aq) + I<sup>−</sup>(aq) ; CuCl<sub>2</sub>(s) → Cu<sup>2+</sup>(aq) + 2 Cl<sup>−</sup>(aq) (conservation des éléments et de la charge).</p>', { indices: { a: 'L\'ion chlorure est Cl<sup>−</sup> ; l\'ion cuivre(II) est Cu<sup>2+</sup>.', b: 'Vérifie la conservation de l\'élément chlore et de la charge : il faut 2 Cl<sup>−</sup>.' } }),
        scient('b. Calcule la concentration [Cl<sup>−</sup>] dans la solution de chlorure de cuivre.', '[Cl<sup>−</sup>] =', 4.00e-3, MOLL,
          demo(['> d\'après l\'équation, 1 CuCl<sub>2</sub> donne 2 Cl<sup>−</sup> :', '[Cl<sup>−</sup>] = 2c', '= 2 × 2,00 × 10<sup>−3</sup>', `= ${c_('4,00 × 10<sup>−3</sup> ' + MOLL)}`, '> et [K<sup>+</sup>] = [I<sup>−</sup>] = [Cu<sup>2+</sup>] = c = 2,00 × 10<sup>−3</sup> mol·L<sup>−1</sup>']),
          { cs: 3, calc: false, diag: v => (proche(v, 2.00e-3, .01) ? 'Un CuCl<sub>2</sub> libère deux ions Cl<sup>−</sup>.' : '[Cl<sup>−</sup>] = 2c.') }),
        nombre('c. Calcule la conductivité σ<sub>KI</sub> de la solution d\'iodure de potassium, en ' + MSM + '.', 'σ<sub>KI</sub> =', V14.ki, MSM,
          demo(['σ<sub>KI</sub> = λ<sub>K⁺</sub> [K<sup>+</sup>] + λ<sub>I⁻</sub> [I<sup>−</sup>]', '= (λ<sub>K⁺</sub> + λ<sub>I⁻</sub>) × c', '> λ en mS·m<sup>2</sup>·mol<sup>−1</sup>, c = 2,00 mol·m<sup>−3</sup> :', '= (7,35 + 7,70) × 2,00', `≈ ${c_('30,1 ' + MSM)}`, '> soit 3,01 × 10<sup>−2</sup> S·m<sup>−1</sup>']),
          { rel: .01, cs: 3, diag: v => (proche(v, V14.ki * 1e-3, .03) ? 'c = 2,00 × 10<sup>−3</sup> mol·L<sup>−1</sup> = 2,00 mol·m<sup>−3</sup>.' : '(λ<sub>K⁺</sub> + λ<sub>I⁻</sub>) × c, avec c en mol·m<sup>−3</sup>.') }),
        nombre('Calcule la conductivité σ<sub>CuCl₂</sub> de la solution de chlorure de cuivre, en ' + MSM + '.', 'σ<sub>CuCl₂</sub> =', V14.cu, MSM,
          demo(['σ<sub>CuCl₂</sub> = λ<sub>Cu²⁺</sub> [Cu<sup>2+</sup>] + λ<sub>Cl⁻</sub> [Cl<sup>−</sup>]', '= (λ<sub>Cu²⁺</sub> + 2 λ<sub>Cl⁻</sub>) × c', '= (10,7 + 2 × 7,63) × 2,00', `≈ ${c_('51,9 ' + MSM)}`]),
          { rel: .01, cs: 3, diag: v => (proche(v, (10.7 + 7.63) * 2, .02) ? '[Cl<sup>−</sup>] = 2c : le terme des ions chlorure compte deux fois.' : '(λ<sub>Cu²⁺</sub> + 2 λ<sub>Cl⁻</sub>) × c, avec c = 2,00 mol·m<sup>−3</sup>.') }),
      ] },

    { id: '15', groupe: 'dosages', titre: 'Solution de chlorure de magnésium', desc: 'Concentration en soluté apporté à partir de la conductivité',
      contexte: `<p>La conductivité d'une solution S obtenue par dissolution de chlorure de magnésium en poudre MgCl<sub>2</sub> dans l'eau vaut σ<sub>S</sub> = 12,9 × 10<sup>−3</sup> ${SM}.</p>
        <p><b>Données :</b> λ<sub>Mg²⁺</sub> = 10,6 × 10<sup>−3</sup> ${LAMBDA} ; λ<sub>Cl⁻</sub> = 7,6 × 10<sup>−3</sup> ${LAMBDA}.</p>`,
      parties: [
        choix('1. Équation de dissolution du chlorure de magnésium dans l\'eau :', [['ok', 'MgCl<sub>2</sub>(s) → Mg<sup>2+</sup>(aq) + 2 Cl<sup>−</sup>(aq)'], ['a', 'MgCl<sub>2</sub>(s) → Mg<sup>2+</sup>(aq) + Cl<sub>2</sub>(aq)'], ['b', 'MgCl<sub>2</sub>(s) → Mg<sup>+</sup>(aq) + Cl<sup>−</sup>(aq)']], 'ok',
          '<p>MgCl<sub>2</sub>(s) → Mg<sup>2+</sup>(aq) + 2 Cl<sup>−</sup>(aq) : [Mg<sup>2+</sup>] = C et [Cl<sup>−</sup>] = 2C.</p>', { indices: { a: 'Le chlore passe en solution sous forme d\'ions chlorure Cl<sup>−</sup>.', b: 'Le magnésium forme l\'ion Mg<sup>2+</sup> ; vérifie la conservation de la charge.' } }),
        nombre('2. Calcule la concentration C en soluté apporté de la solution S, en ' + MOLM3 + '.', 'C =', V15.c, MOLM3,
          demo(['σ<sub>S</sub> = λ<sub>Mg²⁺</sub> [Mg<sup>2+</sup>] + λ<sub>Cl⁻</sub> [Cl<sup>−</sup>]', '= (λ<sub>Mg²⁺</sub> + 2 λ<sub>Cl⁻</sub>) × C', `⟺ C = ${fr('σ<sub>S</sub>', 'λ<sub>Mg²⁺</sub> + 2 λ<sub>Cl⁻</sub>')}`, `= ${fr('12,9 × 10<sup>−3</sup>', '10,6 × 10<sup>−3</sup> + 2 × 7,6 × 10<sup>−3</sup>')}`, `= ${c_('0,50 ' + MOLM3)}`]),
          { diag: v => (proche(v, 12.9e-3 / (10.6e-3 + 7.6e-3), .03) ? '[Cl<sup>−</sup>] = 2C : λ<sub>Cl⁻</sub> compte deux fois.' : proche(v, 12.9 / (10.6 + 15.2) * 1e-3, .03) ? 'Avec σ en S·m<sup>−1</sup> et λ en S·m<sup>2</sup>·mol<sup>−1</sup>, C sort directement en mol·m<sup>−3</sup>.' : 'C = σ<sub>S</sub> / (λ<sub>Mg²⁺</sub> + 2 λ<sub>Cl⁻</sub>).') }),
        scient('Convertis C en ' + MOLL + '.', 'C =', V15.c * 1e-3, MOLL, demo(['1 mol·m<sup>−3</sup> = 10<sup>−3</sup> mol·L<sup>−1</sup>', 'C = 0,50 × 10<sup>−3</sup>', `= ${c_('5,0 × 10<sup>−4</sup> ' + MOLL)}`]),
          { calc: false, diag: v => (proche(v, .5e3, .03) ? 'Dans un litre, il y a 1 000 fois moins de moles que dans un m<sup>3</sup> : on divise par 1 000.' : 'C (mol·L<sup>−1</sup>) = C (mol·m<sup>−3</sup>) × 10<sup>−3</sup>.') }),
      ] },

    { id: '16', groupe: 'dosages', titre: 'Le sucre vanillé', desc: 'Question complexe : masse de vanilline, vérification d\'une étiquette',
      contexte: `<p>Sur l'étiquette d'une boîte de sucre vanillé, il est précisé : « 4 % en masse de gousse de vanille ». On souhaite vérifier cette information.</p>
        <p><b>Courbe d'étalonnage.</b> Une gamme d'étalonnage de solutions de concentrations connues en vanilline a été réalisée ; les absorbances de ces solutions, mesurées à 348 nm, sont consignées dans le tableau ci-dessous.</p>
        ${tableau([['Solution fille', 'S<sub>1</sub>', 'S<sub>2</sub>', 'S<sub>3</sub>', 'S<sub>4</sub>', 'S<sub>5</sub>'], ['Concentration (' + UMOLL + ')', '6,6', '13', '20', '26', '33'], ['Absorbance', '0,175', '0,342', '0,510', '0,670', '0,851']])}
        <p>Dans une fiole jaugée de 500,0 mL, on introduit 1,00 g de sucre vanillé, puis la fiole est complétée jusqu'au trait de jauge avec de l'eau distillée. L'absorbance de cette solution est égale à 0,241.</p>
        <p><b>Donnée :</b> M(vanilline) = 152,0 g·mol<sup>−1</sup>.</p>`,
      parties: [
        complexe({ q: '1. Montre, à l\'aide des résultats expérimentaux, que la masse de vanilline présente dans 1,00 g de sucre vanillé est d\'environ 0,7 mg : calcule-la (2 chiffres significatifs).', label: 'm<sub>vanilline</sub> =', valeur: V16.m, rel: .05, unite: 'mg', affiche: '0,71',
          reflexe: REFLEXE,
          diag: v => (proche(v, V16.m * 1e3, .06) ? 'Exprime la masse en mg : 1 g = 1 000 mg.' : proche(v, V16.m * 2, .06) ? 'Le volume de la fiole est 500,0 mL = 0,5000 L.' : proche(v, V16.m / 1e3, .06) ? 'c est en µmol·L<sup>−1</sup> : 1 µmol = 10<sup>−6</sup> mol.' : 'Calcule d\'abord la concentration de la solution, ou demande les étapes.'),
          etapes: [
            scient('Détermine le coefficient directeur k de la droite d\'étalonnage A = k × c (régression linéaire à la calculatrice, c en ' + UMOLL + ').', 'k =', 2.58e-2, 'L·µmol<sup>−1</sup>',
              demo(['> les points sont alignés avec l\'origine : A = k × c', '> régression linéaire (droite par l\'origine) :', `k ≈ ${c_('2,58 × 10<sup>−2</sup> L·µmol<sup>−1</sup>')}`]), { cs: 3, rel: .03, diag: v => (proche(v, 1 / 2.58e-2, .05) ? 'k = A / c, pas c / A.' : 'k ≈ A / c pour un point (0,510 / 20), ou régression linéaire.') }),
            nombre('La concentration d\'abord : calcule la concentration c en vanilline de la solution (A = 0,241).', 'c =', V16.cx, UMOLL,
              demo(['A = k × c', `⟺ c = ${fr('A', 'k')}`, `= ${fr('0,241', '2,58 × 10<sup>−2</sup>')}`, `≈ ${c_('9,34 ' + UMOLL)}`]), { rel: .03, cs: 3, diag: () => 'c = A / k.' }),
            scient('Calcule la concentration massique c<sub>m</sub> en vanilline de la solution.', 'c<sub>m</sub> =', V16.cm, GL,
              demo(['c<sub>m</sub> = c × M', '> c = 9,34 µmol·L<sup>−1</sup> = 9,34 × 10<sup>−6</sup> mol·L<sup>−1</sup>', '= 9,34 × 10<sup>−6</sup> × 152,0', `≈ ${c_('1,42 × 10<sup>−3</sup> ' + GL)}`]),
              { cs: 3, rel: .03, diag: v => (proche(v, V16.cm * 1e6, .05) ? '1 µmol = 10<sup>−6</sup> mol.' : 'c<sub>m</sub> = c × M, avec c en mol·L<sup>−1</sup>.') }),
            nombre('Calcule la masse de vanilline dans la fiole, donc dans 1,00 g de sucre vanillé, en mg.', 'm<sub>vanilline</sub> =', V16.m, 'mg',
              demo(['m<sub>vanilline</sub> = c<sub>m</sub> × V', '= 1,42 × 10<sup>−3</sup> × 0,5000', '≈ 7,1 × 10<sup>−4</sup> g', `= ${c_('0,71 mg')}`, '> environ 0,7 mg : c\'est bien ce qu\'il fallait montrer']),
              { rel: .05, cs: 2, diag: v => (proche(v, V16.m * 2, .06) ? 'V = 500,0 mL = 0,5000 L.' : 'm = c<sub>m</sub> × V, puis en mg.') }),
          ],
          correction: demo(['> la concentration d\'abord :', '> régression linéaire :', 'k ≈ 2,58 × 10<sup>−2</sup> L·µmol<sup>−1</sup>', `c = ${fr('A', 'k')}`, `= ${fr('0,241', '2,58 × 10<sup>−2</sup>')}`, '≈ 9,34 µmol·L<sup>−1</sup>', '> ensuite, la masse :', 'c<sub>m</sub> = c × M', '= 9,34 × 10<sup>−6</sup> × 152,0', '≈ 1,42 × 10<sup>−3</sup> g·L<sup>−1</sup>', 'm<sub>vanilline</sub> = c<sub>m</sub> × V', '= 1,42 × 10<sup>−3</sup> × 0,5000', '≈ 7,1 × 10<sup>−4</sup> g', `= ${c_('0,71 mg')}`]) }),
        nombre('2. Un gramme de gousse de vanille contient de 5 à 25 mg de vanilline. Calcule d\'abord la masse de gousse de vanille dans 1,00 g de sucre vanillé, d\'après l\'étiquette.', 'm<sub>gousse</sub> =', .04, 'g',
          demo(['> 4 % en masse de gousse :', `m<sub>gousse</sub> = ${fr('4', '100')} × 1,00`, `= ${c_('0,04 g')}`]), { tol: .001, rel: undefined, calc: false, diag: v => (Math.abs(v - 4) < .1 ? '4 % de 1,00 g : 4 / 100 × 1,00.' : 'm<sub>gousse</sub> = 4 / 100 × 1,00 g.') }),
        nombre('Masse <b>minimale</b> de vanilline apportée par 0,04 g de gousse, en mg :', 'm<sub>min</sub> =', .2, 'mg',
          demo(['m<sub>min</sub> = 5 mg × 0,04', '= 0,2 mg', '> de même, m<sub>max</sub> = 25 mg × 0,04 = 1 mg']), { tol: .01, rel: undefined, diag: v => (Math.abs(v - 1) < .05 ? 'C\'est la masse maximale (25 mg par gramme) ; la minimale correspond à 5 mg par gramme.' : '5 mg par gramme de gousse, pour 0,04 g de gousse.') }),
        choix('La mention de l\'étiquette est-elle acceptable ?', [['oui', 'Oui : 0,2 mg < 0,71 mg < 1 mg'], ['non', 'Non : 0,71 mg est trop peu']], 'oui',
          '<p>Avec 4 % de gousse, 1,00 g de sucre doit contenir entre 0,2 mg et 1 mg de vanilline. On en a trouvé 0,71 mg : la mention est <b>acceptable</b>.</p>', { indices: { non: 'Compare 0,71 mg à la fourchette : entre 0,2 mg (5 mg par gramme) et 1 mg (25 mg par gramme).' } }),
      ] },

    { id: '17', groupe: 'dosages', titre: 'Dichromate de potassium', desc: 'Lecture graphique sur une droite d\'étalonnage',
      contexte: `<p>Une solution aqueuse S<sub>0</sub> de dichromate de potassium (2 K<sup>+</sup>(aq), Cr<sub>2</sub>O<sub>7</sub><sup>2−</sup>(aq)) a une concentration molaire en soluté apporté c<sub>0</sub> = 5,0 × 10<sup>−3</sup> ${MOLL}. La couleur de cette solution est orange. On réalise quatre solutions étalons S<sub>i</sub> en diluant la solution mère S<sub>0</sub>. On mesure l'absorbance A<sub>400</sub>, à la longueur d'onde λ<sub>m</sub> = 400 nm, pour chacune de ces solutions ; on obtient alors la droite d'étalonnage représentée ci-dessous.</p>
        ${figDroite({ points: E17.pts, k: E17.k, xmax: 6, ymax: 1.6, pasX: 1, pasY: .4, xlab: 'c (mmol·L<sup>−1</sup>)', ylab: 'A<tspan dy="3" font-size="8">400</tspan>', titre: 'Droite d\'étalonnage du dichromate de potassium à 400 nm' })}`,
      parties: [
        nombre('a. On mesure, dans les mêmes conditions, l\'absorbance d\'une solution de dichromate de potassium inconnue de concentration c<sub>1</sub> en soluté apporté. On trouve A<sub>400</sub> = 1,04. Détermine c<sub>1</sub>.', 'c<sub>1</sub> =', V17.c1, MMOLL,
          demo(['> lecture graphique : A<sub>400</sub> = 1,04 sur l\'axe vertical, report horizontal jusqu\'à la droite, puis vertical jusqu\'à l\'axe des c :', `c<sub>1</sub> ≈ ${c_('3,6 ' + MMOLL)}`, '> ou par le calcul, avec k = 0,288 L·mmol<sup>−1</sup> (pente de la droite) :', `c<sub>1</sub> = ${fr('1,04', '0,288')} ≈ 3,6 mmol·L<sup>−1</sup>`]),
          { tol: .15, rel: undefined, diag: v => (Math.abs(v - 1.04 * E17.k) < .1 ? 'Pars de A<sub>400</sub> = 1,04 sur l\'axe vertical, va jusqu\'à la droite, puis descends vers l\'axe des c.' : 'Lis c sur l\'axe horizontal, au point de la droite d\'ordonnée 1,04.') }),
        nombre('b. Quelle serait la valeur de l\'absorbance A\'<sub>400</sub>, dans les mêmes conditions de mesure, d\'une solution de dichromate de potassium de concentration c\' = 2,5 ' + MMOLL + ' ?', 'A\'<sub>400</sub> =', V17.A, '',
          demo(['> lecture graphique : c\' = 2,5 mmol·L<sup>−1</sup>, report vertical jusqu\'à la droite, puis horizontal :', `A'<sub>400</sub> ≈ ${c_('0,72')}`, '> ou A\'<sub>400</sub> = k × c\' = 0,288 × 2,5 ≈ 0,72']),
          { tol: .03, rel: undefined, diag: () => 'Pars de c = 2,5 sur l\'axe horizontal, monte jusqu\'à la droite, puis lis l\'absorbance.' }),
      ] },

    { id: '18', groupe: 'dosages', titre: 'Le phosphore dans les eaux de rivière', desc: 'Équation de la droite, concentrations massiques, norme',
      contexte: `<p>La présence de l'élément chimique phosphore dans les eaux entraîne un développement important d'algues. Sa concentration dans les eaux de rivière est contrôlée. Pour cela, un dosage par étalonnage des ions hydrogénophosphate HPO<sub>4</sub><sup>2−</sup> est réalisé. La droite d'étalonnage, en représentant l'absorbance en fonction de la concentration massique en élément chimique phosphore, est donnée ci-dessous.</p>
        ${figDroite({ points: E18.pts, k: E18.k, xmax: .8, ymax: .5, pasX: .1, pasY: .1, xlab: 'c (en mg·L<sup>−1</sup>)', ylab: 'A', titre: 'Droite d\'étalonnage du phosphore' })}
        <p>Deux eaux de rivière sont analysées : on mesure A<sub>eau 1</sub> = 0,460 et A<sub>eau 2</sub> = 0,175.</p>`,
      parties: [
        nombre('a. Détermine l\'équation de la droite d\'étalonnage A = k × c<sub>m</sub> : calcule k.', 'k =', E18.k, 'L·mg<sup>−1</sup>',
          demo(['> un point de la droite, loin de l\'origine : c<sub>m</sub> = 0,75 mg·L<sup>−1</sup>, A = 0,45', `k = ${fr('A', 'c<sub>m</sub>')}`, `= ${fr('0,45', '0,75')}`, `= ${c_('0,60 L·mg<sup>−1</sup>')}`, '> A = 0,60 × c<sub>m</sub> (c<sub>m</sub> en mg·L<sup>−1</sup>)']),
          { rel: .06, diag: v => (proche(v, 1 / .6, .08) ? 'k = A / c<sub>m</sub>, pas c<sub>m</sub> / A.' : 'Choisis un point de la droite loin de l\'origine et calcule A / c<sub>m</sub>.') }),
        nombre('Déduis-en la concentration massique en élément phosphore de l\'eau 1.', 'c<sub>m, eau 1</sub> =', V18.c1, MGL,
          demo(['A<sub>eau 1</sub> = k × c<sub>m, eau 1</sub>', `⟺ c<sub>m, eau 1</sub> = ${fr('A<sub>eau 1</sub>', 'k')}`, `= ${fr('0,460', '0,60')}`, `≈ ${c_('0,77 ' + MGL)}`]), { rel: .04, cs: 2, diag: () => 'c<sub>m</sub> = A / k.' }),
        nombre('Et celle de l\'eau 2.', 'c<sub>m, eau 2</sub> =', V18.c2, MGL,
          demo([`c<sub>m, eau 2</sub> = ${fr('A<sub>eau 2</sub>', 'k')}`, `= ${fr('0,175', '0,60')}`, `≈ ${c_('0,29 ' + MGL)}`]), { rel: .04, cs: 2, diag: () => 'c<sub>m</sub> = A / k.' }),
        { type: 'grille', q: 'b. Les normes précisent qu\'une eau dont la concentration en élément phosphore est supérieure à 500 µg·L<sup>−1</sup> (soit 0,500 mg·L<sup>−1</sup>) est polluée. Ces deux eaux sont-elles polluées ?', options: [o('p', 'Polluée'), o('n', 'Non polluée')],
          lignes: [{ id: 'e1', label: 'Eau 1 (0,77 mg·L<sup>−1</sup>)', bonne: 'p', indices: { n: '0,77 mg·L<sup>−1</sup> = 770 µg·L<sup>−1</sup> : plus de 500 µg·L<sup>−1</sup>.' } },
            { id: 'e2', label: 'Eau 2 (0,29 mg·L<sup>−1</sup>)', bonne: 'n', indices: { p: '0,29 mg·L<sup>−1</sup> = 290 µg·L<sup>−1</sup> : moins de 500 µg·L<sup>−1</sup>.' } }],
          correction: '<p>500 µg·L<sup>−1</sup> = 0,500 mg·L<sup>−1</sup>. Eau 1 : 0,77 mg·L<sup>−1</sup> > 0,500 mg·L<sup>−1</sup> : <b>polluée</b>. Eau 2 : 0,29 mg·L<sup>−1</sup> < 0,500 mg·L<sup>−1</sup> : <b>non polluée</b>.</p>' },
      ] },

    { id: '19', groupe: 'dosages', titre: 'Le chlorure de sodium de l\'AOSEPT®', desc: 'Dilution, loi de Kohlrausch, question complexe : contrôle qualité',
      contexte: `<p>L'AOSEPT® est un produit commercialisé chez les opticiens et les pharmaciens pour le nettoyage et la décontamination des lentilles de contact. La notice du produit indique que la solution aqueuse contient, entre autres, du peroxyde d'hydrogène H<sub>2</sub>O<sub>2</sub> et du chlorure de sodium (0,85 g pour 100 mL de solution). Les ions chlorure apportés par le chlorure de sodium sont dosés selon le mode opératoire suivant.</p>
        <ul class="er-liste"><li>Préparer, par dilution d'une solution S<sub>0</sub> de chlorure de sodium de concentration molaire 1,0 × 10<sup>−1</sup> ${MOLL}, des solutions diluées de concentrations c décroissantes : 5,0 × 10<sup>−2</sup> ; 2,5 × 10<sup>−2</sup> ; 1,0 × 10<sup>−2</sup> ; 5,0 × 10<sup>−3</sup> ; 1,0 × 10<sup>−3</sup> ${MOLL}.</li>
          <li>Mesurer la conductivité de S<sub>0</sub> et celles des solutions diluées avec la même cellule.</li>
          <li>La courbe tracée (figure) représente les valeurs de conductivité σ pour les différentes concentrations c.</li>
          <li>Préparer une solution S en diluant dix fois la solution commerciale d'AOSEPT®. Plonger ensuite la même cellule de conductimétrie dans S ; la conductivité mesurée est σ<sub>S</sub> = 1,8 ${MSCM}. Toutes les mesures sont effectuées à 25 °C.</li></ul>
        ${figDroite({ points: E19.pts, xmax: 60, ymax: 7, pasX: 10, pasY: 1, xlab: 'c (mmol·L<sup>−1</sup>)', ylab: 'σ (mS·cm<sup>−1</sup>)', titre: 'Conductivité des solutions étalons en fonction de leur concentration molaire' })}
        <p><b>Données :</b> M<sub>Na</sub> = 23,0 g·mol<sup>−1</sup> ; M<sub>Cl</sub> = 35,5 g·mol<sup>−1</sup>.</p>`,
      parties: [
        choix('a. Comment s\'appelle ce type de dosage ?', [['e', 'un dosage par étalonnage'], ['t', 'un titrage'], ['c', 'une chromatographie']], 'e',
          '<p>On compare la mesure de S à celles de solutions étalons : c\'est un <b>dosage par étalonnage</b> (sans réaction chimique).</p>', { indices: { t: 'Un titrage utilise une réaction chimique avec une solution titrante. Ici, aucune réaction.', c: 'La chromatographie sépare des espèces ; elle ne mesure pas une concentration.' } }),
        choix('b. Pourquoi la présence du peroxyde d\'hydrogène dans la solution d\'AOSEPT® ne gêne-t-elle pas pour une telle étude ?', [['ok', 'H<sub>2</sub>O<sub>2</sub> est une molécule, sans charge : il ne participe pas à la conductivité.'], ['c', 'H<sub>2</sub>O<sub>2</sub> est incolore.'], ['p', 'H<sub>2</sub>O<sub>2</sub> est en trop petite quantité.']], 'ok',
          '<p>Seuls les ions conduisent le courant ; H<sub>2</sub>O<sub>2</sub> n\'est pas chargé : il n\'intervient pas dans la conductivité.</p>', { indices: { c: 'La couleur compte en spectrophotométrie, pas en conductimétrie.', p: 'Ce qui compte, c\'est qu\'il ne soit pas chargé.' } }),
        nombre('c. On veut préparer 100,0 mL de la première solution fille, de concentration 5,0 × 10<sup>−2</sup> ' + MOLL + ', à partir de S<sub>0</sub>. Calcule le facteur de dilution f.', 'f =', 2, '',
          demo([`f = ${fr('c<sub>0</sub>', 'c<sub>fille</sub>')}`, `= ${fr('1,0 × 10<sup>−1</sup>', '5,0 × 10<sup>−2</sup>')}`, `= ${c_('2')}`]), { tol: .01, rel: undefined, calc: false, diag: v => (Math.abs(v - .5) < .01 ? 'f = c<sub>mère</sub> / c<sub>fille</sub> est plus grand que 1.' : 'f = c<sub>0</sub> / c<sub>fille</sub>.') }),
        choix('Quel protocole proposes-tu ?', [['ok', 'Prélever 50,0 mL de S<sub>0</sub> à la pipette jaugée, les verser dans une fiole jaugée de 100,0 mL, compléter avec de l\'eau distillée jusqu\'au trait de jauge, boucher et agiter.'], ['e', 'Prélever 50,0 mL de S<sub>0</sub> à l\'éprouvette graduée et ajouter 50 mL d\'eau dans un bécher.'], ['v', 'Prélever 20,0 mL de S<sub>0</sub> à la pipette jaugée, compléter à 100,0 mL en fiole jaugée.']], 'ok',
          '<p>V<sub>0</sub> = V<sub>fille</sub> / f = 100,0 / 2 = 50,0 mL, prélevés à la <b>pipette jaugée</b> ; fiole jaugée de 100,0 mL complétée à l\'eau distillée jusqu\'au trait de jauge, puis homogénéisée.</p>', { indices: { e: 'Pour une dilution précise : pipette jaugée et fiole jaugée.', v: 'V<sub>0</sub> = V<sub>fille</sub> / f = 100,0 / 2 = 50,0 mL.' } }),
        choix('d. D\'après la figure, quelle relation entre σ et c est ainsi vérifiée ? Quel est le nom de la loi correspondante ?', [['ok', 'σ et c sont proportionnelles : loi de Kohlrausch.'], ['bl', 'σ et c sont proportionnelles : loi de Beer-Lambert.'], ['i', 'σ est inversement proportionnelle à c : loi de Kohlrausch.']], 'ok',
          '<p>Les points sont alignés avec l\'origine : σ est proportionnelle à c (σ = k × c). C\'est la <b>loi de Kohlrausch</b>.</p>', { indices: { bl: 'Beer-Lambert concerne l\'absorbance.', i: 'Les points sont alignés avec l\'origine : σ augmente avec c.' } }),
        complexe({ q: 'e. Détermine la concentration molaire c<sub>1</sub> du chlorure de sodium dans la solution commerciale d\'AOSEPT®, en ' + MOLL + ', en utilisant les résultats expérimentaux de la figure.', label: 'c<sub>1</sub> =', valeur: V19.c1, rel: .04, unite: MOLL, affiche: '0,145',
          reflexe: REFLEXE + ' Ici : la concentration de la solution diluée S, lue sur la figure, puis celle de la solution commerciale.',
          diag: v => (proche(v, V19.cS / 1e3, .05) ? 'C\'est la concentration de S ; la solution commerciale a été diluée dix fois.' : proche(v, V19.c1 * 1e3, .05) ? 'Exprime c<sub>1</sub> en mol·L<sup>−1</sup> : 1 mmol = 10<sup>−3</sup> mol.' : 'Lis d\'abord la concentration de S sur la figure, ou demande les étapes.'),
          etapes: [
            nombre('La concentration d\'abord : lis sur la figure la concentration c<sub>S</sub> de la solution diluée S (σ<sub>S</sub> = 1,8 ' + MSCM + ').', 'c<sub>S</sub> =', V19.cS, MMOLL,
              demo(['> report horizontal de σ<sub>S</sub> = 1,8 mS·cm<sup>−1</sup> jusqu\'à la droite, puis vertical :', `c<sub>S</sub> ≈ ${c_('14,5 ' + MMOLL)}`, '> par le calcul, avec la pente 0,126 mS·cm<sup>−1</sup>·L·mmol<sup>−1</sup> : 1,8 / 0,126 ≈ 14,3 mmol·L<sup>−1</sup>']),
              { tol: .8, rel: undefined, calc: false, diag: () => 'Pars de σ = 1,8 sur l\'axe vertical, va jusqu\'à la droite des points, puis descends vers l\'axe des c.' }),
            nombre('S a été obtenue en diluant dix fois la solution commerciale : calcule c<sub>1</sub>, en ' + MOLL + '.', 'c<sub>1</sub> =', V19.c1, MOLL,
              demo(['c<sub>1</sub> = 10 × c<sub>S</sub>', '= 10 × 14,5', '= 145 mmol·L<sup>−1</sup>', `= ${c_('0,145 ' + MOLL)}`]), { rel: .04, calc: false, diag: v => (proche(v, V19.c1 * 1e3, .05) ? '1 mmol = 10<sup>−3</sup> mol.' : 'c<sub>1</sub> = 10 × c<sub>S</sub>, puis en mol·L<sup>−1</sup>.') }),
          ],
          correction: demo(['> la concentration d\'abord : lecture graphique pour σ<sub>S</sub> = 1,8 mS·cm<sup>−1</sup>', 'c<sub>S</sub> ≈ 14,5 mmol·L<sup>−1</sup>', '> la solution commerciale a été diluée dix fois :', 'c<sub>1</sub> = 10 × c<sub>S</sub>', '= 145 mmol·L<sup>−1</sup>', `= ${c_('0,145 ' + MOLL)}`]) }),
        nombre('f. Déduis-en la concentration massique c<sub>m1</sub> du chlorure de sodium dans la solution commerciale.', 'c<sub>m1</sub> =', V19.cm, GL,
          demo(['M<sub>NaCl</sub> = M<sub>Na</sub> + M<sub>Cl</sub>', '= 23,0 + 35,5', '= 58,5 g·mol<sup>−1</sup>', 'c<sub>m1</sub> = c<sub>1</sub> × M<sub>NaCl</sub>', '= 0,145 × 58,5', `≈ ${c_('8,48 ' + GL)}`]),
          { rel: .04, cs: 3, diag: v => (proche(v, V19.c1 * 35.5, .04) || proche(v, V19.c1 * 23.0, .04) ? 'M<sub>NaCl</sub> = M<sub>Na</sub> + M<sub>Cl</sub> = 58,5 g·mol<sup>−1</sup>.' : 'c<sub>m1</sub> = c<sub>1</sub> × M<sub>NaCl</sub>.') }),
        nombre('g. Concentration massique c<sub>m</sub> indiquée par le fabricant (0,85 g pour 100 mL) :', 'c<sub>m</sub> =', 8.5, GL,
          demo([`c<sub>m</sub> = ${fr('m', 'V')}`, `= ${fr('0,85', '0,100')}`, `= ${c_('8,5 ' + GL)}`]), { rel: .01, diag: v => (Math.abs(v - .085) < .002 ? 'V = 100 mL = 0,100 L.' : 'c<sub>m</sub> = m / V, avec V en L.') }),
        nombre('Le contrôle de qualité est satisfaisant si l\'écart relatif entre la mesure et l\'indication du fabricant est inférieur à 10 %. Calcule cet écart relatif, en %.', 'écart =', V19.ecart, '%',
          demo([`écart = ${fr('|c<sub>m</sub> − c<sub>m1</sub>|', 'c<sub>m</sub>')}`, `= ${fr('8,5 − 8,48', '8,5')}`, `≈ ${c_('0,2 %')}`, '> 0,2 % < 10 % : la solution commerciale correspond au critère, le contrôle est satisfaisant']),
          { tol: 3, rel: undefined, affiche: '0,2', diag: () => 'écart = |c<sub>m</sub> − c<sub>m1</sub>| / c<sub>m</sub> × 100.' }),
      ] },

    { id: '20', groupe: 'dosages', titre: 'Le sérum physiologique', desc: 'Coefficient directeur et son unité, question complexe : concentration du sérum',
      contexte: `<p>Pour déterminer la concentration en chlorure de sodium d'un sérum physiologique, on réalise une série de solutions étalons de concentrations différentes C en chlorure de sodium, puis on mesure leur conductivité :</p>
        ${tableau([['Solution', 'S<sub>1</sub>', 'S<sub>2</sub>', 'S<sub>3</sub>', 'S<sub>4</sub>', 'S<sub>5</sub>'], ['C (' + MOLL + ')', '1,0 × 10<sup>−3</sup>', '2,5 × 10<sup>−3</sup>', '5,0 × 10<sup>−3</sup>', '7,5 × 10<sup>−3</sup>', '1,0 × 10<sup>−2</sup>'], ['σ (' + MSCM + ')', '0,125', '0,305', '0,645', '0,932', '1,145']])}
        <p>La conductivité du sérum physiologique dilué 20 fois vaut σ<sub>diluée</sub> = 0,972 ${MSCM}.</p>`,
      parties: [
        choix(`1. À partir des mesures réalisées, on trace la courbe d'étalonnage. Quelle est son allure ?
          ${figDroite({ points: V20.c.map((x, i) => [x * 1e3, V20.s[i]]), xmax: 12, ymax: 1.4, pasX: 2, pasY: .2, xlab: 'C (mmol·L<sup>−1</sup>)', ylab: 'σ (mS·cm<sup>−1</sup>)', titre: 'Points de mesure : conductivité en fonction de la concentration' })}`,
          [['ok', 'Une droite passant par l\'origine'], ['d', 'Une droite qui ne passe pas par l\'origine'], ['c', 'Une courbe qui s\'aplatit']], 'ok',
          '<p>Les points sont alignés avec l\'origine : σ est proportionnelle à C. On modélise par une droite passant par l\'origine.</p>', { indices: { d: 'Prolonge l\'alignement des points : il passe par l\'origine.', c: 'Dans ce domaine de concentrations, les points restent alignés.' } }),
        nombre('2. Calcule le coefficient directeur k de la droite d\'étalonnage σ = k × C (régression linéaire à la calculatrice ; σ en ' + MSCM + ', C en ' + MOLL + ').', 'k =', V20.k, 'mS·cm<sup>−1</sup>·L·mol<sup>−1</sup>',
          demo(['> régression linéaire, droite passant par l\'origine :', `k ≈ ${c_('119,6 mS·cm<sup>−1</sup>·L·mol<sup>−1</sup>')}`, '> unité : celle de σ divisée par celle de C : (mS·cm<sup>−1</sup>) / (mol·L<sup>−1</sup>) = mS·cm<sup>−1</sup>·L·mol<sup>−1</sup>']),
          { rel: .04, affiche: '119,6', diag: v => (proche(v, 1 / 119.6, .06) ? 'k = σ / C, pas C / σ.' : proche(v, 119.6e-3, .06) ? 'C est en mol·L<sup>−1</sup> dans le tableau (1,0 × 10<sup>−3</sup>…), pas en mmol·L<sup>−1</sup>.' : 'k ≈ σ / C pour chaque point, ou régression linéaire.') }),
        choix('Quelle est l\'unité de k ?', [['ok', 'mS·cm<sup>−1</sup>·L·mol<sup>−1</sup>'], ['a', 'mS·cm<sup>−1</sup>·mol·L<sup>−1</sup>'], ['b', 'sans unité']], 'ok',
          '<p>k = σ / C : unité (mS·cm<sup>−1</sup>) / (mol·L<sup>−1</sup>) = mS·cm<sup>−1</sup>·L·mol<sup>−1</sup>.</p>', { indices: { a: 'On <b>divise</b> par des mol·L<sup>−1</sup> : on multiplie par des L·mol<sup>−1</sup>.', b: 'σ et C ont des unités différentes : k a une unité.' } }),
        choix('3. Déduis-en la relation liant la conductivité à la concentration :', [['ok', 'σ = 119,6 × C (σ en mS·cm<sup>−1</sup>, C en mol·L<sup>−1</sup>)'], ['i', 'C = 119,6 × σ'], ['k', 'σ = Σ λ<sub>i</sub> [X<sub>i</sub>]']], 'ok',
          '<p>σ = 119,6 × C, avec σ en mS·cm<sup>−1</sup> et C en mol·L<sup>−1</sup> : relation empirique tirée des mesures (la loi de Kohlrausch dit pourquoi elle est proportionnelle).</p>', { indices: { i: 'La droite donne σ en fonction de C : σ = k × C.', k: 'C\'est la loi de Kohlrausch générale ; ici, on demande la relation tirée de la droite.' } }),
        complexe({ q: '4. Calcule la concentration en chlorure de sodium du sérum physiologique.', label: 'C<sub>sérum</sub> =', valeur: V20.cx, rel: .04, unite: MOLL, affiche: cs(V20.cx, 2),
          reflexe: REFLEXE,
          diag: v => (proche(v, V20.cd, .05) ? 'C\'est la concentration du sérum <b>dilué</b> : le sérum a été dilué 20 fois.' : proche(v, .972 * 119.6 * 20, .05) || proche(v, .972 * 119.6, .05) ? 'σ = k × C ⟺ C = σ / k : on divise.' : 'Calcule d\'abord la concentration de la solution diluée, ou demande les étapes.'),
          etapes: [
            scient('La concentration d\'abord : calcule la concentration C<sub>diluée</sub> du sérum dilué.', 'C<sub>diluée</sub> =', V20.cd, MOLL,
              demo(['σ<sub>diluée</sub> = k × C<sub>diluée</sub>', `⟺ C<sub>diluée</sub> = ${fr('σ<sub>diluée</sub>', 'k')}`, `= ${fr('0,972', '119,6')}`, `≈ ${c_('8,1 × 10<sup>−3</sup> ' + MOLL)}`]), { rel: .03, diag: () => 'C<sub>diluée</sub> = σ<sub>diluée</sub> / k.' }),
            nombre('Le sérum a été dilué 20 fois : calcule sa concentration.', 'C<sub>sérum</sub> =', V20.cx, MOLL,
              demo(['C<sub>sérum</sub> = 20 × C<sub>diluée</sub>', '= 20 × 8,1 × 10<sup>−3</sup>', `≈ ${c_('0,16 ' + MOLL)}`]), { rel: .04, cs: 2, calc: false, diag: () => 'C<sub>sérum</sub> = 20 × C<sub>diluée</sub>.' }),
          ],
          correction: demo(['> la concentration d\'abord : celle de la solution diluée', `C<sub>diluée</sub> = ${fr('σ<sub>diluée</sub>', 'k')}`, `= ${fr('0,972', '119,6')}`, '≈ 8,1 × 10<sup>−3</sup> mol·L<sup>−1</sup>', '> le sérum a été dilué 20 fois :', 'C<sub>sérum</sub> = 20 × C<sub>diluée</sub>', '= 20 × 8,1 × 10<sup>−3</sup>', `≈ ${c_('0,16 ' + MOLL)}`]) }),
      ] },

    /* ===================== Exercice ajouté ===================== */
    { id: 'A', groupe: 'ajout', titre: 'Conductivité et concentration en soluté apporté', desc: 'Dissolution, coefficients, conversion d\'unités, puis c à partir d\'une σ mesurée',
      contexte: `<p>On dissout du sulfate de potassium K<sub>2</sub>SO<sub>4</sub> dans de l'eau : on obtient une solution de concentration en soluté apporté c = 1,50 × 10<sup>−3</sup> ${MOLL}.</p>
        <p><b>Données :</b> λ<sub>K⁺</sub> = 7,35 ${MSL} ; λ<sub>SO₄²⁻</sub> = 16,0 ${MSL}.</p>`,
      parties: [
        choix('1. Équation de dissolution du sulfate de potassium dans l\'eau :', [['ok', 'K<sub>2</sub>SO<sub>4</sub>(s) → 2 K<sup>+</sup>(aq) + SO<sub>4</sub><sup>2−</sup>(aq)'], ['a', 'K<sub>2</sub>SO<sub>4</sub>(s) → K<sup>+</sup>(aq) + SO<sub>4</sub><sup>2−</sup>(aq)'], ['b', 'K<sub>2</sub>SO<sub>4</sub>(s) → K<sub>2</sub><sup>2+</sup>(aq) + SO<sub>4</sub><sup>2−</sup>(aq)']], 'ok',
          '<p>K<sub>2</sub>SO<sub>4</sub>(s) → 2 K<sup>+</sup>(aq) + SO<sub>4</sub><sup>2−</sup>(aq) : deux ions potassium et un ion sulfate (conservation des éléments et de la charge).</p>', { indices: { a: 'Vérifie la conservation de l\'élément potassium et de la charge.', b: 'L\'ion potassium est K<sup>+</sup> ; il y en a deux.' } }),
        choix('2. Concentrations des ions en fonction de c :', [['ok', '[K<sup>+</sup>] = 2c ; [SO<sub>4</sub><sup>2−</sup>] = c'], ['a', '[K<sup>+</sup>] = c ; [SO<sub>4</sub><sup>2−</sup>] = c'], ['b', '[K<sup>+</sup>] = c ; [SO<sub>4</sub><sup>2−</sup>] = 2c']], 'ok',
          '<p>Les coefficients de l\'équation donnent : [K<sup>+</sup>] = 2c et [SO<sub>4</sub><sup>2−</sup>] = c.</p>', { indices: { a: 'Un K<sub>2</sub>SO<sub>4</sub> libère <b>deux</b> ions K<sup>+</sup>.', b: 'Le coefficient 2 est devant K<sup>+</sup>, pas devant SO<sub>4</sub><sup>2−</sup>.' } }),
        choix('3. Expression de σ en fonction de c :', [['ok', 'σ = (2 λ<sub>K⁺</sub> + λ<sub>SO₄²⁻</sub>) × c'], ['a', 'σ = (λ<sub>K⁺</sub> + λ<sub>SO₄²⁻</sub>) × c'], ['b', 'σ = (λ<sub>K⁺</sub> + 2 λ<sub>SO₄²⁻</sub>) × c']], 'ok',
          demo(['σ = λ<sub>K⁺</sub> [K<sup>+</sup>] + λ<sub>SO₄²⁻</sub> [SO<sub>4</sub><sup>2−</sup>]', '= λ<sub>K⁺</sub> × 2c + λ<sub>SO₄²⁻</sub> × c', `= ${c_('(2 λ<sub>K⁺</sub> + λ<sub>SO₄²⁻</sub>) × c')}`]), { indices: { a: '[K<sup>+</sup>] = 2c : λ<sub>K⁺</sub> compte deux fois.', b: 'C\'est [K<sup>+</sup>] qui vaut 2c.' } }),
        nombre('4. Convertis c en ' + MOLM3 + '.', 'c =', VA.c, MOLM3, demo(['1 mol·L<sup>−1</sup> = 10<sup>3</sup> mol·m<sup>−3</sup>', 'c = 1,50 × 10<sup>−3</sup> × 10<sup>3</sup>', `= ${c_('1,50 ' + MOLM3)}`]),
          { calc: false, rel: .01, diag: v => (proche(v, 1.5e-6, .05) ? '1 m<sup>3</sup> = 1 000 L : on multiplie par 10<sup>3</sup>.' : '1 mol·L<sup>−1</sup> = 10<sup>3</sup> mol·m<sup>−3</sup>.') }),
        scient('5. Calcule σ, en ' + SM + '.', 'σ =', VA.s, SM,
          demo(['σ = (2 λ<sub>K⁺</sub> + λ<sub>SO₄²⁻</sub>) × c', '> λ en S·m<sup>2</sup>·mol<sup>−1</sup> : 7,35 mS·m<sup>2</sup>·mol<sup>−1</sup> = 7,35 × 10<sup>−3</sup> S·m<sup>2</sup>·mol<sup>−1</sup>', '> 2 λ<sub>K⁺</sub> + λ<sub>SO₄²⁻</sub> = 2 × 7,35 + 16,0 = 30,7 mS·m<sup>2</sup>·mol<sup>−1</sup> = 30,7 × 10<sup>−3</sup> S·m<sup>2</sup>·mol<sup>−1</sup>', '= 30,7 × 10<sup>−3</sup> × 1,50', `≈ ${c_('4,61 × 10<sup>−2</sup> ' + SM)}`]),
          { cs: 3, rel: .02, diag: v => (proche(v, (7.35 + 16.0) * 1.5e-3, .03) ? '[K<sup>+</sup>] = 2c : 2 λ<sub>K⁺</sub>.' : proche(v, VA.s * 1e3, .03) ? 'Convertis les λ en S·m<sup>2</sup>·mol<sup>−1</sup> (× 10<sup>−3</sup>) pour avoir σ en S·m<sup>−1</sup>.' : proche(v, VA.s * 1e-3, .03) ? 'c doit être en mol·m<sup>−3</sup> : 1,50.' : 'σ = (2 λ<sub>K⁺</sub> + λ<sub>SO₄²⁻</sub>) × c, λ en S·m<sup>2</sup>·mol<sup>−1</sup> et c en mol·m<sup>−3</sup>.') }),
        scient('6. Une autre solution de sulfate de potassium a une conductivité σ\' = 6,14 × 10<sup>−2</sup> ' + SM + '. Calcule sa concentration c\' en soluté apporté, en ' + MOLL + '.', 'c\' =', VA.c2 * 1e-3, MOLL,
          demo(['σ\' = (2 λ<sub>K⁺</sub> + λ<sub>SO₄²⁻</sub>) × c\'', `⟺ c' = ${fr('σ\'', '2 λ<sub>K⁺</sub> + λ<sub>SO₄²⁻</sub>')}`, `= ${fr('6,14 × 10<sup>−2</sup>', '30,7 × 10<sup>−3</sup>')}`, '= 2,00 mol·m<sup>−3</sup>', `= ${c_('2,00 × 10<sup>−3</sup> ' + MOLL)}`]),
          { cs: 3, rel: .02, diag: v => (proche(v, VA.c2, .03) ? 'Tu as c\' en mol·m<sup>−3</sup> : convertis en mol·L<sup>−1</sup> (× 10<sup>−3</sup>).' : proche(v, 6.14e-2 / 23.35e-3 * 1e-3, .03) ? 'Le dénominateur est 2 λ<sub>K⁺</sub> + λ<sub>SO₄²⁻</sub>.' : 'c\' = σ\' / (2 λ<sub>K⁺</sub> + λ<sub>SO₄²⁻</sub>), puis conversion en mol·L<sup>−1</sup>.') }),
      ] },
  ];

  Object.assign(AP, { EXERCICES, GROUPES_EX, SPEC_EX: SPEC, IR_EX: IR, VAL_EX: { V9, V12, V13, V14, V15, V16, V17, V18, V19, V20, VA, E17, E18, E19 } });
})();
