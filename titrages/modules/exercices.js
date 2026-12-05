/* ============================================================
   Exercices du module 4 (application « Titrages ») : les exercices 1 à 12
   de la feuille, même ordre, même numérotation.

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML), parties: () => [p] } ;
   chaque partie suit le format de TI.PARTIES (ti.js) avec p.q (question) et
   p.correction (correction détaillée, toujours disponible).
   Les exercices commencent, quand c'est utile, par l'atelier de schéma
   (TI.atelier.parties : données placées sur le schéma, équation, relation).
   Questions complexes (ex. 9 b et 12 d) : la question est posée telle quelle ;
   « Je ne sais pas par où commencer » donne le réflexe (la concentration d'abord),
   puis les étapes.

   Courbes refaites en SVG avec les modèles de TITRAGE (graphes.js) : même allure
   et même volume équivalent que les figures de la feuille. Valeurs vérifiées par un script.
   Écarts avec la feuille et les corrections :
     ex. 1 (QCM a) : la correction répond 3, la bonne réponse est 1 (avant
       l'équivalence, le réactif titrant versé est limitant) ;
     ex. 9 : u(c_B) = 0,02 mol·L⁻¹ pour c_B = 1,00 × 10⁻² mol·L⁻¹ est une coquille :
       u(c_B) = 0,02 × 10⁻² mol·L⁻¹ (comme le calcul de la correction) ; z = 1,7
       (la correction écrit 1,6) ;
     ex. 11 : la graduation « 0,3 » de l'axe est 0,03 S·m⁻¹ ; courbe en mS·m⁻¹ ici ;
     ex. 12 : c_S = 1,14 × 10⁻² mol·L⁻¹, c_m = 0,405 g·L⁻¹ = 4,0 × 10² mg·L⁻¹
       (la correction arrondit c_S avant : 3,9 × 10², aussi accepté) ; la correction
       écrit une loi de Kohlrausch avec les ions de l'ex. 10 et, dans « l'autre
       rédaction », λ(NO₃⁻) > λ(Cl⁻) : c'est λ(Cl⁻) = 7,63 > λ(NO₃⁻) = 7,1.
   ============================================================ */
