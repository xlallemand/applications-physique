/* ============================================================
   Exercices du module 4 (application « Synthèse organique ») : les exercices 1 à 12
   de la feuille du chapitre 21, même ordre, même numérotation, guidés à partir des corrections.

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML), parties: [p] } ;
   chaque partie suit le format de SOR.PARTIES (modules/sor.js) avec p.q (question)
   et p.correction (correction détaillée, toujours disponible). Les questions
   « écrire », « montrer », « justifier » deviennent des choix entre plusieurs
   équations, formules ou explications ; les molécules sont dessinées par ORGA.
   Exercice 3 (sujet Métropole septembre 2022) : guidé par parties ; Q3 et Q14 sont des
   questions complexes : un champ, et « Je ne sais pas par où commencer » qui donne
   le réflexe (commencer par les quantités de matière) puis les étapes.
   Figures du sujet redessinées : courbe de titrage et courbes de distribution calculées
   (K_A = 10^−3,6, c_A = 8,8 × 10⁻² mol·L⁻¹, V_E = 11,0 mL), spectres IR schématiques.

   Valeurs vérifiées par un script. Écarts avec la feuille et les corrections :
     ex. 2 : la correction arrondit les quantités de matière à 0,16 mol (r₁ = 48 %, r₂ = 89 %) ;
       avec les valeurs exactes : m_th,1 = 18,3 g, r₁ ≈ 49 % ; m_th,2 = 19,0 g, r₂ ≈ 87 % ;
     ex. 3 : la correction n'est pas dans le fichier (labolycee.org) : rédigée ici ;
     ex. 4 e : « 3-hydroxypropane » est écrit propan-1-ol ;
     ex. 11 : noms des molécules repris (A 4-chloro-3-méthylpentan-2-ol, …) ; de A à C,
       la correction propose « E puis AE(Z) puis SN » : une seule substitution (réaction ①,
       OH remplacé par Cl) suffit ;
     ex. 12 : la feuille renvoie à « la Fiche 9 p. 460 » d'un manuel : remplacée par la
       banque de réactions du cours.
   ============================================================ */
