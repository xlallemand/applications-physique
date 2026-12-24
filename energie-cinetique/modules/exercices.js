/* ============================================================
   Exercices du module 5 (application « Chapitre 7 : Théorème de
   l'énergie cinétique ») : les exercices supplémentaires de la
   feuille, avec la numérotation du manuel : 18 p. 98 (camion qui
   freine) et 19 p. 98 (pierre de curling). Les exemples 1 à 5 du
   cours sont traités dans le module 4 (pas de doublon ici).

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML),
   parties: [p] ou une fonction qui les fabrique } ; chaque partie suit
   le format de EC.PARTIES avec p.q (question) et p.correction
   (correction détaillée : formule, grandeur isolée, application
   numérique avec les unités).
   L'ex. 18 commence par l'outil schéma (données glissées sur le
   schéma, angle de chaque force).

   Valeurs vérifiées par un script :
     ex. 18 : v = 90,0 / 3,6 = 25,0 m/s ; E_c,A = ½ × 33,0 × 10³ × 25,0²
       = 1,03 × 10⁷ J ; W(f⃗) = −1,03 × 10⁷ J ; f = 1,03 × 10⁷ / 60,0
       = 1,72 × 10⁵ N ;
     ex. 19 : E_c,i = ½ × 18,52 × 2,8² ≈ 72,6 J ≈ 73 J ;
       μ = 72,6 / (18,52 × 9,81 × 27,5) ≈ 0,0145 ≈ 0,015.
   La dernière question de chaque exercice se termine par la correction
   complète, présentée avec la méthode du cours (EC.resolution : schéma,
   énergies cinétiques, travaux, théorème).
   Les exercices 1 à 4 (feuille d'exercices supplémentaires) et 5 (skieur sur une pente, propre à l'application) suivent,
   plus bas.
   Écarts avec la correction : ex. 19 g) le corrigé écrit 0,014 (arrondi
   trop tôt) : on attend 0,015 ; ex. 18 b) « réaction de la route sur la
   remorque » devient « sur le camion ».
   ============================================================ */
