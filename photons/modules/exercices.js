/* ============================================================
   Exercices du module 3 (application « Photons et effet photoélectrique ») : les exercices 1 à 5
   de la feuille du chapitre 22, même ordre, même numérotation, puis le sujet de bac
   « panneaux photovoltaïques » (Métropole, septembre 2025, exercice A : lettre A) et
   l'exercice « chargeur solaire » (lettre B), guidés à partir des corrections.

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML), parties: () => [p] } ;
   chaque partie suit le format des parties de PHO.question (modules/pho.js), avec p.q (question)
   et p.correction (correction détaillée, toujours disponible). Les questions « justifier »,
   « décrire », « rappeler » deviennent des choix entre plusieurs réponses.

   Valeurs vérifiées par un script. Écarts avec la feuille et les corrections :
     ex. 1 : E_c = 1,91 × 10⁻¹⁷ J = 119,6 eV : la correction écrit 119 eV, on accepte 120 eV ;
     ex. 2 : la feuille donne W_ext(Zn) = 9,41 eV ; on prend la valeur réelle, 4,31 eV, celle du cours,
       de la série 1 et du simulateur : ν_s = 1,04 × 10¹⁵ Hz, E_c = 1,30 × 10⁻¹⁸ J ≈ 8,1 eV,
       v ≈ 1,69 × 10⁶ m·s⁻¹ ;
     ex. 3 et 5 : c = 3,00 × 10⁸ m·s⁻¹ n'est pas dans les données de la feuille : il est ajouté ;
     ex. A : la figure 1 du sujet (photographie de panneaux sur un toit) n'est pas reproduite ;
     ex. B : la figure 3 (fiche technique du téléphone) est remplacée par sa donnée utile
       (batterie de 3 227 mAh).
   ============================================================ */
