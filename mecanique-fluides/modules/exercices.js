/* ============================================================
   Exercices du module 4 (application « Mouvements d'un fluide ») : les
   exercices 1 à 6 de la feuille, même ordre, même numérotation.

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML),
   parties: [p] } ; chaque partie suit le format de MF.PARTIES
   (modules/mf.js) avec p.q (question) et p.correction (correction
   détaillée, toujours disponible).

   Valeurs vérifiées par un script. Écarts avec la feuille et les corrections :
     ex. 1 2.a : la correction écrit F_P1 = 0,991 N ; avec
       V₁ = 1,04 × 10⁻⁴ m³, ρ_eau V₁ g = 1,02 N (valeur retenue) ;
     ex. 2 : avec m_totale = ρ_a V = 2 706 kg (la correction arrondit à
       2 701 kg), m_ac = 2 206 kg et ρ_ac = 1,00 kg·m⁻³ : mêmes résultats
       arrondis (349 K, 76 °C) ;
     ex. 3 : v₁ = 104,2 m·s⁻¹ donne 553 m (551 m avec v₁ arrondie à 104) :
       les deux sont acceptés ;
     ex. 4 : l'énoncé écrit « une hauteur E » : c'est la hauteur H de la
       figure ; v_C = √(2 g × 2H) est juste (z_A − z_C = 2H sur la figure) ;
     ex. 5 : avec v_B non arrondie (133,3 km·h⁻¹), P_A − P_B = 360 Pa,
       ΔF = 2,2 × 10³ N ; la correction (v_B = 133 km·h⁻¹, g = 10 N·kg⁻¹)
       trouve 356 Pa, 2,1 × 10³ N et 210 kg : ces valeurs sont acceptées.
   ============================================================ */