(function () {
  'use strict';
  const TI = window.TI;
  const { o, fmt, cs, sci, fr, demo, F, NB, MOLL, CALC, GL, equation, graphe, modele, points, partieOutil, partieIntersection } = TI;
  const AT = TI.atelier, P = TI.pentes;
  const c_ = h => `<span class="c">${h}</span>`;
  const proche = (a, b, r) => Math.abs(a - b) <= r * Math.abs(b);
  const SIT = id => TI.SITUATIONS.find(s => s.id === id);
  const PHRASE = 'À l\'équivalence, les réactifs ont été introduits dans les proportions stœchiométriques';

  // fabriques de parties
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, melanger: false, colonne: options.some(x => x[1].replace(/<[^>]+>/g, '').length > 22) }, opts);
  const nombre = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false, rel: .02, calc: true }, opts);
  // parties de l'atelier, avec une lettre devant la première question
  const atelier = (S, etapes, lettre) => AT.parties(S, etapes).map((p, i) => Object.assign({}, p, { q: (i === 0 && lettre ? lettre + ' ' : '') + p.q }));
  const lettre = (L, l) => L.map((p, i) => Object.assign({}, p, { q: (i === 0 ? l + ' ' : '') + p.q }));

  /* Question complexe : un champ, « Valider », et « Je ne sais pas par où commencer »
     qui affiche le réflexe puis les étapes (p.reflexe, p.etapes) ; 1 point au mieux après les étapes */
  function complexe(p) {
    return Object.assign({ type: 'perso', monter(zone, api) {
      const d = document.createElement('div');
      d.className = 'ti-complexe';
      d.innerHTML = `<div class="ph-valeur"><span class="ph-lab">${p.label}</span><span data-ch></span><span class="ph-unite">${p.unite}</span>${CALC}</div>
        <div class="er-actions"><button type="button" class="btn-primary" data-v>Valider</button><button type="button" class="btn-secondary" data-e>Je ne sais pas par où commencer</button></div>
        <div class="ti-complexe-etapes" hidden></div>`;
      zone.appendChild(d);
      const ch = TI.champ({ signe: false });
      d.querySelector('[data-ch]').appendChild(ch.el);
      const bV = d.querySelector('[data-v]'), bE = d.querySelector('[data-e]'), et = d.querySelector('.ti-complexe-etapes');
      const finir = () => { ch.desactiver(true); bV.disabled = true; bE.disabled = true; };
      const valider = () => {
        if (api.fini()) return;
        const v = TI.lire(ch.input.value);
        if (isNaN(v)) { api.message('Écris un nombre (avec une virgule si besoin).'); return; }
        if (proche(v, p.valeur, p.rel)) { finir(); et.hidden = true; api.reussi(); return; }
        api.erreur((p.diag && p.diag(v)) || 'Vérifie ton raisonnement, ou demande les étapes.');
      };
      bV.onclick = valider;
      ch.input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
      ch.input.addEventListener('input', () => api.effacer());
      bE.onclick = () => {
        if (api.fini() || !et.hidden) return;
        api.compterErreur();
        et.hidden = false; bE.disabled = true;
        et.innerHTML = `<p class="ph-msg"><b>Le réflexe${NB}:</b> ${p.reflexe}</p><div></div>`;
        TI.question(et.lastElementChild, { parties: p.etapes.map(x => Object.assign({}, x)) }, { fin() { finir(); api.reussi(); } }, 'exercice');
        setTimeout(() => et.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
      };
      return { montrer() { ch.input.value = p.affiche || fmt(p.valeur); finir(); et.hidden = true; } };
    } }, p);
  }
  const REFLEXE = `calcule d'abord la concentration inconnue (relation à l'équivalence), avant même de chercher comment répondre.`;

  /* ---------- situations de l'atelier propres aux exercices 7, 8, 11 et 12 ---------- */
  const C = (s, v, t) => ({ s, v, t });
  const spect = (f, sol) => ({ f, diag: `${F(f)} est un ion spectateur de la solution ${TI.de(sol)}${NB}: il ne réagit pas. Sur le schéma et dans l'équation, on écrit l'espèce qui réagit.` });
  const pHCl = { f: 'HCl', diag: `L'acide chlorhydrique est une solution d'ions H<sub>3</sub>O<sup>+</sup> et Cl<sup>−</sup>${NB}: l'espèce qui réagit est H<sub>3</sub>O<sup>+</sup>.` };
  const S7 = { id: 'ex7', nature: 'ab', cs: 2, enonce: '',
    bur: { sol: 'acide chlorhydrique', esp: 'H3O^+', c: C('c', 1.0e-2, `1,0 × 10<sup>−2</sup> ${MOLL}`), V: C('V<sub>e</sub>', 10.0, '10,0 mL') },
    bec: { sol: 'ammoniac', esp: 'NH3', c: C('c<sub>S</sub>', null, 'c<sub>S</sub> inconnue'), V: C('V<sub>S</sub>', 10.0, '10,0 mL') },
    pieges: [pHCl, spect('Cl^-', 'acide chlorhydrique')], r: [[1, 'NH3'], [1, 'H3O^+']], p: [[1, 'NH4^+'], [1, 'H2O']], autres: ['Cl^-', 'HCl'] };
  const S8 = { id: 'ex8', nature: 'ab', cs: 2, enonce: '',
    bur: { sol: 'acide chlorhydrique', esp: 'H3O^+', c: C('c', 0.10, `1,0 × 10<sup>−1</sup> ${MOLL}`), V: C('V<sub>e</sub>', 8.0, '8,0 mL') },
    bec: { sol: 'éthylamine', esp: 'C2H5NH2', c: C('c<sub>S</sub>', null, 'c<sub>S</sub> inconnue'), V: C('V<sub>S</sub>', 20.0, '20,0 mL') },
    pieges: [pHCl, spect('Cl^-', 'acide chlorhydrique')], r: [[1, 'C2H5NH2'], [1, 'H3O^+']], p: [[1, 'C2H5NH3^+'], [1, 'H2O']], autres: ['Cl^-', 'HCl', 'C2H5NH^-'] };
  const S11 = { id: 'ex11', nature: 'ab', cs: 2, enonce: '',
    bur: { sol: 'acide chlorhydrique', esp: 'H3O^+', c: C('c', 2.0e-2, `2,0 × 10<sup>−2</sup> ${MOLL}`), V: C('V<sub>e</sub>', 10.0, '10,0 mL') },
    bec: { sol: 'ammoniac', esp: 'NH3', c: C('c<sub>S</sub>', null, 'c<sub>S</sub> inconnue'), V: C('V<sub>S</sub>', 200, '200 mL') },
    pieges: [pHCl, spect('Cl^-', 'acide chlorhydrique')], r: [[1, 'NH3'], [1, 'H3O^+']], p: [[1, 'NH4^+'], [1, 'H2O']], autres: ['Cl^-', 'HCl'] };
  const S12 = { id: 'ex12', nature: 'precip', cs: 2, enonce: '',
    bur: { sol: 'nitrate d\'argent', esp: 'Ag^+', c: C('c', 20e-3, `20 mmol·L<sup>−1</sup> = 2,0 × 10<sup>−2</sup> ${MOLL}`), V: C('V<sub>e</sub>', 11.4, '11,4 mL') },
    bec: { sol: 'eau minérale', esp: 'Cl^-', c: C('c<sub>S</sub>', null, 'c<sub>S</sub> inconnue'), V: C('V<sub>S</sub>', 20.0, '20,0 mL') },
    pieges: [spect('NO3^-', 'nitrate d\'argent')], r: [[1, 'Ag^+'], [1, 'Cl^-']], p: [[1, 'AgCl']], autres: ['NO3^-', 'Na^+'] };

  /* ---------- courbes ---------- */
  const NH3 = { acide: false, pKa: 9.25 }, ETHYLAMINE = { acide: false, pKa: 10.7 };
  const HCL = c => ({ c, ions: { 'H3O+': 1, 'Cl-': 1 } });
  const M7 = modele('ammoniaque-HCl', { titrant: HCL(1.0e-2), titre: { V: 10, ions: { NH3: 1 } }, veq: 10 });
  const M8 = modele('ammoniaque-HCl', { titrant: HCL(0.10), titre: { V: 20, ions: { C2H5NH2: 1 } }, veq: 8,
    reaction: { type: 'acide-base', A: 'H3O+', B: 'C2H5NH2', produits: { 'C2H5NH3+': 1, H2O: 1 }, titrant: { acide: true, fort: true }, titreAB: ETHYLAMINE } });
  const M6a = modele('ammoniaque-HCl'), M6b = modele('ethanoique-soude');
  const M10 = modele('nitrique-soude-s');
  const M11 = modele('ammoniaque-HCl-s', { titrant: HCL(2.0e-2), titre: { V: 200, ions: { NH3: 1 } }, eauAjoutee: 0, veq: 10,
    reaction: { type: 'acide-base', A: 'H3O+', B: 'NH3', produits: { 'NH4+': 1, H2O: 1 }, titrant: { acide: true, fort: true }, titreAB: NH3 } });
  // ex. 12 : eau minérale (σ propre des autres ions), droites relevées sur la figure de la feuille (σ en µS·m⁻¹)
  const s12 = V => (V <= 11.4 ? 862 - 3.9 * V : 862 - 3.9 * 11.4 + 13.6 * (V - 11.4));
  const P12 = points(s12, 0, 16, 1).map(p => [p[0], +p[1].toFixed(1)]);
  const PH = { nom: 'pH', min: 0, max: 12, pas: 2, dec: 0 };
  // indicateurs de l'ex. 8 (zones de virage de l'énoncé), pour les tracer sur la courbe
  const IND8 = { r: { bas: 4.8, haut: 6.4, court: 'rouge de chlorophénol', zone: '4,8 – 6,4', cB: 'rgba(200,30,60,.55)' },
    p: { bas: 8.2, haut: 9.9, court: 'phénolphtaléine', zone: '8,2 – 9,9', cB: 'rgba(214,31,105,.45)' },
    j: { bas: 10.2, haut: 12.1, court: 'jaune d\'alizarine', zone: '10,2 – 12,1', cB: 'rgba(230,180,20,.6)' } };
  const marques = f => points(f, 0, 20, 1).filter(p => p[0] % 2 === 0 || Math.abs(p[0] - 10) < 2);

  const GROUPES_EX = [
    { id: 'bases', titre: 'Schéma, équation et relation à l\'équivalence' },
    { id: 'ph', titre: 'Titrages pH-métriques et colorimétriques' },
    { id: 'incert', titre: 'Exploiter un titrage' },
    { id: 'cond', titre: 'Titrages conductimétriques' },
  ];

  const MOTS = [['rt', 'rapide et totale'], ['st', 'stœchiométriques'], ['sp', 'saut de pH'], ['co', 'conductivité'], ['pe', 'pente'], ['ic', 'indicateur coloré']];

  const EXERCICES = [
    /* ---------------- 1 ---------------- */
    { id: '1', groupe: 'bases', titre: 'Mots manquants et QCM', desc: 'Vocabulaire du titrage, relation à l\'équivalence, réactif limitant.',
      contexte: '<p class="er-contexte">Compléter avec un ou plusieurs mots, puis cocher la réponse exacte.</p>',
      parties: () => [
        { type: 'grille', q: '1. Mots manquants${NB}: choisis le mot de chaque phrase.'.replace('${NB}', NB), options: MOTS.map(m => o(m[0], m[1])),
          lignes: [
            { id: 'a', label: 'a. La réaction support de titrage doit être rapide et …', bonne: 'rt' },
            { id: 'b', label: 'b. À l\'équivalence, le réactif titrant et le réactif titré ont été introduits dans les proportions …', bonne: 'st' },
            { id: 'c', label: 'c. Lors d\'un titrage pH-métrique, l\'équivalence est repérée par un …', bonne: 'sp' },
            { id: 'd', label: 'd. Lors d\'un titrage conductimétrique, on suit l\'évolution de la … de la solution.', bonne: 'co' },
            { id: 'e', label: 'e. L\'équivalence est repérée par un changement de … lors d\'un titrage conductimétrique.', bonne: 'pe' },
            { id: 'f', label: 'f. Si l\'espèce titrante, l\'espèce titrée et les produits sont incolores, on peut utiliser un … pour repérer l\'équivalence.', bonne: 'ic' }],
          correction: '<p>a. rapide et (totale)${NB}; b. stœchiométriques${NB}; c. saut de pH${NB}; d. conductivité${NB}; e. pente${NB}; f. indicateur coloré.</p>'.replace(/\$\{NB\}/g, NB) },
        choix('2. a. Avant l\'équivalence${NB}:'.replace('${NB}', NB), [['1', 'le réactif titrant est limitant'], ['2', 'le réactif titré est limitant'], ['3', 'le réactif titrant et le réactif titré sont limitants']], '1',
          `<p>Avant l'équivalence, le réactif titrant <b>versé</b> est entièrement consommé${NB}: il est limitant (il reste du réactif titré dans le bécher).</p><p class="ti-petit">La correction de la feuille indique 3${NB}: c'est une coquille (les deux réactifs ne sont limitants qu'à l'équivalence).</p>`,
          { indices: { 2: 'Avant l\'équivalence, il reste du réactif titré dans le bécher${NB}: il est en excès.'.replace('${NB}', NB), 3: 'Les deux réactifs ne disparaissent ensemble qu\'à l\'équivalence.' } }),
        choix('b. Pour a${NB}A + b${NB}B → c${NB}C + d${NB}D (A titré, B titrant), quelle relation écrit-on à l\'équivalence${NB}?'.replace(/\$\{NB\}/g, NB),
          [['1', `${fr('n<sub>A,i</sub>', 'b')} = ${fr('n<sub>B,e</sub>', 'a')}`], ['2', `${fr('n<sub>A,i</sub>', 'a')} = ${fr('n<sub>B,e</sub>', 'b')}`], ['3', 'n<sub>A,i</sub> = n<sub>B,e</sub>']], '2',
          `<p>Chaque quantité est divisée par le coefficient de <b>sa</b> propre espèce${NB}: ${fr('n<sub>A,i</sub>', 'a')} = ${fr('n<sub>B,e</sub>', 'b')}.</p>`,
          { indices: { 1: 'Les coefficients sont inversés${NB}: n<sub>A</sub> va avec a.'.replace('${NB}', NB), 3: 'Les coefficients doivent apparaître (sauf s\'ils valent tous 1).' } }),
        choix(`c. Titrage de l'${TI.esp('acide méthanoïque')} par la ${TI.esp('soude')}${NB}:`,
          [['1', 'le réactif titrant est HO<sup>−</sup> et le réactif titré est HCO<sub>2</sub>H'], ['2', 'le réactif titrant est HCO<sub>2</sub>H et le réactif titré est HO<sup>−</sup>'], ['3', 'le réactif titrant est Na<sup>+</sup> et le réactif titré est HCO<sub>2</sub>H']], '1',
          `<p>La soude est dans la burette${NB}: l'espèce qui réagit est HO<sup>−</sup> (Na<sup>+</sup> est spectateur)${NB}; HCO<sub>2</sub>H est titré.</p>`,
          { indices: { 2: 'On titre l\'acide méthanoïque${NB}: il est dans le bécher, c\'est le réactif titré.'.replace('${NB}', NB), 3: 'Na<sup>+</sup> est un ion spectateur${NB}: il ne réagit pas.'.replace('${NB}', NB) } }),
        choix('d. Un indicateur coloré de pH est choisi de manière à ce que sa zone de virage comprenne${NB}:'.replace('${NB}', NB),
          [['1', 'le volume à l\'équivalence'], ['2', 'le pH initial de la solution à titrer'], ['3', 'la zone de forte variation de pH']], '3',
          '<p>La zone de virage doit être dans le <b>saut de pH</b> (zone de forte variation de pH).</p>',
          { indices: { 1: 'Une zone de virage est un intervalle de pH, pas de volume.', 2: 'L\'indicateur changerait de couleur dès le début.' } }),
        choix(`e. ${TI.esp('soude', { texte: 'Soude' })} dans la burette, ${TI.esp('acide chlorhydrique')} dans l'erlenmeyer. L'équation de la réaction support du titrage s'écrit${NB}:`,
          [['1', 'Na<sup>+</sup>(aq) + Cl<sup>−</sup>(aq) → NaCl(s)'], ['2', 'H<sub>3</sub>O<sup>+</sup>(aq) + HO<sup>−</sup>(aq) → 2${NB}H<sub>2</sub>O(ℓ)'.replace('${NB}', NB)], ['3', '2${NB}H<sub>2</sub>O(ℓ) → H<sub>3</sub>O<sup>+</sup>(aq) + HO<sup>−</sup>(aq)'.replace('${NB}', NB)]], '2',
          `<p>L'acide H<sub>3</sub>O<sup>+</sup> donne un H<sup>+</sup> à la base HO<sup>−</sup>${NB}: ${equation([[1, 'H3O^+'], [1, 'HO^-']], [[2, 'H2O']])}.</p>`,
          { indices: { 1: 'Na<sup>+</sup> et Cl<sup>−</sup> sont spectateurs (et NaCl ne précipite pas).', 3: 'Ce sont les réactifs H<sub>3</sub>O<sup>+</sup> et HO<sup>−</sup> qui sont consommés${NB}: ils sont à gauche.'.replace('${NB}', NB) } }),
      ] },

    /* ---------------- 2 à 4 : l'atelier en entier ---------------- */
    ...['2', '3', '4'].map(id => {
      const S = SIT(id);
      const titres = { 2: 'Acide lactique', 3: 'Éthanoate de sodium', 4: 'Ions thiosulfate' };
      const descs = { 2: 'Schéma, réaction acide-base, concentration de l\'acide lactique.', 3: 'Schéma, réaction avec l\'ion éthanoate, concentration.', 4: 'Titrage d\'oxydoréduction par le diiode, coefficient 2.' };
      return { id, groupe: 'bases', titre: titres[id], desc: descs[id],
        contexte: `<p class="er-contexte">${S.enonce.replace(/\{(bur|bec)\.(c|V)\}/g, (m, r, g) => S[r][g].t)}</p>`,
        parties: () => [
          choix('a. Quelle est la solution titrante${NB}?'.replace('${NB}', NB), [['bur', `la solution ${TI.de(S.bur.sol)}`], ['bec', `la solution ${TI.de(S.bec.sol)}`]], 'bur',
            `<p>Solution titrante (burette, concentration connue)${NB}: ${S.bur.sol}. Solution titrée (bécher, concentration inconnue)${NB}: ${S.bec.sol}.</p>`,
            { indices: { bec: 'On cherche la concentration de cette solution${NB}: c\'est la solution titrée, dans le bécher.'.replace('${NB}', NB) } }),
          ...atelier(S, ['schema'], 'b.'), ...atelier(S, ['equation'], 'c.'), ...atelier(S, ['relation', 'cv', 'valeur'], 'd.')] };
    }),

    /* ---------------- 5 ---------------- */
    { id: '5', groupe: 'bases', titre: 'Extraits de protocoles', desc: 'Trois protocoles : schéma, réaction, relation à l\'équivalence (coefficient 5).',
      contexte: `<p class="er-contexte"><b>Protocole 1.</b> ${SIT('5a').enonce.replace(/\{(bur|bec)\.(c|V)\}/g, (m, r, g) => SIT('5a')[r][g].t)}</p>
        <p class="er-contexte"><b>Protocole 2.</b> ${SIT('5b').enonce.replace(/\{(bur|bec)\.(c|V)\}/g, (m, r, g) => SIT('5b')[r][g].t)}</p>
        <p class="er-contexte"><b>Protocole 3.</b> ${SIT('5c').enonce.replace(/\{(bur|bec)\.(c|V)\}/g, (m, r, g) => SIT('5c')[r][g].t)}</p>`,
      parties: () => [
        ...atelier(SIT('5a'), ['schema', 'equation'], 'a. Protocole 1${NB}:'.replace('${NB}', NB)),
        ...atelier(SIT('5b'), ['schema', 'equation'], 'Protocole 2${NB}:'.replace('${NB}', NB)),
        ...atelier(SIT('5c'), ['schema', 'equation'], 'Protocole 3${NB}:'.replace('${NB}', NB)),
        choix('b. Qu\'est-ce que l\'équivalence d\'un titrage${NB}?'.replace('${NB}', NB), [['s', 'le moment où les réactifs ont été introduits dans les proportions stœchiométriques'], ['e', 'le moment où les quantités des deux réactifs sont égales'], ['f', 'la fin de la burette']], 's',
          `<p>«${NB}${PHRASE}${NB}»${NB}: toute l'espèce titrée a réagi avec l'espèce titrante versée.</p>`, { indices: { e: 'Égales seulement si les coefficients sont égaux${NB}: le mot du cours est «${NB}stœchiométriques${NB}».'.replace(/\$\{NB\}/g, NB), f: 'Rien à voir avec la burette.' } }),
        ...atelier(SIT('5a'), ['relation'], 'c. Protocole 1${NB}:'.replace('${NB}', NB)),
        ...atelier(SIT('5b'), ['relation'], 'Protocole 2${NB}:'.replace('${NB}', NB)),
        ...atelier(SIT('5c'), ['relation'], 'Protocole 3${NB}:'.replace('${NB}', NB))] },

    /* ---------------- 6 ---------------- */
    { id: '6', groupe: 'ph', titre: 'Interpréter des graphiques', desc: 'Reconnaître un acide faible titré par une base forte et l\'inverse.',
      contexte: `<p class="er-contexte">L'une des courbes est celle d'un titrage pH-métrique d'une solution d'acide faible par une solution de base forte. L'autre est celle d'un titrage pH-métrique d'une solution de base faible par une solution d'acide fort (V<sub>e</sub> = 10 mL).</p>
        <div class="ti-2col">${graphe({ courbes: [{ f: M6a.pH }], y: { nom: 'pH', min: 0, max: 14, pas: 7, dec: 0 }, droites: [{ x1: 0, y1: 7, x2: 20, y2: 7, tirets: true }], verticales: [{ x: 10, txt: 'V<tspan font-size="8" dy="3">e</tspan>' }], titre: 'Courbe 1' })}
          ${graphe({ courbes: [{ f: M6b.pH }], y: { nom: 'pH', min: 0, max: 14, pas: 7, dec: 0 }, droites: [{ x1: 0, y1: 7, x2: 20, y2: 7, tirets: true }], verticales: [{ x: 10, txt: 'V<tspan font-size="8" dy="3">e</tspan>' }], titre: 'Courbe 2' })}</div>`,
      parties: () => [
        choix('Que représente la courbe 1${NB}?'.replace('${NB}', NB), [['b', 'une base faible titrée par un acide fort'], ['a', 'un acide faible titré par une base forte']], 'b',
          '<p>Le pH initial est supérieur à 7 et le pH diminue${NB}: on titre une <b>base</b> par un acide.</p>'.replace('${NB}', NB), { indices: { a: 'Regarde le pH au départ${NB}: il est supérieur à 7, la solution du bécher est basique.'.replace('${NB}', NB) } }),
        choix('Que représente la courbe 2${NB}?'.replace('${NB}', NB), [['b', 'une base faible titrée par un acide fort'], ['a', 'un acide faible titré par une base forte']], 'a',
          '<p>Le pH initial est inférieur à 7 et le pH augmente${NB}: on titre un <b>acide</b> par une base.</p>'.replace('${NB}', NB), { indices: { b: 'Le pH initial est inférieur à 7${NB}: la solution du bécher est acide.'.replace('${NB}', NB) } })] },

    /* ---------------- 7 ---------------- */
    { id: '7', groupe: 'ph', titre: 'Déterminer une concentration', desc: 'Ammoniac titré par l\'acide chlorhydrique : méthode des tangentes, c<sub>S</sub>.',
      contexte: `<p class="er-contexte">Titrage pH-métrique d'une solution d'${TI.esp('ammoniac')} de volume V<sub>S</sub> = 10,0 mL, de concentration c<sub>S</sub>, par l'${TI.esp('acide chlorhydrique')} de concentration c = 1,0 × 10<sup>−2</sup> ${MOLL}. Réaction${NB}: ${equation([[1, 'NH3'], [1, 'H3O^+']], [[1, 'NH4^+'], [1, 'H2O']])}.</p>
        ${graphe({ courbes: [{ f: M7.pH }, { pts: marques(M7.pH), marques: true, ep: 0.01 }], y: PH, titre: 'pH en fonction du volume V d\'acide chlorhydrique versé' })}`,
      parties: () => [
        partieOutil(M7.pH, 10, 'tangentes', { q: 'a. Détermine par la méthode des tangentes le volume d\'acide versé à l\'équivalence.', y: { min: 0, max: 12 }, correction: '<p>Deux tangentes parallèles de part et d\'autre du saut, la parallèle équidistante coupe la courbe en E${NB}: V<sub>e</sub> = 10,0 mL.</p>'.replace('${NB}', NB) }),
        ...atelier(S7, ['schema'], 'Avec V<sub>e</sub> = 10,0 mL${NB}:'.replace('${NB}', NB)),
        ...atelier(S7, ['relation'], 'b.'), ...atelier(S7, ['valeur'], 'c.')] },

    /* ---------------- 8 ---------------- */
    { id: '8', groupe: 'ph', titre: 'Titrage de l\'éthylamine', desc: 'Schéma, équation, tangentes, c<sub>S</sub>, choix de l\'indicateur coloré.',
      contexte: `<p class="er-contexte">Titrage pH-métrique d'une solution d'éthylamine (C<sub>2</sub>H<sub>5</sub>NH<sub>2</sub>) de volume V<sub>S</sub> = 20,0 mL, de concentration c<sub>S</sub>, par l'${TI.esp('acide chlorhydrique')} de concentration c = 1,0 × 10<sup>−1</sup> ${MOLL}. Couples${NB}: C<sub>2</sub>H<sub>5</sub>NH<sub>3</sub><sup>+</sup>/C<sub>2</sub>H<sub>5</sub>NH<sub>2</sub> et H<sub>3</sub>O<sup>+</sup>/H<sub>2</sub>O.</p>
        ${graphe({ courbes: [{ f: M8.pH }, { pts: marques(M8.pH), marques: true, ep: 0.01 }], y: PH, titre: 'pH en fonction du volume V d\'acide chlorhydrique versé', cle: 'ex8' })}
        <div class="som-defile"><table class="som-tab"><thead><tr><th>Indicateur coloré</th><th>Zone de virage</th></tr></thead><tbody><tr><td>rouge de chlorophénol</td><td>4,8 – 6,4</td></tr><tr><td>phénolphtaléine</td><td>8,2 – 9,9</td></tr><tr><td>jaune d'alizarine</td><td>10,2 – 12,1</td></tr></tbody></table></div>`,
      parties: () => [
        ...atelier(Object.assign({}, S8, { bur: Object.assign({}, S8.bur, { V: C('V<sub>e</sub>', null, 'V<sub>e</sub>') }) }), ['schema'], 'a.'),
        ...atelier(S8, ['equation'], 'b.'),
        partieOutil(M8.pH, 8, 'tangentes', { q: 'c. Détermine graphiquement le volume V<sub>e</sub> versé à l\'équivalence.', y: { min: 0, max: 12 }, correction: '<p>Méthode des tangentes${NB}: V<sub>e</sub> = 8,0 mL.</p>'.replace('${NB}', NB) }),
        ...atelier(S8, ['phrase'], 'd. Définition de l\'équivalence${NB}:'.replace('${NB}', NB)),
        ...atelier(S8, ['relation', 'valeur'], 'e.'),
        choix('f. Pourquoi le jaune d\'alizarine est-il inadapté${NB}?'.replace('${NB}', NB), [['z', 'sa zone de virage (10,2 – 12,1) n\'est pas dans le saut de pH'], ['c', 'il est coloré'], ['b', 'l\'éthylamine est une base']], 'z',
          '<p>Le saut de pH va d\'environ 9 à 3${NB}: la zone 10,2 – 12,1 est au-dessus. Le jaune d\'alizarine changerait de couleur dès le début du titrage.</p>'.replace('${NB}', NB),
          { indices: { c: 'Tous les indicateurs sont colorés${NB}: ce qui compte, c\'est leur zone de virage.'.replace('${NB}', NB), b: 'Compare la zone de virage au saut de pH lu sur la courbe.' } }),
        choix('g. Quel indicateur choisis-tu${NB}?'.replace('${NB}', NB), [['r', 'rouge de chlorophénol'], ['p', 'phénolphtaléine'], ['j', 'jaune d\'alizarine']], 'r',
          '<p>Le saut de pH va d\'environ 9 à 3 et le pH à l\'équivalence est voisin de 6${NB}: le rouge de chlorophénol (4,8 – 6,4) vire dans le saut.</p>'.replace('${NB}', NB),
          { surChoix: TI.surChoixIndic('ex8', IND8), indices: { p: 'La zone 8,2 – 9,9 est au bord du saut${NB}: l\'indicateur virerait avant l\'équivalence. Lis le pH à l\'équivalence (milieu du saut).'.replace('${NB}', NB), j: 'Vu à la question f${NB}: sa zone de virage n\'est pas dans le saut.'.replace('${NB}', NB) } })] },

    /* ---------------- 9 ---------------- */
    { id: '9', groupe: 'incert', titre: 'Aspirine 500 ou 1000${NB}?'.replace('${NB}', NB), desc: 'La concentration d\'abord, masse dans le sachet, incertitude, compatibilité.',
      contexte: `<p class="er-contexte">${SIT('9').enonce.replace(/\{(bur|bec)\.(c|V)\}/g, (m, r, g) => SIT('9')[r][g].t)}</p>
        <p class="er-contexte">${fr('u(m<sub>exp</sub>)', 'm<sub>exp</sub>')} = ${TI.exploiter.rac(`${TI.exploiter.carre(fr('u(V<sub>E</sub>)', 'V<sub>E</sub>'))} + ${TI.exploiter.carre(fr('u(c<sub>B</sub>)', 'c<sub>B</sub>'))} + ${TI.exploiter.carre(fr('u(V<sub>A</sub>)', 'V<sub>A</sub>'))}`)}${NB}; u(V<sub>A</sub>) = ${fr('0,1', '√3')} mL${NB}; u(c<sub>B</sub>) = 0,02 × 10<sup>−2</sup> ${MOLL}${NB}; u(V<sub>E</sub>) = 0,1 mL.</p>
        <p class="ti-petit">La feuille écrit u(c<sub>B</sub>) = 0,02 ${MOLL}${NB}: c'est une coquille (deux fois la concentration elle-même)${NB}; la correction utilise 0,02 × 10<sup>−2</sup> ${MOLL}.</p>`,
      parties: () => {
        const S = SIT('9'), cA = 1.00e-2 * 10.7 / 10.0, m = cA * 180 * 0.5000;
        const q = [0.1 / 10.7, 0.02 / 1.00, 0.1 / Math.sqrt(3) / 10.0], ur = Math.hypot(...q), um = ur * m, z = Math.abs(1 - m) / um;
        const etapes = atelier(S, ['valeur', 'masse']);
        return [
          ...atelier(S, ['equation'], 'a.'),
          complexe({ q: 'b. Détermine la masse m<sub>exp</sub> d\'aspirine dans le sachet.', label: 'm<sub>exp</sub> =', unite: 'g', valeur: m, rel: .02, affiche: cs(m, 3), reflexe: REFLEXE, etapes,
            diag: v => (proche(v, m / 50, .03) ? 'C\'est la masse dans les 10,0 mL prélevés${NB}: l\'aspirine du sachet est dans toute la fiole (500,0 mL).'.replace('${NB}', NB) : proche(v, cA * 0.5, .03) ? 'C\'est une quantité de matière${NB}: multiplie par M.'.replace('${NB}', NB) : null),
            correction: demo(['> la concentration d\'abord${NB}:'.replace('${NB}', NB), `c<sub>A</sub> = ${fr(`c<sub>B</sub>${NB}×${NB}V<sub>E</sub>`, 'V<sub>A</sub>')}`, `= ${fr('1,00 × 10<sup>−2</sup> × 10,7', '10,0')}`, `= ${sci(cA, 3)} ${MOLL}`,
              '> ensuite, la masse dans la fiole${NB}:'.replace('${NB}', NB), `c<sub>m</sub> = c<sub>A</sub>${NB}×${NB}M`, `= ${sci(cA, 3)} × 180`, `≈ ${fmt(cA * 180, 3)} ${GL}`, `m<sub>exp</sub> = c<sub>m</sub>${NB}×${NB}V<sub>fiole</sub>`, `= ${fmt(cA * 180, 3)} × 0,500`, `≈ ${c_(`${fmt(m, 3)} g`)}`]) }),
          nombre('c. Détermine l\'incertitude relative u(m<sub>exp</sub>)${NB}/${NB}m<sub>exp</sub>, en %.'.replace(/\$\{NB\}/g, NB), `${fr('u(m<sub>exp</sub>)', 'm<sub>exp</sub>')} =`, ur * 100, '%',
            demo([`${fr('u(m<sub>exp</sub>)', 'm<sub>exp</sub>')} = ${TI.exploiter.rac(`${TI.exploiter.carre(fr('0,1', '10,7'))} + ${TI.exploiter.carre(fr('0,02 × 10<sup>−2</sup>', '1,00 × 10<sup>−2</sup>'))} + ${TI.exploiter.carre(fr(`0,1${NB}/${NB}√3`, '10,0'))}`)}`, `≈ ${fmt(ur, 3)}`, `= ${c_(`${cs(ur * 100, 2)}${NB}%`)}`]),
            { rel: .05, affiche: cs(ur * 100, 2), diag: v => (proche(v, Math.hypot(0.1 / 10.7, 2, q[2]) * 100, .05) || proche(v, 200, .05) ? 'Avec u(c<sub>B</sub>) = 0,02 × 10<sup>−2</sup> ' + MOLL + ', le rapport u(c<sub>B</sub>)' + NB + '/' + NB + 'c<sub>B</sub> vaut 0,02.' : proche(v, (q[0] + q[1] + q[2]) * 100, .03) ? 'On additionne les <b>carrés</b>, puis on prend la racine carrée.' : proche(v, ur, .05) ? 'En %, on multiplie par 100.' : null) }),
          nombre('d. Déduis-en l\'incertitude-type u(m<sub>exp</sub>).', 'u(m<sub>exp</sub>) =', um, 'g',
            demo([`u(m<sub>exp</sub>) = ${fr('u(m<sub>exp</sub>)', 'm<sub>exp</sub>')}${NB}×${NB}m<sub>exp</sub>`, `= ${fmt(ur, 3)} × ${fmt(m, 4)}`, `≈ ${c_(`${fmt(um, 3)} g`)}`, `> m<sub>exp</sub> = 0,9630 g avec u(m<sub>exp</sub>) = 0,022 g (u avec deux chiffres significatifs)`]),
            { rel: .06, affiche: cs(um, 2), diag: v => (proche(v, ur, .05) || proche(v, ur * 100, .05) ? 'Multiplie l\'incertitude relative par m<sub>exp</sub>.' : null) }),
          choix('e. S\'agit-il d\'un sachet d\'aspirine 500 ou 1000 (masse en mg)${NB}?'.replace('${NB}', NB), [['1000', 'aspirine 1000'], ['500', 'aspirine 500']], '1000',
            demo([`> m<sub>exp</sub> = ${fmt(m, 4)} g ≈ 963 mg${NB}: aspirine 1000`.replace('${NB}', NB), `z = ${fr(`|m<sub>exp</sub> − m<sub>réf</sub>|`, 'u(m<sub>exp</sub>)')}`, `= ${fr(`|${fmt(m, 4)} − 1,000|`, fmt(um, 3))}`, `≈ ${fmt(z, 1)}`, `> z ≤ 2${NB}: les valeurs sont compatibles (la correction de la feuille trouve 1,6 en arrondissant)`.replace('${NB}', NB)]),
            { indices: { 500: `m<sub>exp</sub> ≈ ${fmt(m, 2)} g, soit environ ${Math.round(m * 1000)} mg${NB}: compare à 500 mg et 1${NB}000 mg.` } })];
      } },

    /* ---------------- 10 ---------------- */
    { id: '10', groupe: 'cond', titre: 'Interpréter un changement de pente', desc: 'Acide nitrique titré par la soude : le tableau des ions.',
      contexte: `<p class="er-contexte">Titrage d'une solution d'acide nitrique (H<sub>3</sub>O<sup>+</sup>(aq), NO<sub>3</sub><sup>−</sup>(aq)) de volume V<sub>S</sub> = 200 mL et de concentration c<sub>S</sub> = 1,0 × 10<sup>−2</sup> ${MOLL} par la ${TI.esp('soude')} de concentration c = 2,0 × 10<sup>−1</sup> ${MOLL}. Réaction${NB}: ${equation([[1, 'H3O^+'], [1, 'HO^-']], [[2, 'H2O']])}.</p>
        ${graphe({ courbes: [{ pts: points(v => M10.sigma(v) / 1000, 0, 20, 1), marques: true, ep: 0.01 }], droites: [{ x1: 0, y1: M10.sigma(0) / 1000, x2: 10, y2: M10.sigma(10) / 1000 }, { x1: 10, y1: M10.sigma(10) / 1000, x2: 20, y2: M10.sigma(20) / 1000 }],
          y: { nom: 'σ (S·m<tspan font-size="8" dy="-4">−1</tspan><tspan dy="4">)</tspan>', min: 0, max: 0.45, pas: 0.05, dec: 2 }, verticales: [{ x: 10, txt: 'V<tspan font-size="8" dy="3">e</tspan>' }], titre: 'σ en fonction du volume V de soude versé' })}
        <p class="er-contexte">λ(H<sub>3</sub>O<sup>+</sup>) = 35${NB}; λ(HO<sup>−</sup>) = 20${NB}; λ(Na<sup>+</sup>) = 5,0${NB}; λ(NO<sub>3</sub><sup>−</sup>) = 7,1 mS·m<sup>2</sup>·mol<sup>−1</sup>. Loi de Kohlrausch${NB}: ${P.loi(P.titrage('nitrique'))}</p>`,
      parties: () => lettre(P.parties(P.titrage('nitrique')), 'Interprète le changement de pente${NB}:'.replace('${NB}', NB)) },

    /* ---------------- 11 ---------------- */
    { id: '11', groupe: 'cond', titre: 'Exploiter une courbe', desc: 'Ammoniac titré par l\'acide chlorhydrique : intersection, c<sub>S</sub>, pentes.',
      contexte: `<p class="er-contexte">Titrage conductimétrique d'une solution d'${TI.esp('ammoniac')} de volume V<sub>S</sub> = 200 mL, de concentration c<sub>S</sub>, par l'${TI.esp('acide chlorhydrique')} de concentration c = 2,0 × 10<sup>−2</sup> ${MOLL}. Réaction${NB}: ${equation([[1, 'NH3'], [1, 'H3O^+']], [[1, 'NH4^+'], [1, 'H2O']])}.</p>
        <p class="er-contexte">λ(H<sub>3</sub>O<sup>+</sup>) = 35${NB}; λ(NH<sub>4</sub><sup>+</sup>) = 7,4${NB}; λ(Cl<sup>−</sup>) = 7,6 mS·m<sup>2</sup>·mol<sup>−1</sup>.</p>
        <p class="ti-petit">Courbe tracée en mS·m<sup>−1</sup> (sur la feuille, en S·m<sup>−1</sup>${NB}; la graduation «${NB}0,3${NB}» de l'axe y est 0,03).</p>`,
      parties: () => [
        partieIntersection(points(M11.sigma, 0, 20, 1).map(p => [p[0], +p[1].toFixed(1)]), 10, { q: 'a. Place les deux droites (fais glisser leurs extrémités), puis détermine le volume versé à l\'équivalence.' }),
        ...atelier(S11, ['schema'], 'Avec V<sub>e</sub> = 10,0 mL${NB}:'.replace('${NB}', NB)),
        ...atelier(S11, ['relation'], 'b.'), ...atelier(S11, ['valeur'], 'c.'),
        ...lettre(P.parties(P.titrage('ammoniac')), 'd. Interprète le changement de pente${NB}:'.replace('${NB}', NB))] },

    /* ---------------- 12 ---------------- */
    { id: '12', groupe: 'cond', titre: 'Réaction de précipitation', desc: 'Ions chlorure d\'une eau minérale titrés par le nitrate d\'argent.',
      contexte: `<p class="er-contexte">On prélève V<sub>S</sub> = 20,0 mL d'eau minérale dégazée, qu'on introduit dans un bécher avec environ 200 mL d'eau distillée et une cellule de conductimétrie. On ajoute progressivement une solution de nitrate d'argent (Ag<sup>+</sup>(aq), NO<sub>3</sub><sup>−</sup>(aq)) de concentration c = 20 mmol·L<sup>−1</sup>, sous agitation. Les ions chlorure réagissent avec les ions argent (précipité blanc de chlorure d'argent, transformation quasi totale)${NB}: ${equation([[1, 'Ag^+'], [1, 'Cl^-']], [[1, 'AgCl']])}.</p>
        <p class="er-contexte">M(Cl) = 35,5 ${TI.GMOL}${NB}; λ(Ag<sup>+</sup>) = 6,19${NB}; λ(NO<sub>3</sub><sup>−</sup>) = 7,1${NB}; λ(Cl<sup>−</sup>) = 7,63 mS·m<sup>2</sup>·mol<sup>−1</sup>.</p>`,
      parties: () => {
        const cS = 20e-3 * 11.4 / 20.0, cm = cS * 35.5 * 1000;
        return [
          ...atelier(Object.assign({}, S12, { bur: Object.assign({}, S12.bur, { V: C('V<sub>e</sub>', null, 'V<sub>e</sub>') }) }), ['schema', 'relation'], 'a.'),
          partieIntersection(P12, 11.4, { q: 'b. Le point d\'intersection des deux droites correspond à l\'équivalence. Place-les (fais glisser leurs extrémités), puis lis V<sub>e</sub>.', y: { nom: 'σ (µS·m<tspan font-size="8" dy="-4">−1</tspan><tspan dy="4">)</tspan>', min: 800, max: 880, pas: 20, dec: 0 } }),
          ...atelier(S12, ['valeur'], 'c. Avec V<sub>e</sub> = 11,4 mL${NB}:'.replace('${NB}', NB)),
          complexe({ q: 'd. Calcule la concentration massique c<sub>m</sub> des ions chlorure dans cette eau minérale, en mg·L<sup>−1</sup>.', label: 'c<sub>m</sub> =', unite: 'mg·L<sup>−1</sup>', valeur: cm, rel: .04, affiche: cs(cm, 2),
            reflexe: REFLEXE, etapes: [nombre(`Calcule c<sub>S</sub> (en ${MOLL}).`, 'c<sub>S</sub> =', cS, MOLL, demo([`c<sub>S</sub> = ${fr(`c${NB}×${NB}V<sub>e</sub>`, 'V<sub>S</sub>')}`, `= ${fr('2,0 × 10<sup>−2</sup> × 11,4', '20,0')}`, `≈ ${sci(cS, 3)} ${MOLL}`]), { rel: .04, affiche: '0,0114' }),
              nombre('Déduis-en c<sub>m</sub> en mg·L<sup>−1</sup>.', 'c<sub>m</sub> =', cm, 'mg·L<sup>−1</sup>', demo(['c<sub>m</sub> = c<sub>S</sub> × M', `= ${sci(cS, 3)} × 35,5`, `≈ ${fmt(cm / 1000, 3)} ${GL}`, `= ${fmt(cm, 0)} mg·L<sup>−1</sup>`]), { rel: .04, affiche: fmt(cm, 0) })],
            diag: v => (proche(v, cm / 1000, .04) ? 'C\'est en g·L<sup>−1</sup>${NB}: 1 g = 1${NB}000 mg.'.replace(/\$\{NB\}/g, NB) : proche(v, cm * 20 / 220, .05) ? 'Les 200 mL d\'eau ne comptent pas${NB}: divise par V<sub>S</sub> = 20,0 mL.'.replace('${NB}', NB) : null),
            correction: demo(['> la concentration d\'abord${NB}:'.replace('${NB}', NB), `c<sub>S</sub> = ${fr(`c${NB}×${NB}V<sub>e</sub>`, 'V<sub>S</sub>')}`, `= ${fr('2,0 × 10<sup>−2</sup> × 11,4', '20,0')}`, `≈ ${sci(cS, 3)} ${MOLL}`, '> l\'eau distillée ajoutée ne change pas la quantité d\'ions chlorure',
              `c<sub>m</sub> = c<sub>S</sub>${NB}×${NB}M`, `= ${sci(cS, 3)} × 35,5`, `≈ ${fmt(cm / 1000, 3)} ${GL}`, `≈ ${c_(`4,0 × 10<sup>2</sup> mg·L<sup>−1</sup>`)}`, '> la correction de la feuille arrondit d\'abord c<sub>S</sub> à 1,1 × 10<sup>−2</sup>${NB}: 3,9 × 10<sup>2</sup> mg·L<sup>−1</sup>, aussi accepté'.replace('${NB}', NB)]) }),
          ...lettre(P.parties(P.titrage('chlorure')), 'e. Interprète le changement de pente (l\'eau minérale est représentée par Na<sup>+</sup> + Cl<sup>−</sup>${NB}: ses autres ions ne varient pas)${NB}:'.replace(/\$\{NB\}/g, NB))];
      } },
  ];

  Object.assign(TI, { EXERCICES, GROUPES_EX, SIT_EX: { S7, S8, S11, S12 } });
})();