(function () {
  'use strict';
  const PHO = window.PHO;
  const { o, fmt, cs, sci, fr, demo, rac, H, EV, ME, EC, WEXT, MS, NUS, LS } = PHO;
  const sans = h => String(h).replace(/<[^>]+>/g, '');
  // fabriques de parties
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, colonne: options.some(x => sans(x[1]).length > 22) }, opts);
  const nombre = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false, rel: .03, calc: true }, opts);
  const scient = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'sci', q, label, valeur, unite, correction, cs: 3, rel: .03, calc: true }, opts);
  const proche = (a, b, r) => Math.abs(a - b) <= r * Math.abs(b);
  const donnees = l => `<div class="pho-donnees"><p><b>Données :</b></p><ul class="er-liste">${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
  const c = h => `<span class="c">${h}</span>`;
  const HT = '6,63 × 10<sup>−34</sup>', CT = '3,00 × 10<sup>8</sup>', EVT = '1,60 × 10<sup>−19</sup>', MT = '9,11 × 10<sup>−31</sup>';
  const C3 = 3.00e8;
  const vit = ec => Math.sqrt(2 * ec / ME);

  const GROUPES_EX = [
    { id: 'effet', titre: 'L\'effet photoélectrique' },
    { id: 'pv', titre: 'Panneaux photovoltaïques' },
  ];

  /* ---------- valeurs (vérifiées par un script) ---------- */
  // ex. 1 : bassine en cuivre, ν = 3,00 × 10¹⁶ Hz, W_ext = 7,53 × 10⁻¹⁹ J
  const E1 = { nu: 3.00e16, w: 7.53e-19 };
  E1.nus = E1.w / H; E1.E = H * E1.nu; E1.ec = E1.E - E1.w; E1.ecEV = E1.ec / EV; E1.v = vit(E1.ec);
  // ex. 2 : UV-C λ = 100 nm, zinc W_ext = 4,31 eV (valeur réelle, comme dans le cours ; la feuille donne 9,41 eV)
  const E2 = { l: 100e-9, wEV: 4.31 };
  E2.w = E2.wEV * EV; E2.nus = E2.w / H; E2.nu = C3 / E2.l; E2.ec = H * (E2.nu - E2.nus); E2.ecEV = E2.ec / EV; E2.v = vit(E2.ec);
  // ex. 3 : césium, λ = 0,44 µm, λ_s = 0,64 µm
  const E3 = { l: 0.44e-6, ls: 0.64e-6 };
  E3.w = H * C3 / E3.ls; E3.E = H * C3 / E3.l; E3.ec = E3.E - E3.w; E3.v = vit(E3.ec);
  // ex. 4 : 1 590 kWh·m⁻² sur 6,50 m², production 1 270 kWh
  const E4 = { es: 1590, S: 6.50, prod: 1270 };
  E4.El = E4.es * E4.S; E4.eta = E4.prod / E4.El;
  // ex. 5 : cuivre, λ = 171 nm, U_a = 2,80 V
  const E5 = { l: 171e-9, Ua: 2.80, l2: 350e-9 };
  E5.ec = EV * E5.Ua; E5.v = vit(E5.ec); E5.E = H * C3 / E5.l; E5.w = E5.E - E5.ec; E5.E2 = H * C3 / E5.l2;
  // ex. A (bac) : h = 6,6 × 10⁻³⁴, c = 3,0 × 10⁸, E_min = 1,8 × 10⁻¹⁹ J, S = 2,0 m², r = 20 %, E_sol = 1,3 MWh·m⁻²
  const EA = { h: 6.6e-34, c: 3.0e8, Emin: 1.8e-19, S: 2.0, r: 0.20, Esol: 1.3, n: 20 };
  EA.l = EA.h * EA.c / EA.Emin; EA.El = EA.Esol * EA.S; EA.E20 = EA.n * EA.El * EA.r;
  // ex. B : chargeur solaire
  const EB = { dE: 1.12, c: 3.0e8, U: 4.8, I: 0.84, Q: 3227, phi: 570, L: 0.242, l: 0.178, eff: 22.4 };
  EB.fs = EB.dE * EV / H; EB.ls = EB.c / EB.fs; EB.tot = 100 / 2 * 2.0; EB.tQ = EB.Q / 1000 / EB.I; EB.P = EB.phi * EB.L * EB.l; EB.Pu = EB.U * EB.I; EB.eta = EB.Pu / EB.P;

  // tableaux de l'exercice 4
  const TAB_A = `<div class="ph-defile"><table class="ph-tableau"><caption><b>Document A.</b> Simulation pour l'installation de panneaux chez un particulier</caption><tbody>
    <tr><th>Technologie photovoltaïque</th><td>silicium polycristallin</td></tr>
    <tr><th>Latitude / longitude</th><td>45° Nord / 0,8° Est</td></tr>
    <tr><th>Inclinaison optimale</th><td>37°</td></tr>
    <tr><th>Orientation optimale</th><td>4° vers l'Ouest</td></tr>
    <tr><th>Énergie lumineuse annuelle par unité de surface de panneaux</th><td>1 590 kWh·m<sup>−2</sup></td></tr>
    <tr><th>Production annuelle d'énergie électrique pour 6,50 m² de panneaux</th><td>1 270 kWh</td></tr></tbody></table></div>
    <p class="er-petit">L'inclinaison est mesurée par rapport à l'horizontale, l'orientation par rapport au Sud.</p>`;
  const FACT = [['Est', '0,93', '0,90', '0,78', '0,55'], ['Sud-Est', '0,93', '0,96', '0,88', '0,66'], ['Sud', '0,93', '1,00', '0,91', '0,68'], ['Sud-Ouest', '0,93', '0,96', '0,88', '0,66'], ['Ouest', '0,93', '0,90', '0,78', '0,55']];
  const TAB_B = `<div class="ph-defile"><table class="ph-tableau"><caption><b>Document B.</b> Facteurs de correction pour une inclinaison et une orientation données en France métropolitaine</caption>
    <thead><tr><th>Orientation \\ inclinaison</th><th>0°</th><th>30°</th><th>60°</th><th>90°</th></tr></thead>
    <tbody>${FACT.map(l => `<tr><th>${l[0]}</th>${l.slice(1).map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="er-petit">Le rendement est d'autant meilleur que le facteur de correction est élevé.</p>`;
  const TAB_CHARGE = `<div class="ph-defile"><table class="ph-tableau"><tbody><tr><th>Temps</th><td>0</td><td>Δt</td><td>2Δt</td><td>3Δt</td><td>4Δt</td><td>5Δt</td></tr>
    <tr><th>Charge de la batterie</th><td>50 %</td><td>52 %</td><td>54 %</td><td>56 %</td><td>58 %</td><td>60 %</td></tr></tbody></table></div>`;

  /* ============================================================
     LES EXERCICES
     ============================================================ */
  const EXERCICES = [
    /* ---------- 1 ---------- */
    { id: '1', groupe: 'effet', titre: 'La bassine en cuivre', desc: 'Fréquence seuil du cuivre, effet observable, énergie cinétique en J et en eV, vitesse des électrons',
      contexte: `<p>On éclaire la surface d'une bassine en cuivre, utilisée pour faire les confitures, avec un rayonnement lumineux de fréquence ν = 3,00 × 10<sup>16</sup> Hz.</p>
        ${donnees([`constante de Planck : h = ${HT} J·s`, `travail d'extraction du cuivre : ${WEXT}(Cu) = 7,53 × 10<sup>−19</sup> J`, `1 eV = ${EVT} J`, `masse de l'électron : m = ${MT} kg`])}`,
      parties: () => [
        scient(`1. Détermine la fréquence seuil ${NUS} du cuivre.`, `${NUS} =`, E1.nus, 'Hz',
          demo([`${WEXT} = h${NUS}`, `⟺ ${NUS} = ${fr(WEXT, 'h')}`, `= ${fr('7,53 × 10<sup>−19</sup>', HT)}`, `≈ ${c(sci(E1.nus, 3) + ' Hz')}`]),
          { diag: v => (proche(v, H / E1.w, .05) ? `${NUS} = ${fr(WEXT, 'h')}, pas l'inverse.` : `${WEXT} = h${NUS}.`) }),
        choix('2. L\'effet photoélectrique est-il observable ?', [['o', `oui, car ν > ${NUS}`], ['n', `non, car ν < ${NUS}`]], 'o',
          `<p>ν = 3,00 × 10<sup>16</sup> Hz > ${NUS} ≈ 1,14 × 10<sup>15</sup> Hz : chaque photon a assez d'énergie pour arracher un électron, l'effet est observable.</p>`,
          { indice: 'Compare ν à la fréquence seuil (attention aux puissances de 10).' }),
        scient(`3. Détermine l'énergie cinétique ${EC} des électrons émis, en joules.`, `${EC} =`, E1.ec, 'J',
          demo([`hν = ${WEXT} + ${EC}`, `⟺ ${EC} = hν − ${WEXT}`, `= ${HT} × 3,00 × 10<sup>16</sup> − 7,53 × 10<sup>−19</sup>`, `= ${sci(E1.E, 3)} − 7,53 × 10<sup>−19</sup>`, `≈ ${c(sci(E1.ec, 3) + ' J')}`]),
          { diag: v => (proche(v, E1.E, .02) ? `C'est l'énergie du photon : retranche ${WEXT}.` : proche(v, E1.E + E1.w, .02) ? `${EC} = hν − ${WEXT}.` : `hν = ${WEXT} + ${EC}.`) }),
        nombre('Convertis cette énergie en électron-volts.', `${EC} =`, E1.ecEV, 'eV',
          demo([`${EC} = ${fr(sci(E1.ec, 3), EVT)}`, `≈ ${c(fmt(Math.round(E1.ecEV)) + ' eV')}`]),
          { rel: .01, affiche: fmt(Math.round(E1.ecEV)), diag: v => (proche(v, E1.ec * EV, .05) ? 'Pour passer des joules aux eV, on divise par 1,60 × 10<sup>−19</sup>.' : 'E(eV) = E(J) / 1,60 × 10<sup>−19</sup>.') }),
        scient('4. Déduis-en la vitesse v des électrons.', 'v =', E1.v, MS,
          demo([`${EC} = ½ m v<sup>2</sup>`, `⟺ v = ${rac(fr(`2 ${EC}`, 'm'))}`, `= ${rac(fr(`2 × ${sci(E1.ec, 3)}`, MT))}`, `≈ ${c(sci(E1.v, 3) + ' ' + MS)}`]),
          { diag: v => (proche(v, E1.v * E1.v, .05) ? 'Tu as v² : prends la racine carrée.' : proche(v, Math.sqrt(E1.ec / ME), .05) ? `N'oublie pas le 2 : v = ${rac(fr(`2 ${EC}`, 'm'))}.` : `v = ${rac(fr(`2 ${EC}`, 'm'))}, avec ${EC} en J.`) }),
      ] },

    /* ---------- 2 ---------- */
    { id: '2', groupe: 'effet', titre: 'Lampe UV-C et plaque de zinc', desc: 'Fréquence seuil du zinc, fréquence du rayonnement, effet observable, énergie cinétique, vitesse',
      contexte: `<p>Les UV-C sont les ultraviolets les plus énergétiques et donc les plus nocifs pour le corps humain. Des lampes émettrices d'UV-C sont utilisées dans les laboratoires de biologie pour stériliser le matériel. Une plaque de zinc est éclairée par une lampe à UV-C émettant un rayonnement de longueur d'onde λ = 100 nm.</p>
        ${donnees([`constante de Planck : h = ${HT} J·s`, `travail d'extraction du zinc : ${WEXT}(Zn) = 4,31 eV`, `1 eV = ${EVT} J`, `masse de l'électron : m = ${MT} kg`, `célérité de la lumière dans le vide : c = ${CT} ${MS}`])}`,
      parties: () => [
        scient(`1. Détermine la fréquence seuil ${NUS} du zinc.`, `${NUS} =`, E2.nus, 'Hz',
          demo([`${WEXT} = 4,31 × ${EVT} ≈ ${sci(E2.w, 3)} J`, `${NUS} = ${fr(WEXT, 'h')}`, `= ${fr(sci(E2.w, 3), HT)}`, `≈ ${c(sci(E2.nus, 3) + ' Hz')}`]),
          { diag: v => (proche(v, E2.wEV / H, .05) ? `${WEXT} doit être en joules : 1 eV = ${EVT} J.` : `${WEXT} = h${NUS}, avec ${WEXT} en J.`) }),
        scient('2. Détermine la fréquence ν du rayonnement émis par la lampe.', 'ν =', E2.nu, 'Hz',
          demo([`ν = ${fr('c', 'λ')}`, `= ${fr(CT, '100 × 10<sup>−9</sup>')}`, `= ${c(sci(E2.nu, 3) + ' Hz')}`]),
          { diag: v => (proche(v, 1 / E2.nu, .05) ? `ν = ${fr('c', 'λ')}, pas l'inverse.` : `ν = ${fr('c', 'λ')}, avec λ en m.`) }),
        choix('3. L\'effet photoélectrique est-il observable ?', [['o', `oui, car ν > ${NUS}`], ['n', `non, car ν < ${NUS}`]], 'o',
          `<p>ν = 3,00 × 10<sup>15</sup> Hz > ${NUS} ≈ ${sci(E2.nus, 3)} Hz : l'effet photoélectrique est observable.</p>`, { indice: 'Compare ν à la fréquence seuil.' }),
        scient(`4. Détermine l'énergie cinétique ${EC} des électrons éjectés, en joules.`, `${EC} =`, E2.ec, 'J',
          demo([`${EC} = hν − ${WEXT} = h(ν − ${NUS})`, `= ${HT} × (3,00 × 10<sup>15</sup> − ${sci(E2.nus, 3)})`, `≈ ${c(sci(E2.ec, 3) + ' J')}`]),
          { diag: v => (proche(v, H * E2.nu, .03) ? `C'est l'énergie du photon : retranche ${WEXT}.` : `${EC} = hν − ${WEXT}.`) }),
        nombre('Donne-la en électron-volts.', `${EC} =`, E2.ecEV, 'eV',
          demo([`${EC} = ${fr(sci(E2.ec, 3), EVT)}`, `≈ ${c(cs(E2.ecEV, 3) + ' eV')}`, '> ou directement : 12,4 − 4,31 ≈ 8,1 eV (énergie du photon : hc / λ ≈ 12,4 eV).']),
          { rel: .03, affiche: cs(E2.ecEV, 3), diag: v => (proche(v, E2.ec * EV, .05) ? 'On divise par 1,60 × 10<sup>−19</sup> pour passer en eV.' : 'E(eV) = E(J) / 1,60 × 10<sup>−19</sup>.') }),
        scient('5. Déduis-en leur vitesse v.', 'v =', E2.v, MS,
          demo([`v = ${rac(fr(`2 ${EC}`, 'm'))}`, `= ${rac(fr(`2 × ${sci(E2.ec, 3)}`, MT))}`, `≈ ${c(sci(E2.v, 3) + ' ' + MS)}`]),
          { diag: v => (proche(v, E2.v * E2.v, .05) ? 'Tu as v² : prends la racine carrée.' : `v = ${rac(fr(`2 ${EC}`, 'm'))}, avec ${EC} en J.`) }),
      ] },

    /* ---------- 3 ---------- */
    { id: '3', groupe: 'effet', titre: 'Une plaque de césium', desc: 'Travail d\'extraction à partir de λ_s, effet prévu sans calcul, énergie cinétique et vitesse maximales',
      contexte: `<p>Du césium est éclairé par une lumière monochromatique de longueur d'onde λ = 0,44 µm. La longueur d'onde seuil du césium pour l'effet photoélectrique est ${LS} = 0,64 µm.</p>
        ${donnees([`constante de Planck : h = ${HT} J·s`, `masse d'un électron : m<sub>e</sub> = ${MT} kg`, `célérité de la lumière dans le vide : c = ${CT} ${MS} (ajoutée)`])}`,
      parties: () => [
        scient(`1. Calcule le travail d'extraction ${WEXT} du césium.`, `${WEXT} =`, E3.w, 'J',
          demo([`${WEXT} = ${fr('hc', LS)}`, `= ${fr(`${HT} × ${CT}`, '0,64 × 10<sup>−6</sup>')}`, `≈ ${c(sci(E3.w, 2) + ' J')}`]),
          { cs: 2, diag: v => (proche(v, H * C3 / 0.44e-6, .03) ? `Le travail d'extraction se calcule avec la longueur d'onde seuil ${LS}.` : proche(v, H * C3 / 0.64, .05) ? 'λ doit être en mètres : 1 µm = 10<sup>−6</sup> m.' : `${WEXT} = ${fr('hc', LS)}.`) }),
        choix('2. Sans calcul : un photon de cette lumière possède-t-il assez d\'énergie pour arracher un électron au césium ?', [['o', `oui, car λ < ${LS}`], ['n', `non, car λ < ${LS}`], ['n2', `non, car λ > ${LS}`]], 'o',
          `<p>λ = 0,44 µm < ${LS} = 0,64 µm : l'énergie hc / λ du photon est plus grande que ${WEXT} = hc / ${LS}. Le photon peut arracher un électron.</p>`,
          { indice: 'E = hc / λ : plus λ est petite, plus le photon est énergétique.' }),
        scient(`3. Calcule l'énergie cinétique maximale ${EC}<sub>max</sub> de chaque électron éjecté.`, `${EC}<sub>max</sub> =`, E3.ec, 'J',
          demo([`${EC}<sub>max</sub> = ${fr('hc', 'λ')} − ${WEXT}`, `= ${fr(`${HT} × ${CT}`, '0,44 × 10<sup>−6</sup>')} − ${sci(E3.w, 3)}`, `= ${sci(E3.E, 3)} − ${sci(E3.w, 3)}`, `≈ ${c(sci(E3.ec, 2) + ' J')}`]),
          { cs: 2, diag: v => (proche(v, E3.E, .02) ? `C'est l'énergie du photon : retranche ${WEXT}.` : `${EC}<sub>max</sub> = ${fr('hc', 'λ')} − ${WEXT}.`) }),
        scient('4. Calcule la valeur maximale v<sub>max</sub> de la vitesse de chaque électron éjecté.', 'v<sub>max</sub> =', E3.v, MS,
          demo([`v<sub>max</sub> = ${rac(fr(`2 ${EC}<sub>max</sub>`, 'm<sub>e</sub>'))}`, `= ${rac(fr(`2 × ${sci(E3.ec, 2)}`, MT))}`, `≈ ${c(sci(E3.v, 2) + ' ' + MS)}`]),
          { cs: 2, diag: v => (proche(v, E3.v * E3.v, .05) ? 'Tu as v² : prends la racine carrée.' : `v = ${rac(fr(`2 ${EC}`, 'm'))}.`) }),
      ] },

    /* ---------- 4 ---------- */
    { id: '4', groupe: 'pv', titre: 'Un projet photovoltaïque', desc: 'Conversion d\'énergie, énergie lumineuse reçue, rendement des panneaux, inclinaison et orientation',
      contexte: `<p>L'installation de panneaux photovoltaïques chez un particulier nécessite, au préalable, une étude de rentabilité. Les panneaux au silicium polycristallin sont les plus utilisés sur le marché. Les fabricants annoncent un rendement compris entre 10 % et 18 %. Le site de la Commission européenne permet une simulation avant l'installation.</p>
        ${TAB_A}${TAB_B}`,
      parties: () => [
        choix('1. Quelle conversion d\'énergie les panneaux photovoltaïques réalisent-ils ?', [['le', 'énergie lumineuse → énergie électrique'], ['lt', 'énergie lumineuse → énergie thermique'], ['el', 'énergie électrique → énergie lumineuse']], 'le',
          '<p>Les panneaux photovoltaïques convertissent l\'énergie lumineuse (rayonnement solaire) en énergie électrique (avec des pertes, surtout thermiques).</p>', { indices: { lt: 'C\'est le rôle d\'un panneau solaire thermique, qui chauffe de l\'eau ; « voltaïque » rappelle la tension électrique.', el: 'C\'est la conversion inverse, celle d\'une lampe.' } }),
        nombre('2. Quelle est l\'énergie lumineuse E<sub>lum</sub> reçue par les panneaux au cours de l\'année ?', 'E<sub>lum</sub> =', E4.El, 'kWh',
          demo(['E<sub>lum</sub> = énergie surfacique × S', '= 1 590 × 6,50', `≈ ${c('1,03 × 10<sup>4</sup> kWh')}`]),
          { rel: .01, affiche: fmt(Math.round(E4.El)), diag: v => (proche(v, E4.es / E4.S, .02) ? 'L\'énergie est donnée par m² : multiplie par la surface.' : 'E<sub>lum</sub> = 1 590 kWh·m<sup>−2</sup> × 6,50 m².') }),
        nombre('3. Calcule le rendement η de ces panneaux, en pourcentage.', 'η =', E4.eta * 100, '%',
          demo([`η = ${fr('E<sub>élec</sub>', 'E<sub>lum</sub>')}`, `= ${fr('1 270', '1,03 × 10<sup>4</sup>')}`, `≈ ${c('0,123 = 12,3 %')}`]),
          { rel: 0, tol: .3, affiche: '12,3', diag: v => (proche(v, E4.eta, .03) ? 'Multiplie par 100 pour l\'avoir en %.' : proche(v, 100 / E4.eta, .03) ? `η = ${fr('E<sub>élec</sub>', 'E<sub>lum</sub>')}, pas l'inverse.` : `η = ${fr('E<sub>élec</sub>', 'E<sub>lum</sub>')}.`) }),
        choix('Conclus.', [['ok', 'le rendement est dans la fourchette annoncée par les fabricants (10 % à 18 %)'], ['bas', 'le rendement est inférieur à celui annoncé par les fabricants'], ['haut', 'le rendement est supérieur à celui annoncé par les fabricants']], 'ok',
          '<p>η ≈ 12,3 % est compris entre 10 % et 18 % : la simulation est cohérente avec les annonces des fabricants.</p>', { indices: { bas: 'Compare avec les deux bornes : ta valeur est plus grande que 10 %.', haut: 'Compare avec les deux bornes : ta valeur est plus petite que 18 %.' } }),
        choix('4. Les indications d\'inclinaison et d\'orientation optimales proposées sont-elles bien choisies ?', [['o', 'oui : le facteur de correction maximal (1,00) correspond à une orientation Sud et une inclinaison de 30°, proches de 4° vers l\'Ouest et 37°'], ['n', 'non : il faudrait une inclinaison de 0° (panneaux à plat)'], ['n2', 'non : il faudrait une orientation plein Est']], 'o',
          '<p>Dans le document B, le facteur de correction est maximal (1,00) pour une orientation Sud et une inclinaison de 30°. La simulation propose 37° d\'inclinaison et 4° vers l\'Ouest (presque plein Sud) : c\'est très proche, les indications sont bien choisies.</p>',
          { indice: 'Cherche dans le document B la case où le facteur de correction est le plus grand.' }),
      ] },

    /* ---------- 5 ---------- */
    { id: '5', groupe: 'effet', titre: 'L\'expérience de Lenard', desc: 'Énergie cinétique maximale E_c max = e U_a, vitesse maximale, conservation de l\'énergie, W_ext du cuivre',
      contexte: `<p>Afin de déterminer l'énergie cinétique des électrons arrachés d'un métal par effet photoélectrique, le physicien Philipp Lenard utilisait le dispositif ci-dessous : une radiation de fréquence ν adaptée éclaire le métal ; des électrons sont arrachés instantanément ; ceux qui rejoignent le collecteur font circuler un courant.</p>
        ${PHO.figLenard()}
        <p>Une tension est appliquée entre le métal et le collecteur : elle empêche les électrons de rejoindre le collecteur. La tension nécessaire pour que l'intensité du courant soit nulle est appelée tension d'arrêt U<sub>a</sub>. L'énergie cinétique maximale des électrons émis vaut alors ${EC}<sub>max</sub> = e × U<sub>a</sub> (${EC}<sub>max</sub> en J, e en C, U<sub>a</sub> en V).</p>
        <p>Une plaque de cuivre est illuminée par une radiation ultraviolette de longueur d'onde λ = 171 nm : on trouve une tension d'arrêt U<sub>a</sub> = 2,80 V.</p>
        ${donnees([`constante de Planck : h = ${HT} J·s`, `charge élémentaire : e = ${EVT} C`, `masse de l'électron : m<sub>e</sub> = ${MT} kg`, `célérité de la lumière dans le vide : c = ${CT} ${MS} (ajoutée)`])}`,
      parties: () => [
        scient(`1. a. Calcule l'énergie cinétique maximale ${EC}<sub>max</sub> acquise par les électrons.`, `${EC}<sub>max</sub> =`, E5.ec, 'J',
          demo([`${EC}<sub>max</sub> = e × U<sub>a</sub>`, `= ${EVT} × 2,80`, `≈ ${c(sci(E5.ec, 3) + ' J')}`]), { diag: () => `${EC}<sub>max</sub> = e × U<sub>a</sub>.` }),
        scient('b. Déduis-en la vitesse maximale v<sub>max</sub> des électrons émis.', 'v<sub>max</sub> =', E5.v, MS,
          demo([`v<sub>max</sub> = ${rac(fr(`2 ${EC}<sub>max</sub>`, 'm<sub>e</sub>'))}`, `= ${rac(fr(`2 × ${sci(E5.ec, 3)}`, MT))}`, `≈ ${c(sci(E5.v, 3) + ' ' + MS)}`]),
          { diag: v => (proche(v, E5.v * E5.v, .05) ? 'Tu as v² : prends la racine carrée.' : `v = ${rac(fr(`2 ${EC}`, 'm'))}.`) }),
        choix('2. Quelle relation traduit la conservation de l\'énergie dans l\'effet photoélectrique ?', [['b', `E<sub>photon</sub> = ${WEXT} + ${EC}<sub>max</sub>`], ['m', `E<sub>photon</sub> = ${WEXT} − ${EC}<sub>max</sub>`], ['e', `${EC}<sub>max</sub> = E<sub>photon</sub> + ${WEXT}`]], 'b',
          `<p>L'énergie du photon sert à arracher l'électron (${WEXT}), le reste devient son énergie cinétique : hν = ${fr('hc', 'λ')} = ${WEXT} + ${EC}<sub>max</sub>.</p>`, { indices: { m: 'Le photon apporte toute l\'énergie : elle est partagée entre l\'arrachement et le mouvement de l\'électron, donc on additionne.', e: 'L\'électron ne peut pas avoir plus d\'énergie que le photon n\'en apporte : il faut retrancher le travail d\'extraction.' } }),
        scient(`3. Calcule le travail d'extraction ${WEXT} d'un électron pour le cuivre.`, `${WEXT} =`, E5.w, 'J',
          demo([`${WEXT} = ${fr('hc', 'λ')} − ${EC}<sub>max</sub>`, `= ${fr(`${HT} × ${CT}`, '171 × 10<sup>−9</sup>')} − ${sci(E5.ec, 3)}`, `= ${sci(E5.E, 3)} − ${sci(E5.ec, 3)}`, `≈ ${c(sci(E5.w, 3) + ' J')}`]),
          { diag: v => (proche(v, E5.E, .02) ? `C'est l'énergie du photon : retranche ${EC}<sub>max</sub>.` : proche(v, E5.E + E5.ec, .02) ? `${WEXT} = E<sub>photon</sub> − ${EC}<sub>max</sub>.` : `${WEXT} = ${fr('hc', 'λ')} − ${EC}<sub>max</sub>.`) }),
        scient('4. Calcule l\'énergie d\'un photon de longueur d\'onde λ = 350 nm.', 'E =', E5.E2, 'J',
          demo([`E = ${fr('hc', 'λ')}`, `= ${fr(`${HT} × ${CT}`, '350 × 10<sup>−9</sup>')}`, `≈ ${c(sci(E5.E2, 3) + ' J')}`]), { diag: () => `E = ${fr('hc', 'λ')}, avec λ en m.` }),
        choix('Observe-t-on l\'effet photoélectrique pour le cuivre avec cette radiation ?', [['n', `non, car E < ${WEXT}`], ['o', `oui, car E > ${WEXT}`]], 'n',
          `<p>E ≈ ${sci(E5.E2, 3)} J < ${WEXT} ≈ ${sci(E5.w, 3)} J : un photon de 350 nm n'a pas assez d'énergie pour arracher un électron au cuivre ; pas d'effet photoélectrique.</p>`, { indices: { o: 'Compare les deux valeurs calculées, à la même puissance de 10 : l\'énergie du photon est la plus petite.' } }),
      ] },

    /* ---------- A : bac Métropole septembre 2025 ---------- */
    { id: 'A', groupe: 'pv', titre: 'Panneaux photovoltaïques (bac 2025)', desc: 'Sujet de bac Métropole septembre 2025 : longueur d\'onde seuil, domaine, énergie reçue et produite en un an',
      contexte: `<p class="er-petit">Bac 2025, Métropole, septembre, exercice A (sciences de l'ingénieur).</p>
        <p>Un propriétaire réalise un logement parallélépipédique et installe vingt panneaux photovoltaïques sur le toit pour en assurer l'alimentation électrique.</p>
        ${donnees(['les panneaux ont une surface S = 2,0 m² chacun et leur rendement énergétique est de 20 % : r = P<sub>électrique fournie</sub> / P<sub>lumineuse reçue</sub>',
          'sur une année, l\'énergie surfacique moyenne du rayonnement solaire au niveau du sol est E<sub>sol</sub> = 1,3 MWh·m<sup>−2</sup>',
          `célérité de la lumière dans le vide : c = 3,0 × 10<sup>8</sup> ${MS}`, 'constante de Planck : h = 6,6 × 10<sup>−34</sup> J·s', `pour un photon d'énergie E et de longueur d'onde λ : E = ${fr('hc', 'λ')}`])}
        <p>Pour que l'effet photovoltaïque se manifeste dans le matériau semi-conducteur de ces panneaux, un photon incident doit avoir une énergie supérieure ou égale à E<sub>min</sub> = 1,8 × 10<sup>−19</sup> J.</p>`,
      parties: () => [
        scient('Q1. Calcule la longueur d\'onde λ associée à cette valeur d\'énergie.', 'λ =', EA.l, 'm',
          demo([`E<sub>min</sub> = ${fr('hc', 'λ')}`, `⟺ λ = ${fr('hc', 'E<sub>min</sub>')}`, `= ${fr('6,6 × 10<sup>−34</sup> × 3,0 × 10<sup>8</sup>', '1,8 × 10<sup>−19</sup>')}`, `= ${c('1,1 × 10<sup>−6</sup> m')}`]),
          { cs: 2, diag: v => (proche(v, EA.Emin / (EA.h * EA.c), .05) ? `λ = ${fr('hc', 'E<sub>min</sub>')}, pas l'inverse.` : `λ = ${fr('hc', 'E<sub>min</sub>')}.`) }),
        choix('Q2. Situe cette longueur d\'onde par rapport au domaine visible.', [['ir', 'dans l\'infrarouge : λ > 800 nm'], ['vis', 'dans le visible : 400 nm < λ < 800 nm'], ['uv', 'dans l\'ultraviolet : λ < 400 nm']], 'ir',
          '<p>λ = 1,1 × 10<sup>−6</sup> m = 1 100 nm > 800 nm : elle est dans l\'infrarouge, au-delà du domaine visible.</p>', { indice: 'Convertis λ en nm et compare-la à 400 nm et 800 nm.' }),
        choix('Q3. Les photons de la lumière visible ont-ils une énergie suffisante pour cet effet photovoltaïque ?', [['o', 'oui : leur longueur d\'onde est plus petite que 1 100 nm, donc leur énergie est plus grande que E<sub>min</sub>'], ['n', 'non : leur longueur d\'onde est plus petite que 1 100 nm, donc leur énergie est plus petite que E<sub>min</sub>']], 'o',
          `<p>E = ${fr('hc', 'λ')} : l'énergie d'un photon diminue quand λ augmente. Les photons visibles (λ < 800 nm < 1 100 nm) ont une énergie supérieure à E<sub>min</sub> : ils permettent l'effet photovoltaïque.</p>`, { indices: { n: 'E = hc / λ : quand λ diminue, l\'énergie du photon augmente.' } }),
        nombre('Q4. Calcule l\'énergie lumineuse moyenne E<sub>lum</sub> reçue par un panneau en un an.', 'E<sub>lum</sub> =', EA.El, 'MWh',
          demo(['E<sub>lum</sub> = E<sub>sol</sub> × S', '= 1,3 × 2,0', `= ${c('2,6 MWh')}`]), { rel: .01, affiche: '2,6', diag: v => (proche(v, EA.Esol / EA.S, .02) ? 'L\'énergie est donnée par m² : multiplie par la surface.' : 'E<sub>lum</sub> = E<sub>sol</sub> × S.') }),
        nombre('Q5. Calcule l\'énergie électrique E<sub>élec</sub> fournie par les vingt panneaux en un an.', 'E<sub>élec</sub> =', EA.E20, 'MWh',
          demo([`r = ${fr('E<sub>élec</sub>', 'E<sub>lum</sub>')} pour un panneau`, '> pour vingt panneaux :', 'E<sub>élec</sub> = 20 × r × E<sub>lum</sub>', '= 20 × 0,20 × 2,6', `= 10,4 MWh ≈ ${c('10 MWh')}`]),
          { rel: .05, affiche: '10', diag: v => (proche(v, EA.El * EA.r, .03) ? 'C\'est pour un panneau : il y en a vingt.' : proche(v, EA.n * EA.El, .03) ? 'C\'est l\'énergie lumineuse reçue : multiplie par le rendement.' : 'E<sub>élec</sub> = 20 × r × E<sub>lum</sub>.') }),
      ] },

    /* ---------- B : chargeur solaire ---------- */
    { id: 'B', groupe: 'pv', titre: 'Chargeur solaire', desc: 'Fréquence et longueur d\'onde seuils, durée de charge, puissance reçue, puissance utile et rendement',
      contexte: `<p>De nouveaux fabricants développent des solutions solaires portables pour recharger les téléphones mobiles. Le panneau photovoltaïque ci-dessous est en silicium monocristallin, réputé pour son rendement élevé : 22,4 % annoncé par le constructeur, dans des conditions normées d'éclairage.</p>
        ${PHO.figPanneau()}
        <p>Par une journée ensoleillée, on charge un téléphone mobile avec ce panneau. On mesure la tension aux bornes du téléphone et le courant dans le circuit : U = 4,8 V et I = 0,84 A. Un chronomètre permet de suivre la charge de la batterie.</p>
        ${PHO.figChargeur()}
        <p>Fiche technique du téléphone : batterie de 3 227 mAh.</p>
        ${donnees([`constante de Planck : h = ${HT} J·s`, `célérité de la lumière dans le vide : c = 3,0 × 10<sup>8</sup> ${MS}`, 'travail d\'extraction pour qu\'un photon extraie un électron : ΔE = h × f<sub>S</sub> = 1,12 eV', `1 eV = ${EVT} J`])}`,
      parties: () => [
        choix('Q1. Quel phénomène intervient dans la conversion d\'énergie lumineuse en énergie électrique ?', [['pe', 'l\'effet photoélectrique : chaque photon d\'énergie suffisante libère un électron du silicium, ces électrons forment un courant'], ['th', 'l\'échauffement du silicium par le Soleil, qui crée une tension'], ['em', 'l\'émission de photons par le silicium']], 'pe',
          '<p>La lumière est formée de photons. Un photon dont l\'énergie est au moins égale à ΔE libère un électron dans le silicium (effet photoélectrique) ; les électrons libérés circulent dans le circuit : l\'énergie lumineuse est convertie en énergie électrique.</p>', { indices: { th: 'L\'échauffement est une perte : il ne crée pas la tension de la cellule. Pense au rôle de chaque photon.', em: 'Une cellule reçoit des photons ; c\'est une diode électroluminescente qui en émet.' } }),
        scient('Q2. Calcule la fréquence seuil f<sub>S</sub>.', 'f<sub>S</sub> =', EB.fs, 'Hz',
          demo([`ΔE = 1,12 × ${EVT} ≈ ${sci(EB.dE * EV, 3)} J`, `f<sub>S</sub> = ${fr('ΔE', 'h')}`, `= ${fr(sci(EB.dE * EV, 3), HT)}`, `≈ ${c(sci(EB.fs, 3) + ' Hz')}`]),
          { diag: v => (proche(v, EB.dE / H, .05) ? 'ΔE doit être en joules.' : 'ΔE = h × f<sub>S</sub>.') }),
        scient('Calcule la longueur d\'onde associée λ<sub>S</sub>.', 'λ<sub>S</sub> =', EB.ls, 'm',
          demo([`λ<sub>S</sub> = ${fr('c', 'f<sub>S</sub>')}`, `= ${fr('3,0 × 10<sup>8</sup>', sci(EB.fs, 3))}`, `≈ ${c(sci(EB.ls, 2) + ' m')}`, `> soit ${fmt(Math.round(EB.ls * 1e9 / 10) * 10)} nm environ.`]),
          { cs: 2, diag: v => (proche(v, 1 / EB.ls, .05) ? `λ<sub>S</sub> = ${fr('c', 'f<sub>S</sub>')}, pas l'inverse.` : `λ<sub>S</sub> = ${fr('c', 'f<sub>S</sub>')}.`) }),
        choix('Q3. Le rayonnement solaire convient-il pour ce panneau ?', [['o', 'oui : le visible (400 à 800 nm) a des longueurs d\'onde inférieures à λ<sub>S</sub>, donc des photons assez énergétiques'], ['n', 'non : le visible a des longueurs d\'onde inférieures à λ<sub>S</sub>, donc des photons pas assez énergétiques']], 'o',
          '<p>λ<sub>S</sub> ≈ 1 100 nm. Les radiations visibles du Soleil (400 à 800 nm), et une partie de l\'infrarouge proche, ont λ < λ<sub>S</sub> : leurs photons ont une énergie supérieure à ΔE. Le rayonnement solaire convient.</p>', { indices: { n: 'E = hc / λ : une longueur d\'onde plus petite que λ<sub>S</sub> correspond à un photon plus énergétique.' } }),
        nombre(`Q4. La charge passe de 50 % à 60 % par intervalles Δt = 2,0 min (tableau ci-dessous). Estime la durée d'une charge complète, de 0 à 100 %, en minutes.${TAB_CHARGE}`, 'durée ≈', EB.tot, 'min',
          demo(['> la charge augmente de 2 % toutes les 2,0 min, soit 1 % par minute.', 'durée pour 100 % = 100 × 1,0', `= ${c('100 min')} (1 h 40 min)`, '> en supposant que la charge progresse toujours au même rythme.']),
          { rel: .02, calc: false, affiche: '100', diag: v => (proche(v, 10, .05) ? 'C\'est la durée pour passer de 50 % à 60 % : il faut 100 %.' : 'Calcule le pourcentage gagné par minute, puis la durée pour 100 %.') }),
        nombre('Q5. La relation Q = I × Δt<sub>charge</sub> donne la durée de charge de la batterie de 3 227 mAh avec I = 0,84 A. Calcule Δt<sub>charge</sub> en heures.', 'Δt<sub>charge</sub> =', EB.tQ, 'h',
          demo(['Q = 3 227 mAh = 3,227 Ah', `Δt<sub>charge</sub> = ${fr('Q', 'I')}`, `= ${fr('3,227', '0,84')}`, `≈ ${c('3,8 h')} (environ 230 min)`]),
          { rel: .03, affiche: '3,8', diag: v => (proche(v, EB.Q / EB.I, .03) ? 'Convertis Q en ampères-heures : 3 227 mAh = 3,227 Ah.' : proche(v, EB.tQ * 60, .03) ? 'Donne le résultat en heures.' : `Δt<sub>charge</sub> = ${fr('Q', 'I')}.`) }),
        choix('Compare avec l\'estimation de la question Q4.', [['nc', 'la durée calculée (≈ 230 min) est plus de deux fois plus grande que l\'estimation (100 min) : la charge ne progresse pas au même rythme sur toute la durée'], ['eg', 'les deux durées sont égales'], ['pc', 'la durée calculée est plus petite que l\'estimation']], 'nc',
          '<p>Δt<sub>charge</sub> ≈ 3,8 h ≈ 230 min, environ 2,3 fois l\'estimation de 100 min : l\'hypothèse d\'une charge régulière (1 % par minute) n\'est pas vérifiée ; le pourcentage affiché ne progresse pas proportionnellement à la charge reçue sur toute la durée.</p>', { indices: { eg: 'Mets les deux durées en minutes avant de comparer.', pc: 'Mets les deux durées en minutes : la durée calculée dépasse 3 heures.' } }),
        nombre('Q6. Le flux lumineux mesuré par un solarimètre vaut Φ = 570 W·m<sup>−2</sup>. Calcule la puissance lumineuse P<sub>reçue</sub> par le panneau.', 'P<sub>reçue</sub> =', EB.P, 'W',
          demo(['S = 0,242 × 0,178 ≈ 4,31 × 10<sup>−2</sup> m²', 'P<sub>reçue</sub> = Φ × S', '= 570 × 0,242 × 0,178', `≈ ${c('24,6 W')}`]),
          { rel: .02, affiche: '24,6', diag: v => (proche(v, EB.phi * 24.2 * 17.8, .02) ? 'Les dimensions doivent être en mètres.' : 'P<sub>reçue</sub> = Φ × S, avec S en m².') }),
        nombre('Q7. Calcule la puissance utile P<sub>utile</sub> fournie par le panneau.', 'P<sub>utile</sub> =', EB.Pu, 'W',
          demo(['P<sub>utile</sub> = U × I', '= 4,8 × 0,84', `≈ ${c('4,0 W')}`]), { rel: .02, affiche: '4,0', diag: () => 'P<sub>utile</sub> = U × I.' }),
        nombre('Q8. Déduis-en le rendement η du panneau, en pourcentage.', 'η =', EB.eta * 100, '%',
          demo([`η = ${fr('P<sub>utile</sub>', 'P<sub>reçue</sub>')}`, `= ${fr('4,0', '24,6')}`, `≈ ${c('0,16 = 16 %')}`]),
          { rel: 0, tol: .6, affiche: '16', diag: v => (proche(v, EB.eta, .05) ? 'Multiplie par 100 pour l\'avoir en %.' : `η = ${fr('P<sub>utile</sub>', 'P<sub>reçue</sub>')}.`) }),
        choix('Compare avec l\'indication du fabricant (22,4 %).', [['inf', 'le rendement mesuré est plus faible : les conditions de l\'expérience ne sont pas les conditions normées (éclairement, température, orientation), et toute la surface du panneau n\'est pas couverte de cellules'], ['sup', 'le rendement mesuré est plus grand que celui du fabricant'], ['eg', 'le rendement mesuré est égal à celui du fabricant']], 'inf',
          '<p>η ≈ 16 % < 22,4 %. Le rendement annoncé est mesuré dans des conditions normées ; ici l\'éclairement n\'est pas normé, la surface utilisée inclut le cadre (la surface réelle de silicium est plus petite) et le panneau chauffe.</p>', { indices: { sup: 'Compare ta valeur à 22,4 % : elle est plus petite.', eg: 'L\'écart est de plusieurs pour cent : ce n\'est pas un simple arrondi.' } }),
      ] },
  ];

  Object.assign(PHO, { EXERCICES, GROUPES_EX, VALEURS_EX: { E1, E2, E3, E4, E5, EA, EB } });
})();