(function () {
  'use strict';
  const MF = window.MF;
  const { o, fmt, sci, fr, rac, demo, V, figEx1, figEx3, figEx4, figEx5, figEx6 } = MF;
  const c_ = h => `<span class="c">${h}</span>`;
  const MS = 'm·s<sup>−1</sup>', KMH = 'km·h<sup>−1</sup>', KGM3 = 'kg·m<sup>−3</sup>', M3 = 'm<sup>3</sup>';
  // fabriques de parties
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, colonne: options.some(x => x[1].replace(/<[^>]+>/g, '').length > 22) }, opts);
  const nombre = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false, rel: .02, calc: true }, opts);
  const scient = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'sci', q, label, valeur, unite, correction, cs: 2, rel: .03, calc: true }, opts);
  const proche = (a, b, r) => Math.abs(a - b) <= r * Math.abs(b);

  const GROUPES_EX = [
    { id: 'archimede', titre: 'Poussée d\'Archimède' },
    { id: 'bernoulli', titre: 'Relation de Bernoulli' },
    { id: 'venturi', titre: 'Effet Venturi' },
  ];

  /* ---------- valeurs (vérifiées par un script) ---------- */
  const g = 9.81;
  const E1 = { V1: 2.00 / 1.930e4, Vor: 1.80 / 1.930e4, Vag: 0.20 / 1.050e4 };
  E1.V2 = E1.Vor + E1.Vag; E1.F1 = 1000 * 1.04e-4 * g; E1.F2 = 1000 * 1.12e-4 * g;
  const E2 = { A: 1.23 * 2200 * g };
  E2.m = E2.A / g; E2.mac = E2.m - 500; E2.rac = E2.mac / 2200; E2.T = 1.0e5 * 29e-3 / (1.00 * 8.3);
  const E3 = { v: 375 / 3.6 }; E3.h = E3.v * E3.v / (2 * g);
  const E5 = { vB: 80.0 / 60.0 * 100 }; E5.dP = .5 * 1.2 * ((E5.vB / 3.6) ** 2 - (100 / 3.6) ** 2); E5.dF = E5.dP * 6.0; E5.m = E5.dF / g;
  const E6 = { v: Math.sqrt(2 * 13.5e3 * g * 7.8e-2 / 1.2) };

  const EXERCICES = [
    { id: '1', groupe: 'archimede', titre: 'La couronne du roi Hiéron', desc: 'Volumes d\'or et d\'argent, poussées d\'Archimède, balance immergée',
      contexte: `<p>Le roi H<span style="font-variant:small-caps">iéron</span> II, tyran de Syracuse au III<sup>e</sup> siècle avant notre ère, soupçonne l'orfèvre qui a fabriqué sa couronne, censée être en or massif, d'y avoir mis un mélange d'or et d'argent. La couronne a bien la même masse que l'or fourni à l'orfèvre, mais le roi demande à A<span style="font-variant:small-caps">rchimède</span> de vérifier s'il y a tromperie, sans abîmer la couronne.</p>
        <p>Archimède, aux bains publics, se plonge dans un bain chaud et le fait déborder ; il s'écrie : « Eurêka ! » (« J'ai trouvé ! ») : un corps plongé dans un liquide déplace un volume de ce liquide égal à son propre volume. Par comparaison des volumes d'eau déplacée par la couronne et par un volume équivalent en or, il pourra trancher.</p>
        <p><b>Données :</b> ρ<sub>argent</sub> = 1,050 × 10<sup>4</sup> ${KGM3} ; ρ<sub>or</sub> = 1,930 × 10<sup>4</sup> ${KGM3} ; ρ<sub>eau</sub> = 1,000 × 10<sup>3</sup> ${KGM3} ; g = 9,81 N·kg<sup>−1</sup>.</p>${figEx1()}`,
      parties: [
        scient('1.a. Calcule le volume V<sub>1</sub> d\'une couronne en or massif de masse m = 2,00 kg (3 chiffres significatifs).', 'V<sub>1</sub> =', E1.V1, M3,
          demo(['ρ<sub>or</sub> = m / V<sub>1</sub>', `⟺ V<sub>1</sub> = ${fr('m', 'ρ<sub>or</sub>')}`, `= ${fr('2,00', '1,930 × 10<sup>4</sup>')}`, `= ${c_('1,04 × 10<sup>−4</sup> ' + M3)}`, '> soit un dixième de litre : cohérent.']),
          { cs: 3, rel: .01, diag: x => (proche(x, 2.00 * 1.930e4, .05) ? 'V = m / ρ : on divise la masse par la masse volumique.' : 'ρ = m / V ⟺ V = m / ρ.') }),
        scient('1.b. L\'orfèvre a remplacé 10 % de la masse d\'or par de l\'argent. Calcule d\'abord le volume d\'or V<sub>or</sub> de cette couronne (m<sub>or</sub> = 90 % de 2,00 kg).', 'V<sub>or</sub> =', E1.Vor, M3,
          demo(['m<sub>or</sub> = 0,90 × 2,00 = 1,80 kg', `V<sub>or</sub> = ${fr('m<sub>or</sub>', 'ρ<sub>or</sub>')} = ${fr('1,80', '1,930 × 10<sup>4</sup>')}`, `= ${c_('9,33 × 10<sup>−5</sup> ' + M3)}`]), { cs: 3, rel: .01, diag: () => 'm<sub>or</sub> = 0,90 × 2,00 kg, puis V<sub>or</sub> = m<sub>or</sub> / ρ<sub>or</sub>.' }),
        scient('Calcule ensuite le volume d\'argent V<sub>argent</sub> (m<sub>argent</sub> = 10 % de 2,00 kg).', 'V<sub>argent</sub> =', E1.Vag, M3,
          demo(['m<sub>argent</sub> = 0,10 × 2,00 = 0,20 kg', `V<sub>argent</sub> = ${fr('m<sub>argent</sub>', 'ρ<sub>argent</sub>')} = ${fr('0,20', '1,050 × 10<sup>4</sup>')}`, `= ${c_('1,90 × 10<sup>−5</sup> ' + M3)}`]), { cs: 3, rel: .01, diag: () => 'V<sub>argent</sub> = m<sub>argent</sub> / ρ<sub>argent</sub>, avec ρ<sub>argent</sub> = 1,050 × 10<sup>4</sup> kg·m<sup>−3</sup>.' }),
        nombre('Montre que V<sub>2</sub> = V<sub>or</sub> + V<sub>argent</sub> vaut 1,12 × 10<sup>−1</sup> L : écris V<sub>2</sub> en litres.', 'V<sub>2</sub> =', E1.V2 * 1000, 'L',
          demo(['V<sub>2</sub> = V<sub>or</sub> + V<sub>argent</sub>', '= 9,33 × 10<sup>−5</sup> + 1,90 × 10<sup>−5</sup>', '= 1,12 × 10<sup>−4</sup> m<sup>3</sup>', `= 1,12 × 10<sup>−4</sup> × 10<sup>3</sup> L = ${c_('1,12 × 10<sup>−1</sup> L')}`]),
          { rel: .01, diag: x => (proche(x, E1.V2, .02) ? 'En litres : 1 m<sup>3</sup> = 10<sup>3</sup> L.' : 'Ajoute les deux volumes, puis convertis en L.') }),
        nombre('1.c. Calcule la différence de volume V<sub>2</sub> − V<sub>1</sub>, en mL.', 'V<sub>2</sub> − V<sub>1</sub> =', 9, 'mL',
          demo(['> On garde un chiffre de plus pour V<sub>1</sub> et V<sub>2</sub>, car ils sont très proches :', 'V<sub>2</sub> − V<sub>1</sub> = 1,123 × 10<sup>−1</sup> − 1,036 × 10<sup>−1</sup>', '= 8,7 × 10<sup>−3</sup> L', `≈ ${c_('9 mL')}`]), { tol: 1, calc: false, diag: () => 'V<sub>2</sub> − V<sub>1</sub> = 0,1123 L − 0,1036 L, puis 1 L = 1 000 mL.' }),
        choix('Pourquoi est-il peu probable qu\'Archimède ait pu conclure avec l\'expérience qu\'il imagine (débordement de l\'eau) ?', [['ok', 'Les 9 mL d\'eau débordée en plus sont trop peu pour être mesurés avec précision.'], ['or', 'L\'or et l\'argent déplacent la même quantité d\'eau.'], ['v', 'Une couronne ne déplace pas d\'eau.']], 'ok',
          '<p>La différence n\'est que de 9 mL (une cuillère à café) : faible, difficile à mesurer à partir d\'un débordement.</p>', { indices: { or: 'Les volumes sont différents (V<sub>2</sub> > V<sub>1</sub>), mais de très peu.', v: 'Tout corps immergé déplace un volume d\'eau égal à son volume.' } }),
        choix(`2.a. On immerge complètement la couronne dans l'eau. Caractéristiques de la poussée d'Archimède ${V('F', 'P1')} si elle est en or massif :`, [['ok', 'verticale, vers le haut'], ['b', 'verticale, vers le bas'], ['h', 'horizontale']], 'ok',
          `<p>${V('F', 'P1')} est verticale, dirigée vers le haut.</p>`, { indices: { b: 'La poussée d\'Archimède est l\'opposé du poids du fluide déplacé : vers le haut.', h: 'Elle est colinéaire au poids : verticale.' } }),
        nombre('Calcule sa valeur F<sub>P1</sub> (3 chiffres significatifs).', 'F<sub>P1</sub> =', E1.F1, 'N',
          demo(['F<sub>P1</sub> = ρ<sub>eau</sub> × V<sub>1</sub> × g', '> (poids de l\'eau déplacée : m<sub>eau</sub> g = ρ<sub>eau</sub> V<sub>1</sub> g)', '= 1,000 × 10<sup>3</sup> × 1,04 × 10<sup>−4</sup> × 9,81', `= ${c_('1,02 N')}`]),
          { rel: .01, diag: x => (proche(x, 1.930e4 * 1.04e-4 * g, .03) ? 'C\'est la masse volumique du fluide (l\'eau) qui compte, pas celle de l\'or.' : 'F<sub>P1</sub> = ρ<sub>eau</sub> V<sub>1</sub> g.') }),
        nombre('2.b. Même question si l\'orfèvre a substitué 10 % de l\'or par de l\'argent : calcule F<sub>P2</sub> (3 chiffres significatifs).', 'F<sub>P2</sub> =', E1.F2, 'N',
          demo(['F<sub>P2</sub> = ρ<sub>eau</sub> × V<sub>2</sub> × g', '= 1,000 × 10<sup>3</sup> × 1,12 × 10<sup>−4</sup> × 9,81', `= ${c_('1,10 N')}`, '> même direction et même sens que F⃗<sub>P1</sub>.'.replace('F⃗<sub>P1</sub>', V('F', 'P1'))]),
          { rel: .01, diag: () => 'F<sub>P2</sub> = ρ<sub>eau</sub> V<sub>2</sub> g, avec V<sub>2</sub> = 1,12 × 10<sup>−4</sup> m<sup>3</sup>.' }),
        nombre('3. Calcule le poids de la couronne en or massif de masse m (3 chiffres significatifs).', 'P =', 2.00 * g, 'N',
          demo(['P = m × g', '= 2,00 × 9,81', `= ${c_('19,6 N')}`]), { rel: .01, diag: () => 'P = m g.' }),
        choix('4. La couronne en alliage et 2,00 kg d\'or massif (même masse) sont immergés, suspendus à la balance. De quel côté penche le fléau ?', [['or', 'du côté de l\'or massif'], ['co', 'du côté de la couronne'], ['eq', 'il reste horizontal']], 'or',
          '<p>Même poids, mais F<sub>P2</sub> > F<sub>P1</sub> : la couronne en alliage (plus volumineuse) est davantage poussée vers le haut. La balance penche du côté de l\'or.</p>',
          { indices: { co: 'La couronne a un plus grand volume : elle subit une poussée d\'Archimède plus grande, qui la « soulève » davantage.', eq: 'Les poids sont égaux, mais pas les poussées d\'Archimède (volumes différents).' } }),
      ] },

    { id: '2', groupe: 'archimede', titre: 'La montgolfière', desc: 'Poussée d\'Archimède dans l\'air, équilibre, masse volumique et température de l\'air chaud',
      contexte: `<p>Le 19 octobre 1793, dans le quartier du faubourg Saint-Antoine à Paris, eut lieu le premier vol habité (captif) à bord d'une montgolfière, réalisation des frères Montgolfier, formée d'une enveloppe de toile de coton et de papier, gonflée à l'air chaud.</p>
        <p>Le volume de la montgolfière est estimé à V = 2 200 ${M3}, la masse de l'enveloppe, de la nacelle et de son passager (Jean-François Pilâtre de Rozier) à m = 500 kg. On note m<sub>ac</sub> la masse de l'air chaud qu'elle contient. La montgolfière s'est élevée dans l'air de masse volumique ρ<sub>a</sub> = 1,23 ${KGM3} (g = 9,81 N·kg<sup>−1</sup>).</p>`,
      parties: [
        choix(`a. Direction et sens de la poussée d'Archimède ${V('A')} exercée sur la montgolfière (enveloppe, air chaud, passager) :`, [['ok', 'verticale, vers le haut'], ['b', 'verticale, vers le bas']], 'ok', `<p>${V('A')} est verticale, vers le haut.</p>`, { indices: { b: 'La poussée d\'Archimède est l\'opposé du poids de l\'air déplacé.' } }),
        scient('Calcule la norme A de la poussée d\'Archimède (3 chiffres significatifs).', 'A =', E2.A, 'N',
          demo(['A = ρ<sub>a</sub> × V × g', '= 1,23 × 2 200 × 9,81', `= ${c_('2,65 × 10<sup>4</sup> N')}`]), { cs: 3, rel: .01, diag: x => (proche(x, 1.23 * 2200, .03) ? 'Multiplie par g.' : 'A = ρ<sub>a</sub> V g : c\'est l\'air extérieur qui est déplacé.') }),
        choix('b. Le système reste quelques instants en équilibre à son altitude maximale de 81 m. Son poids vaut :', [['ok', 'P = A = 2,65 × 10<sup>4</sup> N'], ['m', 'P = m g = 4,9 × 10<sup>3</sup> N'], ['z', 'P = 0']], 'ok',
          '<p>À l\'équilibre, d\'après le principe d\'inertie, les forces se compensent : P = A = 2,65 × 10<sup>4</sup> N.</p>', { indices: { m: 'Le système comprend aussi l\'air chaud : son poids total est égal à A à l\'équilibre.', z: 'Le poids d\'un corps n\'est jamais nul sur Terre.' } }),
        nombre('Déduis-en la masse totale du système (3 chiffres significatifs).', 'm<sub>totale</sub> =', E2.m, 'kg',
          demo(['P = m<sub>totale</sub> × g', `⟺ m<sub>totale</sub> = ${fr('P', 'g')}`, `= ${fr('2,65 × 10<sup>4</sup>', '9,81')}`, `≈ ${c_('2,70 × 10<sup>3</sup> kg')}`]), { rel: .01, diag: x => (proche(x, E2.A * g, .03) ? 'm = P / g : on divise.' : 'm<sub>totale</sub> = P / g.') }),
        nombre('c. Calcule la masse m<sub>ac</sub> de l\'air chaud (3 chiffres significatifs).', 'm<sub>ac</sub> =', E2.mac, 'kg',
          demo(['m<sub>totale</sub> = m + m<sub>ac</sub>', '⟺ m<sub>ac</sub> = m<sub>totale</sub> − m', '= 2 706 − 500', `≈ ${c_('2,21 × 10<sup>3</sup> kg')}`, '> (2 201 kg avec m<sub>totale</sub> arrondie à 2 701 kg)']), { rel: .01, diag: () => 'm<sub>ac</sub> = m<sub>totale</sub> − m, avec m = 500 kg.' }),
        nombre('Déduis-en la masse volumique ρ<sub>ac</sub> de l\'air chaud (3 chiffres significatifs).', 'ρ<sub>ac</sub> =', E2.rac, KGM3,
          demo([`ρ<sub>ac</sub> = ${fr('m<sub>ac</sub>', 'V')}`, `= ${fr('2 206', '2 200')}`, `≈ ${c_('1,00 ' + KGM3)}`]), { rel: .01, diag: () => 'ρ<sub>ac</sub> = m<sub>ac</sub> / V.' }),
        nombre('d. L\'équation d\'état du gaz parfait permet de calculer la température de l\'air chaud : T = P M / (ρ<sub>ac</sub> R). Calcule T avec M = 29 g·mol<sup>−1</sup>, P = 1,0 × 10<sup>5</sup> Pa et R = 8,3 J·K<sup>−1</sup>·mol<sup>−1</sup> (3 chiffres significatifs).', 'T =', E2.T, 'K',
          demo([`T = ${fr('P × M', 'ρ<sub>ac</sub> × R')}`, `= ${fr('1,0 × 10<sup>5</sup> × 29 × 10<sup>−3</sup>', '1,00 × 8,3')}`, `≈ ${c_('349 K')}`, `> soit 349 − 273 = ${c_('76 °C')}`]),
          { rel: .01, diag: x => (proche(x, E2.T * 1000, .02) ? 'M en kg·mol<sup>−1</sup> : 29 g·mol<sup>−1</sup> = 29 × 10<sup>−3</sup> kg·mol<sup>−1</sup>.' : proche(x, E2.T - 273, .03) ? 'La température est demandée en kelvins.' : 'T = P M / (ρ<sub>ac</sub> R), M en kg·mol<sup>−1</sup>.') }),
      ] },

    { id: '3', groupe: 'bernoulli', titre: 'Le jet d\'eau du roi Fahd', desc: 'Hauteur théorique d\'un jet d\'eau avec la relation de Bernoulli',
      contexte: `<p>Le jet d'eau du roi Fahd est l'emblème de la ville de Djeddah en Arabie Saoudite. L'eau est éjectée avec une vitesse de valeur 375 ${KMH} ; la hauteur du jet peut atteindre 312 m. L'eau liquide est supposée incompressible.</p>
        <p>La hauteur théorique prévue du jet d'eau est-elle celle observée ?</p><p><b>Données :</b> g = 9,81 N·kg<sup>−1</sup> ; ρ<sub>eau</sub> = 1,00 × 10<sup>3</sup> ${KGM3}.</p>${figEx3()}`,
      parties: [
        nombre('Convertis la vitesse de sortie v<sub>1</sub> en m·s<sup>−1</sup> (3 chiffres significatifs).', 'v<sub>1</sub> =', E3.v, MS,
          demo([`v<sub>1</sub> = 375 ${KMH} = ${fr('375', '3,6')} ${MS}`, `≈ ${c_('104 ' + MS)}`]), { rel: .01, diag: x => (proche(x, 375 * 3.6, .02) ? 'On divise par 3,6 pour passer des km·h<sup>−1</sup> aux m·s<sup>−1</sup>.' : 'v (m·s<sup>−1</sup>) = v (km·h<sup>−1</sup>) / 3,6.') }),
        choix('Le long du jet, d\'après la relation de Bernoulli entre la sortie 1 (z<sub>1</sub> = 0, P<sub>1</sub> = P<sub>atm</sub>) et le sommet 2 (v<sub>2</sub> = 0, P<sub>2</sub> = P<sub>atm</sub>), on obtient :', [['ok', '½ ρ<sub>eau</sub> v<sub>1</sub>² = ρ<sub>eau</sub> g z<sub>2</sub>'], ['P', '½ ρ<sub>eau</sub> v<sub>1</sub>² + P<sub>atm</sub> = ρ<sub>eau</sub> g z<sub>2</sub>'], ['v', 'ρ<sub>eau</sub> v<sub>1</sub> = ρ<sub>eau</sub> g z<sub>2</sub>']], 'ok',
          demo(['½ ρ<sub>eau</sub> v<sub>1</sub>² + ρ<sub>eau</sub> g z<sub>1</sub> + P<sub>atm</sub> = ½ ρ<sub>eau</sub> v<sub>2</sub>² + ρ<sub>eau</sub> g z<sub>2</sub> + P<sub>atm</sub>', '> z<sub>1</sub> = 0, v<sub>2</sub> = 0, et P<sub>atm</sub> se simplifie :', '½ ρ<sub>eau</sub> v<sub>1</sub>² = ρ<sub>eau</sub> g z<sub>2</sub>']),
          { indices: { P: 'P<sub>atm</sub> est dans les deux membres : il se simplifie.', v: 'L\'énergie cinétique volumique est ½ ρ v² (vitesse au carré).' } }),
        nombre('Calcule la hauteur théorique z<sub>2</sub> du jet (3 chiffres significatifs).', 'z<sub>2</sub> =', E3.h, 'm',
          demo([`z<sub>2</sub> = ${fr('v<sub>1</sub>²', '2 g')}`, `= ${fr('104²', '2 × 9,81')}`, `≈ ${c_('551 m')}`, '> (553 m avec v<sub>1</sub> non arrondie)']),
          { rel: .008, diag: x => (proche(x, 375 * 375 / (2 * g), .02) ? 'La vitesse en m·s<sup>−1</sup>.' : proche(x, E3.v * E3.v / g, .02) ? 'z<sub>2</sub> = v<sub>1</sub>² / (2 g) : le 2.' : 'z<sub>2</sub> = v<sub>1</sub>² / (2 g).') }),
        choix('La hauteur théorique est-elle celle observée (312 m) ?', [['ok', 'Même ordre de grandeur mais plus élevée : le modèle néglige les pertes d\'énergie (frottements, turbulences).'], ['eg', 'Oui, les deux hauteurs sont égales.'], ['bas', 'Non, la hauteur théorique est plus faible que celle observée.']], 'ok',
          '<p>On trouve une hauteur théorique du même ordre de grandeur que celle observée, mais plus élevée : le modèle (fluide parfait) ne prend pas en compte certaines pertes d\'énergie (frottements de l\'air, écoulement turbulent…).</p>',
          { indices: { eg: '551 m et 312 m ne sont pas égales.', bas: 'Compare : 551 m > 312 m.' } }),
      ] },

    { id: '4', groupe: 'bernoulli', titre: 'La conduite forcée', desc: 'Formule de Torricelli, vitesse dans une conduite de section constante, pression en B',
      contexte: `<p>Un réservoir contient une hauteur H presque constante d'eau. Une conduite forcée, tuyau de section d'aire constante, prend naissance au fond du réservoir et aboutit une hauteur H plus bas que le fond du réservoir. A est un point à la surface de l'eau dans le réservoir, à la pression P<sub>0</sub> ; B est un point au début de la conduite ; C est le point de sortie de la conduite, à la pression atmosphérique P<sub>0</sub>.</p>${figEx4()}`,
      parties: [
        choix('1. Selon la relation de Bernoulli entre A et C (reliés par une ligne de courant), avec P<sub>A</sub> = P<sub>C</sub> = P<sub>0</sub> et v<sub>A</sub> ≈ 0, on obtient :', [['ok', '½ ρ<sub>eau</sub> v<sub>C</sub>² = ρ<sub>eau</sub> g (z<sub>A</sub> − z<sub>C</sub>)'], ['inv', '½ ρ<sub>eau</sub> v<sub>C</sub>² = ρ<sub>eau</sub> g (z<sub>C</sub> − z<sub>A</sub>)'], ['P', '½ ρ<sub>eau</sub> v<sub>C</sub>² = P<sub>0</sub> + ρ<sub>eau</sub> g z<sub>A</sub>']], 'ok',
          demo(['½ ρ<sub>eau</sub> v<sub>A</sub>² + ρ<sub>eau</sub> g z<sub>A</sub> + P<sub>A</sub> = ½ ρ<sub>eau</sub> v<sub>C</sub>² + ρ<sub>eau</sub> g z<sub>C</sub> + P<sub>C</sub>', '> P<sub>A</sub> = P<sub>C</sub> = P<sub>0</sub> et v<sub>A</sub> = 0 :', 'ρ<sub>eau</sub> g z<sub>A</sub> = ½ ρ<sub>eau</sub> v<sub>C</sub>² + ρ<sub>eau</sub> g z<sub>C</sub>', '⟺ ½ ρ<sub>eau</sub> v<sub>C</sub>² = ρ<sub>eau</sub> g (z<sub>A</sub> − z<sub>C</sub>)']),
          { indices: { inv: 'z<sub>A</sub> > z<sub>C</sub> : (z<sub>C</sub> − z<sub>A</sub>) serait négatif, et v<sub>C</sub>² ne peut pas l\'être.', P: 'P<sub>A</sub> = P<sub>C</sub> = P<sub>0</sub> : les pressions s\'éliminent.' } }),
        choix('Sur la figure, z<sub>A</sub> − z<sub>C</sub> vaut :', [['2H', '2H'], ['H', 'H'], ['0', '0']], '2H',
          `${demo(['z<sub>A</sub> − z<sub>C</sub> = H + H = 2H', `⟹ v<sub>C</sub> = ${rac('2 g × 2H')}`])}<p>C'est la formule de Torricelli.</p>`,
          { indices: { H: 'Il y a H d\'eau dans le réservoir, et la conduite descend encore de H sous le fond.', 0: 'A est en haut du réservoir, C en bas de la conduite.' } }),
        choix('2. Pourquoi la vitesse de l\'eau est-elle la même en B et en C ?', [['ok', 'Le débit est conservé et la section est la même : S<sub>B</sub> v<sub>B</sub> = S<sub>C</sub> v<sub>C</sub> avec S<sub>B</sub> = S<sub>C</sub>.'], ['z', 'B et C sont à la même altitude.'], ['P', 'B et C sont à la même pression.']], 'ok',
          demo(['D<sub>V</sub>(B) = D<sub>V</sub>(C)', '⟺ S<sub>B</sub> v<sub>B</sub> = S<sub>C</sub> v<sub>C</sub>', '⟺ v<sub>B</sub> = v<sub>C</sub> car S<sub>B</sub> = S<sub>C</sub>']),
          { indices: { z: 'B est plus haut que C (de H).', P: 'C\'est justement la pression en B que l\'on cherche à la question suivante ; la raison est la conservation du débit.' } }),
        choix('3. Déduis-en l\'expression de la pression P<sub>B</sub> en B (Bernoulli entre B et C) :', [['ok', 'P<sub>B</sub> = P<sub>0</sub> − ρ<sub>eau</sub> g H'], ['plus', 'P<sub>B</sub> = P<sub>0</sub> + ρ<sub>eau</sub> g H'], ['eg', 'P<sub>B</sub> = P<sub>0</sub>']], 'ok',
          demo(['½ ρ<sub>eau</sub> v<sub>B</sub>² + ρ<sub>eau</sub> g z<sub>B</sub> + P<sub>B</sub> = ½ ρ<sub>eau</sub> v<sub>C</sub>² + ρ<sub>eau</sub> g z<sub>C</sub> + P<sub>C</sub>', '> v<sub>B</sub> = v<sub>C</sub> et P<sub>C</sub> = P<sub>0</sub> :', 'P<sub>B</sub> = P<sub>0</sub> + ρ<sub>eau</sub> g (z<sub>C</sub> − z<sub>B</sub>)', '= P<sub>0</sub> − ρ<sub>eau</sub> g H', '> P<sub>B</sub> < P<sub>0</sub> : en haut de la conduite, l\'eau est en dépression.']),
          { indices: { plus: 'z<sub>C</sub> − z<sub>B</sub> = −H : B est plus haut que C, sa pression est plus faible.', eg: 'Les vitesses s\'éliminent, mais pas les altitudes : z<sub>B</sub> ≠ z<sub>C</sub>.' } }),
      ] },

    { id: '5', groupe: 'venturi', titre: 'Le vent entre les immeubles', desc: 'Conservation du débit, effet Venturi, forces pressantes sur une vitre',
      contexte: `<p>Quatre immeubles de hauteur H sont implantés au bord d'une place comprenant un rétrécissement ; la distance entre les immeubles 1 et 2 est d<sub>A</sub> = 80,0 m, puis est réduite à d<sub>B</sub> = 60,0 m entre les immeubles 3 et 4.</p>
        <p>La pression à l'intérieur de tous les immeubles est égale à la pression P<sub>A</sub> de l'air entre les immeubles 1 et 2. Une vitre peut casser si elle est soumise à des forces pressantes de valeurs très différentes de part et d'autre du vitrage.</p>
        <p>Un jour de tempête, la valeur v<sub>B</sub> de la vitesse du vent est supérieure à la valeur v<sub>A</sub> = 100 ${KMH}. On peut considérer que l'air se comporte comme un fluide incompressible qui s'écoule en régime permanent.</p>
        <p><b>Données :</b> relation de Bernoulli le long d'une ligne de courant : ½ ρ v² + ρ g z + P = constante ; ρ<sub>air</sub> = 1,2 ${KGM3}.</p>${figEx5()}`,
      parties: [
        choix('1.a. Entre les positions A et B, le débit volumique de l\'air :', [['ok', 'est constant'], ['a', 'augmente'], ['d', 'diminue']], 'ok', '<p>Fluide incompressible en régime permanent : le débit volumique est constant entre A et B.</p>', { indices: { a: 'Fluide incompressible, régime permanent : le débit est conservé.', d: 'Fluide incompressible, régime permanent : le débit est conservé.' } }),
        nombre('1.b. Exprime v<sub>B</sub> en fonction de v<sub>A</sub>, d<sub>A</sub> et d<sub>B</sub>, puis calcule-la en km·h<sup>−1</sup> (3 chiffres significatifs).', 'v<sub>B</sub> =', E5.vB, KMH,
          demo(['D<sub>V</sub> = S × v avec S = d × H', 'D<sub>VA</sub> = D<sub>VB</sub>', '⟺ d<sub>A</sub> H v<sub>A</sub> = d<sub>B</sub> H v<sub>B</sub>', `⟺ v<sub>B</sub> = ${fr('d<sub>A</sub>', 'd<sub>B</sub>')} × v<sub>A</sub>`, `= ${fr('80,0', '60,0')} × 100`, `≈ ${c_('133 ' + KMH)}`]),
          { rel: .005, diag: x => (proche(x, 75, .02) ? 'Le passage se resserre : la vitesse augmente. v<sub>B</sub> = (d<sub>A</sub> / d<sub>B</sub>) v<sub>A</sub>.' : proche(x, 100 * (80 / 60) ** 2, .02) ? 'Ici la section est S = d × H (rectangle de hauteur H) : le rapport des sections est d<sub>A</sub> / d<sub>B</sub>, pas son carré.' : 'S<sub>A</sub> v<sub>A</sub> = S<sub>B</sub> v<sub>B</sub> avec S = d × H.') }),
        nombre('2.a. Calcule la différence de pression P<sub>A</sub> − P<sub>B</sub> de part et d\'autre des vitres des immeubles 3 et 4 (3 chiffres significatifs).', 'P<sub>A</sub> − P<sub>B</sub> =', E5.dP, 'Pa',
          demo(['> Le long de la ligne de courant de A à B, avec z<sub>A</sub> = z<sub>B</sub> :', '½ ρ<sub>air</sub> v<sub>A</sub>² + P<sub>A</sub> = ½ ρ<sub>air</sub> v<sub>B</sub>² + P<sub>B</sub>', '⟺ P<sub>A</sub> − P<sub>B</sub> = ½ ρ<sub>air</sub> (v<sub>B</sub>² − v<sub>A</sub>²)', `= 0,5 × 1,2 × ((${fr('133', '3,6')})² − (${fr('100', '3,6')})²)`, `≈ ${c_('3,6 × 10<sup>2</sup> Pa')}`, '> (356 Pa avec v<sub>B</sub> arrondie à 133 km·h<sup>−1</sup>, 360 Pa sinon)']),
          { rel: .015, diag: x => (proche(x, .6 * (133 * 133 - 100 * 100), .03) ? 'Les vitesses doivent être en m·s<sup>−1</sup> (÷ 3,6).' : proche(x, .6 * ((133 - 100) / 3.6) ** 2, .05) ? 'Différence des carrés : v<sub>B</sub>² − v<sub>A</sub>².' : 'P<sub>A</sub> − P<sub>B</sub> = ½ ρ<sub>air</sub> (v<sub>B</sub>² − v<sub>A</sub>²), vitesses en m·s<sup>−1</sup>.') }),
        choix('2.b. Sur une vitre de l\'immeuble 4 donnant sur la place, comparer les forces pressantes de l\'air intérieur (pression P<sub>A</sub>) et de l\'air extérieur (pression P<sub>B</sub>) :', [['ok', 'La force de l\'air intérieur, vers l\'extérieur, est plus grande.'], ['ext', 'La force de l\'air extérieur, vers l\'intérieur, est plus grande.'], ['eg', 'Elles ont la même valeur.']], 'ok',
          '<p>P<sub>A</sub> > P<sub>B</sub>, donc F<sub>air int</sub> > F<sub>air ext</sub> : chaque force est perpendiculaire à la vitre, dirigée de l\'air vers la vitre ; la vitre est poussée vers l\'extérieur (la place).</p>',
          { indices: { ext: 'Dehors, l\'air va vite : sa pression P<sub>B</sub> est plus faible que P<sub>A</sub>.', eg: 'P<sub>A</sub> ≠ P<sub>B</sub> : F = P × S est différente des deux côtés.' } }),
        scient('2.c. Calcule la différence entre les valeurs des forces pressantes qui s\'exercent de part et d\'autre d\'une vitre de surface S = 6,0 m² de l\'immeuble 4.', 'F<sub>int</sub> − F<sub>ext</sub> =', E5.dF, 'N',
          demo(['F<sub>air int</sub> − F<sub>air ext</sub> = P<sub>A</sub> S − P<sub>B</sub> S', '= (P<sub>A</sub> − P<sub>B</sub>) × S', '= 3,6 × 10<sup>2</sup> × 6,0', `≈ ${c_('2,1 × 10<sup>3</sup> N')}`, '> (2,1 ou 2,2 × 10<sup>3</sup> N selon l\'arrondi de P<sub>A</sub> − P<sub>B</sub>)']),
          { rel: .05, diag: x => (proche(x, E5.dP / 6, .05) ? 'F = ΔP × S : on multiplie.' : 'ΔF = (P<sub>A</sub> − P<sub>B</sub>) × S.') }),
        nombre('2.d. Détermine la masse d\'un objet dont le poids aurait la même valeur que cette différence de forces pressantes (2 chiffres significatifs).', 'm =', E5.m, 'kg',
          demo(['P = m g = ΔF', `⟺ m = ${fr('ΔF', 'g')}`, `= ${fr('2,1 × 10<sup>3</sup>', '9,81')}`, `≈ ${c_('2,2 × 10<sup>2</sup> kg')}`, '> (210 kg avec g ≈ 10 N·kg<sup>−1</sup>) : ce n\'est pas négligeable ; un vitrage fragile pourrait ne pas résister (un vitrage moderne résisterait sans problème).']),
          { rel: .05, diag: x => (proche(x, E5.dF * g, .05) ? 'm = ΔF / g : on divise.' : 'P = m g ⟺ m = ΔF / g.') }),
      ] },

    { id: '6', groupe: 'venturi', titre: 'Le tube de Pitot', desc: 'Mesurer la vitesse d\'un avion avec la relation de Bernoulli et un tube en U à mercure',
      contexte: `<p>Un avion se déplace à la vitesse constante ${V('v')} par rapport à l'air qui l'entoure. Dans le référentiel de l'avion, tout se passe comme si l'avion était immobile et l'air se déplaçait à la vitesse −${V('v')} par rapport à l'avion.</p>
        <p>Cet avion est muni d'une « sonde à tube de Pitot » : un premier tuyau débouche à l'avant de la sonde et un second sur son flanc.</p>
        <p>On travaille dans le référentiel de l'avion. L'air est assimilé à un fluide incompressible, de masse volumique ρ<sub>air</sub> = 1,2 ${KGM3}, et non visqueux. Le point A, sur le nez de l'appareil, forme un point d'arrêt car l'air ne peut pas aller plus loin dans le tube : la vitesse de l'air vaut ${V('v', 'A')} = ${V('0')}. Au niveau du point B, l'air glisse le long de la carlingue à la vitesse ${V('v', 'B')} = −${V('v')}.</p>${figEx6()}`,
      parties: [
        choix('a. Le long de la ligne de courant horizontale qui joint A<sub>0</sub> (très loin de l\'avion, pression P<sub>0</sub>, air à la vitesse v) et A, la relation de Bernoulli donne :', [['ok', 'P<sub>A</sub> = P<sub>0</sub> + ½ ρ<sub>air</sub> v²'], ['m', 'P<sub>A</sub> = P<sub>0</sub> − ½ ρ<sub>air</sub> v²'], ['eg', 'P<sub>A</sub> = P<sub>0</sub>']], 'ok',
          demo(['½ ρ<sub>air</sub> v<sub>A</sub>² + ρ<sub>air</sub> g z<sub>A</sub> + P<sub>A</sub> = ½ ρ<sub>air</sub> v<sub>A0</sub>² + ρ<sub>air</sub> g z<sub>A0</sub> + P<sub>0</sub>', '> v<sub>A</sub> = 0, v<sub>A0</sub> = v et z<sub>A</sub> = z<sub>A0</sub> (les termes ρ g z se simplifient) :', 'P<sub>A</sub> = P<sub>0</sub> + ½ ρ<sub>air</sub> v²']),
          { indices: { m: 'En A, l\'air est arrêté (v<sub>A</sub> = 0) : son énergie cinétique volumique devient de la pression, P<sub>A</sub> est plus grande que P<sub>0</sub>.', eg: 'v<sub>A</sub> = 0 mais v<sub>A0</sub> = v : les termes ½ ρ v² ne s\'éliminent pas.' } }),
        choix('b. Le long de la ligne de courant horizontale qui joint B<sub>0</sub> (très loin, pression P<sub>0</sub>) et B :', [['ok', 'P<sub>B</sub> = P<sub>0</sub>'], ['p', 'P<sub>B</sub> = P<sub>0</sub> + ½ ρ<sub>air</sub> v²'], ['m', 'P<sub>B</sub> = P<sub>0</sub> − ½ ρ<sub>air</sub> v²']], 'ok',
          demo(['½ ρ<sub>air</sub> v<sub>B</sub>² + P<sub>B</sub> = ½ ρ<sub>air</sub> v<sub>B0</sub>² + P<sub>0</sub>', '> v<sub>B</sub> = v<sub>B0</sub> = v (z<sub>B</sub> = z<sub>B0</sub>) :', 'P<sub>B</sub> = P<sub>0</sub>']),
          { indices: { p: 'En B, l\'air glisse le long de la carlingue à la même vitesse v qu\'en B<sub>0</sub> : les termes ½ ρ v² s\'éliminent.', m: 'Même vitesse en B et en B<sub>0</sub> : les termes ½ ρ v² s\'éliminent.' } }),
        choix('c. Dans le mercure immobile du tube en U (statique des fluides, h = z<sub>B′</sub> − z<sub>A′</sub>), la relation entre P<sub>A′</sub>, P<sub>B′</sub>, ρ<sub>Hg</sub>, g et h est :', [['ok', 'P<sub>A′</sub> = P<sub>B′</sub> + ρ<sub>Hg</sub> g h'], ['m', 'P<sub>A′</sub> = P<sub>B′</sub> − ρ<sub>Hg</sub> g h'], ['air', 'P<sub>A′</sub> = P<sub>B′</sub> + ρ<sub>air</sub> g h']], 'ok',
          demo(['½ ρ<sub>Hg</sub> v<sub>B′</sub>² + ρ<sub>Hg</sub> g z<sub>B′</sub> + P<sub>B′</sub> = ½ ρ<sub>Hg</sub> v<sub>A′</sub>² + ρ<sub>Hg</sub> g z<sub>A′</sub> + P<sub>A′</sub>', '> mercure immobile : v = 0 (on retrouve la statique des fluides) :', 'P<sub>A′</sub> = P<sub>B′</sub> + ρ<sub>Hg</sub> g (z<sub>B′</sub> − z<sub>A′</sub>)', '= P<sub>B′</sub> + ρ<sub>Hg</sub> g h']),
          { indices: { m: 'A′ est plus bas que B′ dans le mercure : sa pression est plus grande.', air: 'C\'est la colonne de mercure qui est en jeu : ρ<sub>Hg</sub>.' } }),
        nombre('d. On mesure h = 7,8 cm (ρ<sub>Hg</sub> = 13,5 × 10<sup>3</sup> kg·m<sup>−3</sup>, g = 9,81 N·kg<sup>−1</sup>). Avec P<sub>A′</sub> = P<sub>A</sub> et P<sub>B′</sub> = P<sub>B</sub>, calcule la vitesse v de l\'avion (3 chiffres significatifs).', 'v =', E6.v, MS,
          demo(['P<sub>A</sub> = P<sub>B</sub> + ρ<sub>Hg</sub> g h', '⟺ P<sub>0</sub> + ½ ρ<sub>air</sub> v² = P<sub>0</sub> + ρ<sub>Hg</sub> g h', `⟺ v = ${rac(fr('2 ρ<sub>Hg</sub> g h', 'ρ<sub>air</sub>'))}`, `= ${rac(fr('2 × 13,5 × 10<sup>3</sup> × 9,81 × 7,8 × 10<sup>−2</sup>', '1,2'))}`, `≈ ${c_('131 ' + MS)}`, '> soit 131 × 3,6 ≈ 472 km·h<sup>−1</sup>.']),
          { rel: .01, diag: x => (proche(x, E6.v * 10, .03) ? 'h en mètres : 7,8 cm = 7,8 × 10<sup>−2</sup> m.' : proche(x, E6.v / Math.SQRT2, .03) ? 'N\'oublie pas le 2 : ½ ρ<sub>air</sub> v² = ρ<sub>Hg</sub> g h.' : proche(x, E6.v * E6.v, .05) ? 'Prends la racine carrée.' : proche(x, E6.v * 3.6, .02) ? 'La vitesse est demandée en m·s<sup>−1</sup>.' : `v = ${rac(fr('2 ρ<sub>Hg</sub> g h', 'ρ<sub>air</sub>'))}.`) }),
      ] },
  ];

  Object.assign(MF, { EXERCICES, GROUPES_EX });
})();