(function () {
  'use strict';

  const { o, fr, nomV, W, partieDonnees, partieAngles, proche } = window.EC;
  const calc = h => `<p class="ph-calc">${h}</p>`;
  const c = h => `<span class="c">${h}</span>`;
  const vA = 'v<sub>A</sub>', EC_ = 'E<sub>c</sub>';
  // fabriques de parties
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options, bonne, correction, colonne: options.some(x => x.label.replace(/<[^>]+>/g, '').length > 24) }, opts);
  const nombre = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false }, opts);
  const scient = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'sci', q, label, valeur, unite, correction, cs: 3, rel: .01 }, opts);

  /* ---------- Exercice 18 p. 98 : le camion ---------- */
  const CAMION = { sens: 'droite', objet: 'camion', forces: ['P', 'R', 'f'] };
  const M18 = 33.0e3, V18 = 90.0 / 3.6, D18 = 60.0, EC18 = .5 * M18 * V18 * V18, F18 = EC18 / D18;
  const ex18 = {
    id: '18', groupe: 'p98', titre: 'Exercice 18 p. 98 : un camion freine', desc: 'Travail nul, énergie cinétique, force de freinage',
    contexte: `<p class="er-contexte">Un camion de <b>33,0 tonnes</b> roulant à <b>90,0 km·h<sup>−1</sup></b> freine en urgence. Il met <b>5,0 s</b> à s'immobiliser et parcourt <b>60,0 m</b>. On suppose que seule la force de freinage ${nomV('f')} travaille lors de ce déplacement.</p>`,
    parties: () => [
      partieDonnees(CAMION, { m: '33,0 t', vA: '90,0 km/h', vB: '0 m/s', d: '60,0 m' }, {
        q: 'Commence par le schéma : place les données de l\'énoncé (une étiquette est en trop).',
        intrus: [{ label: '5,0 s', indice: 'C\'est une <b>durée</b> : le théorème de l\'énergie cinétique n\'en a pas besoin.' }],
        correction: '<p>m = 33,0 t ; en A, v<sub>A</sub> = 90,0 km/h ; en B, le camion est immobilisé : v<sub>B</sub> = 0 ; AB = 60,0 m. La durée de 5,0 s ne sert pas.</p>' }),
      partieAngles(CAMION, { correction: '<p>Le poids et la réaction de la route sont verticaux, le déplacement horizontal : α = 90°. La force de freinage est opposée au mouvement : α = 180°.</p>' }),
      choix('a) Pourquoi le travail du poids est-il nul lors de ce déplacement ?', [o('ok', 'Le poids est perpendiculaire au déplacement'), o('neg', 'Le poids est négligeable devant la force de freinage'), o('arret', 'Le camion finit par s\'arrêter'), o('opp', 'Le poids est opposé au déplacement')], 'ok',
        `<p>Le travail est nul car le vecteur poids ${nomV('P')} est <b>perpendiculaire</b> à la trajectoire du camion (cos 90° = 0).</p>`,
        { indices: { neg: 'Le poids d\'un camion de 33 t n\'est pas négligeable : c\'est son <b>angle</b> avec le déplacement qui compte.', arret: 'L\'arrêt du camion ne rend pas nul le travail d\'une force : regarde l\'angle entre le poids et le déplacement.', opp: 'Le poids est vertical, le déplacement horizontal : ils ne sont pas opposés.' } }),
      choix('b) Pourquoi le travail de la réaction de la route sur le camion est-il nul ?', [o('ok', 'La réaction de la route est perpendiculaire au déplacement'), o('comp', 'Elle compense le poids'), o('route', 'La route ne se déplace pas')], 'ok',
        `<p>Le vecteur force de la réaction de la route ${nomV('R')} est perpendiculaire à la trajectoire du camion, donc ${W('R')} = 0.</p>`,
        { indices: { comp: 'Elle compense bien le poids, mais ce n\'est pas la raison : c\'est son angle avec le déplacement (90°) qui rend son travail nul.', route: 'C\'est le déplacement du <b>camion</b> qui compte, et l\'angle entre la force et ce déplacement.' } }),
      nombre('c) Pour calculer l\'énergie cinétique, convertis d\'abord la vitesse en m/s.', `${vA} =`, V18, 'm/s', calc(`${vA} = ${fr('90,0', '3,6')} = ${c('25,0 m/s')}`),
        { calc: true, rel: .005, diag: v => (proche(v, 324) ? 'Des km/h aux m/s, on <b>divise</b> par 3,6.' : 'v = 90,0 / 3,6.') }),
      scient(`Calcule l'énergie cinétique ${EC_},<sub>A</sub> du camion au début du freinage.`, `${EC_},<sub>A</sub> =`, EC18, 'J',
        calc(`${EC_},<sub>A</sub> = ½ × m × v<sup>2</sup> = ½ × 33,0 × 10<sup>3</sup> kg × (25,0 m/s)<sup>2</sup> = ${c('1,03 × 10<sup>7</sup> J')}`),
        { calc: true, diag: v => (proche(v, .5 * 33 * 625, .02) ? 'La masse doit être en kg : 33,0 t = 33,0 × 10<sup>3</sup> kg.' : proche(v, .5 * M18 * 8100, .02) ? 'Utilise la vitesse en m/s (25,0 m/s).' : proche(v, 2 * EC18, .02) ? 'N\'oublie pas le ½.' : 'E<sub>c</sub> = ½ m v², m en kg, v en m/s.') }),
      nombre(`d) Que vaut son énergie cinétique ${EC_},<sub>B</sub> à l'arrêt ?`, `${EC_},<sub>B</sub> =`, 0, 'J', '<p>À l\'arrêt, v<sub>B</sub> = 0 : son énergie cinétique est <b>nulle</b>, E<sub>c,B</sub> = 0 J.</p>',
        { tol: 1e-9, diag: () => 'À l\'arrêt, v = 0 : E<sub>c</sub> = ½ × m × 0².' }),
      scient(`e) La variation de l'énergie cinétique est égale à la somme des travaux des forces : détermine le travail de la force de freinage ${W('f')}.`, `${W('f')} =`, -EC18, 'J',
        calc(`Σ W<sub>AB</sub>(${nomV('F')}<sub>i</sub>) = ${W('f')} = ${EC_},<sub>B</sub> − ${EC_},<sub>A</sub> = 0 − 1,03 × 10<sup>7</sup> = ${c('−1,03 × 10<sup>7</sup> J')}`) + '<p>Le travail des autres forces (poids, réaction de la route) est nul.</p>',
        { diag: v => (proche(v, EC18, .02) ? 'ΔE<sub>c</sub> = E<sub>c,B</sub> − E<sub>c,A</sub> = 0 − 1,03 × 10<sup>7</sup> : le travail est <b>négatif</b>.' : 'W(f⃗) = E<sub>c,B</sub> − E<sub>c,A</sub>.') }),
      choix('f) Lors de ce déplacement, le travail de la force de freinage est :', [o('r', 'résistant'), o('m', 'moteur'), o('n', 'nul')], 'r',
        '<p>Le travail de la force de freinage est <b>résistant</b> : il s\'oppose au mouvement du camion (sa valeur est négative).</p>',
        { indices: { m: 'Le travail trouvé est négatif, et le camion ralentit.', n: 'Le travail trouvé n\'est pas nul : −1,03 × 10<sup>7</sup> J.' } }),
      scient('g) En déduire l\'intensité f de la force de freinage.', 'f =', F18, 'N',
        calc(`${W('f')} = f × AB × cos 180° = −f × AB = −1,03 × 10<sup>7</sup> J`) + calc(`donc f = ${fr('−' + W('f'), 'AB')} = ${fr('1,03 × 10<sup>7</sup> J', '60,0 m')} = ${c('1,72 × 10<sup>5</sup> N')}`)
          + complete({
            schema: schemaMvt(Object.assign({ angles: true }, CAMION), { m: '33,0 t', vA: '90,0 km/h', vB: '0 m/s', d: '60,0 m', f: '?' }),
            ecA: ['> En A, début du freinage :', `${vA} = ${fr('90,0', '3,6')} = 25,0 m/s`, `${EC_},<sub>A</sub> = ½ m ${vA}<sup>2</sup>`, '= ½ × 33,0 × 10<sup>3</sup> × 25,0<sup>2</sup>', '= 1,03 × 10<sup>7</sup> J'],
            ecB: ['> En B, à l\'arrêt :', `${EC_},<sub>B</sub> = 0 J`],
            travaux: [[`${W('P')} = 0 ; ${W('R')} = 0`, '> car ces forces sont ⊥ au déplacement'], [`${W('f')} = f × AB × cos 180°`, '= −f × 60,0']],
            theoreme: [`${EC_},<sub>B</sub> − ${EC_},<sub>A</sub> = ${W('P')} + ${W('R')} + ${W('f')}`, '0 − 1,03 × 10<sup>7</sup> = 0 + 0 − f × 60,0',
              `⟺ f = ${fr('1,03 × 10<sup>7</sup>', '60,0')}`, `≈ ${c('1,72 × 10<sup>5</sup> N')}`],
          }),
        { calc: true, diag: v => (proche(v, -F18, .02) ? 'L\'intensité d\'une force est positive : −1,03 × 10<sup>7</sup> = −f × 60,0.' : proche(v, EC18 * D18, .02) ? 'On <b>divise</b> par AB.' : proche(v, EC18 / 5, .02) ? 'On divise par la <b>distance</b> AB (60,0 m), pas par la durée.' : 'W(f⃗) = −f × AB.') }),
    ],
  };

  /* ---------- Exercice 19 p. 98 : la pierre de curling ---------- */
  const PIERRE = { sens: 'droite', objet: 'pierre', forces: ['P', 'N', 'f'], d: 'ℓ' };
  const M19 = 18.52, V19 = 2.8, L19 = 27.5, G19 = 9.81, EC19 = .5 * M19 * V19 * V19, MU = EC19 / (M19 * G19 * L19);
  const mgl = 'μ × m × g × ℓ';
  const Wp = k => `W(${nomV(k)})`;           // notation de la correction : W(f⃗)
  const ex19 = {
    id: '19', groupe: 'p98', titre: 'Exercice 19 p. 98 : une pierre de curling', desc: 'Bilan des forces, travail des frottements, coefficient de glissement',
    contexte: `<p class="er-contexte">Au curling, les joueurs sont sensibles au frottement entre la pierre en granite et la surface de jeu glacée. La pierre quitte la main du joueur avec une vitesse <b>v<sub>i</sub> = 2,8 m·s<sup>−1</sup></b> et s'immobilise dans la « maison », <b>ℓ = 27,5 m</b> plus loin. Le but est de déterminer le coefficient de glissement μ entre la pierre et la glace. Masse de la pierre : <b>m = 18,52 kg</b>.</p>
      <p class="ph-donnees">Données : intensité de la pesanteur g = 9,81 N·kg<sup>−1</sup> ; la force de frottement f et la réaction du support N sont liées par f = μ × N.</p>`,
    parties: () => [
      choix('a) Fais le bilan des forces qui s\'exercent sur la pierre de granite, pendant qu\'elle glisse.', [o('ok', `${nomV('P')}, ${nomV('N')} et ${nomV('f')} : le poids, la réaction de la glace et les frottements`), o('PN', `${nomV('P')} et ${nomV('N')} seulement`), o('main', `${nomV('P')}, ${nomV('N')}, ${nomV('f')} et la force de la main du joueur`), o('Pf', `${nomV('P')} et ${nomV('f')}`)], 'ok',
        `<p>Les forces qui s'exercent sur la pierre sont son poids ${nomV('P')}, la réaction de la glace ${nomV('N')} et les forces de frottement ${nomV('f')}.</p>`,
        { indices: { PN: 'L\'énoncé parle du frottement entre la pierre et la glace : il y a aussi une force de frottement.', main: 'La pierre a <b>quitté</b> la main du joueur : la main ne la touche plus.', Pf: 'La glace porte la pierre : il y a aussi la réaction de la glace.' } }),
      partieAngles(PIERRE, { q: 'b) Pour calculer le travail du poids et de la réaction de la glace, choisis l\'angle α de chaque force avec le déplacement.',
        correction: `<p>${nomV('P')} et ${nomV('N')} sont perpendiculaires au déplacement : leurs travaux sont <b>nuls</b>. Les frottements sont opposés au mouvement (α = 180°).</p>` }),
      choix('c) Quelle est la relation entre la force de frottement f, la réaction du support N et le coefficient de glissement μ ?', [o('ok', 'f = μ × N'), o('div', 'f = N / μ'), o('m', 'f = μ × m'), o('plus', 'f = μ + N')], 'ok',
        '<p class="ph-formule">f = μ × N</p><p>(relation donnée dans l\'énoncé.)</p>',
        { indices: { div: 'μ est un coefficient sans unité : f est μ <b>fois</b> N.', m: 'f est une force : elle est proportionnelle à une autre force, N.', plus: 'On n\'additionne pas un coefficient sans unité et une force.' } }),
      choix(`d) En déduire l'expression du travail ${Wp('f')} des frottements en fonction de μ, m, g et ℓ.`, [o('ok', `${Wp('f')} = −${mgl}`), o('pos', `${Wp('f')} = ${mgl}`), o('sansmu', `${Wp('f')} = −m × g × ℓ`), o('sansl', `${Wp('f')} = −μ × m × g`)], 'ok',
        calc(`${Wp('f')} = f × ℓ × cos 180° = −f × ℓ = −μ × N × ℓ = ${c('−' + mgl)}`) + '<p>car N = P = m × g (la réaction de la glace compense le poids). Ce travail est <b>résistant</b>.</p>',
        { indices: { pos: 'Les frottements sont opposés au déplacement : cos 180° = −1.', sansmu: 'f = μ × N : il manque μ.', sansl: 'Un travail est une force multipliée par une <b>distance</b> : il manque ℓ.' } }),
      choix('Ce travail est :', [o('r', 'résistant'), o('m', 'moteur'), o('n', 'nul')], 'r', '<p>Il est négatif : travail <b>résistant</b>, la pierre ralentit.</p>',
        { indices: { m: 'Les frottements ralentissent la pierre.', n: 'Les frottements ne sont pas perpendiculaires au déplacement.' } }),
      nombre(`e) Calcule l'énergie cinétique ${EC_},<sub>i</sub> de la pierre quand elle quitte la main du joueur (2 chiffres significatifs).`, `${EC_},<sub>i</sub> =`, EC19, 'J',
        calc(`${EC_},<sub>i</sub> = ½ × m × v<sub>i</sub><sup>2</sup> = ½ × 18,52 kg × (2,8 m/s)<sup>2</sup> ≈ ${c('73 J')}`), { calc: true, rel: .012, affiche: '73',
          diag: v => (proche(v, 2 * EC19, .02) ? 'N\'oublie pas le ½.' : proche(v, .5 * M19 * V19, .02) ? 'La vitesse est au carré.' : 'E<sub>c</sub> = ½ m v².') }),
      nombre(`Et ${EC_},<sub>f</sub>, quand elle s'immobilise dans la « maison » ?`, `${EC_},<sub>f</sub> =`, 0, 'J', '<p>E<sub>c,f</sub> = 0 J car la pierre est à l\'arrêt.</p>', { tol: 1e-9, diag: () => 'La pierre s\'immobilise : v = 0.' }),
      choix('f) Applique le théorème de l\'énergie cinétique à la pierre en granite.', [o('ok', `0 − ${EC_},<sub>i</sub> = −${mgl}`), o('inv', `${EC_},<sub>i</sub> − 0 = −${mgl}`), o('signe', `0 − ${EC_},<sub>i</sub> = ${mgl}`), o('P', `0 − ${EC_},<sub>i</sub> = m × g × ℓ − ${mgl}`)], 'ok',
        calc(`ΔE<sub>c</sub> = Σ W(${nomV('F')}<sub>i</sub>) d'où ${EC_},<sub>f</sub> − ${EC_},<sub>i</sub> = ${Wp('P')} + ${Wp('N')} + ${Wp('f')}`) + calc(`0 − ${EC_},<sub>i</sub> = 0 + 0 − ${mgl}`),
        { indices: { inv: 'ΔE<sub>c</sub> = E<sub>c,f</sub> − E<sub>c,i</sub> : l\'état final moins l\'état initial.', signe: 'Le travail des frottements est négatif.', P: 'Le poids est perpendiculaire au déplacement : son travail est nul.' } }),
      nombre('g) En déduire le coefficient de glissement μ (2 chiffres significatifs).', 'μ =', .0148, '',
        calc(`μ = ${fr(EC_ + ',<sub>i</sub>', 'm × g × ℓ')} = ${fr('72,6', '18,52 × 9,81 × 27,5')} ≈ 0,0145 ≈ ${c('0,015')}`) + '<p>μ est sans unité. Garde tous les chiffres jusqu\'au bout, puis arrondis : 0,0145… donne 0,015.</p>'
          + complete({
            schema: schemaMvt(Object.assign({ angles: true }, PIERRE), { m: '18,52 kg', vA: '2,8 m/s', vB: '0 m/s', d: '27,5 m' }),
            ecA: ['> Départ (A), la pierre quitte la main :', `${EC_},<sub>i</sub> = ½ m v<sub>i</sub><sup>2</sup>`, '= ½ × 18,52 × 2,8<sup>2</sup>', '≈ 72,6 J'],
            ecB: ['> Arrivée (B), la pierre s\'immobilise :', `${EC_},<sub>f</sub> = 0 J`],
            travaux: [[`${Wp('P')} = 0 ; ${Wp('N')} = 0`, '> car ces forces sont ⊥ au déplacement'], [`${Wp('f')} = f × ℓ × cos 180°`, '= −μ × N × ℓ', `= −${mgl}`]],
            theoreme: [`${EC_},<sub>f</sub> − ${EC_},<sub>i</sub> = ${Wp('P')} + ${Wp('N')} + ${Wp('f')}`, `0 − 72,6 = 0 + 0 − ${mgl}`, `⟺ μ = ${fr('72,6', 'm × g × ℓ')}`,
              `= ${fr('72,6', '18,52 × 9,81 × 27,5')}`, `≈ ${c('0,015')}`],
          }),
        { calc: true, tol: .0003, affiche: '0,015',
          diag: v => (proche(v, .014, .01) ? '0,0145… s\'arrondit à <b>0,015</b> avec 2 chiffres significatifs (et non 0,014).' : proche(v, 1 / MU, .03) ? 'Rapport inversé : μ = E<sub>c,i</sub> / (m × g × ℓ).' : proche(v, EC19 / (M19 * L19), .03) ? 'N\'oublie pas g au dénominateur.' : 'μ = E<sub>c,i</sub> / (m × g × ℓ).') }),
    ],
  };


  /* ============================================================
     Exercices 1 à 4 (feuille « Théorème de l'énergie cinétique :
     exercices supplémentaires », même numérotation que le document
     Word) : deux mouvements verticaux, deux horizontaux ; les forces
     sont parallèles ou perpendiculaires au déplacement. Chaque
     exercice suit la méthode du cours : 1. schéma (données glissées),
     2. énergies cinétiques, 3. travaux, 4. théorème et inconnue ;
     la dernière correction présente toute la résolution (EC.resolution).
     Valeurs (vérifiées par un script) :
       ex. 1 : E_c(B) = 4,5 m ; W(T) = 2,43 × 10⁴ J ; W(P) = −44,1 m ;
               48,6 m = 2,43 × 10⁴ → m = 500 kg ;
       ex. 2 : E_c(A) = 2,16 × 10⁴ J ; W(P) = 1 765,8 J ;
               0,15 F = 23 366 → F = 1,56 × 10⁵ N ;
       ex. 3 : v_B = 75 m/s ; E_c(B) = 1,6875 × 10⁸ J ; (F − f) AB = E_c(B)
               → AB = 803,6 ≈ 804 m ;
       ex. 4 : E_c(A) = 27,5 v_A² ; W(f) = −880 J ; v_A² = 32 →
               v_A = 5,66 m/s = 20,4 km/h.
     ============================================================ */
  const { schemaMvt, partieEquation, resolution, demo, rac } = window.EC;
  const ECA = 'E<sub>c</sub>(A)', ECB = 'E<sub>c</sub>(B)', vB = 'v<sub>B</sub>';
  const v2 = x => `${x}<sup>2</sup>`;
  const gN = 'g = 9,81 N·kg<sup>−1</sup>';
  const complete = r => '<p class="ec-reso-intro"><b>Correction complète, avec la méthode :</b></p>' + resolution(r);

  /* ---------- Exercice 1 : le monte-charge (vertical, montée) : la masse ---------- */
  const CHARGE = { sens: 'haut', objet: 'cabine', forces: ['P', 'T'], d: 'h', desc: { T: 'la force exercée par le câble, verticale vers le haut' } };
  const ex1 = {
    id: '1', groupe: 'tec', titre: 'Exercice 1 : le monte-charge', desc: 'Mouvement vertical vers le haut : retrouver une masse',
    contexte: `<p class="er-contexte">Sur un chantier, un monte-charge soulève verticalement une cabine chargée de matériaux. La cabine part <b>du repos</b>. Le câble exerce sur elle une force ${nomV('T')} verticale, vers le haut, constante, de valeur <b>T = 5,4 × 10<sup>3</sup> N</b>. Après une montée de <b>h = 4,5 m</b>, la vitesse de la cabine vaut <b>3,0 m·s<sup>−1</sup></b>. On néglige les frottements.</p>
      <p class="er-contexte">On cherche la <b>masse m</b> de la cabine chargée.</p>
      <p class="ph-donnees">Donnée : ${gN}.</p>`,
    parties: () => [
      partieDonnees(CHARGE, { m: '?', vA: '0 m/s', vB: '3,0 m/s', d: '4,5 m', T: '5,4 × 10<sup>3</sup> N' }, {
        q: 'a) Schéma : place les données de l\'énoncé (le « ? » sur la grandeur que l\'on cherche).',
        correction: `<p>En A (départ, au repos) : v<sub>A</sub> = 0 ; en B (4,5 m plus haut) : ${vB} = 3,0 m/s ; h = 4,5 m ; T = 5,4 × 10<sup>3</sup> N ; la masse m est cherchée.</p>` }),
      choix('b) Quelles forces s\'exercent sur la cabine pendant la montée ?', [o('ok', `${nomV('P')} et ${nomV('T')} : le poids et la force du câble`), o('P', `${nomV('P')} seulement`), o('sol', `${nomV('P')}, ${nomV('T')} et la réaction du sol`), o('T', `${nomV('T')} seulement`)], 'ok',
        `<p>La cabine est soumise à son poids ${nomV('P')} (vertical, vers le bas) et à la force du câble ${nomV('T')} (verticale, vers le haut). Les frottements sont négligés.</p>`,
        { indices: { P: 'Le câble tire la cabine : il exerce aussi une force.', sol: 'La cabine a <b>quitté</b> le sol : il ne la touche plus.', T: 'Toute masse sur Terre est soumise à son poids.' } }),
      nombre(`c) Énergies cinétiques : que vaut ${ECA}, l'énergie cinétique de la cabine au départ ?`, `${ECA} =`, 0, 'J', demo([`> La cabine part du repos : v<sub>A</sub> = 0.`, `${ECA} = ½ m v<sub>A</sub><sup>2</sup> = ${c('0 J')}`]),
        { tol: 1e-9, diag: () => 'La cabine part du repos : v<sub>A</sub> = 0.' }),
      choix(`d) La masse est inconnue : exprime ${ECB} en fonction de m.`, [o('ok', `${ECB} = 4,5 × m`), o('demi', `${ECB} = 9,0 × m`), o('carre', `${ECB} = 1,5 × m`), o('sansm', `${ECB} = 4,5 J`)], 'ok',
        demo([`${ECB} = ½ × m × ${v2(vB)}`, '= ½ × m × 3,0<sup>2</sup>', `= ${c('4,5 × m')}`]),
        { indices: { demi: 'N\'oublie pas le ½ : ½ × 3,0² = 4,5.', carre: 'La vitesse est au <b>carré</b> : 3,0² = 9,0.', sansm: 'La masse est inconnue : elle reste dans l\'expression.' } }),
      partieAngles(CHARGE, { q: 'e) Travaux : pour chaque force, choisis l\'angle α entre la force et le déplacement A → B.',
        correction: `<p>La cabine monte : ${nomV('T')}, vers le haut, est dans le sens du déplacement (α = 0°) ; ${nomV('P')}, vers le bas, est opposé au déplacement (α = 180°).</p>` }),
      scient(`f) Calcule le travail ${W('T')} de la force du câble.`, `${W('T')} =`, 2.43e4, 'J',
        demo([`${W('T')} = T × h × cos 0°`, '= 5,4 × 10<sup>3</sup> × 4,5 × 1', `= ${c('2,43 × 10<sup>4</sup> J')}`]),
        { calc: true, diag: v => (proche(v, -2.43e4, .02) ? 'La force du câble est dans le sens du déplacement : cos 0° = 1, travail <b>positif</b>.' : proche(v, 5.4e3 / 4.5, .02) ? 'On <b>multiplie</b> la force par la distance.' : 'W = T × h × cos α.') }),
      choix(`g) La masse est inconnue : exprime le travail du poids ${W('P')} en fonction de m.`, [o('ok', `${W('P')} = −44,1 × m`), o('signe', `${W('P')} = 44,1 × m`), o('sansh', `${W('P')} = −9,81 × m`), o('sansg', `${W('P')} = −4,5 × m`)], 'ok',
        demo([`${W('P')} = P × h × cos 180°`, '= −m × g × h', '= −m × 9,81 × 4,5', `≈ ${c('−44,1 × m')}`]),
        { indices: { signe: 'La cabine monte et le poids est dirigé vers le bas : α = 180°, le travail est <b>négatif</b>.', sansh: 'Le travail est une force multipliée par une <b>distance</b> : il manque h.', sansg: 'P = m × g : il manque g.' } }),
      partieEquation(CHARGE, { q: 'h) Écris le théorème de l\'énergie cinétique pour cette situation : quelle égalité est juste ?',
        correction: `<p>½ m ${v2(vB)} − ½ m v<sub>A</sub><sup>2</sup> = ${W('P')} + ${W('T')} = −m × g × h + T × h.</p>` }),
      nombre('i) Remplace par les expressions et les valeurs trouvées, puis isole m et calcule-la.', 'm =', 500, 'kg',
        complete({
          schema: schemaMvt(Object.assign({ angles: true }, CHARGE), { m: '?', vA: '0 m/s', vB: '3,0 m/s', d: '4,5 m', T: '5,4 × 10<sup>3</sup> N' }),
          ecA: ['> En A, au repos :', `${ECA} = 0 J`],
          ecB: ['> En B :', `${ECB} = ½ m ${v2(vB)}`, '= ½ × m × 3,0<sup>2</sup>', '= 4,5 × m'],
          travaux: [[`${W('T')} = T × h × cos 0°`, '= 5,4 × 10<sup>3</sup> × 4,5', '= 2,43 × 10<sup>4</sup> J'], [`${W('P')} = P × h × cos 180°`, '= −m × g × h', '= −m × 9,81 × 4,5', '≈ −44,1 × m']],
          theoreme: [`${ECB} − ${ECA} = ${W('P')} + ${W('T')}`, '4,5 × m − 0 = −44,1 × m + 2,43 × 10<sup>4</sup>', '⟺ 4,5 × m + 44,1 × m = 2,43 × 10<sup>4</sup>', '⟺ 48,6 × m = 2,43 × 10<sup>4</sup>',
            `⟺ m = ${fr('2,43 × 10<sup>4</sup>', '48,6')}`, `= ${c('500 kg')}`],
        }),
        { calc: true, rel: .01, diag: v => (proche(v, 2.43e4 / 44.1, .02) ? `${ECB} dépend aussi de m : regroupe <b>tous</b> les termes en m du même côté (4,5 m + 44,1 m).` : proche(v, 2.43e4 / 4.5, .02) ? 'Le travail du poids dépend aussi de m : −44,1 × m.' : proche(v, 2.43e4 / 39.6, .02) ? 'En passant −44,1 × m de l\'autre côté, il change de signe : 4,5 m + 44,1 m.' : '4,5 × m = −44,1 × m + 2,43 × 10<sup>4</sup>.') }),
    ],
  };

  /* ---------- Exercice 2 : le mouton de battage (vertical, descente) : une force ---------- */
  const MOUTON = { sens: 'bas', objet: 'mouton', forces: ['P', 'F'], d: 'h', sol: false, desc: { F: 'la force exercée par le pieu, verticale vers le haut' } };
  const ex2 = {
    id: '2', groupe: 'tec', titre: 'Exercice 2 : le mouton de battage', desc: 'Mouvement vertical vers le bas : la force exercée par le pieu',
    contexte: `<p class="er-contexte">Pour enfoncer un pieu (un long poteau) dans le sol, une grue laisse tomber sur sa tête une lourde masse appelée <b>mouton</b>, de masse <b>m = 1,2 t</b>. Au moment du choc, le mouton a une vitesse <b>v<sub>A</sub> = 6,0 m·s<sup>−1</sup></b>, verticale vers le bas. Il descend ensuite avec le pieu, qui s'enfonce de <b>h = 15 cm</b>, puis s'arrête.</p>
      <p class="er-contexte">Pendant l'enfoncement, le pieu exerce sur le mouton une force ${nomV('F')} verticale, vers le haut, supposée constante. On cherche sa valeur <b>F</b>.</p>
      <p class="ph-donnees">Donnée : ${gN}.</p>`,
    parties: () => [
      partieDonnees(MOUTON, { m: '1,2 t', vA: '6,0 m/s', vB: '0 m/s', d: '15 cm', F: '?' }, {
        q: 'a) Schéma : place les données de l\'énoncé (le « ? » sur la grandeur que l\'on cherche). On étudie le mouton pendant l\'enfoncement.',
        correction: `<p>En A (le choc) : v<sub>A</sub> = 6,0 m/s ; en B (l'arrêt) : ${vB} = 0 ; m = 1,2 t ; h = 15 cm ; F est cherchée.</p>` }),
      nombre('b) Convertis la hauteur h en mètres.', 'h =', .15, 'm', demo([`h = 15 cm = ${c('0,15 m')}`, '> et m = 1,2 t = 1 200 kg']),
        { rel: .001, diag: v => (proche(v, 1.5) ? '1 m = 100 cm : 15 cm = 15 / 100 m.' : proche(v, .015) ? '1 m = 100 cm (et non 1 000).' : '15 cm = 15 / 100 m.') }),
      scient(`c) Énergies cinétiques : calcule ${ECA}, l'énergie cinétique du mouton au moment du choc.`, `${ECA} =`, 2.16e4, 'J',
        demo([`${ECA} = ½ m v<sub>A</sub><sup>2</sup>`, '= ½ × 1 200 × 6,0<sup>2</sup>', `= ${c('2,16 × 10<sup>4</sup> J')}`]),
        { calc: true, diag: v => (proche(v, 21.6, .02) ? 'La masse doit être en kg : 1,2 t = 1 200 kg.' : proche(v, 4.32e4, .02) ? 'N\'oublie pas le ½.' : proche(v, 3600, .02) ? 'La vitesse est au carré : 6,0² = 36.' : 'E<sub>c</sub> = ½ m v².') }),
      nombre(`Que vaut ${ECB}, quand le mouton s'arrête ?`, `${ECB} =`, 0, 'J', `<p>Le mouton s'arrête : ${vB} = 0, donc ${ECB} = 0 J.</p>`, { tol: 1e-9, diag: () => 'Le mouton s\'arrête : v = 0.' }),
      partieAngles(MOUTON, { q: 'd) Travaux : pour chaque force, choisis l\'angle α entre la force et le déplacement A → B.',
        correction: `<p>Le mouton descend : ${nomV('P')}, vers le bas, est dans le sens du déplacement (α = 0°) ; ${nomV('F')}, vers le haut, est opposée au déplacement (α = 180°).</p>` }),
      scient(`e) Calcule le travail du poids ${W('P')} pendant l'enfoncement.`, `${W('P')} =`, 1765.8, 'J',
        demo([`${W('P')} = m × g × h`, '= 1 200 × 9,81 × 0,15', `≈ ${c('1,77 × 10<sup>3</sup> J')}`, '> (1 766 J : garde cette valeur pour la suite)']),
        { calc: true, diag: v => (proche(v, -1765.8, .02) ? 'Le mouton descend et le poids est dirigé vers le bas : même sens, travail <b>positif</b>.' : proche(v, 176580, .02) ? 'La hauteur doit être en mètres : 0,15 m.' : proche(v, 1.7658, .02) ? 'La masse doit être en kg : 1 200 kg.' : 'W = m × g × h.') }),
      choix(`f) F est inconnue : exprime le travail ${W('F')} de la force du pieu.`, [o('ok', `${W('F')} = −F × 0,15`), o('signe', `${W('F')} = F × 0,15`), o('cm', `${W('F')} = −F × 15`), o('nul', `${W('F')} = 0`)], 'ok',
        demo([`${W('F')} = F × h × cos 180°`, '= −F × h', `= ${c('−F × 0,15')}`]),
        { indices: { signe: `${nomV('F')} est vers le haut et le mouton descend : α = 180°, cos 180° = −1.`, cm: 'La hauteur doit être en mètres : 0,15 m.', nul: `${nomV('F')} est verticale, comme le déplacement : elle n'est pas perpendiculaire.` } }),
      partieEquation(MOUTON, { q: 'g) Écris le théorème de l\'énergie cinétique pour cette situation : quelle égalité est juste ?',
        correction: `<p>½ m ${v2(vB)} − ½ m v<sub>A</sub><sup>2</sup> = ${W('P')} + ${W('F')} = m × g × h − F × h.</p>` }),
      scient('h) Remplace par les valeurs trouvées, puis isole F et calcule-la.', 'F =', 23365.8 / .15, 'N',
        complete({
          schema: schemaMvt(Object.assign({ angles: true }, MOUTON), { m: '1,2 t = 1 200 kg', vA: '6,0 m/s', vB: '0 m/s', d: '15 cm = 0,15 m', F: '?' }),
          ecA: ['> En A, au choc :', `${ECA} = ½ m v<sub>A</sub><sup>2</sup>`, '= ½ × 1 200 × 6,0<sup>2</sup>', '= 2,16 × 10<sup>4</sup> J'],
          ecB: ['> En B, à l\'arrêt :', `${ECB} = 0 J`],
          travaux: [[`${W('P')} = P × h × cos 0°`, '= m × g × h', '= 1 200 × 9,81 × 0,15', '≈ 1 766 J'], [`${W('F')} = F × h × cos 180°`, '= −F × 0,15']],
          theoreme: [`${ECB} − ${ECA} = ${W('P')} + ${W('F')}`, '0 − 2,16 × 10<sup>4</sup> = 1 766 − F × 0,15', '⟺ 0,15 × F = 1 766 + 2,16 × 10<sup>4</sup>', '= 2,34 × 10<sup>4</sup>',
            `⟺ F = ${fr('2,34 × 10<sup>4</sup>', '0,15')}`, `≈ ${c('1,56 × 10<sup>5</sup> N')}`],
          apres: '<p>Avec 23 366 dans la calculatrice : 23 366 / 0,15 ≈ 155 770 N. C\'est environ 13 fois le poids du mouton (1,2 × 10<sup>4</sup> N).</p>',
        }),
        { calc: true, diag: v => (proche(v, 2.16e4 / .15, .02) ? 'Le poids travaille aussi pendant l\'enfoncement : W(P⃗) = 1 766 J.' : proche(v, (2.16e4 - 1765.8) / .15, .02) ? 'Le travail du poids est <b>positif</b> : 0,15 F = 1 766 + 2,16 × 10<sup>4</sup>.' : proche(v, 23365.8 / 15, .02) ? 'La hauteur doit être en mètres : 0,15 m.' : '0 − 2,16 × 10<sup>4</sup> = 1 766 − F × 0,15.') }),
    ],
  };

  /* ---------- Exercice 3 : l'avion au décollage (horizontal) : une distance ---------- */
  const AVION = { sens: 'droite', objet: 'avion', forces: ['P', 'R', 'F', 'f'],
    desc: { R: 'la réaction de la piste, perpendiculaire à la piste', F: 'la poussée des réacteurs, vers l\'avant', f: 'les frottements (air et roues), opposés au mouvement' } };
  const SW3 = `${W('P')} + ${W('R')} + ${W('F')} + ${W('f')}`;
  const ex3 = {
    id: '3', groupe: 'tec', titre: 'Exercice 3 : l\'avion au décollage', desc: 'Mouvement horizontal : la longueur de piste',
    contexte: `<p class="er-contexte">Un avion de ligne de masse <b>m = 6,0 × 10<sup>4</sup> kg</b> est <b>à l'arrêt</b> en bout de piste. La piste est horizontale et rectiligne. Pendant le roulage, ses réacteurs exercent une force de poussée ${nomV('F')} horizontale, vers l'avant, de valeur constante <b>F = 2,4 × 10<sup>5</sup> N</b>. Les frottements (air et roues) sont modélisés par une force ${nomV('f')} constante, opposée au mouvement, de valeur <b>f = 3,0 × 10<sup>4</sup> N</b>.</p>
      <p class="er-contexte">L'avion décolle quand sa vitesse atteint <b>270 km·h<sup>−1</sup></b>. On cherche la <b>longueur de piste AB</b> nécessaire.</p>`,
    parties: () => [
      partieDonnees(AVION, { m: '6,0 × 10<sup>4</sup> kg', vA: '0 m/s', vB: '270 km/h', d: '?', F: '2,4 × 10<sup>5</sup> N', f: '3,0 × 10<sup>4</sup> N' }, {
        q: 'a) Schéma : place les données de l\'énoncé, valeurs des forces comprises (le « ? » sur la grandeur cherchée).',
        correction: '<p>En A (à l\'arrêt) : v<sub>A</sub> = 0 ; en B (décollage) : v<sub>B</sub> = 270 km/h ; F = 2,4 × 10<sup>5</sup> N ; f = 3,0 × 10<sup>4</sup> N ; AB est cherchée.</p>' }),
      nombre(`b) Énergies cinétiques : convertis d'abord la vitesse de décollage ${vB} en m/s.`, `${vB} =`, 75, 'm/s', demo([`${vB} = ${fr('270', '3,6')} = ${c('75 m/s')}`]),
        { calc: true, rel: .005, diag: v => (proche(v, 972) ? 'Des km/h aux m/s, on <b>divise</b> par 3,6.' : '270 / 3,6.') }),
      scient(`Calcule ${ECB}, l'énergie cinétique de l'avion au décollage (${ECA} = 0 : il part à l'arrêt).`, `${ECB} =`, .5 * 6e4 * 75 * 75, 'J',
        demo([`${ECB} = ½ m ${v2(vB)}`, '= ½ × 6,0 × 10<sup>4</sup> × 75<sup>2</sup>', `= ${c('1,69 × 10<sup>8</sup> J')}`, `> ${ECA} = 0 J : l'avion part à l'arrêt.`]),
        { calc: true, diag: v => (proche(v, .5 * 6e4 * 72900, .02) ? 'Utilise la vitesse en m/s : 75 m/s.' : proche(v, 6e4 * 5625, .02) ? 'N\'oublie pas le ½.' : proche(v, .5 * 6e4 * 75, .02) ? 'La vitesse est au carré.' : 'E<sub>c</sub> = ½ m v².') }),
      partieAngles(AVION, { q: 'c) Travaux : pour chaque force, choisis l\'angle α entre la force et le déplacement A → B.',
        correction: `<p>${nomV('P')} et ${nomV('R')} sont perpendiculaires au déplacement : travaux nuls. La poussée est dans le sens du déplacement (α = 0°), les frottements en sens contraire (α = 180°).</p>` }),
      choix(`d) AB est inconnue : exprime les travaux de la poussée et des frottements.`, [
        o('ok', `${W('F')} = 2,4 × 10<sup>5</sup> × AB et ${W('f')} = −3,0 × 10<sup>4</sup> × AB`),
        o('pos', `${W('F')} = 2,4 × 10<sup>5</sup> × AB et ${W('f')} = 3,0 × 10<sup>4</sup> × AB`),
        o('inv', `${W('F')} = −2,4 × 10<sup>5</sup> × AB et ${W('f')} = 3,0 × 10<sup>4</sup> × AB`),
        o('nul', `${W('F')} = 2,4 × 10<sup>5</sup> × AB et ${W('f')} = 0`)], 'ok',
        demo([`${W('F')} = F × AB × cos 0°`, `= ${c('2,4 × 10<sup>5</sup> × AB')}`]) + demo([`${W('f')} = f × AB × cos 180°`, `= ${c('−3,0 × 10<sup>4</sup> × AB')}`]),
        { indices: { pos: 'Les frottements sont opposés au mouvement : cos 180° = −1.', inv: 'La poussée fait avancer l\'avion : son travail est <b>moteur</b> (positif).', nul: 'Les frottements ne sont pas perpendiculaires au déplacement.' } }),
      partieEquation(AVION, { q: 'e) Écris le théorème de l\'énergie cinétique pour cette situation : quelle égalité est juste ?' }),
      nombre('f) Remplace par les valeurs trouvées, puis calcule la longueur de piste AB (3 chiffres significatifs).', 'AB =', .5 * 6e4 * 5625 / 2.1e5, 'm',
        complete({
          schema: schemaMvt(Object.assign({ angles: true }, AVION), { m: '6,0 × 10<sup>4</sup> kg', vA: '0 m/s', vB: '270 km/h', d: '?', F: '2,4 × 10<sup>5</sup> N', f: '3,0 × 10<sup>4</sup> N' }),
          ecA: ['> En A, à l\'arrêt :', `${ECA} = 0 J`],
          ecB: ['> En B, au décollage :', `${vB} = ${fr('270', '3,6')} = 75 m/s`, `${ECB} = ½ m ${v2(vB)}`, '= ½ × 6,0 × 10<sup>4</sup> × 75<sup>2</sup>', '= 1,69 × 10<sup>8</sup> J'],
          travaux: [[`${W('P')} = 0 ; ${W('R')} = 0`, '> car ces forces sont ⊥ au déplacement'], [`${W('F')} = F × AB × cos 0°`, '= 2,4 × 10<sup>5</sup> × AB'],
            [`${W('f')} = f × AB × cos 180°`, '= −3,0 × 10<sup>4</sup> × AB']],
          theoreme: [`${ECB} − ${ECA} = ${SW3}`, '1,69 × 10<sup>8</sup> − 0 = 0 + 0 + 2,4 × 10<sup>5</sup> × AB − 3,0 × 10<sup>4</sup> × AB', '⟺ 1,69 × 10<sup>8</sup> = 2,1 × 10<sup>5</sup> × AB',
            `⟺ AB = ${fr('1,69 × 10<sup>8</sup>', '2,1 × 10<sup>5</sup>')}`, `≈ ${c('804 m')}`],
          apres: '<p>Avec la valeur non arrondie : 1,6875 × 10<sup>8</sup> / 2,1 × 10<sup>5</sup> = 803,6 m ≈ 804 m.</p>',
        }),
        { calc: true, rel: .01, affiche: '804', diag: v => (proche(v, 1.6875e8 / 2.4e5, .02) ? 'Les frottements travaillent aussi : (F − f) × AB.' : proche(v, 1.6875e8 / 2.7e5, .02) ? 'Le travail des frottements est <b>négatif</b> : 2,4 × 10<sup>5</sup> − 3,0 × 10<sup>4</sup> = 2,1 × 10<sup>5</sup>.' : proche(v, 2.187e9 / 2.1e5, .02) ? 'Utilise la vitesse en m/s.' : '1,69 × 10<sup>8</sup> = (2,4 × 10<sup>5</sup> − 3,0 × 10<sup>4</sup>) × AB.') }),
    ],
  };

  /* ---------- Exercice 4 : la patineuse (horizontal) : la vitesse initiale ---------- */
  const PATIN = { sens: 'droite', objet: 'patineuse', forces: ['P', 'N', 'f'], desc: { f: 'les frottements (glace et air), opposés au mouvement' } };
  const SW4 = `${W('P')} + ${W('N')} + ${W('f')}`;
  const ex4 = {
    id: '4', groupe: 'tec', titre: 'Exercice 4 : la patineuse', desc: 'Mouvement horizontal : retrouver la vitesse de départ',
    contexte: `<p class="er-contexte">Une patineuse de masse <b>m = 55 kg</b> prend de l'élan, puis glisse en ligne droite sur une patinoire horizontale <b>sans pousser</b> sur ses patins. Pendant cette glissade, les frottements (glace et air) sont modélisés par une force ${nomV('f')} constante, opposée au mouvement, de valeur <b>f = 22 N</b>. Elle <b>s'arrête</b> après avoir glissé sur <b>AB = 40 m</b>.</p>
      <p class="er-contexte">On cherche sa <b>vitesse v<sub>A</sub></b> au début de la glissade.</p>`,
    parties: () => [
      partieDonnees(PATIN, { m: '55 kg', vA: '?', vB: '0 m/s', d: '40 m', f: '22 N' }, {
        q: 'a) Schéma : place les données de l\'énoncé, valeur de la force comprise (le « ? » sur la grandeur cherchée).',
        correction: '<p>En A (début de la glissade) : v<sub>A</sub> est cherchée ; en B : elle s\'arrête, v<sub>B</sub> = 0 ; m = 55 kg ; AB = 40 m ; f = 22 N.</p>' }),
      choix(`b) Énergies cinétiques : v<sub>A</sub> est inconnue. Exprime ${ECA}.`, [o('ok', `${ECA} = 27,5 × v<sub>A</sub><sup>2</sup>`), o('demi', `${ECA} = 55 × v<sub>A</sub><sup>2</sup>`), o('carre', `${ECA} = 27,5 × v<sub>A</sub>`), o('zero', `${ECA} = 0 J`)], 'ok',
        demo([`${ECA} = ½ m v<sub>A</sub><sup>2</sup>`, '= ½ × 55 × v<sub>A</sub><sup>2</sup>', `= ${c('27,5 × v<sub>A</sub><sup>2</sup>')}`]),
        { indices: { demi: 'N\'oublie pas le ½ : ½ × 55 = 27,5.', carre: 'La vitesse est au <b>carré</b> dans l\'énergie cinétique.', zero: 'Au début de la glissade, la patineuse avance : v<sub>A</sub> n\'est pas nulle.' } }),
      nombre(`Que vaut ${ECB}, quand elle s'arrête ?`, `${ECB} =`, 0, 'J', `<p>Elle s'arrête : ${vB} = 0, donc ${ECB} = 0 J.</p>`, { tol: 1e-9, diag: () => 'Elle s\'arrête : v = 0.' }),
      partieAngles(PATIN, { q: 'c) Travaux : pour chaque force, choisis l\'angle α entre la force et le déplacement A → B.',
        correction: `<p>${nomV('P')} et ${nomV('N')} sont perpendiculaires au déplacement : travaux nuls. Les frottements sont opposés au mouvement : α = 180°.</p>` }),
      nombre(`Calcule le travail ${W('f')} des frottements.`, `${W('f')} =`, -880, 'J', demo([`${W('f')} = f × AB × cos 180°`, '= 22 × 40 × (−1)', `= ${c('−880 J')}`]),
        { signe: true, diag: v => (proche(v, 880) ? 'Les frottements sont opposés au déplacement : cos 180° = −1, le travail est <b>négatif</b>.' : proche(Math.abs(v), .55) ? 'On <b>multiplie</b> la force par la distance.' : 'W = f × AB × cos 180°.') }),
      partieEquation(PATIN, { q: 'd) Écris le théorème de l\'énergie cinétique pour cette situation : quelle égalité est juste ?' }),
      nombre('e) Remplace par les valeurs trouvées, puis isole v<sub>A</sub> et calcule-la (3 chiffres significatifs).', 'v<sub>A</sub> =', Math.sqrt(32), 'm/s',
        complete({
          schema: schemaMvt(Object.assign({ angles: true }, PATIN), { m: '55 kg', vA: '?', vB: '0 m/s', d: '40 m', f: '22 N' }),
          ecA: ['> En A, v<sub>A</sub> est inconnue :', `${ECA} = ½ m v<sub>A</sub><sup>2</sup>`, '= ½ × 55 × v<sub>A</sub><sup>2</sup>', '= 27,5 × v<sub>A</sub><sup>2</sup>'],
          ecB: ['> En B, à l\'arrêt :', `${ECB} = 0 J`],
          travaux: [[`${W('P')} = 0 ; ${W('N')} = 0`, '> car ces forces sont ⊥ au déplacement'], [`${W('f')} = f × AB × cos 180°`, '= 22 × 40 × (−1)', '= −880 J']],
          theoreme: [`${ECB} − ${ECA} = ${SW4}`, '0 − 27,5 × v<sub>A</sub><sup>2</sup> = 0 + 0 − 880', '⟺ 27,5 × v<sub>A</sub><sup>2</sup> = 880', `⟺ v<sub>A</sub><sup>2</sup> = ${fr('880', '27,5')}`, '= 32',
            `⟺ v<sub>A</sub> = ${rac('32')}`, `≈ ${c('5,66 m/s')}`],
        }),
        { calc: true, rel: .01, affiche: '5,66', diag: v => (proche(v, 32) ? 'Tu as trouvé v<sub>A</sub>² : prends la <b>racine carrée</b>.' : proche(v, 4) ? 'N\'oublie pas le ½ : ½ × 55 = 27,5.' : proche(v, 880 / 27.5 / 27.5, .05) ? 'Divise 880 par 27,5, puis prends la racine carrée.' : '27,5 × v<sub>A</sub>² = 880.') }),
      nombre('f) Exprime cette vitesse en km/h (3 chiffres significatifs).', 'v<sub>A</sub> =', Math.sqrt(32) * 3.6, 'km/h', demo(['v<sub>A</sub> = 5,66 × 3,6', `≈ ${c('20,4 km/h')}`]),
        { calc: true, rel: .01, affiche: '20,4', diag: v => (proche(v, Math.sqrt(32) / 3.6, .02) ? 'Des m/s aux km/h, on <b>multiplie</b> par 3,6.' : '5,66 × 3,6.') }),
    ],
  };

  /* ---------- Exercice 5 : le skieur (pente) : la vitesse à l'arrivée ---------- */
  // W(P) = 80 × 9,81 × 12 = 9 417,6 J ; W(f) = −90 × 50 = −4 500 J ; ½ m v² = 4 917,6 → v = 11,1 m/s
  const PENTE = { sens: 'pente', forces: ['P', 'RN', 'f'], aria: 'Skieur en haut d\'une pente, en A ; il descend jusqu\'en B ; poids vertical, réaction perpendiculaire à la pente, frottements opposés au mouvement' };
  const WP5 = 80 * 9.81 * 12, E5 = WP5 - 4500, V5 = Math.sqrt(2 * E5 / 80);
  const D5 = { m: '80 kg', vA: '0 m/s', vB: '?', d: '50 m', h: '12 m', f: '90 N' };
  const ex5 = {
    id: '5', groupe: 'tec', titre: 'Exercice 5 : le skieur', desc: 'Descente d\'une pente : la vitesse à l\'arrivée',
    contexte: `<p class="er-contexte">Un skieur de masse <b>m = 80 kg</b> (équipement compris) s'élance <b>sans vitesse</b> du haut d'une piste rectiligne, en A. Il descend jusqu'en B. La piste a une longueur <b>AB = 50 m</b> et le dénivelé entre A et B est <b>h = 12 m</b>. Les frottements (neige et air) sont modélisés par une force ${nomV('f')} constante, opposée au mouvement, de valeur <b>f = 90 N</b>.</p>
      <p class="er-contexte">On cherche sa <b>vitesse v<sub>B</sub></b> en bas de la piste.</p>
      <p class="ph-donnees">Donnée : ${gN}.</p>`,
    parties: () => [
      partieDonnees(PENTE, D5, { q: 'a) Schéma : place les données de l\'énoncé (le « ? » sur la grandeur que l\'on cherche).',
        correction: `<p>En A : v<sub>A</sub> = 0 ; en B : ${vB} est cherchée. AB = 50 m est la longueur de la piste, h = 12 m la différence d'altitude.</p>` }),
      nombre(`b) Énergies cinétiques : que vaut ${ECA}, l'énergie cinétique du skieur au départ ?`, `${ECA} =`, 0, 'J', demo(['> Le skieur part sans vitesse : v<sub>A</sub> = 0.', `${ECA} = ½ m v<sub>A</sub><sup>2</sup> = ${c('0 J')}`, `> ${ECB} = ½ m ${v2(vB)} : ${vB} est inconnue.`]),
        { tol: 1e-9, diag: () => 'Il s\'élance sans vitesse : v<sub>A</sub> = 0.' }),
      window.EC.partieTravauxPente({ q: 'c) Travaux : pour chaque force, le travail est-il moteur, nul ou résistant ?',
        correction: `<p>Le poids entraîne le skieur vers le bas : moteur. ${nomV('RN')} est perpendiculaire à la pente : nul. Les frottements s'opposent au mouvement : résistant.</p>` }),
      scient(`d) Calcule le travail du poids ${W('P')}.`, `${W('P')} =`, WP5, 'J',
        demo([`${W('P')} = m × g × h`, '= 80 × 9,81 × 12', `≈ ${c('9,42 × 10<sup>3</sup> J')}`, '> h est le dénivelé : la longueur AB ne sert pas ici.']),
        { calc: true, diag: v => (proche(v, 80 * 9.81 * 50, .02) ? 'Pour le poids, on utilise le <b>dénivelé</b> h = 12 m, pas la longueur AB de la piste.' : proche(v, -WP5, .02) ? 'Le skieur <b>descend</b> : le travail du poids est positif.' : proche(v, 960, .02) ? 'P = m × g : il manque g.' : 'W = m × g × h.') }),
      nombre(`e) Calcule le travail des frottements ${W('f')}, avec son signe.`, `${W('f')} =`, -4500, 'J', demo([`${W('f')} = f × AB × cos 180°`, '= 90 × 50 × (−1)', `= ${c('−4 500 J')}`]),
        { signe: true, rel: .005, diag: v => (proche(v, 4500) ? 'Les frottements s\'opposent au mouvement : cos 180° = −1, travail <b>négatif</b>.' : proche(Math.abs(v), 1080) ? 'Les frottements agissent sur toute la <b>longueur</b> AB = 50 m, pas sur le dénivelé.' : 'W = f × AB × cos 180°.') }),
      choix('f) Écris le théorème de l\'énergie cinétique pour cette situation : quelle égalité est juste ?', [o('ok', `½ m ${v2(vB)} − 0 = m × g × h − f × AB`), o('ab', `½ m ${v2(vB)} − 0 = m × g × AB − f × AB`), o('h', `½ m ${v2(vB)} − 0 = m × g × h − f × h`), o('signe', `½ m ${v2(vB)} − 0 = m × g × h + f × AB`)], 'ok',
        demo([`${ECB} − ${ECA} = ${W('P')} + ${W('RN')} + ${W('f')}`, `½ m ${v2(vB)} − 0 = m × g × h + 0 − f × AB`]),
        { indices: { ab: 'Le travail du poids dépend du <b>dénivelé</b> h, pas de la longueur de la pente.', h: 'Les frottements agissent sur toute la <b>longueur</b> AB de la pente.', signe: 'Le travail des frottements est négatif : ils retirent de l\'énergie.' } }),
      nombre(`g) Remplace par les valeurs trouvées, puis isole ${vB} et calcule-la (3 chiffres significatifs).`, `${vB} =`, V5, 'm/s',
        complete({
          schema: schemaMvt(Object.assign({ angles: true }, PENTE), D5),
          ecA: ['> En A, sans vitesse :', `${ECA} = 0 J`],
          ecB: ['> En B :', `${ECB} = ½ m ${v2(vB)}`],
          travaux: [[`${W('P')} = m × g × h`, '= 80 × 9,81 × 12', '≈ 9 418 J'], [`${W('RN')} = 0`, '> car cette force est ⊥ au déplacement'], [`${W('f')} = −f × AB`, '= −90 × 50', '= −4 500 J']],
          theoreme: [`${ECB} − ${ECA} = ${W('P')} + ${W('RN')} + ${W('f')}`, `½ × 80 × ${v2(vB)} − 0 = 9 418 + 0 − 4 500`, `⟺ 40 × ${v2(vB)} = 4 918`, `⟺ ${v2(vB)} = ${fr('4 918', '40')}`, '≈ 122,9', `⟺ ${vB} = ${rac('122,9')}`, `≈ ${c('11,1 m/s')}`],
          apres: '<p>Soit environ 40 km/h. Sans frottements, il arriverait à √(2 × 9,81 × 12) ≈ 15,3 m/s.</p>',
        }),
        { calc: true, rel: .01, affiche: '11,1', diag: v => (proche(v, V5 * V5, .02) ? 'Tu as trouvé v² : prends la <b>racine carrée</b>.' : proche(v, Math.sqrt(2 * 9.81 * 12), .02) ? 'Tu as oublié le travail des frottements.' : proche(v, Math.sqrt(2 * (WP5 + 4500) / 80), .02) ? 'Le travail des frottements est négatif : 9 418 − 4 500.' : proche(v, Math.sqrt(E5 / 80), .02) ? 'N\'oublie pas le ½ : v² = 2 × 4 918 / 80.' : '40 × v² = 9 418 − 4 500.') }),
    ],
  };

  window.EC.EXERCICES = [ex18, ex19, ex1, ex2, ex3, ex4, ex5];
  window.EC.GROUPES_EX = [{ id: 'p98', titre: 'Exercices supplémentaires (p. 98)' },
    { id: 'tec', titre: 'Exercices 1 à 5 : théorème de l\'énergie cinétique' }];
})();