(function () {
  'use strict';
  const SOR = window.SOR;
  const { o, fmt, cs, sci, fr, demo, CALC, mol, reaction: R, CATEGORIES, GMOL, MOLL, ENCRE, ENCRE2, ENCRE3, COUL, POLICE, f1 } = SOR;
  const NB = '\u00a0';
  const sans = h => String(h).replace(/<[^>]+>/g, '');
  const proche = (a, b, r) => Math.abs(a - b) <= r * Math.abs(b);
  const c = h => `<span class="c">${h}</span>`;
  // fabriques de parties
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, colonne: options.some(x => sans(x[1]).length > 22) }, opts);
  const nombre = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false, rel: .03, calc: true, cs: 2 }, opts);
  const scient = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'sci', q, label, valeur, unite, correction, cs: 2, rel: .03, calc: true }, opts);
  // catégorie de réaction (ids parmi substitution, addition, elimination, redox, acidobase)
  const categorie = (q, bonne, correction, ids, opts) => choix(q, CATEGORIES.filter(k => !ids || ids.indexOf(k[0]) >= 0), bonne, correction, Object.assign({ melanger: false, colonne: false }, opts));
  const donnees = l => `<div class="sor-donnees"><p><b>Données :</b></p><ul class="er-liste">${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`;

  /* Question complexe : un champ, « Valider », et « Je ne sais pas par où commencer »
     qui affiche le réflexe puis les étapes (p.reflexe, p.etapes) ; 1 point au mieux après les étapes
     (repris de circuit-rc/modules/exercices.js) */
  function complexe(p) {
    return Object.assign({ type: 'perso', monter(zone, api) {
      const d = document.createElement('div');
      d.className = 'sor-complexe';
      d.innerHTML = `<div class="ph-valeur"><span class="ph-lab">${p.label}</span><span data-ch></span><span class="ph-unite">${p.unite}</span>${CALC}</div>
        <div class="er-actions"><button type="button" class="btn-primary" data-v>Valider</button><button type="button" class="btn-secondary" data-e>Je ne sais pas par où commencer</button></div>
        <div class="sor-complexe-etapes" hidden></div>`;
      zone.appendChild(d);
      const ch = SOR.champ({ signe: false });
      d.querySelector('[data-ch]').appendChild(ch.el);
      const bV = d.querySelector('[data-v]'), bE = d.querySelector('[data-e]'), et = d.querySelector('.sor-complexe-etapes');
      const finir = () => { ch.desactiver(true); bV.disabled = true; bE.disabled = true; };
      const valider = () => {
        if (api.fini()) return;
        const v = SOR.lire(ch.input.value);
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
        et.innerHTML = `<p class="ph-msg"><b>Le réflexe :</b> ${p.reflexe}</p><div></div>`;
        SOR.question(et.lastElementChild, { parties: p.etapes.map(x => Object.assign({}, x)) }, { fin() { finir(); api.reussi(); } }, 'exercice');
        setTimeout(() => et.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
      };
      return { montrer() { ch.input.value = p.affiche || fmt(p.valeur); finir(); et.hidden = true; } };
    } }, p);
  }

  const GROUPES_EX = [
    { id: 'rendement', titre: 'Optimiser une synthèse, rendement' },
    { id: 'bac', titre: 'Sujet de bac' },
    { id: 'strategies', titre: 'Catégories de réactions et séquences réactionnelles' },
  ];

  /* ---------- valeurs (vérifiées par un script) ---------- */
  // ex. 2 : éthanoate de butyle, deux voies
  const E2 = { Vb: 15, db: .81, Mb: 74, Va: 9, da: 1.05, Ma: 60, Vh: 15.5, dh: 1.08, Mh: 102, Me: 116, m1: 9.0, m2: 16.5 };
  E2.mb = E2.Vb * E2.db; E2.nb = E2.mb / E2.Mb; E2.ma = E2.Va * E2.da; E2.na = E2.ma / E2.Ma; E2.mh = E2.Vh * E2.dh; E2.nh = E2.mh / E2.Mh;
  E2.n1 = Math.min(E2.nb, E2.na); E2.mth1 = E2.n1 * E2.Me; E2.r1 = E2.m1 / E2.mth1;
  E2.n2 = Math.min(E2.nb, E2.nh); E2.mth2 = E2.n2 * E2.Me; E2.r2 = E2.m2 / E2.mth2;
  // ex. 3 : acide méthanoïque (Métropole septembre 2022)
  const E3 = { V: 25.0e-3, cB: .20, VE: 11.0e-3, Vf: .250, M: 46.0, rho: 1.19, pH: 3.6, cA: 8.8e-2, KA: 1.75e-4, mEt: 11.5, MEt: 46.1, mAc: 11.5, nRest: .13 };
  E3.cS = E3.cB * E3.VE / E3.V; E3.n = E3.cS * E3.Vf; E3.m = E3.n * E3.M; E3.m1 = E3.rho * 1.0; E3.P = E3.m / E3.m1;
  E3.Ka = Math.pow(10, -E3.pH);
  E3.tau = (-E3.KA + Math.sqrt(E3.KA * E3.KA + 4 * E3.cA * E3.KA)) / (2 * E3.cA);
  E3.nEt = E3.mEt / E3.MEt; E3.nAc = E3.mAc / E3.M; E3.xmax = Math.min(E3.nEt, E3.nAc); E3.xf = E3.nAc - E3.nRest; E3.r = E3.xf / E3.xmax;

  /* ============================================================
     FIGURES DE L'EXERCICE 3
     ============================================================ */
  const T = (x, y, s, o2) => { o2 = o2 || {}; return `<text x="${f1(x)}" y="${f1(y)}" font-size="${o2.t || 12}" font-weight="${o2.g || 600}" fill="${o2.c || ENCRE}" text-anchor="${o2.a || 'middle'}" font-family="${POLICE}">${SOR.svgTxt(s, o2.t || 12)}</text>`; };
  const svgFig = (w, h, s, aria, max) => `<div class="sor-fig-cadre"><svg viewBox="0 0 ${w} ${h}" class="sor-figure" style="max-width:${max || Math.round(w * 1.3)}px" role="img" aria-label="${aria}">${s}</svg></div>`;
  // modèle du titrage : pH d'un mélange acide faible (c_A, V) + soude (c_B, V_b), électroneutralité résolue par dichotomie
  const KA3 = Math.pow(10, -3.6), KE = 1e-14;
  function pHTitrage(vb) {
    const Vt = E3.V + vb * 1e-3, Ct = E3.cS * E3.V / Vt, Na = E3.cB * vb * 1e-3 / Vt;
    let a = 0, b = 14;
    for (let k = 0; k < 60; k++) {
      const p = (a + b) / 2, h = Math.pow(10, -p);
      const ecart = h + Na - Ct * KA3 / (KA3 + h) - KE / h;
      if (ecart > 0) a = p; else b = p;
    }
    return (a + b) / 2;
  }
  // repère commun : x de 0 à 20 mL
  function repere(ymax, pasY, nomY, contenu) {
    const X0 = 46, Y0 = 210, L = 330, H = 180, X = v => X0 + v / 20 * L, Y = v => Y0 - v / ymax * H;
    let s = '';
    for (let v = 0; v <= 20; v += 2) s += `<line x1="${f1(X(v))}" y1="${Y0}" x2="${f1(X(v))}" y2="${Y0 - H}" stroke="${COUL.grille}" stroke-width="1"/>` + T(X(v), Y0 + 15, fmt(v, 1), { t: 10, g: 500, c: ENCRE2 });
    for (let v = 0; v <= ymax + 1e-9; v += pasY) s += `<line x1="${X0}" y1="${f1(Y(v))}" x2="${X0 + L}" y2="${f1(Y(v))}" stroke="${COUL.grille}" stroke-width="1"/>` + T(X0 - 6, Y(v) + 4, fmt(v), { t: 10, g: 500, c: ENCRE2, a: 'end' });
    s += `<line x1="${X0}" y1="${Y0}" x2="${X0 + L + 8}" y2="${Y0}" stroke="${ENCRE}" stroke-width="1.5"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y0 - H - 8}" stroke="${ENCRE}" stroke-width="1.5"/>`;
    s += T(X0 + L, Y0 + 30, 'V<sub>B</sub> (mL)', { t: 11, a: 'end' }) + T(X0 - 4, Y0 - H - 14, nomY, { t: 11, a: 'start' });
    return s + contenu(X, Y);
  }
  function figTitrage() {
    const s = repere(13, 1, 'pH', (X, Y) => {
      let pts = '';
      for (let v = 0; v <= 20.001; v += .1) pts += `${f1(X(v))},${f1(Y(pHTitrage(v)))} `;
      return `<polyline points="${pts}" fill="none" stroke="${COUL.e}" stroke-width="2"/>`;
    });
    return svgFig(400, 246, s, 'Courbe du titrage de 25,0 mL de solution S par la soude : saut de pH vers 11,0 mL', 520);
  }
  function figDistribution() {
    const s = repere(100, 20, 'Pourcentage (%)', (X, Y) => {
      let pa = '', pb = '';
      for (let v = 0; v <= 20.001; v += .1) {
        const h = Math.pow(10, -pHTitrage(v)), fa = 100 * h / (h + KA3);
        pa += `${f1(X(v))},${f1(Y(fa))} `; pb += `${f1(X(v))},${f1(Y(100 - fa))} `;
      }
      return `<polyline points="${pa}" fill="none" stroke="${COUL.Q}" stroke-width="2" stroke-dasharray="6 4"/><polyline points="${pb}" fill="none" stroke="${COUL.e}" stroke-width="2"/>`
        + T(X(1.2), Y(90), 'HCOOH', { t: 11, c: COUL.Q, a: 'start' }) + T(X(14), Y(90), 'HCOO<sup>−</sup>', { t: 11, c: COUL.eTexte, a: 'start' });
    });
    return svgFig(400, 246, s, 'Courbes de distribution de HCOOH (pointillés) et HCOO⁻ pendant le titrage : elles se croisent vers 5,5 mL', 520);
  }
  // spectre IR schématique : bandes [nombre d'onde, profondeur, largeur]
  function spectre(titre, bandes) {
    const X0 = 30, Y0 = 150, L = 300, H = 120, X = s => X0 + (4000 - s) / 3500 * L, Y = t => Y0 - t * H;
    let pts = '';
    for (let s = 4000; s >= 500; s -= 5) {
      let t = .92;
      bandes.forEach(b => { t -= b[1] * Math.exp(-Math.pow((s - b[0]) / b[2], 2)); });
      pts += `${f1(X(s))},${f1(Y(Math.max(.02, t)))} `;
    }
    let g = `<rect x="${X0}" y="${Y0 - H}" width="${L}" height="${H}" fill="none" stroke="${ENCRE2}" stroke-width="1"/>`;
    [3000, 2000, 1000].forEach(s => { g += `<line x1="${f1(X(s))}" y1="${Y0}" x2="${f1(X(s))}" y2="${Y0 + 4}" stroke="${ENCRE2}"/>` + T(X(s), Y0 + 16, fmt(s), { t: 10, g: 500, c: ENCRE2 }); });
    g += T(X0 + L / 2, Y0 + 32, 'Nombre d\'onde (cm<sup>−1</sup>)', { t: 10, g: 500 }) + T(X0 + L / 2, 20, titre, { t: 12 });
    g += `<text x="14" y="${Y0 - H / 2}" font-size="10" fill="${ENCRE2}" font-family="${POLICE}" text-anchor="middle" transform="rotate(-90 14 ${Y0 - H / 2})">Transmittance</text>`;
    return `<svg viewBox="0 0 345 190" class="sor-figure" role="img" aria-label="${titre}">${g}<polyline points="${pts}" fill="none" stroke="${ENCRE}" stroke-width="1.4"/></svg>`;
  }
  const figSpectres = () => `<div class="sor-figs2">${spectre('Spectre n°' + NB + '1', [[2985, .45, 30], [2940, .3, 25], [1725, .9, 22], [1380, .3, 14], [1180, .85, 28], [1000, .3, 15]])}${spectre('Spectre n°' + NB + '2', [[2950, .55, 320], [1710, .85, 28], [1400, .35, 20], [1210, .7, 30], [930, .3, 25]])}</div>`;

  /* ============================================================
     EXERCICES
     ============================================================ */
  const ACIDE = { s: 'CC(=O)O', nom: 'acide éthanoïque' }, EAU = { t: 'H<sub>2</sub>O', nom: 'eau' };
  const EXERCICES = [

    /* ---------- Exercice 1 ---------- */
    { id: '1', groupe: 'rendement', titre: 'Conditions expérimentales pour la synthèse d\'un arôme de banane', desc: 'Facteurs cinétiques, catalyseur, augmenter le rendement',
      contexte: `${R([{ s: 'CC(C)CCO', nom: '3-méthylbutan-1-ol' }, '+', ACIDE, '⇄', { s: 'CC(C)CCOC(C)=O', nom: 'éthanoate de 3-méthylbutyle' }, '+', EAU])}
        <p>La synthèse de l'éthanoate de 3-méthylbutyle ou acétate d'isoamyle, substance qui est utilisée pour aromatiser les médicaments, yaourts ou bonbons à la banane, se fait à chaud, en présence d'acide sulfurique, entre 20 mL d'alcool isoamylique et 20 mL d'acide acétique.</p>`,
      parties: [
        choix('1. Quels sont les facteurs cinétiques qui permettent de favoriser la formation du produit de la réaction ?', [['t', 'la température (chauffage) et la concentration des réactifs'], ['c', 'la couleur et le volume du ballon'], ['p', 'la pression et la lumière']], 't',
          '<p>On chauffe (température élevée) et on utilise les réactifs purs (concentrations élevées) : la réaction est plus rapide.</p>', { indices: { c: 'Ni la couleur ni le ballon n\'agissent sur la vitesse : cherche ce qui rend les chocs entre molécules plus fréquents ou plus efficaces.', p: 'Les réactifs sont liquides et la réaction n\'utilise pas de lumière : ici, on agit sur la température et les concentrations.' } }),
        choix('2. Quel est le rôle de l\'acide sulfurique ?', [['c', 'catalyseur : il accélère la réaction sans être consommé'], ['r', 'réactif : il est transformé en ester'], ['s', 'solvant']], 'c',
          '<p>L\'acide sulfurique est un catalyseur : il accélère la réaction, il n\'apparaît pas dans l\'équation et ne modifie pas l\'état final.</p>', { indices: { r: 'L\'acide sulfurique n\'apparaît pas dans l\'équation : il est régénéré, donc il n\'est pas consommé.', s: 'Le solvant est l\'espèce en grande quantité dans laquelle on dissout les autres ; ici, on n\'ajoute que quelques gouttes d\'acide sulfurique.' } }),
        choix('3. La transformation étant limitée, comment modifier le protocole expérimental pour augmenter le rendement ?', [['e', 'mettre un réactif en excès, ou éliminer un produit (eau ou ester) au fur et à mesure'], ['a', 'ajouter plus d\'acide sulfurique'], ['t', 'chauffer plus longtemps']], 'e',
          '<p>Un réactif en excès (souvent le moins cher) ou l\'élimination d\'un produit (Dean-Stark pour l\'eau, distillation de l\'ester) déplace l\'état final dans le sens direct.</p><p>Le catalyseur et la durée de chauffage n\'agissent que sur la vitesse.</p>', { indices: { a: 'Un catalyseur accélère la réaction, mais il ne change pas l\'état final : le rendement reste le même.', t: 'Une fois l\'équilibre atteint, prolonger le chauffage ne change plus rien.' } }),
      ] },

    /* ---------- Exercice 2 ---------- */
    { id: '2', groupe: 'rendement', titre: 'Protocoles', desc: 'Deux voies de synthèse de l\'éthanoate de butyle : quantités, rendements',
      contexte: `<p>L'éthanoate de butyle, présent dans les laques et vernis, peut être synthétisé au laboratoire par différents procédés.</p>
        <p><b>Voie de synthèse n° 1.</b> Dans un ballon de 50 mL, on introduit 15 mL de butan-1-ol, 9 mL d'acide éthanoïque pur et 1 mL d'acide sulfurique concentré (catalyseur). On ajoute quelques grains de pierre ponce, puis on adapte un réfrigérant à eau. Un chauffage à reflux est réalisé pendant une demi-heure à partir de l'ébullition. Après extraction, on recueille une masse de 9,0 g d'éthanoate de butyle.</p>
        <p>La réaction entre l'acide éthanoïque et le butan-1-ol se fait mole à mole, est athermique et lente. Pour une mole de chacun des réactifs, il se forme une mole d'éthanoate de butyle et une mole d'eau. La réaction inverse peut également se produire.</p>
        <p><b>Voie de synthèse n° 2.</b> Dans un erlenmeyer bien sec de 100 mL, on introduit 15 mL de butan-1-ol et 15,5 mL d'anhydride éthanoïque. On adapte un réfrigérant à air et on chauffe l'ensemble pendant vingt minutes à l'aide d'un bain-marie à 60 °C placé sur un agitateur magnétique. Après extraction, on recueille une masse de 16,5 g d'éthanoate de butyle.</p>
        <p>La réaction entre l'anhydride éthanoïque et le butan-1-ol se fait mole à mole, est légèrement exothermique et rapide. Pour une mole de chacun des réactifs, il se forme une mole d'éthanoate de butyle et une mole d'acide éthanoïque. La réaction inverse n'existe pas.</p>
        <div class="sor-figs2">${SYNTHESE.figure('reflux', { legendes: true, aria: 'Voie 1 : chauffage à reflux' })}${SYNTHESE.figure('air', { aria: 'Voie 2 : réfrigérant à air, bain-marie' })}</div>
        <div class="ph-tab-defile"><table class="ph-tableau"><thead><tr><th>Espèce</th><th>Formule</th><th>M (${GMOL})</th><th>Solubilité dans l'eau</th><th>Densité</th><th>θ<sub>éb</sub> (°C)</th></tr></thead><tbody>
          <tr><td>butan-1-ol</td><td>C<sub>4</sub>H<sub>10</sub>O</td><td>74</td><td>moyenne</td><td>0,81</td><td>117,5</td></tr>
          <tr><td>acide éthanoïque</td><td>C<sub>2</sub>H<sub>4</sub>O<sub>2</sub></td><td>60</td><td>grande</td><td>1,05</td><td>117,9</td></tr>
          <tr><td>anhydride éthanoïque</td><td>C<sub>4</sub>H<sub>6</sub>O<sub>3</sub></td><td>102</td><td>se décompose dans l'eau</td><td>1,08</td><td>139,5</td></tr>
          <tr><td>éthanoate de butyle</td><td>C<sub>6</sub>H<sub>12</sub>O<sub>2</sub></td><td>116</td><td>très peu soluble</td><td>0,88</td><td>126,5</td></tr></tbody></table></div>`,
      parties: [
        choix('1. a. Quels sont les réactifs mis en jeu ?', [['ok', 'voie 1 : butan-1-ol et acide éthanoïque ; voie 2 : butan-1-ol et anhydride éthanoïque'], ['s', 'voie 1 : butan-1-ol, acide éthanoïque et acide sulfurique ; voie 2 : butan-1-ol et anhydride éthanoïque'], ['e', 'butan-1-ol et éthanoate de butyle']], 'ok',
          '<p>L\'acide sulfurique est un catalyseur : ce n\'est pas un réactif. Voie 1 : butan-1-ol + acide éthanoïque ; voie 2 : butan-1-ol + anhydride éthanoïque.</p>', { indices: { s: 'L\'acide sulfurique n\'est pas transformé : c\'est un catalyseur, pas un réactif.', e: 'L\'éthanoate de butyle est l\'ester que l\'on fabrique : c\'est un produit.' } }),
        nombre('1. b. Calcule la quantité de matière de butan-1-ol (15 mL, dans les deux voies).', 'n<sub>butanol</sub> =', E2.nb, 'mol',
          demo(['m = ρ × V = d × ρ<sub>eau</sub> × V', `= 0,81 × 1,00 × 15`, `= ${fmt(E2.mb, 2)} g`, `n = ${fr('m', 'M')}`, `= ${fr(fmt(E2.mb, 2), '74')}`, `≈ ${cs(E2.nb, 2)} mol`]),
          { diag: v => (proche(v, 15 / 74, .03) ? 'Calcule d\'abord la masse : m = d × ρ<sub>eau</sub> × V, avec ρ<sub>eau</sub> = 1,00 g·mL<sup>−1</sup>.' : proche(v, 15 * .81 * 74, .05) ? 'n = m / M : on divise par M.' : '') }),
        nombre('1. b. (suite) Calcule la quantité de matière d\'acide éthanoïque (voie 1, 9 mL).', 'n<sub>acide</sub> =', E2.na, 'mol',
          demo(['m = d × ρ<sub>eau</sub> × V', '= 1,05 × 1,00 × 9', `≈ ${fmt(E2.ma, 2)} g`, `n = ${fr(fmt(E2.ma, 2), '60')}`, `≈ ${cs(E2.na, 2)} mol`]),
          { diag: v => (proche(v, 9 / 60, .03) ? 'Calcule d\'abord la masse : m = d × ρ<sub>eau</sub> × V.' : '') }),
        nombre('1. b. (fin) Calcule la quantité de matière d\'anhydride éthanoïque (voie 2, 15,5 mL).', 'n<sub>anhydride</sub> =', E2.nh, 'mol',
          demo(['m = d × ρ<sub>eau</sub> × V', '= 1,08 × 1,00 × 15,5', `≈ ${fmt(E2.mh, 1)} g`, `n = ${fr(fmt(E2.mh, 1), '102')}`, `≈ ${cs(E2.nh, 2)} mol`])),
        choix('2. Qu\'est-ce qu\'un catalyseur ? Quel est son rôle ?', [['ok', 'une espèce qui accélère la réaction sans être consommée ni modifier l\'état final'], ['r', 'une espèce qui augmente le rendement'], ['p', 'un réactif en excès']], 'ok',
          '<p>Un catalyseur accélère la réaction ; il est régénéré à la fin et ne change pas l\'état final (ni le rendement).</p>', { indices: { r: 'Un catalyseur fait arriver plus vite au même état final : il ne change pas le rendement.', p: 'Un réactif en excès est en partie consommé ; un catalyseur est régénéré.' } }),
        choix('3. Dans la voie 2, pourquoi l\'erlenmeyer utilisé doit-il être bien sec ?', [['ok', 'l\'anhydride éthanoïque se décompose dans l\'eau (il réagit avec elle)'], ['e', 'l\'eau ferait déborder l\'erlenmeyer'], ['s', 'l\'ester est soluble dans l\'eau']], 'ok',
          '<p>L\'anhydride éthanoïque réagit avec l\'eau (il donne de l\'acide éthanoïque) : il serait perdu pour la synthèse.</p>', { indices: { e: 'Quelques gouttes d\'eau ne changent pas le volume : cherche avec quel réactif l\'eau peut réagir.', s: 'L\'éthanoate de butyle est très peu soluble dans l\'eau ; le problème vient d\'un des réactifs.' } }),
        choix('4. a. Que signifient les termes « athermique » et « exothermique » ?', [['ok', 'athermique : pas de transfert thermique avec l\'extérieur ; exothermique : la réaction libère de l\'énergie (transfert thermique vers l\'extérieur)'], ['inv', 'athermique : libère de l\'énergie ; exothermique : n\'échange pas d\'énergie'], ['f', 'athermique : se fait à froid ; exothermique : se fait à chaud']], 'ok',
          '<p>Athermique : aucun transfert thermique. Exothermique : la réaction cède de l\'énergie au milieu extérieur (le mélange s\'échauffe).</p>', { indices: { inv: 'C\'est l\'inverse : « a- » signifie « sans » et « exo- » signifie « vers l\'extérieur ».', f: 'Ces mots ne disent pas à quelle température on travaille, mais si la réaction échange de l\'énergie avec l\'extérieur.' } }),
        choix('4. b. Justifie le choix des températures de chauffage et du type de réfrigérant.', [['ok', 'voie 1 : réaction lente, on chauffe fort (ébullition) : réfrigérant à eau pour condenser les vapeurs ; voie 2 : réaction rapide et exothermique, chauffage modéré (60 °C) : un réfrigérant à air suffit'], ['inv', 'voie 1 : réaction rapide, chauffage modéré ; voie 2 : réaction lente, chauffage à ébullition'], ['m', 'les deux montages sont interchangeables']], 'ok',
          '<p>Voie 1 : réaction lente et athermique, il faut chauffer à ébullition pour l\'accélérer ; les vapeurs abondantes sont condensées par un réfrigérant à eau.</p><p>Voie 2 : réaction rapide, qui libère déjà de l\'énergie ; 60 °C suffit, loin des températures d\'ébullition : peu de vapeurs, un réfrigérant à air suffit.</p>', { indices: { inv: 'Compare les durées et les températures du protocole : c\'est la voie 1 que l\'on chauffe à ébullition, car elle est lente.', m: 'Un réfrigérant à air ne suffirait pas à condenser les vapeurs abondantes d\'un mélange à ébullition.' } }),
        nombre('5. Voie 1 : détermine la masse théorique d\'éthanoate de butyle.', 'm<sub>th,1</sub> =', E2.mth1, 'g',
          demo([`> Réaction mole à mole : ${cs(E2.na, 3)} mol d'acide < ${cs(E2.nb, 3)} mol de butanol : l'acide est limitant.`, `n<sub>th</sub> = x<sub>max</sub> ≈ ${cs(E2.n1, 3)} mol`, 'm<sub>th</sub> = n<sub>th</sub> × M(ester)', `= ${cs(E2.n1, 3)} × 116`, `≈ ${cs(E2.mth1, 3)} g`]),
          { cs: 3, diag: v => (proche(v, E2.nb * E2.Me, .02) ? 'Le butanol n\'est pas limitant : compare les quantités de matière des deux réactifs.' : '') }),
        nombre('5. (suite) Voie 2 : détermine la masse théorique d\'éthanoate de butyle.', 'm<sub>th,2</sub> =', E2.mth2, 'g',
          demo([`> Mole à mole : n(anhydride) ≈ ${cs(E2.nh, 3)} mol et n(butanol) ≈ ${cs(E2.nb, 3)} mol, presque égales.`, `n<sub>th</sub> = x<sub>max</sub> ≈ ${cs(E2.n2, 3)} mol`, 'm<sub>th</sub> = n<sub>th</sub> × M(ester)', `= ${cs(E2.n2, 3)} × 116`, `≈ ${cs(E2.mth2, 3)} g`]), { cs: 3 }),
        nombre('6. a. Calcule le rendement de la voie 1.', 'r<sub>1</sub> =', E2.r1 * 100, '%',
          demo([`r = ${fr('m<sub>exp</sub>', 'm<sub>th</sub>')}`, `= ${fr('9,0', cs(E2.mth1, 3))}`, `≈ ${fmt(E2.r1 * 100, 0)} %`]),
          { affiche: fmt(E2.r1 * 100, 0), diag: v => (proche(v, E2.r1, .03) ? 'Exprime le rendement en pourcentage.' : proche(v, 100 / E2.r1, .03) ? 'C\'est l\'inverse : r = m<sub>exp</sub> / m<sub>th</sub>.' : '') }),
        nombre('6. a. (suite) Calcule le rendement de la voie 2.', 'r<sub>2</sub> =', E2.r2 * 100, '%',
          demo([`r = ${fr('m<sub>exp</sub>', 'm<sub>th</sub>')}`, `= ${fr('16,5', cs(E2.mth2, 3))}`, `≈ ${fmt(E2.r2 * 100, 0)} %`]),
          { affiche: fmt(E2.r2 * 100, 0), diag: v => (proche(v, E2.r2, .03) ? 'Exprime le rendement en pourcentage.' : '') }),
        choix('6. b. Comment peut-on expliquer leur différence ?', [['ok', 'la voie 1 est une transformation limitée (la réaction inverse se produit) ; la voie 2 est totale (pas de réaction inverse)'], ['c', 'la voie 1 n\'a pas assez de catalyseur'], ['t', 'la voie 2 dure moins longtemps']], 'ok',
          '<p>Voie 1 : l\'estérification est limitée par l\'hydrolyse de l\'ester (réaction inverse), l\'état final est un équilibre. Voie 2 : pas de réaction inverse, la transformation est totale ; les pertes viennent seulement de l\'extraction.</p>', { indices: { c: 'Le catalyseur ne change que la vitesse, pas l\'état final.', t: 'La durée ne fixe pas le rendement : une transformation limitée s\'arrête avant la consommation totale, même si on attend longtemps.' } }),
        choix('7. Laquelle des deux synthèses est la plus efficace ?', [['2', 'la voie 2 : meilleur rendement, plus rapide, à plus basse température'], ['1', 'la voie 1 : elle utilise un catalyseur']], '2',
          `<p>Voie 2 : r ≈ ${fmt(E2.r2 * 100, 0)} % en 20 min à 60 °C, contre r ≈ ${fmt(E2.r1 * 100, 0)} % en 30 min à ébullition.</p>`, { indices: { '1': 'La voie 1 a besoin d\'un catalyseur parce qu\'elle est lente ; son rendement est plus faible et le chauffage plus fort.' } }),
      ] },

    /* ---------- Exercice 3 : sujet Métropole septembre 2022 ---------- */
    { id: '3', groupe: 'bac', titre: 'L\'acide méthanoïque (Métropole, septembre 2022)', desc: 'Titrage, titre massique, K<sub>A</sub>, synthèse du méthanoate d\'éthyle, rendement',
      contexte: `<p>L'acide méthanoïque, ou acide formique, est produit par des fourmis rouges qui l'utilisent pour se défendre. Il est synthétisé dans l'industrie pour être utilisé dans de nombreux domaines comme le textile, l'agroalimentaire, ou encore la fabrication de solvants.</p>
        <p>Les objectifs de cet exercice sont d'étudier les propriétés acido-basiques de l'acide méthanoïque puis son utilisation dans la synthèse du méthanoate d'éthyle qui est un solvant organique.</p>
        ${donnees(['couple acide-base acide méthanoïque / ion méthanoate : HCOOH(aq) / HCOO<sup>−</sup>(aq) ;',
          'bandes d\'absorption en IR : C=O 1 700 − 1 800 cm<sup>−1</sup> (forte et mince) ; O–H (acide carboxylique) 2 500 − 3 200 cm<sup>−1</sup> (forte et large) ; C–H 2 800 − 3 000 cm<sup>−1</sup> (forte et mince) ;',
          `acide méthanoïque CH<sub>2</sub>O<sub>2</sub> : M = 46,0 ${GMOL}, θ<sub>éb</sub> = 101 °C ; éthanol C<sub>2</sub>H<sub>6</sub>O : M = 46,1 ${GMOL}, θ<sub>éb</sub> = 79 °C ;`,
          `méthanoate d'éthyle C<sub>3</sub>H<sub>6</sub>O<sub>2</sub> : M = 74,1 ${GMOL}, θ<sub>éb</sub> = 54 °C ; eau : M = 18,0 ${GMOL}, θ<sub>éb</sub> = 100 °C ;`,
          'sur l\'étiquette du flacon d\'acide méthanoïque concentré commercial utilisé, on lit que le titre massique minimum est de 85 %. La densité mesurée de ce produit vaut 1,19.'])}
        <p><b>1. Propriétés acido-basiques de l'acide méthanoïque.</b> Une solution aqueuse d'acide méthanoïque, notée S, est préparée à partir de 1,0 mL d'acide méthanoïque concentré commercial dilué dans une fiole jaugée de 250 mL. Le titrage d'un volume V = 25,0 mL de solution S est réalisé et suivi par pH-métrie. La solution titrante est une solution aqueuse d'hydroxyde de sodium de concentration c<sub>B</sub> = 0,20 ${MOLL}.</p>
        <p class="sor-fig-t">Figure 1. Courbe du titrage suivi par pH-métrie</p>${figTitrage()}
        <p class="sor-fig-t">Figure 2. Courbes de distribution obtenues à partir des mesures de pH</p>${figDistribution()}
        <p>La valeur tabulée de la constante d'acidité du couple est 1,75 × 10<sup>−4</sup> à 25 °C. On étudie ensuite une solution d'acide méthanoïque de concentration apportée c<sub>A</sub> ; un programme en Python calcule le taux d'avancement final, solution d'une équation A·τ<sub>f</sub><sup>2</sup> + B·τ<sub>f</sub> + C = 0. Pour c<sub>A</sub> = 8,8 × 10<sup>−2</sup> ${MOLL} et K<sub>A</sub> = 1,75 × 10<sup>−4</sup>, il affiche tau1 = −0,046 et tau2 = 0,044.</p>
        <p><b>2. Synthèse du méthanoate d'éthyle.</b></p>${R([{ t: 'HCOOH', nom: 'acide méthanoïque' }, '+', { s: 'CCO', nom: 'éthanol' }, '⇄', { s: 'O=COCC', nom: 'méthanoate d\'éthyle' }, '+', EAU])}
        <p>Protocole : introduire dans un ballon 11,5 g d'éthanol, 11,5 g d'acide méthanoïque, 5 gouttes d'acide sulfurique concentré et quelques grains de pierre ponce ; chauffer à reflux durant 45 min ; laisser refroidir. Un titrage de l'acide méthanoïque restant à la fin de la synthèse donne 0,13 mol.</p>`,
      parties: [
        choix('Q1. Écrire l\'équation de la réaction support du titrage.', [['ok', 'HCOOH(aq) + HO<sup>−</sup>(aq) → HCOO<sup>−</sup>(aq) + H<sub>2</sub>O(ℓ)'], ['eau', 'HCOOH(aq) + H<sub>2</sub>O(ℓ) ⇄ HCOO<sup>−</sup>(aq) + H<sub>3</sub>O<sup>+</sup>(aq)'], ['na', 'HCOOH(aq) + Na<sup>+</sup>(aq) → HCOONa(aq) + H<sup>+</sup>(aq)']], 'ok',
          '<p>L\'acide HCOOH réagit avec la base HO<sup>−</sup> de la solution titrante (réaction rapide et totale) : HCOOH(aq) + HO<sup>−</sup>(aq) → HCOO<sup>−</sup>(aq) + H<sub>2</sub>O(ℓ).</p>', { indices: { eau: 'Cette réaction avec l\'eau est limitée ; la réaction de titrage a lieu avec la solution titrante, donc avec HO<sup>−</sup>.', na: 'L\'ion Na<sup>+</sup> est spectateur : c\'est la base HO<sup>−</sup> de la soude qui réagit avec l\'acide.' } }),
        nombre('Q2. Lis le volume à l\'équivalence sur la figure 1 (milieu du saut de pH).', 'V<sub>E</sub> =', 11.0, 'mL',
          '<p>Le saut de pH a lieu vers 11 mL : V<sub>E</sub> ≈ 11,0 mL (méthode des tangentes ou dérivée maximale).</p>', { tol: .4, cs: null, affiche: '11,0', calc: false }),
        scient('Q2. (suite) Détermine la concentration en acide méthanoïque de la solution S.', 'c<sub>S</sub> =', E3.cS, MOLL,
          demo(['> À l\'équivalence, les réactifs ont été introduits dans les proportions stœchiométriques (1 pour 1) :', 'c<sub>S</sub> × V = c<sub>B</sub> × V<sub>E</sub>', `c<sub>S</sub> = ${fr('c<sub>B</sub> × V<sub>E</sub>', 'V')}`, `= ${fr('0,20 × 11,0', '25,0')}`, `= ${sci(E3.cS, 2)} ${MOLL}`]),
          { diag: v => (proche(v, E3.V / (E3.cB * E3.VE), .05) || proche(v, E3.cB * E3.V / E3.VE, .03) ? 'c<sub>S</sub> = c<sub>B</sub> × V<sub>E</sub> / V.' : '') }),
        complexe({ q: 'Q3. En déduire la valeur du titre massique d\'acide méthanoïque de la bouteille utilisée.', label: 'P =', unite: '%', valeur: E3.P * 100, rel: .03, affiche: fmt(E3.P * 100, 0),
          diag: v => (proche(v, E3.P, .03) ? 'Exprime le titre massique en pourcentage.' : proche(v, E3.m * 100, .03) ? 'Divise la masse d\'acide par la masse de 1,0 mL de produit commercial.' : ''),
          reflexe: 'commencer par les quantités de matière : n d\'acide dans les 250 mL de S (tout vient du 1,0 mL de produit commercial), puis la masse d\'acide, et la comparer à la masse de 1,0 mL de produit.',
          correction: demo(['n = c<sub>S</sub> × V<sub>fiole</sub>', `= 8,8 × 10<sup>−2</sup> × 0,250`, `= ${sci(E3.n, 2)} mol`, 'm<sub>acide</sub> = n × M', `= ${sci(E3.n, 2)} × 46,0`, `≈ ${fmt(E3.m, 2)} g`, 'm<sub>produit</sub> = d × ρ<sub>eau</sub> × V', '= 1,19 × 1,00 × 1,0', '= 1,19 g', `P = ${fr(fmt(E3.m, 2), '1,19')}`, `≈ ${fmt(E3.P * 100, 0)} %`]),
          etapes: [
            scient('a. Quantité de matière d\'acide dans les 250 mL de solution S :', 'n =', E3.n, 'mol', demo(['n = c<sub>S</sub> × V<sub>fiole</sub>', '= 8,8 × 10<sup>−2</sup> × 0,250', `= ${sci(E3.n, 2)} mol`]),
              { diag: v => (proche(v, E3.cS * E3.V, .03) ? 'Toute la fiole (250 mL) contient l\'acide du 1,0 mL de produit, pas seulement la prise de 25,0 mL.' : '') }),
            nombre('b. Masse d\'acide méthanoïque correspondante :', 'm<sub>acide</sub> =', E3.m, 'g', demo(['m = n × M', `= ${sci(E3.n, 2)} × 46,0`, `≈ ${fmt(E3.m, 2)} g`]), { cs: 3 }),
            nombre('c. Masse de 1,0 mL de produit commercial (d = 1,19) :', 'm<sub>produit</sub> =', 1.19, 'g', demo(['m = d × ρ<sub>eau</sub> × V', '= 1,19 × 1,00 × 1,0', '= 1,19 g']), { cs: 3 }),
            nombre('d. Titre massique :', 'P =', E3.P * 100, '%', demo([`P = ${fr('m<sub>acide</sub>', 'm<sub>produit</sub>')}`, `= ${fr(fmt(E3.m, 2), '1,19')}`, `≈ ${fmt(E3.P * 100, 0)} %`]), { affiche: fmt(E3.P * 100, 0) }),
          ] }),
        choix('Q3. (suite) Commenter.', [['ok', 'P ≈ 85 % : conforme à l\'étiquette (titre minimum 85 %)'], ['n', 'P est inférieur à 85 % : non conforme'], ['s', 'P est très supérieur à 85 %']], 'ok',
          '<p>Le titre trouvé (≈ 85 %) correspond au minimum indiqué : le produit est conforme, aux incertitudes de lecture près.</p>', { indices: { n: 'Compare avec ta valeur de P : elle est égale au minimum annoncé, à l\'incertitude de lecture près.', s: 'L\'écart entre ta valeur et 85 % est très petit : il ne dépasse pas les incertitudes de lecture.' } }),
        choix('Q4. Écrire l\'équation de la réaction dont la constante d\'équilibre est la constante d\'acidité K<sub>A</sub> du couple.', [['ok', 'HCOOH(aq) + H<sub>2</sub>O(ℓ) ⇄ HCOO<sup>−</sup>(aq) + H<sub>3</sub>O<sup>+</sup>(aq)'], ['b', 'HCOO<sup>−</sup>(aq) + H<sub>2</sub>O(ℓ) ⇄ HCOOH(aq) + HO<sup>−</sup>(aq)'], ['t', 'HCOOH(aq) + HO<sup>−</sup>(aq) → HCOO<sup>−</sup>(aq) + H<sub>2</sub>O(ℓ)']], 'ok',
          '<p>K<sub>A</sub> est la constante de la réaction de l\'acide avec l\'eau : HCOOH(aq) + H<sub>2</sub>O(ℓ) ⇄ HCOO<sup>−</sup>(aq) + H<sub>3</sub>O<sup>+</sup>(aq).</p>', { indices: { b: 'Ici, c\'est la base HCOO<sup>−</sup> qui réagit avec l\'eau ; K<sub>A</sub> correspond à la réaction de l\'acide avec l\'eau.', t: 'C\'est la réaction du titrage, avec HO<sup>−</sup> ; K<sub>A</sub> correspond à la réaction de l\'acide avec l\'eau.' } }),
        nombre('Q5. Sur la figure 2, les deux espèces sont à 50 % pour V<sub>B</sub> = V<sub>E</sub> / 2 = 5,5 mL : à ce point, pH = pK<sub>A</sub>. Lis le pH correspondant sur la figure 1.', 'pH =', E3.pH, '',
          '<p>À la demi-équivalence (5,5 mL), [HCOOH] = [HCOO<sup>−</sup>] : pH = pK<sub>A</sub> ≈ 3,6.</p>', { tol: .15, cs: null, affiche: '3,6', calc: false }),
        scient('Q5. (suite) Estime la constante d\'acidité K<sub>A</sub>.', 'K<sub>A</sub> =', E3.Ka, '',
          demo(['K<sub>A</sub> = 10<sup>−pK<sub>A</sub></sup>', '= 10<sup>−3,6</sup>', `≈ ${sci(E3.Ka, 2)}`]), { rel: .3, diag: v => (proche(v, 3.6, .05) ? 'C\'est le pK<sub>A</sub> : K<sub>A</sub> = 10<sup>−pK<sub>A</sub></sup>.' : '') }),
        choix('Q6. Identifier une des causes de l\'écart avec la valeur tabulée (1,75 × 10<sup>−4</sup> à 25 °C).', [['ok', 'la température du titrage n\'est peut-être pas 25 °C (ou : lecture imprécise du pH, pH-mètre mal étalonné)'], ['v', 'le volume de soude est trop grand'], ['c', 'la concentration de la soude change K<sub>A</sub>']], 'ok',
          '<p>K<sub>A</sub> dépend de la température ; la lecture graphique du pH et l\'étalonnage du pH-mètre introduisent aussi des incertitudes (une erreur de 0,1 sur le pH change K<sub>A</sub> de 25 %).</p>', { indices: { v: 'Le volume versé à l\'équivalence dépend de l\'acide dosé : il ne modifie pas la constante K<sub>A</sub>.', c: 'K<sub>A</sub> ne dépend que de la température, pas des concentrations.' } }),
        choix('Q7. Pour montrer que Q<sub>r</sub> = [H<sub>3</sub>O<sup>+</sup>]<sup>2</sup> / ((c<sub>A</sub> − [H<sub>3</sub>O<sup>+</sup>]) · c°), on utilise :', [['ok', 'Q<sub>r</sub> = [HCOO<sup>−</sup>]·[H<sub>3</sub>O<sup>+</sup>] / ([HCOOH]·c°), avec [HCOO<sup>−</sup>] = [H<sub>3</sub>O<sup>+</sup>] et [HCOOH] = c<sub>A</sub> − [H<sub>3</sub>O<sup>+</sup>]'], ['eau', 'Q<sub>r</sub> = [HCOO<sup>−</sup>]·[H<sub>3</sub>O<sup>+</sup>] / ([HCOOH]·[H<sub>2</sub>O])'], ['inv', 'Q<sub>r</sub> = [HCOOH]·c° / ([HCOO<sup>−</sup>]·[H<sub>3</sub>O<sup>+</sup>])']], 'ok',
          demo(['Q<sub>r</sub> = [HCOO<sup>−</sup>]·[H<sub>3</sub>O<sup>+</sup>] / ([HCOOH]·c°)', '> Les ions formés le sont en même quantité : [HCOO<sup>−</sup>] = [H<sub>3</sub>O<sup>+</sup>].', '> L\'acide restant : [HCOOH] = c<sub>A</sub> − [H<sub>3</sub>O<sup>+</sup>].', 'Q<sub>r</sub> = [H<sub>3</sub>O<sup>+</sup>]<sup>2</sup> / ((c<sub>A</sub> − [H<sub>3</sub>O<sup>+</sup>])·c°)']), { indices: { eau: 'L\'eau est le solvant : elle n\'apparaît pas dans le quotient de réaction ; on utilise la concentration standard c°.', inv: 'Le quotient est à l\'envers : les produits sont au numérateur, les réactifs au dénominateur.' } }),
        choix('Q8. Pour obtenir K<sub>A</sub> = τ<sub>f</sub><sup>2</sup>·c<sub>A</sub> / ((1 − τ<sub>f</sub>)·c°), on remplace dans Q<sub>r,éq</sub> :', [['ok', '[H<sub>3</sub>O<sup>+</sup>]<sub>éq</sub> = τ<sub>f</sub> · c<sub>A</sub>'], ['i', '[H<sub>3</sub>O<sup>+</sup>]<sub>éq</sub> = c<sub>A</sub> / τ<sub>f</sub>'], ['u', '[H<sub>3</sub>O<sup>+</sup>]<sub>éq</sub> = (1 − τ<sub>f</sub>) · c<sub>A</sub>']], 'ok',
          demo(['τ<sub>f</sub> = x<sub>f</sub> / x<sub>max</sub> = [H<sub>3</sub>O<sup>+</sup>]<sub>éq</sub> / c<sub>A</sub>', 'donc [H<sub>3</sub>O<sup>+</sup>]<sub>éq</sub> = τ<sub>f</sub> · c<sub>A</sub>', 'K<sub>A</sub> = τ<sub>f</sub><sup>2</sup>·c<sub>A</sub><sup>2</sup> / ((c<sub>A</sub> − τ<sub>f</sub>·c<sub>A</sub>)·c°)', '= τ<sub>f</sub><sup>2</sup>·c<sub>A</sub> / ((1 − τ<sub>f</sub>)·c°)']), { indices: { i: 'τ<sub>f</sub> est plus petit que 1 : c<sub>A</sub> / τ<sub>f</sub> serait plus grand que c<sub>A</sub>, ce qui est impossible.', u: '(1 − τ<sub>f</sub>) · c<sub>A</sub> est la concentration de l\'acide restant, pas celle des ions formés.' } }),
        choix('Q9. Compléter les lignes 11, 12 et 13 du programme (A·τ<sup>2</sup> + B·τ + C = 0).', [['ok', 'A = cA ; B = KA*c0 ; C = −KA*c0'], ['s', 'A = cA ; B = −KA*c0 ; C = KA*c0'], ['k', 'A = KA ; B = cA ; C = −c0']], 'ok',
          demo(['K<sub>A</sub>·(1 − τ)·c° = τ<sup>2</sup>·c<sub>A</sub>', 'c<sub>A</sub>·τ<sup>2</sup> + K<sub>A</sub>·c°·τ − K<sub>A</sub>·c° = 0', '> A = cA ; B = KA*c0 ; C = −KA*c0']), { indices: { s: 'Les signes de B et de C sont inversés : développe K<sub>A</sub>·c°·(1 − τ) = c<sub>A</sub>·τ<sup>2</sup>, puis mets tout du même côté.', k: 'Le coefficient A est celui de τ<sup>2</sup> : c\'est c<sub>A</sub>.' } }),
        choix('Q10. L\'acide méthanoïque est-il un acide fort ou faible dans l\'eau ?', [['f', 'faible : τ<sub>f</sub> = 0,044 < 1 (la solution négative n\'a pas de sens)'], ['F', 'fort : τ<sub>f</sub> est positif']], 'f',
          `<p>Seule τ<sub>2</sub> = 0,044 a un sens (un taux est compris entre 0 et 1). τ<sub>f</sub> < 1 : la réaction avec l'eau est limitée, l'acide est faible (vérification : τ<sub>f</sub> ≈ ${fmt(E3.tau, 3)}).</p>`, { indices: { F: 'Un taux d\'avancement est toujours positif ; un acide fort aurait τ<sub>f</sub> = 1.' } }),
        choix(`Q11. Formule semi-développée du méthanoate d'éthyle et famille fonctionnelle :`, [['ok', 'H–CO–O–CH<sub>2</sub>–CH<sub>3</sub> : groupe ester, famille des esters'], ['a', 'CH<sub>3</sub>–CH<sub>2</sub>–COOH : famille des acides carboxyliques'], ['c', 'CH<sub>3</sub>–CO–O–CH<sub>3</sub> : famille des esters']], 'ok',
          `<div class="sor-reaction">${mol('O=COCC', { nom: 'méthanoate d\'éthyle', ecriture: 'semi', entourer: true })}</div><p>Groupe caractéristique ester –CO–O– : famille des esters.</p>`, { indices: { a: 'Cette formule est celle de l\'acide propanoïque (groupe –COOH) : un ester a un groupe –CO–O– entre deux parties de la molécule.', c: 'C\'est l\'éthanoate de méthyle : « méthanoate » vient de l\'acide à 1 carbone, « éthyle » de l\'alcool à 2 carbones.' } }),
        choix(`Q12. Attribuer chaque spectre à l'espèce correspondante.${figSpectres()}`, [['ok', 'spectre 1 : méthanoate d\'éthyle ; spectre 2 : acide méthanoïque'], ['inv', 'spectre 1 : acide méthanoïque ; spectre 2 : méthanoate d\'éthyle']], 'ok',
          '<p>Le spectre 2 a une bande forte et large entre 2 500 et 3 200 cm<sup>−1</sup> (O–H d\'un acide carboxylique) : c\'est l\'acide. Le spectre 1 n\'a pas cette bande, mais une bande C=O vers 1 720 cm<sup>−1</sup> : c\'est l\'ester.</p>', { indices: { inv: 'La bande O–H très large entre 2 500 et 3 200 cm<sup>−1</sup> est celle d\'un acide carboxylique : repère sur quel spectre elle se trouve.' } }),
        choix('Q13. Citer un intérêt à l\'utilisation d\'un montage à reflux.', [['ok', 'chauffer pour accélérer la réaction, sans perte de matière (les vapeurs sont condensées et retombent)'], ['r', 'augmenter le rendement'], ['s', 'séparer l\'ester formé']], 'ok',
          '<p>La température élevée accélère la réaction ; le réfrigérant condense les vapeurs, qui retombent dans le ballon : pas de perte de réactifs ni de produits.</p>', { indices: { r: 'Chauffer accélère la réaction, mais l\'état final de l\'estérification reste le même.', s: 'Le reflux renvoie toutes les vapeurs dans le ballon : il ne sépare rien. Pour séparer, on distille.' } }),
        complexe({ q: 'Q14. Calculer le rendement de cette synthèse.', label: 'r =', unite: '%', valeur: E3.r * 100, rel: .04, affiche: fmt(E3.r * 100, 0),
          diag: v => (proche(v, 13 / 25 * 100, .04) || proche(v, 52, .04) ? 'Les 0,13 mol sont l\'acide qui reste : l\'acide qui a réagi vaut n<sub>i</sub> − 0,13.' : proche(v, E3.r, .04) ? 'Exprime le rendement en pourcentage.' : ''),
          reflexe: 'commencer par les quantités de matière initiales des deux réactifs (n = m / M), trouver le réactif limitant et x<sub>max</sub>, puis l\'avancement final à partir de l\'acide restant.',
          correction: demo([`n<sub>éthanol</sub> = ${fr('11,5', '46,1')} ≈ ${fmt(E3.nEt, 3)} mol`, `n<sub>acide</sub> = ${fr('11,5', '46,0')} = ${fmt(E3.nAc, 3)} mol`, `> Réaction mole à mole : x<sub>max</sub> ≈ ${fmt(E3.xmax, 3)} mol`, 'x<sub>f</sub> = n<sub>acide</sub> − n<sub>restant</sub>', `= ${fmt(E3.nAc, 3)} − 0,13`, `= ${fmt(E3.xf, 2)} mol`, `r = ${fr('x<sub>f</sub>', 'x<sub>max</sub>')}`, `= ${fr(fmt(E3.xf, 2), fmt(E3.xmax, 3))}`, `≈ ${fmt(E3.r * 100, 0)} %`]),
          etapes: [
            nombre('a. Quantité de matière initiale d\'éthanol :', 'n<sub>éthanol</sub> =', E3.nEt, 'mol', demo(['n = m / M', `= ${fr('11,5', '46,1')}`, `≈ ${fmt(E3.nEt, 3)} mol`]), { cs: 3 }),
            nombre('b. Quantité de matière initiale d\'acide méthanoïque :', 'n<sub>acide</sub> =', E3.nAc, 'mol', demo(['n = m / M', `= ${fr('11,5', '46,0')}`, `= ${fmt(E3.nAc, 3)} mol`]), { cs: 3 }),
            nombre('c. Avancement maximal (réaction mole à mole) :', 'x<sub>max</sub> =', E3.xmax, 'mol', `<p>Les deux quantités sont presque égales ; l'éthanol est très légèrement limitant : x<sub>max</sub> ≈ ${fmt(E3.xmax, 3)} mol.</p>`, { cs: 3, rel: .01 }),
            nombre('d. Avancement final, à partir des 0,13 mol d\'acide restant :', 'x<sub>f</sub> =', E3.xf, 'mol', demo(['x<sub>f</sub> = n<sub>acide</sub> − n<sub>restant</sub>', `= ${fmt(E3.nAc, 3)} − 0,13`, `= ${fmt(E3.xf, 2)} mol`]),
              { diag: v => (proche(v, .13, .02) ? '0,13 mol est ce qui reste : l\'acide consommé vaut n<sub>acide</sub> − 0,13.' : '') }),
            nombre('e. Rendement :', 'r =', E3.r * 100, '%', demo([`r = ${fr('x<sub>f</sub>', 'x<sub>max</sub>')}`, `= ${fr(fmt(E3.xf, 2), fmt(E3.xmax, 3))}`, `≈ ${fmt(E3.r * 100, 0)} %`]), { affiche: fmt(E3.r * 100, 0), rel: .04 }),
          ] }),
        choix('Q15. Identifier les conditions expérimentales qui permettent d\'optimiser le rendement (voies 1 : 0,50 mol d\'éthanol, reflux, 67 % ; 2 : 1,0 mol d\'éthanol, reflux, 76 % ; 3 : 0,50 mol d\'éthanol, distillation fractionnée, 93 %, 54 °C en tête de colonne).', [['ok', 'un réactif en excès (l\'éthanol, voies 1 et 2) et l\'élimination d\'un produit (l\'ester distille à 54 °C, voie 3)'], ['c', 'l\'acide sulfurique, ajouté en plus grande quantité'], ['t', 'une durée de chauffage plus longue']], 'ok',
          '<p>Excès d\'éthanol : 48 % (proportions presque stœchiométriques) → 67 % (2 équivalents) → 76 % (4 équivalents).</p><p>Voie 3 : l\'ester (θ<sub>éb</sub> = 54 °C, la plus basse) est éliminé par distillation au fur et à mesure : la réaction continue dans le sens direct, 93 %.</p>', { indices: { c: 'Un catalyseur ne change pas le rendement. Compare plutôt les quantités d\'éthanol et les montages des trois voies.', t: 'Les durées ne sont pas en cause : compare les quantités d\'éthanol et les montages des trois voies.' } }),
      ] },

    /* ---------- Exercice 4 ---------- */
    { id: '4', groupe: 'strategies', titre: 'Catégories de réaction', desc: 'Élimination, substitution ou addition : six bilans',
      contexte: '<p>Indiquer si les bilans suivants correspondent à des éliminations, à des substitutions ou à des additions.</p>',
      parties: [
        categorie(`a. ${R([EAU, '+', { s: 'CC=C', nom: 'propène' }, '→', { s: 'CC(C)O', nom: 'propan-2-ol' }])}`, 'addition', '<p>La double liaison disparaît, un seul produit : addition.</p>', ['substitution', 'addition', 'elimination'], { indices: { substitution: 'Aucun groupe n\'est remplacé : deux réactifs donnent un seul produit.', elimination: 'Une élimination ferait apparaître une double liaison ; ici, elle disparaît.' } }),
        categorie('b. Le propan-2-ol réagit avec l\'ammoniac (NH<sub>3</sub>) pour donner la propan-2-amine et de l\'eau.', 'substitution', '<p>Le groupe –OH est remplacé par –NH<sub>2</sub> : substitution.</p>', ['substitution', 'addition', 'elimination'], { indices: { addition: 'Une addition donne un seul produit ; ici, il se forme aussi de l\'eau.', elimination: 'Il n\'apparaît pas de double liaison : –OH laisse sa place à –NH<sub>2</sub>.' } }),
        categorie(`c. ${R([{ s: 'BrC1CCCC1' }, '→', { s: 'C1=CCCC1' }, '+', { t: 'HBr' }])}`, 'elimination', '<p>HBr est éliminé, une double liaison apparaît : élimination.</p>', ['substitution', 'addition', 'elimination'], { indices: { substitution: 'Rien ne prend la place de Br : une double liaison C=C apparaît.', addition: 'C\'est l\'inverse : une molécule en donne deux.' } }),
        categorie(`d. ${R([{ s: 'CC#CC' }, '+', { t: 'H<sub>2</sub>' }, '→', { s: 'CC=CC' }])}`, 'addition', '<p>H<sub>2</sub> s\'ajoute sur la triple liaison, un seul produit : addition.</p>', ['substitution', 'addition', 'elimination'], { indices: { substitution: 'Aucun groupe n\'est remplacé : les deux atomes H s\'ajoutent.', elimination: 'Une élimination enlève des atomes ; ici, la molécule en gagne deux.' } }),
        categorie('e. Le propan-1-ol réagit en milieu acide et à chaud pour donner le propène et de l\'eau.', 'elimination', '<p>L\'eau est éliminée, une double liaison apparaît : élimination (déshydratation).</p>', ['substitution', 'addition', 'elimination'], { indices: { substitution: 'Aucun groupe ne remplace –OH : une double liaison apparaît.', addition: 'Une molécule en donne deux (propène et eau) : c\'est l\'inverse d\'une addition.' } }),
        categorie(`f. ${R([{ s: 'CCC=CCC' }, '+', { t: 'Br<sub>2</sub>' }, '→', { s: 'CCC(Br)C(Br)CC' }])}`, 'addition', '<p>La double liaison disparaît, un seul produit : addition.</p>', ['substitution', 'addition', 'elimination'], { indices: { substitution: 'Aucun atome n\'est remplacé : les deux atomes Br s\'ajoutent sur la double liaison.', elimination: 'Une élimination ferait apparaître une double liaison ; ici, elle disparaît.' } }),
      ] },

    /* ---------- Exercice 5 ---------- */
    { id: '5', groupe: 'strategies', titre: 'Catégories de réactions', desc: 'Deux réactions à classer',
      contexte: '<p>Indiquer la catégorie de la réaction.</p>',
      parties: [
        categorie(`a. ${R([{ t: 'PCl<sub>5</sub>' }, '+', { s: 'OC(=O)C(O)CC(=O)O' }, '→', { s: 'OC(=O)C(Cl)CC(=O)O' }, '+', { t: 'POCl<sub>3</sub>' }, '+', { t: 'HCl' }])}`, 'substitution', '<p>Le groupe –OH est remplacé par –Cl : substitution.</p>', ['substitution', 'addition', 'elimination'], { indices: { addition: 'Il se forme plusieurs produits, et la molécule organique perd son groupe –OH.', elimination: 'Il n\'apparaît pas de double liaison : –Cl prend la place de –OH.' } }),
        categorie('b. CH<sub>3</sub>CH<sub>2</sub>OH → CH<sub>3</sub>CHO + H<sub>2</sub>', 'elimination', '<p>H<sub>2</sub> est éliminé, une double liaison C=O apparaît : élimination (c\'est aussi une oxydation de l\'alcool en aldéhyde).</p>', ['substitution', 'addition', 'elimination'], { indices: { substitution: 'Aucun groupe n\'est remplacé : l\'éthanol perd deux atomes H et une double liaison C=O apparaît.', addition: 'Une molécule en donne deux : c\'est l\'inverse d\'une addition.' } }),
      ] },

    /* ---------- Exercice 6 ---------- */
    { id: '6', groupe: 'strategies', titre: 'Identifier une étape de protection / déprotection', desc: 'Acétalisation de la cyclohexanone',
      contexte: `${R([{ s: 'O=C1CCCCC1', nom: 'cyclohexanone' }, '+', { s: 'OCCO', nom: 'éthane-1,2-diol' }, '⇄', { s: 'C1CCC2(CC1)OCCO2', nom: 'acétal' }, '+', EAU])}
        <p>La réaction d'acétalisation est une réaction de protection de la fonction cétone.</p>`,
      parties: [
        choix('1. Quelle fonction organique est également protégée durant une acétalisation ?', [['ok', 'la fonction alcool (les groupes hydroxyle du diol)'], ['a', 'la fonction acide carboxylique'], ['e', 'la fonction ester']], 'ok',
          '<p>Les deux groupes –OH du diol sont engagés dans l\'acétal : la fonction alcool est aussi protégée.</p>', { indices: { a: 'Un acétal se forme entre un groupe carbonyle et un diol : cherche la fonction du diol.', e: 'Aucun ester n\'intervient : l\'acétalisation fait réagir un groupe carbonyle avec un diol.' } }),
        choix('2. Écrire l\'équation de la réaction de déprotection.', [['ok', 'acétal + H<sub>2</sub>O → cyclohexanone + éthane-1,2-diol'], ['i', 'cyclohexanone + éthane-1,2-diol → acétal + H<sub>2</sub>O'], ['h', 'acétal + H<sub>2</sub> → cyclohexanol']], 'ok',
          `${R([{ s: 'C1CCC2(CC1)OCCO2', nom: 'acétal' }, '+', EAU, '→', { s: 'O=C1CCCCC1', nom: 'cyclohexanone' }, '+', { s: 'OCCO', nom: 'éthane-1,2-diol' }])}<p>La déprotection est la réaction inverse (hydrolyse de l'acétal, en milieu acide).</p>`, { indices: { i: 'C\'est la protection : la déprotection est la réaction inverse.', h: 'La déprotection redonne la cétone de départ, par action de l\'eau (hydrolyse) et non du dihydrogène.' } }),
      ] },

    /* ---------- Exercice 7 ---------- */
    { id: '7', groupe: 'strategies', titre: 'Synthèse d\'un alcène', desc: 'Les trois étapes de Hofmann : catégories, effet de la température',
      contexte: `<p>En 1857, le chimiste allemand A.W. Hofmann (1818-1892) découvre une succession de transformations chimiques qui lui permettent de synthétiser un alcène à partir d'une amine :</p>
        <div class="demo"><p>étape 1 : R–CH<sub>2</sub>–CHR–NR<sub>2</sub> + CH<sub>3</sub>–I → R–CH<sub>2</sub>–CHR–N<sup>+</sup>R<sub>2</sub>CH<sub>3</sub> + I<sup>−</sup></p>
          <p>étape 2 (Ag<sub>2</sub>O, H<sub>2</sub>O) : R–CH<sub>2</sub>–CHR–N<sup>+</sup>R<sub>2</sub>CH<sub>3</sub> + I<sup>−</sup> → R–CH<sub>2</sub>–CHR–N<sup>+</sup>R<sub>2</sub>CH<sub>3</sub> + HO<sup>−</sup></p>
          <p>étape 3 : R–CH<sub>2</sub>–CHR–N<sup>+</sup>R<sub>2</sub>CH<sub>3</sub> + HO<sup>−</sup> → R–CH=CH–R + NR<sub>2</sub>CH<sub>3</sub> + H<sub>2</sub>O</p></div>`,
      parties: [
        choix('1. Montrer que la première étape est une substitution.', [['ok', 'sur CH<sub>3</sub>–I, l\'atome d\'iode est remplacé par l\'atome d\'azote de l\'amine'], ['a', 'l\'amine s\'ajoute sur une double liaison'], ['e', 'une petite molécule est éliminée']], 'ok',
          '<p>Le groupe CH<sub>3</sub> passe de l\'iode à l\'azote : I est remplacé par N, c\'est une substitution.</p>', { indices: { a: 'Il n\'y a pas de double liaison à attaquer dans CH<sub>3</sub>–I.', e: 'Une élimination ferait apparaître une double liaison ; ici, la chaîne reste saturée.' } }),
        choix('2. Montrer que la deuxième étape est une substitution.', [['ok', 'l\'ion iodure I<sup>−</sup> est remplacé par l\'ion hydroxyde HO<sup>−</sup>'], ['a', 'H<sub>2</sub>O s\'additionne sur l\'ion ammonium'], ['e', 'l\'ion iodure est éliminé avec un H']], 'ok',
          '<p>L\'ion I<sup>−</sup> associé à l\'ion ammonium est remplacé par HO<sup>−</sup> (l\'iode part en AgI) : substitution.</p>', { indices: { a: 'L\'ion ammonium garde ses quatre groupes : seul l\'ion qui l\'accompagne change.', e: 'L\'ion ammonium n\'est pas modifié et ne perd aucun H : seul l\'ion négatif est échangé.' } }),
        categorie('3. Identifier la nature de la dernière étape.', 'elimination', '<p>Une double liaison C=C apparaît, une amine et de l\'eau sont éliminées : élimination.</p>', ['substitution', 'addition', 'elimination'], { indices: { substitution: 'Une double liaison C=C apparaît : ce n\'est pas un simple remplacement.', addition: 'Une seule molécule en donne plusieurs : c\'est l\'inverse d\'une addition.' } }),
        choix('4. La dernière étape se fait à chaud. Effet de cette condition expérimentale :', [['ok', 'la vitesse de formation des produits augmente ; le rendement n\'est pas modifié'], ['r', 'la vitesse et le rendement augmentent'], ['n', 'la vitesse diminue']], 'ok',
          '<p>La température est un facteur cinétique : la réaction est plus rapide. Elle ne change pas l\'état final : le rendement est le même.</p>', { indices: { r: 'Pour cette étape, la température est un facteur cinétique : elle change la vitesse, pas le rendement.', n: 'Chauffer rend les chocs plus fréquents et plus efficaces : la vitesse augmente.' } }),
      ] },

    /* ---------- Exercice 8 ---------- */
    { id: '8', groupe: 'strategies', titre: 'Élaborer une séquence réactionnelle', desc: 'Synthèse de la glycine : protection du groupe amino',
      contexte: `<p>La glycine, ou acide aminoéthanoïque, est l'un des 22 acides aminés fondamentaux. On souhaite réaliser sa synthèse au laboratoire à partir de l'amino-alcool, en s'aidant de la banque de réactions suivante.</p>
        ${R([{ s: 'NCCO', nom: '2-aminoéthanol' }, { fleche: '?' }, { s: 'NCC(=O)O', nom: 'glycine' }])}
        <div class="ph-tab-defile"><table class="ph-tableau"><thead><tr><th>Oxydation</th><th>Protection / déprotection</th></tr></thead><tbody>
          <tr><td>CH<sub>3</sub>–CH<sub>2</sub>–OH → CH<sub>3</sub>COOH (MnO<sub>4</sub><sup>−</sup>)</td><td>RNH<sub>2</sub> + H<sub>2</sub>CO → RN=CH<sub>2</sub> + H<sub>2</sub>O</td></tr>
          <tr><td>CH<sub>3</sub>–NH<sub>2</sub> → CH<sub>3</sub>NO<sub>2</sub> (MnO<sub>4</sub><sup>−</sup>)</td><td>R–CH<sub>2</sub>OH + H<sub>2</sub>CO → RCH<sub>2</sub>OCH<sub>2</sub>OH</td></tr></tbody></table></div>`,
      parties: [
        choix('1. Pourquoi une oxydation de l\'amino-alcool ne permet-elle pas d\'obtenir directement la glycine ?', [['ok', 'MnO<sub>4</sub><sup>−</sup> oxyde aussi le groupe amino –NH<sub>2</sub> en –NO<sub>2</sub>'], ['n', 'MnO<sub>4</sub><sup>−</sup> n\'oxyde pas les alcools'], ['c', 'l\'oxydation casse la chaîne carbonée']], 'ok',
          '<p>D\'après la banque, l\'oxydant transforme –CH<sub>2</sub>OH en –COOH, mais aussi –NH<sub>2</sub> en –NO<sub>2</sub> : on obtiendrait O<sub>2</sub>N–CH<sub>2</sub>–COOH.</p>', { indices: { n: 'Au contraire, MnO<sub>4</sub><sup>−</sup> oxyde les alcools primaires en acides carboxyliques ; le problème vient de l\'autre groupe de la molécule.', c: 'La chaîne garde ses deux carbones ; cherche quel autre groupe réagit avec MnO<sub>4</sub><sup>−</sup>.' } }),
        choix('2. Quelle fonction faut-il protéger avant l\'oxydation ?', [['ok', 'la fonction amine'], ['a', 'la fonction alcool'], ['c', 'la fonction acide carboxylique']], 'ok', '<p>Le groupe amino doit rester : on protège la fonction amine (par le méthanal).</p>', { indices: { a: 'C\'est la fonction alcool que l\'on veut oxyder : elle doit rester libre.', c: 'L\'acide carboxylique n\'existe pas encore : il se forme pendant l\'oxydation.' } }),
        choix(`3. Formule de la molécule A (après protection) :`, [['ok', mol('C=NCCO', { nom: 'H<sub>2</sub>C=N–CH<sub>2</sub>–CH<sub>2</sub>–OH' })], ['o', mol('NCCOCO', { nom: 'NH<sub>2</sub>–CH<sub>2</sub>–CH<sub>2</sub>–O–CH<sub>2</sub>OH' })], ['g', mol('NCC(=O)O', { nom: 'glycine' })]], 'ok',
          '<p>NH<sub>2</sub>–CH<sub>2</sub>–CH<sub>2</sub>OH + H<sub>2</sub>CO → H<sub>2</sub>C=N–CH<sub>2</sub>–CH<sub>2</sub>–OH + H<sub>2</sub>O</p>', { indices: { o: 'Ici, c\'est le groupe –OH qui a réagi : il faut protéger le groupe amino –NH<sub>2</sub>.', g: 'La glycine est le produit final : A est obtenue par la protection, avant l\'oxydation.' }, colonne: false }),
        choix(`3. (suite) Formule de la molécule B (après oxydation) :`, [['ok', mol('C=NCC(=O)O', { nom: 'H<sub>2</sub>C=N–CH<sub>2</sub>–COOH' })], ['a', mol('C=NCCO', { nom: 'A' })], ['n', '<span class="sor-mol-t"><span>O<sub>2</sub>N–CH<sub>2</sub>–COOH</span></span>']], 'ok',
          '<p>Seul le groupe –CH<sub>2</sub>OH est oxydé : B = H<sub>2</sub>C=N–CH<sub>2</sub>–COOH ; l\'hydrolyse (déprotection) redonne –NH<sub>2</sub> : glycine.</p>', { indices: { a: 'C\'est la molécule A : le groupe –CH<sub>2</sub>OH doit être oxydé en –COOH.', n: 'Le groupe amino est protégé : il n\'est pas oxydé en –NO<sub>2</sub>.' }, colonne: false }),
      ] },

    /* ---------- Exercice 9 ---------- */
    { id: '9', groupe: 'strategies', titre: 'Élaborer une séquence réactionnelle', desc: 'Ester à l\'arôme de fraise à partir du 2-méthylpropan-1-ol et de l\'éthanol',
      contexte: `<p>À partir de la banque de réactions fournie, élaborer la séquence réactionnelle permettant d'obtenir le 2-méthylpropanoate d'éthyle (ester à l'arôme de fraise) à partir du 2-méthylpropan-1-ol et de l'éthanol.</p>
        <div class="sor-reaction">${mol('CC(C)CO', { nom: '2-méthylpropan-1-ol' })}${mol('CCO', { nom: 'éthanol' })}${mol('CC(C)C(=O)OCC', { nom: '2-méthylpropanoate d\'éthyle' })}</div>
        <p><b>Banque de réactions :</b></p>
        <p>(a) acide + alcool ⇄ ester + eau (estérification ; sens inverse : hydrolyse)</p>
        ${R([{ t: '(b)' }, { s: 'CCCCO' }, { fleche: 'CrO<sub>3</sub>, pyridine', sous: 'dans CH<sub>2</sub>Cl<sub>2</sub>' }, { s: 'CCCC=O' }])}
        ${R([{ t: '(c)' }, { s: 'CCCCO' }, { fleche: 'CrO<sub>3</sub>', sous: 'dans H<sub>2</sub>SO<sub>4</sub>' }, { s: 'CCCC(=O)O' }])}`,
      parties: [
        choix('1. À partir de l\'estérification (a), quels acide et alcool faut-il faire réagir ?', [['ok', 'l\'acide 2-méthylpropanoïque et l\'éthanol'], ['i', 'l\'acide éthanoïque et le 2-méthylpropan-1-ol'], ['m', 'l\'acide méthanoïque et le 2-méthylpropan-1-ol']], 'ok',
          '<p>Dans R–CO–O–R\', la partie R–CO– vient de l\'acide (4 C, ramifiée), la partie –O–R\' de l\'alcool (éthyle) : acide 2-méthylpropanoïque + éthanol.</p>', { indices: { i: 'Ces réactifs donnent l\'éthanoate de 2-méthylpropyle : dans le nom, « 2-méthylpropanoate » vient de l\'acide.', m: 'Ces réactifs donnent le méthanoate de 2-méthylpropyle : dans le nom, « 2-méthylpropanoate » vient de l\'acide.' } }),
        choix('2. Comment obtenir l\'acide souhaité à partir des réactifs disponibles ?', [['ok', 'par oxydation (c) du 2-méthylpropan-1-ol par CrO<sub>3</sub> dans H<sub>2</sub>SO<sub>4</sub>'], ['b', 'par oxydation (b) du 2-méthylpropan-1-ol par CrO<sub>3</sub> et pyridine'], ['e', 'par oxydation de l\'éthanol']], 'ok',
          '<p>La réaction (b) s\'arrête à l\'aldéhyde ; la réaction (c), en milieu aqueux acide, oxyde l\'alcool primaire jusqu\'à l\'acide carboxylique.</p>', { indices: { b: 'La réaction (b) s\'arrête à l\'aldéhyde ; pour aller jusqu\'à l\'acide, il faut la réaction (c).', e: 'L\'oxydation de l\'éthanol donne l\'acide éthanoïque, à 2 carbones : il en faut 4.' } }),
        choix('3. Séquence réactionnelle :', [['ok', '2-méthylpropan-1-ol → (c) acide 2-méthylpropanoïque → (a) avec l\'éthanol : 2-méthylpropanoate d\'éthyle'], ['b', '2-méthylpropan-1-ol → (b) 2-méthylpropanal → (a) avec l\'éthanol'], ['e', 'éthanol → (c) acide éthanoïque → (a) avec le 2-méthylpropan-1-ol']], 'ok',
          R([{ s: 'CC(C)CO' }, { fleche: '(c)', sous: 'oxydoréduction' }, { s: 'CC(C)C(=O)O' }, { fleche: '(a) + éthanol', sous: 'substitution' }, { s: 'CC(C)C(=O)OCC' }]), { indices: { b: 'La réaction (b) donne un aldéhyde : l\'estérification (a) demande un acide carboxylique.', e: 'Cette séquence donne l\'éthanoate de 2-méthylpropyle : les rôles de l\'acide et de l\'alcool sont échangés.' } }),
      ] },

    /* ---------- Exercice 10 ---------- */
    { id: '10', groupe: 'strategies', titre: 'Séquence réactionnelle', desc: 'Substituer un seul groupe hydroxyle : protection par un acétal',
      contexte: `<p>On considère la synthèse décrite ci-dessous qui a pour but de substituer un unique groupe hydroxyle de la molécule A par un groupement cyano –CN :</p>
        ${R([{ s: 'OCC(O)CCO', nom: 'A' }, { fleche: '(1)', sous: 'propanone, APTS' }, { s: 'CC1(C)OCC(CCO)O1', nom: 'B' }])}
        <p>(2) TsCl, pyridine : le groupe –OH libre de B devient –OTs (molécule C).</p>
        ${R([{ t: 'C' }, { fleche: '(3)', sous: 'KCN' }, { s: 'CC1(C)OCC(CCC#N)O1', nom: 'D' }, { fleche: '(4)', sous: 'H<sub>2</sub>O, H<sup>+</sup>' }, { s: 'OCC(O)CCC#N', nom: 'E' }])}`,
      parties: [
        choix('1. Identifier les étapes de protection et de déprotection.', [['ok', 'protection : étape (1) ; déprotection : étape (4)'], ['23', 'protection : étape (2) ; déprotection : étape (3)'], ['14', 'protection : étape (4) ; déprotection : étape (1)']], 'ok',
          '<p>(1) : deux groupes –OH sont bloqués dans un acétal (protection). (4) : l\'hydrolyse acide de l\'acétal libère les deux –OH (déprotection).</p>', { indices: { '23': 'En (2) et (3), c\'est le groupe –OH libre qui est transformé ; l\'acétal protecteur est déjà en place.', '14': 'C\'est l\'ordre inverse : on protège au début, on déprotège à la fin.' } }),
        choix('2. Pourquoi ces étapes sont-elles nécessaires ?', [['ok', 'sans protection, TsCl réagirait avec les trois groupes hydroxyle : les trois seraient remplacés par –CN'], ['c', 'KCN détruirait la chaîne carbonée'], ['r', 'pour augmenter la vitesse de la réaction (3)']], 'ok',
          '<p>Le but est de substituer un seul –OH. Les deux autres sont protégés pendant les étapes (2) et (3), puis libérés.</p>', { indices: { c: 'KCN ne coupe pas la chaîne : il remplace –OTs par –CN. Compte les groupes –OH de la molécule A.', r: 'Protéger ne change pas la vitesse de l\'étape (3) : cela empêche certains groupes de réagir.' } }),
      ] },

    /* ---------- Exercice 11 ---------- */
    { id: '11', groupe: 'strategies', titre: 'Élaborer une séquence réactionnelle', desc: 'Banque de six réactions, molécules A à F',
      contexte: `<p>La première édition du « Handbook of Chemistry » date de 1914. Ce livre réédité tous les ans depuis est une banque de données indispensable en chimie. Une <b>banque de réactions</b> est un ensemble de réactions fondamentales. Voici une banque de six réactions :</p>
        ${R([{ t: '①' }, { s: 'CC(C)O' }, { fleche: 'SN' }, { s: 'CC(C)Cl', nom: '(ou l\'inverse)' }])}
        ${R([{ t: '②' }, { s: 'CC(C)C(C)O' }, { fleche: 'E' }, { s: 'CC(C)=CC' }, '+', EAU])}
        ${R([{ t: '③' }, { s: 'C=CC' }, '+', { t: 'HBr' }, { fleche: 'AHB' }, { s: 'CC(C)Br' }])}
        ${R([{ t: '④' }, { s: 'CC(C)C(C)Cl' }, { fleche: 'E (DHL)' }, { s: 'CC(C)=CC' }, '+', { t: 'HCl' }])}
        ${R([{ t: '⑤' }, { s: 'C=CC' }, '+', EAU, { fleche: 'AE (M)', sous: '(H<sub>2</sub>SO<sub>4</sub>)' }, { s: 'CC(C)O' }])}
        ${R([{ t: '⑥' }, { s: 'C=CC' }, '+', EAU, { fleche: 'AE (Z)', sous: '(peroxydes)' }, { s: 'CCCO' }])}
        <p>Voici une famille de molécules :</p>
        <div class="sor-reaction">${mol('CC(Cl)C(C)C(C)O', { nom: 'A' })}${mol('CC(O)C(C)C(C)O', { nom: 'B' })}${mol('CC(Cl)C(C)C(C)Cl', { nom: 'C' })}${mol('CC(Cl)C(C)=CC', { nom: 'D' })}${mol('CC=C(C)C(C)O', { nom: 'E' })}${mol('CCC(C)(O)C(C)O', { nom: 'F' })}</div>`,
      parties: [
        categorie('1. Type de la réaction ① (SN) :', 'substitution', '<p>OH remplacé par Cl (ou l\'inverse) : substitution.</p>', ['substitution', 'addition', 'elimination'], { indices: { addition: 'Aucune double liaison ne disparaît : un groupe prend la place d\'un autre.', elimination: 'Aucune double liaison n\'apparaît : un groupe prend la place d\'un autre.' } }),
        categorie('1. Type de la réaction ② (E) :', 'elimination', '<p>L\'eau est éliminée, une double liaison apparaît : élimination.</p>', ['substitution', 'addition', 'elimination'], { indices: { substitution: 'Rien ne remplace –OH : une double liaison apparaît et de l\'eau se forme.', addition: 'C\'est l\'inverse : une molécule en donne deux.' } }),
        categorie('1. Type de la réaction ③ (AHB) :', 'addition', '<p>HBr s\'additionne sur la double liaison : addition.</p>', ['substitution', 'addition', 'elimination'], { indices: { substitution: 'Aucun groupe n\'est remplacé : H et Br s\'ajoutent sur la double liaison.', elimination: 'La double liaison disparaît : c\'est l\'inverse d\'une élimination.' } }),
        categorie('1. Type de la réaction ④ (E (DHL)) :', 'elimination', '<p>HCl est éliminé (déshydrohalogénation) : élimination.</p>', ['substitution', 'addition', 'elimination'], { indices: { substitution: 'Rien ne remplace –Cl : une double liaison apparaît et HCl se forme.', addition: 'C\'est l\'inverse : une molécule en donne deux.' } }),
        categorie('1. Type des réactions ⑤ et ⑥ (AE) :', 'addition', '<p>L\'eau s\'additionne sur la double liaison : additions (hydratation ; ⑤ : OH sur le carbone le plus substitué, ⑥ : sur le moins substitué).</p>', ['substitution', 'addition', 'elimination'], { indices: { substitution: 'Aucun groupe n\'est remplacé : H et OH s\'ajoutent sur la double liaison.', elimination: 'La double liaison disparaît : c\'est l\'inverse d\'une élimination.' } }),
        choix('2. a. Nom de la molécule A :', [['ok', '4-chloro-3-méthylpentan-2-ol'], ['b', '2-chloro-3-méthylpentan-4-ol'], ['c', '4-chloro-3-méthylpentan-2-one']], 'ok', '<p>Chaîne de 5 C numérotée pour donner le plus petit numéro au carbone du groupe –OH : 4-chloro-3-méthylpentan-2-ol.</p>', { indices: { b: 'La chaîne est numérotée à l\'envers : le groupe –OH doit avoir le plus petit numéro, et le nom se termine par « -ol ».', c: 'La terminaison « -one » est celle d\'une cétone ; A a un groupe –OH : « -ol ».' } }),
        choix('2. a. Noms des molécules B et C :', [['ok', 'B : 3-méthylpentane-2,4-diol ; C : 2,4-dichloro-3-méthylpentane'], ['b', 'B : 3-méthylpentan-2,4-ol ; C : 2,4-chloro-3-méthylpentane'], ['c', 'B : 3-méthylpentane-2,4-diol ; C : 2,4-dichloropentane']], 'ok', '<p>B : deux groupes –OH en 2 et 4 (diol) ; C : deux atomes de chlore en 2 et 4 (dichloro).</p>', { indices: { b: 'Avec deux groupes identiques, il faut « di » : « -diol » et « dichloro ».', c: 'Dans C, il manque le groupe méthyle porté par le carbone 3.' } }),
        choix('2. a. Noms des molécules D, E et F :', [['ok', 'D : 4-chloro-3-méthylpent-2-ène ; E : 3-méthylpent-3-én-2-ol ; F : 3-méthylpentane-2,3-diol'], ['b', 'D : 2-chloro-3-méthylpent-3-ène ; E : 3-méthylpent-3-én-2-ol ; F : 3-méthylpentane-2,3-diol'], ['c', 'D : 4-chloro-3-méthylpent-2-ène ; E : 3-méthylpent-2-én-4-ol ; F : 3-méthylpentane-3,4-diol']], 'ok',
          '<p>D : la double liaison prend le plus petit numéro (2) ; E et F : le groupe –OH est prioritaire et prend le plus petit numéro.</p>', { indices: { b: 'Pour D, la double liaison doit avoir le plus petit numéro : numérote la chaîne de l\'autre côté.', c: 'Pour E et F, numérote pour que le groupe –OH ait le plus petit numéro possible.' } }),
        choix('2. b. Séquence de A à B :', [['ok', '① (SN) : Cl remplacé par OH'], ['e', '② puis ⑤'], ['d', '④ puis ⑤']], 'ok', '<p>A → B : une substitution ① (–Cl remplacé par –OH).</p>', { indices: { e: 'Avec ② puis ⑤, on enlève –OH puis on le remet : l\'atome Cl serait toujours là.', d: '⑤ place –OH sur le carbone le plus substitué, le carbone 3 : on obtiendrait F, pas B.' } }),
        choix('2. b. Séquence de A à C :', [['ok', '① (SN) : OH remplacé par Cl'], ['e', '② puis ③'], ['d', '④ puis ⑥']], 'ok', '<p>A → C : une substitution ① (–OH remplacé par –Cl).</p>', { indices: { e: '③ additionne HBr : on obtiendrait un atome Br, alors que C a deux atomes Cl.', d: '④ enlève l\'atome Cl, or C en a deux ; et ⑥ ajoute –OH, pas –Cl.' } }),
        choix('2. b. Séquence de A à D :', [['ok', '② (E) : déshydratation'], ['dhl', '④ (E, DHL)'], ['s', '①']], 'ok', '<p>D garde le chlore et a une double liaison là où était –OH : élimination d\'eau ②.</p>', { indices: { dhl: '④ enlève HCl, or D a gardé son atome Cl : c\'est –OH qui est parti.', s: '① remplace un groupe par un autre : elle ne crée pas de double liaison.' } }),
        choix('2. b. Séquence de A à E :', [['ok', '④ (E, DHL) : élimination de HCl'], ['d', '② (E) : déshydratation'], ['s', '① puis ②']], 'ok', '<p>E garde –OH et a une double liaison là où était –Cl : élimination de HCl ④.</p>', { indices: { d: '② enlève le groupe –OH, or E l\'a gardé : c\'est l\'atome Cl qui est parti.', s: '① puis ② remplacerait Cl par –OH avant d\'enlever de l\'eau : deux étapes, avec le risque d\'éliminer l\'un ou l\'autre –OH. Une seule étape suffit.' } }),
        choix('2. b. Séquence de A à F :', [['ok', '④ puis ⑤ : élimination de HCl, puis hydratation (OH sur le carbone le plus substitué)'], ['z', '④ puis ⑥'], ['s', '① seule']], 'ok',
          `${R([{ s: 'CC(Cl)C(C)C(C)O', nom: 'A' }, { fleche: '④' }, { s: 'CC=C(C)C(C)O', nom: 'E' }, { fleche: '⑤' }, { s: 'CCC(C)(O)C(C)O', nom: 'F' }])}<p>Dans F, le nouveau –OH est sur le carbone le plus substitué (le carbone 3) : hydratation ⑤ (règle de Markovnikov).</p>`, { indices: { z: '⑥ place –OH sur le carbone le moins substitué ; dans F, il est sur le carbone 3, le plus substitué.', s: '① seule donne B, avec –OH sur le carbone 4 ; dans F, le nouveau –OH est sur le carbone 3.' } }),
      ] },

    /* ---------- Exercice 12 ---------- */
    { id: '12', groupe: 'strategies', titre: 'Compléter une séquence réactionnelle', desc: 'Du butanal à l\'éthanoate de butyle',
      contexte: `<p>Compléter la séquence réactionnelle décrite ci-dessous à l'aide de la banque de réactions du cours, puis associer une catégorie de réaction à chaque étape.</p>
        ${R([{ s: 'CCCC=O', nom: 'butanal' }, { fleche: '? (1)' }, { s: 'CCCCO', nom: 'butan-1-ol' }, { fleche: '? (2)' }, { s: 'CCCCOC(C)=O', nom: 'éthanoate de butyle' }])}`,
      parties: [
        choix('1. Réactif de l\'étape (1) :', [['ok', 'NaBH<sub>4</sub> (réducteur), dans l\'éthanol'], ['ox', 'MnO<sub>4</sub><sup>−</sup> en milieu acide'], ['h', 'H<sub>2</sub>O, H<sup>+</sup>']], 'ok', '<p>Un aldéhyde est réduit en alcool primaire par NaBH<sub>4</sub>.</p>', { indices: { ox: 'MnO<sub>4</sub><sup>−</sup> est un oxydant : il donnerait un acide carboxylique. Pour passer de l\'aldéhyde à l\'alcool, il faut un réducteur.', h: 'L\'eau en milieu acide ne transforme pas l\'aldéhyde en alcool primaire : il faut un réducteur, qui apporte des atomes H.' } }),
        choix('1. (suite) Réactif de l\'étape (2) :', [['ok', 'acide éthanoïque, en présence d\'un acide (H<sup>+</sup>), à chaud'], ['b', 'acide butanoïque'], ['e', 'éthanol, H<sup>+</sup>']], 'ok', '<p>Estérification du butan-1-ol par l\'acide éthanoïque (catalyse acide).</p>', { indices: { b: 'L\'acide butanoïque donnerait le butanoate de butyle ; « éthanoate » vient de l\'acide éthanoïque.', e: 'L\'éthanol est un alcool, comme le butan-1-ol : pour former un ester, il faut un acide carboxylique.' } }),
        categorie('2. Catégorie de l\'étape (1) :', 'redox', '<p>Réduction de l\'aldéhyde par NaBH<sub>4</sub> (réducteur) : oxydoréduction. On peut aussi la voir comme une addition de deux atomes H sur la double liaison C=O.</p>', ['substitution', 'elimination', 'redox', 'acidobase'], { indices: { substitution: 'Aucun groupe n\'est remplacé : la double liaison C=O gagne deux atomes H.', elimination: 'Une double liaison disparaît : c\'est l\'inverse d\'une élimination.', acidobase: 'Il n\'y a pas d\'échange d\'ion H<sup>+</sup> entre un acide et une base : l\'aldéhyde est réduit.' } }),
        categorie('2. Catégorie de l\'étape (2) :', 'substitution', '<p>Estérification : le –OH de l\'acide est remplacé par –O–C<sub>4</sub>H<sub>9</sub> : substitution.</p>', ['substitution', 'elimination', 'redox', 'acidobase'], { indices: { elimination: 'Aucune double liaison C=C n\'apparaît : –O–C<sub>4</sub>H<sub>9</sub> prend la place de –OH.', redox: 'Aucun oxydant ni réducteur n\'intervient : c\'est une estérification.', acidobase: 'L\'ion H<sup>+</sup> n\'est qu\'un catalyseur : l\'acide éthanoïque n\'est pas transformé en ion éthanoate.' } }),
      ] },
  ];

  Object.assign(SOR, { EXERCICES, GROUPES_EX, VALEURS_EX: { E2, E3 } });
})();
