/* ============================================================
   Exercices du module 4 (application « Ondes sonores et effet Doppler ») :
   les exercices 1 à 15 de la feuille, même ordre, même numérotation.

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML),
   parties: [p] } ; chaque partie suit le format de OD.PARTIES
   (modules/od.js) avec p.q (question) et p.correction (correction
   détaillée, toujours disponible). L'exercice 8 (résolution de problème)
   est une question complexe : un champ, et « Je ne sais pas par où
   commencer » qui donne le réflexe puis les étapes.

   Les images de la feuille (bandes dessinées, photos) ne sont pas reprises :
   la situation est décrite dans l'énoncé ; les graphiques sont redessinés.

   Valeurs vérifiées par un script. Écarts avec la feuille et les corrections :
     ex. 11 : la correction écrit v = 360 m·s⁻¹ mais calcule avec 340 m·s⁻¹
       (432 Hz, 373 Hz) : on garde 340 m·s⁻¹, la valeur de l'énoncé ;
     ex. 13 : instants t = 0, t₁ (1er bip reçu), t₂ = T_E (2e bip émis),
       t₃ (2e bip reçu), comme le cours 3b (la correction note t₂ l'arrivée du
       2e bip) ; 2. : résultat exact, f_R = f_E (c + v_R) / (c − v_E), en accord
       avec la relation générale de l'ex. 11 (la correction remplace t₃ − t₁ par
       T_E, ce qui donne une autre formule) ;
     ex. 12 2. : la feuille donne v_E = V_S (1 − f_E / f_R) ; on donne f_R = f_E V_S / (V_S − v_E),
       comme partout dans l'application (formule du décalage fournie, v_E à isoler) ;
     ex. 15 3. : la correction écrit 4 340,27 Å au dénominateur au lieu de
       4 340,47 Å (le résultat 2,79 × 10⁵ m·s⁻¹ est juste) ;
     ex. 15 4.b : la correction écrit « l'étoile se rapproche » alors que
       λ > λ_γ (décalage vers le rouge) : l'étoile s'éloigne.
   ============================================================ */
(function () {
  'use strict';
  const OD = window.OD;
  const { o, fmt, sci, fr, demo, CALC, fE, fR, vE, TE, TR, figOscillo, figSismo, figEx6, figEx8a, figEx8b, figEx15, figFronts } = OD;
  const NB = ' ';
  const c_ = h => `<span class="c">${h}</span>`;
  const MS = 'm·s<sup>−1</sup>', WM2 = 'W·m<sup>−2</sup>', I0 = 'I<sub>0</sub>';
  const t = i => `t<sub>${i}</sub>`;
  // fabriques de parties
  // choix mélangés à chaque ouverture, sauf oui / non
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, melanger: options.every(x => /^(Oui|Non)(,|$)/.test(x[1])) ? false : undefined, colonne: options.some(x => x[1].replace(/<[^>]+>/g, '').length > 22) }, opts);
  const nombre = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false, rel: .02, calc: true }, opts);
  const scient = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'sci', q, label, valeur, unite, correction, cs: 2, rel: .03, calc: true }, opts);
  const proche = (a, b, r) => Math.abs(a - b) <= r * Math.abs(b);

  /* Question complexe : un champ, « Valider », et « Je ne sais pas par où commencer »
     qui affiche le réflexe puis les étapes (p.reflexe, p.etapes) ; 1 point au mieux après les étapes
     (repris de titrages/modules/exercices.js) */
  function complexe(p) {
    return Object.assign({ type: 'perso', monter(zone, api) {
      const d = document.createElement('div');
      d.className = 'od-complexe';
      d.innerHTML = `<div class="ph-valeur"><span class="ph-lab">${p.label}</span><span data-ch></span><span class="ph-unite">${p.unite}</span>${CALC}</div>
        <div class="er-actions"><button type="button" class="btn-primary" data-v>Valider</button><button type="button" class="btn-secondary" data-e>Je ne sais pas par où commencer</button></div>
        <div class="od-complexe-etapes" hidden></div>`;
      zone.appendChild(d);
      const ch = OD.champ({ signe: false });
      d.querySelector('[data-ch]').appendChild(ch.el);
      const bV = d.querySelector('[data-v]'), bE = d.querySelector('[data-e]'), et = d.querySelector('.od-complexe-etapes');
      const finir = () => { ch.desactiver(true); bV.disabled = true; bE.disabled = true; };
      const valider = () => {
        if (api.fini()) return;
        const v = OD.lire(ch.input.value);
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
        OD.question(et.lastElementChild, { parties: p.etapes.map(x => Object.assign({}, x)) }, { fin() { finir(); api.reussi(); } }, 'exercice');
        setTimeout(() => et.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
      };
      return { montrer() { ch.input.value = p.affiche || fmt(p.valeur); finir(); et.hidden = true; } };
    } }, p);
  }

  const GROUPES_EX = [
    { id: 'ondes', titre: 'Ondes progressives' },
    { id: 'niveau', titre: 'Intensité et niveau sonores' },
    { id: 'doppler', titre: 'Effet Doppler' },
    { id: 'fizeau', titre: 'Effet Doppler-Fizeau' },
  ];

  /* ---------- valeurs (vérifiées par un script) ---------- */
  const L = i => 10 * Math.log10(i / 1e-12), I = l => 1e-12 * Math.pow(10, l / 10);
  const E1 = { tA: 1000 / 5000, tJ: 1000 / 340 }; E1.av = E1.tJ - E1.tA;
  const E2 = { T: 2 * 10e-6 }; E2.f = 1 / E2.T; E2.l = 333 * E2.T;
  const E3 = { dt: 5, vP: 6.0, vS: 3.5 }; E3.d = E3.dt * E3.vP * E3.vS / (E3.vP - E3.vS);
  const E4 = { I1: I(57), I2: I(60) }; E4.L = L(E4.I1 + E4.I2);
  const E5 = { I1: I(86), I2: I(89) }; E5.L = L(E5.I1 + E5.I2);
  const E7 = { I: I(115), L: L(1.0e-4) }; E7.A = 115 - E7.L;
  const E8 = { da: 10 * 1.9 / 1.55 }; E8.Ad = 20 * Math.log10(E8.da / 2.0); E8.Aa = 6; E8.L = 110 - E8.Ad - E8.Aa; E8.seuil = 85 + 3 + 3;
  const E11 = { v: 340, vE: 90.0 / 3.6, f: 400 }; E11.fa = E11.f * E11.v / (E11.v - E11.vE); E11.fe = E11.f * E11.v / (E11.v + E11.vE); E11.rel = (E11.fa - E11.f) / E11.f;
  const E12 = { fE: 440, fR: 466 }; E12.vE = 340 * (1 - E12.fE / E12.fR);
  const E15 = { l: 4344.5, lg: 4340.47 }; E15.v = 3.00e8 * (E15.l - E15.lg) / E15.lg;

  const EXERCICES = [
    /* ================= Ondes progressives ================= */
    { id: '1', groupe: 'ondes', titre: 'Durées de propagation', desc: 'Retard d\'un son dans l\'acier et dans l\'air',
      contexte: `<p>Dans une bande dessinée, un cow-boy place son oreille sur un rail en acier afin d'entendre arriver le train. Le train, situé à une distance d = 1 000 m du cow-boy, émet un bruit caractéristique en passant sur un aiguillage. Un deuxième cow-boy se tient debout à ses côtés.</p>
        <p><b>Données :</b> célérité du son dans l'air : 340 ${MS} ; dans l'acier : 5 000 ${MS}.</p>`,
      parties: [
        nombre('1. Au bout de quelle durée Δt<sub>A</sub> ce bruit est-il perçu par le cow-boy qui écoute le rail ?', 'Δt<sub>A</sub> =', E1.tA, 's',
          demo(['Δt<sub>A</sub> = ' + fr('d', 'v<sub>acier</sub>'), '= ' + fr('1 000', '5 000'), `= ${c_('0,2 s')}`]),
          { diag: x => (proche(x, E1.tJ, .03) ? 'Le son qu\'il entend se propage dans l\'acier du rail.' : proche(x, 5, .02) ? 'Δt = d / v : la distance divisée par la célérité.' : 'Δt = d / v.') }),
        nombre('2. Au bout de quelle durée Δt<sub>J</sub> est-il perçu par le cow-boy debout ?', 'Δt<sub>J</sub> =', E1.tJ, 's',
          demo(['Δt<sub>J</sub> = ' + fr('d', 'v<sub>air</sub>'), '= ' + fr('1 000', '340'), `≈ ${c_('2,9 s')}`]),
          { diag: x => (proche(x, E1.tA, .03) ? 'Debout, il entend le son qui se propage dans l\'air.' : 'Δt = d / v<sub>air</sub>.') }),
        nombre('3. Avec quelle avance le premier cow-boy perçoit-il ce bruit par rapport au second ?', 'avance =', E1.av, 's',
          demo(['avance = Δt<sub>J</sub> − Δt<sub>A</sub>', '= 2,94 − 0,2', `≈ ${c_('2,7 s')}`]),
          { rel: .03, diag: x => (proche(x, E1.tJ + E1.tA, .03) ? 'L\'avance est la différence des deux durées.' : 'avance = Δt<sub>J</sub> − Δt<sub>A</sub>.') }),
      ] },
    { id: '2', groupe: 'ondes', titre: 'Exploitation d\'un oscillogramme', desc: 'Période, fréquence et longueur d\'onde d\'une onde ultrasonore',
      contexte: `<p>On a représenté l'oscillogramme correspondant à une onde ultrasonore. Sensibilité horizontale : 10 µs/div.</p>${figOscillo({ nx: 10, ny: 6, per: 2, amp: 2.2 })}`,
      parties: [
        scient('1. Détermine la période T de cette onde.', 'T =', E2.T, 's',
          demo(['Une période occupe 2 divisions (mesure sur plusieurs périodes : 10 div pour 5 périodes).', 'T = 2 div × 10 µs/div', `= 20 µs = ${c_('2,0 × 10<sup>−5</sup> s')}`]),
          { diag: x => (proche(x, 1e-5, .05) ? 'Une période, c\'est la durée entre deux maxima successifs : 2 divisions.' : proche(x, 20, .05) ? 'Exprime T en secondes : 1 µs = 10<sup>−6</sup> s.' : 'Compte le nombre de divisions d\'une période, puis multiplie par 10 µs/div.') }),
        scient('… et sa fréquence f.', 'f =', E2.f, 'Hz',
          demo(['f = ' + fr('1', 'T'), '= ' + fr('1', '2,0 × 10<sup>−5</sup>'), `= ${c_('5,0 × 10<sup>4</sup> Hz')}`, '> 50 kHz : plus de 20 kHz, c\'est bien un ultrason.']),
          { diag: x => (proche(x, E2.T, .05) ? 'f = 1 / T.' : 'f = 1 / T, avec T en secondes.') }),
        scient('2. Déduis-en sa longueur d\'onde λ, sachant que la célérité des ultrasons est v = 333 ' + MS + '.', 'λ =', E2.l, 'm',
          demo(['λ = v × T', '= 333 × 2,0 × 10<sup>−5</sup>', `≈ ${c_('6,7 × 10<sup>−3</sup> m')}`, '> soit 6,7 mm.']),
          { diag: x => (proche(x, 333 / E2.T, .05) ? 'λ = v × T (ou v / f).' : 'λ = v × T.') }),
      ] },
    { id: '3', groupe: 'ondes', titre: 'Sismogramme', desc: 'Distance d\'un séisme à partir du retard des ondes S sur les ondes P',
      contexte: `<p>L'extrait du sismogramme ci-dessous montre l'enregistrement des ondes sismiques à une station d'enregistrement. On distingue les ondes sismiques P de célérité v<sub>P</sub> = 6,0 km·s<sup>−1</sup> et les ondes sismiques S de célérité v<sub>S</sub> = 3,5 km·s<sup>−1</sup>. On note t<sub>S</sub> et t<sub>P</sub> les durées nécessaires aux ondes S et P pour parcourir la distance d.</p>
        ${figSismo()}<p>On ne sait pas, sur ce graphique, à quel moment le séisme s'est produit.</p>`,
      parties: [
        choix('Exprime t<sub>P</sub> et t<sub>S</sub> en fonction de d.', [['ok', 't<sub>P</sub> = d / v<sub>P</sub> et t<sub>S</sub> = d / v<sub>S</sub>'], ['inv', 't<sub>P</sub> = v<sub>P</sub> / d et t<sub>S</sub> = v<sub>S</sub> / d'], ['prod', 't<sub>P</sub> = d × v<sub>P</sub> et t<sub>S</sub> = d × v<sub>S</sub>']], 'ok',
          '<p>v = d / t, donc t = d / v : t<sub>P</sub> = d / v<sub>P</sub> et t<sub>S</sub> = d / v<sub>S</sub>.</p>', { indices: { inv: 'Une durée est une distance divisée par une vitesse : v = d / t, donc t = d / v.', prod: 'v = d / t : pour isoler t, on divise d par v.' } }),
        nombre('Lis sur le sismogramme le retard Δt = t<sub>S</sub> − t<sub>P</sub> des ondes S sur les ondes P.', 'Δt =', E3.dt, 's',
          '<p>Les ondes P arrivent à 15 s, les ondes S à 20 s : Δt = 20 − 15 = 5 s. On n\'a pas besoin de connaître l\'instant du séisme.</p>', { calc: false, tol: .6, rel: undefined }),
        choix('Quelle expression littérale donne d ?', [['ok', 'd = Δt × v<sub>P</sub> × v<sub>S</sub> / (v<sub>P</sub> − v<sub>S</sub>)'], ['s', 'd = Δt × (v<sub>P</sub> − v<sub>S</sub>)'], ['p', 'd = Δt × v<sub>P</sub> × v<sub>S</sub> / (v<sub>P</sub> + v<sub>S</sub>)']], 'ok',
          demo(['Δt = t<sub>S</sub> − t<sub>P</sub> = ' + fr('d', 'v<sub>S</sub>') + ' − ' + fr('d', 'v<sub>P</sub>'), '= d × ' + fr('v<sub>P</sub> − v<sub>S</sub>', 'v<sub>P</sub> × v<sub>S</sub>'), '⟺ d = ' + fr('Δt × v<sub>P</sub> × v<sub>S</sub>', 'v<sub>P</sub> − v<sub>S</sub>')]), { indices: { s: 'Vérifie avec Δt = d / v<sub>S</sub> − d / v<sub>P</sub> : la différence porte sur les durées, pas sur les vitesses.', p: 'En réduisant d / v<sub>S</sub> − d / v<sub>P</sub> au même dénominateur, le signe − reste : v<sub>P</sub> − v<sub>S</sub>.' } }),
        nombre('Calcule d.', 'd =', E3.d, 'km',
          demo(['d = ' + fr('Δt × v<sub>P</sub> × v<sub>S</sub>', 'v<sub>P</sub> − v<sub>S</sub>'), '= ' + fr('5 × 6,0 × 3,5', '6,0 − 3,5'), `= ${c_('42 km')}`]),
          { diag: x => (proche(x, E3.dt * 6 * 3.5 / 9.5, .03) ? 'Au dénominateur : v<sub>P</sub> − v<sub>S</sub>.' : proche(x, E3.d * 1000, .03) ? 'Avec des vitesses en km·s<sup>−1</sup>, d est en km.' : 'd = Δt × v<sub>P</sub> × v<sub>S</sub> / (v<sub>P</sub> − v<sub>S</sub>).') }),
      ] },

    /* ================= Intensité et niveau sonores ================= */
    { id: '4', groupe: 'niveau', titre: 'Niveau sonore de deux saxophones', desc: 'Intensités, puis niveau sonore de deux sources',
      contexte: `<p>Un sonomètre est placé à égale distance de deux saxophonistes. Seul, le premier joue une note en continu : le sonomètre mesure un niveau sonore L<sub>1</sub> = 57 dB. Seul, le deuxième joue une autre note : le sonomètre mesure alors L<sub>2</sub> = 60 dB.</p>
        <p><b>Donnée :</b> intensité sonore de référence ${I0} = 1,0 × 10<sup>−12</sup> ${WM2}.</p>`,
      parties: [
        scient('a. Calcule l\'intensité sonore I<sub>1</sub> du premier son.', 'I<sub>1</sub> =', E4.I1, WM2,
          demo(['I<sub>1</sub> = ' + I0 + ' × 10<sup>L<sub>1</sub> / 10</sup>', '= 1,0 × 10<sup>−12</sup> × 10<sup>5,7</sup>', `≈ ${c_('5,0 × 10<sup>−7</sup> ' + WM2)}`]),
          { diag: x => (proche(x, Math.pow(10, 5.7), .05) ? 'Multiplie par I<sub>0</sub>.' : 'I = I<sub>0</sub> × 10<sup>L / 10</sup>.') }),
        scient('… et l\'intensité sonore I<sub>2</sub> du second.', 'I<sub>2</sub> =', E4.I2, WM2,
          demo(['I<sub>2</sub> = 1,0 × 10<sup>−12</sup> × 10<sup>60 / 10</sup>', `= ${c_('1,0 × 10<sup>−6</sup> ' + WM2)}`])),
        nombre('b. En supposant que les intensités s\'additionnent, quel serait le niveau sonore mesuré si les deux jouaient en même temps ?', 'L =', E4.L, 'dB',
          demo(['I = I<sub>1</sub> + I<sub>2</sub> = 5,0 × 10<sup>−7</sup> + 1,0 × 10<sup>−6</sup> = 1,5 × 10<sup>−6</sup> ' + WM2, 'L = 10 log' + fr('I', I0), '= 10 log' + fr('1,5 × 10<sup>−6</sup>', '1,0 × 10<sup>−12</sup>'), `≈ ${c_('61,8 dB')}`]),
          { rel: undefined, tol: .2, dec: 1, diag: x => (proche(x, 117, .01) ? 'Les niveaux ne s\'additionnent pas : ce sont les intensités.' : 'Additionne les intensités, puis L = 10 log(I / I<sub>0</sub>).') }),
      ] },
    { id: '5', groupe: 'niveau', titre: 'Niveau sonore en milieu industriel', desc: 'Niveau total de deux sources et risque auditif',
      contexte: `<p>En milieu industriel, il est préconisé de travailler moins de huit heures dans un environnement n'excédant pas le niveau sonore L = 90 dB afin d'éviter tout problème auditif. Jérémy travaille sur une machine émettant un son de niveau sonore L<sub>1</sub> = 86 dB.</p>
        <p>Les autres machines de l'atelier produisent des sons dont le niveau sonore total reçu par l'opérateur vaut L<sub>2</sub> = 89 dB.</p>
        <p><b>Donnée :</b> ${I0} = 1,0 × 10<sup>−12</sup> ${WM2}.</p>`,
      parties: [
        scient('a. Calcule l\'intensité sonore I<sub>1</sub> associée à L<sub>1</sub>.', 'I<sub>1</sub> =', E5.I1, WM2,
          demo(['I<sub>1</sub> = ' + I0 + ' × 10<sup>L<sub>1</sub> / 10</sup>', '= 10<sup>−12</sup> × 10<sup>86 / 10</sup>', `≈ ${c_('3,98 × 10<sup>−4</sup> ' + WM2)}`]), { cs: 3 }),
        scient('… et l\'intensité sonore I<sub>2</sub> associée à L<sub>2</sub>.', 'I<sub>2</sub> =', E5.I2, WM2,
          demo(['I<sub>2</sub> = 10<sup>−12</sup> × 10<sup>89 / 10</sup>', `≈ ${c_('7,94 × 10<sup>−4</sup> ' + WM2)}`]), { cs: 3 }),
        nombre('b. Déduis-en le niveau sonore total, en supposant que les intensités s\'additionnent.', 'L<sub>total</sub> =', E5.L, 'dB',
          demo(['L<sub>total</sub> = 10 log' + fr('I<sub>1</sub> + I<sub>2</sub>', I0), '= 10 log' + fr('3,98 × 10<sup>−4</sup> + 7,94 × 10<sup>−4</sup>', '1,0 × 10<sup>−12</sup>'), `≈ ${c_('90,8 dB')}`]),
          { rel: undefined, tol: .2, dec: 1, diag: x => (proche(x, 175, .01) ? 'Les niveaux ne s\'additionnent pas.' : 'L = 10 log((I<sub>1</sub> + I<sub>2</sub>) / I<sub>0</sub>).') }),
        choix('c. Jérémy risque-t-il un problème auditif si toutes les machines sont en marche ?', [['oui', 'Oui'], ['non', 'Non']], 'oui',
          '<p>90,8 dB > 90 dB : le niveau sonore dépasse la limite préconisée, Jérémy risque un problème auditif.</p>', { indices: { non: 'Compare le niveau total, 90,8 dB, à la limite de 90 dB.' } }),
      ] },
    { id: '6', groupe: 'niveau', titre: 'Bouchons anti-bruit', desc: 'Lire des courbes d\'atténuation, choisir un bouchon',
      contexte: `<p>Les bouchons anti-bruit sont utilisés pour limiter le niveau d'intensité sonore tout en gardant la qualité du son. Le graphique ci-dessous représente les courbes d'atténuation d'un bouchon en mousse et d'un bouchon moulé.</p>${figEx6()}`,
      parties: [
        choix('1. Pour quel type de bouchon la fréquence a-t-elle le plus d\'influence sur l\'atténuation ?', [['mousse', 'le bouchon en mousse'], ['moule', 'le bouchon moulé']], 'mousse',
          '<p>Pour le bouchon en mousse, l\'atténuation passe d\'environ 25 dB (125 Hz) à plus de 40 dB (8 000 Hz) ; pour le bouchon moulé, elle reste vers 20 à 25 dB.</p>', { indices: { moule: 'Sa courbe est presque horizontale : l\'atténuation change peu avec la fréquence.' } }),
        choix('2.a. Pourquoi dit-on qu\'avec des bouchons en mousse, le son perçu est plus grave que le son émis ?', [['ok', 'les hautes fréquences (aigus) sont plus atténuées que les basses'], ['bas', 'les basses fréquences sont plus atténuées que les hautes'], ['f', 'le bouchon diminue la fréquence du son']], 'ok',
          '<p>Avec ce bouchon, les hautes fréquences sont plus atténuées que les basses fréquences : on entend surtout les graves, le son est donc plus grave.</p>', { indices: { bas: 'Lis la courbe : l\'atténuation est plus grande à 8 000 Hz qu\'à 125 Hz.', f: 'Le bouchon diminue le niveau sonore de chaque fréquence, il ne change pas la fréquence.' } }),
        choix('2.b. Cet effet est-il aussi marqué pour un bouchon moulé ?', [['non', 'Non, beaucoup moins'], ['oui', 'Oui, autant']], 'non',
          '<p>L\'atténuation du bouchon moulé dépend peu de la fréquence : l\'effet est beaucoup moins marqué.</p>', { indices: { oui: 'Pour le bouchon moulé, l\'atténuation est presque la même à toutes les fréquences.' } }),
        choix('3.a. Le son d\'un avion au décollage est perçu avec un niveau sonore de 140 dB. Quel bouchon est le mieux adapté ?', [['mousse', 'le bouchon en mousse'], ['moule', 'le bouchon moulé']], 'mousse',
          '<p>Le bouchon en mousse, car son atténuation est plus forte (plus efficace) ; il n\'est pas gênant que le son paraisse plus grave.</p>', { indices: { moule: 'À 140 dB, il faut l\'atténuation la plus forte : compare les deux courbes.' } }),
        choix('3.b. Lors d\'un concert, le niveau sonore perçu est égal à 100 dB. Quel bouchon est le mieux adapté ?', [['moule', 'le bouchon moulé'], ['mousse', 'le bouchon en mousse']], 'moule',
          '<p>Le bouchon moulé : son atténuation est suffisante (environ 20 dB, ce qui fait descendre le niveau perçu à 80 dB) et il ne déforme pas le son perçu.</p>', { indices: { mousse: 'Il atténue surtout les aigus : la musique serait déformée.' } }),
      ] },
    { id: '7', groupe: 'niveau', titre: 'Corne de brume', desc: 'Intensité maximale, niveau sonore à 50 m, atténuation géométrique',
      contexte: `<p>Les cornes de brume sont utilisées dans le domaine maritime pour signaler un obstacle ou un danger. Elles peuvent produire un son dont le niveau d'intensité sonore peut atteindre 115 dB.</p>
        <p><b>Donnée :</b> ${I0} = 1,0 × 10<sup>−12</sup> ${WM2}.</p>`,
      parties: [
        scient('1. Détermine l\'intensité sonore maximale du son émis par une corne de brume.', 'I<sub>max</sub> =', E7.I, WM2,
          demo(['L = 10 log' + fr('I', I0) + ' ⟺ I = ' + I0 + ' × 10<sup>L / 10</sup>', 'I<sub>max</sub> = 10<sup>−12</sup> × 10<sup>115 / 10</sup>', `≈ ${c_('0,316 ' + WM2)}`]),
          { cs: 3, diag: x => (proche(x, 1e-12 * Math.pow(10, 115), .05) ? 'L\'exposant est L / 10.' : 'I = I<sub>0</sub> × 10<sup>L / 10</sup>.') }),
        nombre('2.a. À 50 m de la corne de brume, l\'intensité sonore est égale à 1,0 × 10<sup>−4</sup> ' + WM2 + '. Détermine le niveau sonore correspondant.', 'L<sub>50 m</sub> =', E7.L, 'dB',
          demo(['L<sub>50 m</sub> = 10 log' + fr('1,0 × 10<sup>−4</sup>', '1,0 × 10<sup>−12</sup>'), '= 10 log(10<sup>8</sup>)', `= ${c_('80 dB')}`]), { rel: undefined, tol: .2, dec: 0 }),
        nombre('2.b. Déduis-en l\'atténuation géométrique du signal.', 'A =', E7.A, 'dB',
          demo(['A = L<sub>proche</sub> − L<sub>éloigné</sub>', '= 115 − 80', `= ${c_('35 dB')}`]), { rel: undefined, tol: .2, dec: 0, calc: false, diag: x => (proche(x, -35, .01) ? 'A = L<sub>proche</sub> − L<sub>éloigné</sub> est positive.' : 'A = L<sub>proche</sub> − L<sub>éloigné</sub>.') }),
      ] },
    { id: '8', groupe: 'niveau', titre: 'Résolution de problème (atténuation)', desc: 'Question complexe : un concert de deux heures en toute sécurité ?',
      contexte: `<p class="od-petit">D'après Baccalauréat, Centres étrangers, 2019.</p>
        <p>La sonorisation d'un concert est assurée par un haut-parleur posé sur la scène. Le niveau d'intensité sonore mesuré à 2,0 m du haut-parleur, sur son axe principal, est 110 dB. C'est le niveau crête (niveau maximal) qui est fixé pour toute la durée du concert.</p>
        <p><b>L'auditeur positionné sur le schéma B de la salle peut-il écouter un concert de deux heures en toute sécurité ?</b></p>
        <p><b>A. Diagramme d'émission du haut-parleur</b> (variation du niveau d'intensité sonore en fonction de l'orientation, pour une distance constante ; exemple de lecture : pour un angle de 15°, il y a une diminution de 2 dB par rapport à la direction 0°). Ce diagramme est utilisable pour toutes les fréquences audibles.</p>${figEx8a()}
        <p><b>B. Schématisation de la salle de concert</b></p>${figEx8b()}
        <p><b>C. Les dangers des sons.</b> Les seuils de dangerosité pour l'oreille dépendent du niveau d'intensité sonore et de la durée d'exposition aux sons. Les normes internationales définissent le seuil : 85 dB pendant 8 heures. Ce seuil augmente de 3 dB à chaque fois que la durée d'exposition est divisée par 2.</p>
        <p><b>Donnée :</b> l'intensité sonore I (en ${WM2}) est inversement proportionnelle au carré de la distance d (en m) à la source : I = k / d², où k est une constante caractéristique du haut-parleur.</p>`,
      parties: [
        complexe({ q: 'Calcule le niveau sonore L<sub>a</sub> reçu par l\'auditeur (au dixième de dB près ; les mesures sur le schéma donnent un résultat à environ 1 dB près).', label: 'L<sub>a</sub> =', unite: 'dB', valeur: E8.L, rel: .012, affiche: '88,2',
          diag: x => (proche(x, 110 - E8.Ad, .01) ? 'Il manque l\'atténuation due à la direction (l\'auditeur n\'est pas sur l\'axe principal).' : proche(x, 110 - E8.Aa, .01) ? 'Il manque l\'atténuation due à la distance.' : proche(x, 110 - 10 * Math.log10(E8.da / 2) - 6, .01) ? 'I = k / d² : A = 10 log(d<sub>a</sub>² / d<sub>b</sub>²) = 20 log(d<sub>a</sub> / d<sub>b</sub>).' : 'Les deux atténuations (distance et direction) se retranchent de 110 dB.'),
          reflexe: 'l\'auditeur perçoit un son atténué à cause de la distance (il est plus loin que 2,0 m) et à cause de l\'angle entre sa position et l\'axe principal : les deux atténuations, en dB, s\'ajoutent.',
          etapes: [
            nombre('À quelle distance d<sub>a</sub> du haut-parleur se trouve l\'auditeur ? (Sur le schéma B, l\'échelle de 10 m mesure 1,55 cm et la distance haut-parleur – auditeur 1,9 cm.)', 'd<sub>a</sub> =', E8.da, 'm',
              demo(['1,55 cm ⟷ 10 m', 'd<sub>a</sub> = ' + fr('10 × 1,9', '1,55'), `≈ ${c_('12,3 m')}`]), { rel: .05 }),
            nombre('Calcule l\'atténuation due à la distance, entre d<sub>b</sub> = 2,0 m et d<sub>a</sub>.', 'A<sub>distance</sub> =', E8.Ad, 'dB',
              demo(['A<sub>distance</sub> = L<sub>b</sub> − L<sub>a</sub> = 10 log' + fr('I<sub>b</sub>', I0) + ' − 10 log' + fr('I<sub>a</sub>', I0), '= 10 log' + fr('I<sub>b</sub>', 'I<sub>a</sub>'), '= 10 log' + fr('k / d<sub>b</sub>²', 'k / d<sub>a</sub>²') + ' = 10 log' + fr('d<sub>a</sub>²', 'd<sub>b</sub>²'), '= 20 log' + fr('d<sub>a</sub>', 'd<sub>b</sub>') + ' = 20 log' + fr('12,3', '2,0'), `≈ ${c_('15,8 dB')}`]),
              { rel: .04, diag: x => (proche(x, E8.Ad / 2, .05) ? 'I = k / d² : le rapport des intensités est le carré du rapport des distances (20 log, pas 10 log).' : 'A = 10 log(I<sub>b</sub> / I<sub>a</sub>) = 20 log(d<sub>a</sub> / d<sub>b</sub>).') }),
            choix('L\'auditeur est dans la direction 30°. Quelle atténuation due à la direction lis-tu sur le diagramme A ?', [['6', '6 dB'], ['2', '2 dB'], ['4', '4 dB'], ['12', '12 dB']], '6',
              '<p>Sur le diagramme, la direction 30° coupe la courbe sur le cercle « −6 dB » : A<sub>angle</sub> = 6 dB.</p>', { indices: { '2': 'C\'est la valeur pour 15°.', '4': 'Suis la direction 30° jusqu\'à la courbe, puis lis le cercle sur lequel elle se trouve.', '12': 'Suis la direction 30° jusqu\'à la courbe, puis lis le cercle sur lequel elle se trouve.' } }),
            nombre('Calcule le niveau sonore L<sub>a</sub> reçu par l\'auditeur.', 'L<sub>a</sub> =', E8.L, 'dB',
              demo(['L<sub>a</sub> = L<sub>b</sub> − A<sub>distance</sub> − A<sub>angle</sub>', '= 110 − 15,8 − 6', `≈ ${c_('88,2 dB')}`]), { rel: .012 }),
          ],
          correction: demo(['A<sub>distance</sub> = 20 log' + fr('d<sub>a</sub>', 'd<sub>b</sub>'), '= 20 log' + fr('12,3', '2,0'), '≈ 15,8 dB', 'A<sub>angle</sub> = 6 dB (direction 30°)', 'L<sub>a</sub> = 110 − 15,8 − 6 ≈ ' + c_('88,2 dB')]) }),
        nombre('Quel est le seuil de dangerosité pour une exposition de 2 heures ?', 'seuil =', E8.seuil, 'dB',
          demo(['8 h : 85 dB', '4 h (durée divisée par 2) :', '85 + 3 = 88 dB', `2 h : 88 + 3 = ${c_('91 dB')}`]), { rel: undefined, tol: .2, dec: 0, calc: false,
            diag: x => (x === 88 ? 'De 8 h à 2 h, la durée est divisée deux fois par 2 : + 3 dB, deux fois.' : x === 97 ? 'Le seuil augmente quand la durée diminue : 8 h → 4 h → 2 h, deux fois + 3 dB.' : '8 h → 4 h → 2 h : + 3 dB à chaque fois.') }),
        choix('Conclusion : l\'auditeur peut-il écouter le concert de deux heures en toute sécurité ?', [['oui', 'Oui'], ['non', 'Non']], 'oui',
          '<p>88,2 dB < 91 dB : l\'auditeur, placé ainsi, peut écouter le concert de deux heures en toute sécurité.</p>', { indices: { non: 'Compare 88,2 dB au seuil pour 2 heures, 91 dB, pas au seuil pour 8 heures.' } }),
      ] },

    /* ================= Effet Doppler ================= */
    { id: '9', groupe: 'doppler', titre: 'Schématiser l\'effet Doppler', desc: 'Pourquoi le son d\'une formule 1 qui s\'éloigne est plus grave',
      contexte: '<p>Sans calcul et à l\'aide de schémas, explique pourquoi, lors d\'une course de formule 1, un spectateur perçoit un son plus grave lorsque la voiture s\'éloigne.</p>',
      parties: [
        choix('Quand la voiture s\'éloigne, comment sont les fronts d\'onde du côté du spectateur ?', [['ecartes', 'plus écartés que si la voiture était immobile'], ['serres', 'plus serrés que si la voiture était immobile'], ['memes', 'aussi espacés que si la voiture était immobile']], 'ecartes',
          `<p>Chaque front est émis un peu plus loin du spectateur que le précédent : de son côté, les fronts s'écartent.</p>${figFronts('eloigne')}`, { indices: { serres: 'C\'est le cas devant la voiture, quand elle s\'approche.', memes: 'La voiture avance entre deux émissions : le point d\'émission change.' } }),
        choix('La longueur d\'onde de l\'onde reçue par le spectateur est donc :', [['g', 'plus grande'], ['p', 'plus petite'], ['e', 'la même']], 'g',
          '<p>La distance entre deux fronts successifs, la longueur d\'onde, est plus grande.</p>', { indices: { p: 'Les fronts sont plus écartés : la distance entre deux fronts augmente.', e: 'Elle ne serait la même que si la voiture était immobile.' } }),
        choix('La célérité v du son étant la même, la fréquence reçue f<sub>R</sub> = v / λ est :', [['p', 'plus petite que la fréquence émise : son plus grave'], ['g', 'plus grande que la fréquence émise : son plus aigu']], 'p',
          '<p>λ plus grande, v inchangée : f<sub>R</sub> = v / λ est plus petite que f<sub>E</sub>, le son perçu est plus grave.</p>', { indices: { g: 'f<sub>R</sub> = v / λ : quand λ augmente, f<sub>R</sub> diminue.' } }),
      ] },
    { id: '10', groupe: 'doppler', titre: 'Comparer des fréquences', desc: 'Homogénéité d\'une relation, étoile qui s\'éloigne',
      contexte: `<p>Une étoile émet une onde électromagnétique de fréquence ${fE} et de célérité c. Elle s'éloigne d'un observateur B avec une vitesse de valeur ${vE}. La fréquence f<sub>B</sub> de l'onde perçue vérifie la relation :</p><p class="crs-formule">f<sub>B</sub> = ${fr('c × ' + fE, 'c + ' + vE)}</p>`,
      parties: [
        choix('1. Vérifie l\'homogénéité de cette expression par une analyse dimensionnelle.', [['ok', 'c / (c + v<sub>E</sub>) est un quotient de deux vitesses, sans dimension : f<sub>B</sub> a la dimension d\'une fréquence'], ['non', 'c × f<sub>E</sub> est une vitesse × fréquence : f<sub>B</sub> n\'est pas une fréquence']], 'ok',
          demo(['[c + v<sub>E</sub>] = L·T<sup>−1</sup> (somme de deux vitesses)', '[c × f<sub>E</sub> / (c + v<sub>E</sub>)] = L·T<sup>−1</sup> × T<sup>−1</sup> / (L·T<sup>−1</sup>) = T<sup>−1</sup>', '> f<sub>B</sub> s\'exprime bien en Hz (s<sup>−1</sup>) : l\'expression est homogène.']), { indices: { non: 'Tu as oublié le dénominateur : c + v<sub>E</sub> est aussi une vitesse, elle se simplifie avec c.' } }),
        choix('2. Compare les fréquences f<sub>E</sub> et f<sub>B</sub>.', [['inf', 'f<sub>B</sub> < f<sub>E</sub>'], ['sup', 'f<sub>B</sub> > f<sub>E</sub>'], ['eg', 'f<sub>B</sub> = f<sub>E</sub>']], 'inf',
          '<p>c + v<sub>E</sub> > c, donc c / (c + v<sub>E</sub>) < 1 et f<sub>B</sub> < f<sub>E</sub> : l\'étoile s\'éloigne, la fréquence perçue est plus petite.</p>', { indices: { sup: 'c + v<sub>E</sub> > c : la fraction c / (c + v<sub>E</sub>) est inférieure à 1.', eg: 'Ce serait vrai pour v<sub>E</sub> = 0, une étoile immobile.' } }),
      ] },
    { id: '11', groupe: 'doppler', titre: 'Décalage Doppler en fréquence', desc: 'Klaxon d\'une voiture qui approche puis s\'éloigne ; demi-ton',
      contexte: `<p>Un émetteur E et un récepteur R se déplacent sur une droite. Trois référentiels sont à considérer : le référentiel 1 du milieu dans lequel se propage l'onde (par exemple l'atmosphère pour une onde sonore) ; le référentiel 2 lié à E ; le référentiel 3 lié à R.</p>
        <p>Si ${fE} est la fréquence de l'onde émise dans le référentiel 2, alors on montre que le récepteur capte une onde de fréquence ${fR} dans le référentiel 3 qui suit la relation générale :</p>
        <p class="crs-formule">${fR} = ${fr('v − v<sub>R</sub>', 'v − ' + vE)} × ${fE}</p>
        <p>Dans cette relation, v est la célérité de l'onde, ${vE} est la vitesse de E et v<sub>R</sub> la vitesse du récepteur R, évaluées toutes trois par rapport au référentiel 1. ${vE} (ou v<sub>R</sub>) est comptée comme positive si E (ou R) se déplace dans le sens de propagation de l'onde (de l'émetteur vers le récepteur).</p>
        <p><b>Données :</b> aux températures usuelles, une onde sonore se propage dans l'air à une vitesse proche de v = 340 ${MS}. Dans la gamme tempérée, l'écart d'un demi-ton entre deux notes (entre le si et le do par exemple) correspond à une variation relative de fréquence d'environ 6 %.</p>`,
      parties: [
        nombre(`a. Calcule une valeur approchée de la fréquence du son perçu par un autostoppeur stationnant au bord de la route lorsqu'une voiture active son klaxon (${fE} = 400 Hz) en s'approchant de lui à la vitesse de 90,0 km·h<sup>−1</sup>.`, `${fR} =`, E11.fa, 'Hz',
          demo(['v<sub>R</sub> = 0 ; v<sub>E</sub> = 90,0 / 3,6 = 25,0 ' + MS + ' (la voiture va vers l\'autostoppeur : v<sub>E</sub> > 0)', `${fR} = ${fr('v − 0', 'v − ' + vE)} × ${fE}`, '= ' + fr('340', '340 − 25,0') + ' × 400', `≈ ${c_('432 Hz')}`]),
          { rel: .005, dec: 0, diag: x => (proche(x, 400 * 340 / (340 - 90), .01) ? 'Convertis la vitesse en m·s<sup>−1</sup> : 90,0 km·h<sup>−1</sup> = 25,0 m·s<sup>−1</sup>.' : proche(x, E11.fe, .005) ? 'La voiture s\'approche : v<sub>E</sub> > 0, dénominateur v − v<sub>E</sub>.' : 'f<sub>R</sub> = v / (v − v<sub>E</sub>) × f<sub>E</sub>, avec v<sub>E</sub> en m·s<sup>−1</sup>.') }),
        nombre('b. Que devient cette fréquence lorsque la voiture s\'éloigne à la même vitesse ?', `${fR} =`, E11.fe, 'Hz',
          demo(['La voiture va dans le sens opposé à la propagation vers l\'autostoppeur : v<sub>E</sub> = −25,0 ' + MS, `${fR} = ${fr('340', '340 + 25,0')} × 400`, `≈ ${c_('373 Hz')}`]),
          { rel: .005, dec: 0, diag: x => (proche(x, E11.fa, .005) ? 'Elle s\'éloigne : v<sub>E</sub> = −25,0 m·s<sup>−1</sup>, la fréquence perçue est plus petite.' : 'f<sub>R</sub> = v / (v + 25,0) × f<sub>E</sub>.') }),
        nombre('c. Calcule la variation relative de fréquence (f<sub>R</sub> − f<sub>E</sub>) / f<sub>E</sub> quand la voiture approche, en %.', 'variation =', E11.rel * 100, '%',
          demo([`${fr('f<sub>R</sub> − f<sub>E</sub>', fE)} = ${fr('432 − 400', '400')}`, `≈ ${c_('8 %')}`]), { rel: .05, dec: 0 }),
        choix('La différence est-elle perceptible ?', [['oui', 'Oui'], ['non', 'Non']], 'oui',
          '<p>8 % > 6 % : la variation dépasse un demi-ton, elle est perceptible (et entre l\'approche et l\'éloignement, l\'écart est encore plus grand).</p>', { indices: { non: 'Un demi-ton correspond à une variation d\'environ 6 % : compare avec 8 %.' } }),
      ] },
    { id: '12', groupe: 'doppler', titre: 'Expérience historique', desc: 'L\'expérience de Buys-Ballot : vitesse du train',
      contexte: `<p>Afin de vérifier la théorie de C. D<span style="font-variant:small-caps">oppler</span>, le scientifique C. B<span style="font-variant:small-caps">uys</span>-B<span style="font-variant:small-caps">allot</span> a réalisé l'expérience suivante : des musiciens à bord d'un train jouent un « la » de fréquence ${fE}. D'autres musiciens postés le long de la voie ferrée identifient la note entendue lors de l'approche du train : sur le document (une bande dessinée), l'un d'eux s'écrie « J'entends un la♯ ! » et un autre confirme « Exact ! ».</p>
        <p><b>Donnée :</b> fréquences des notes de musique.</p>
        <div class="ph-defile"><table class="ph-tableau"><tr><th>Note</th><td>fa</td><td>fa♯</td><td>sol</td><td>la♭</td><td>la</td><td>la♯</td><td>si</td></tr><tr><th>f (Hz)</th><td>349</td><td>370</td><td>392</td><td>415</td><td>440</td><td>466</td><td>494</td></tr></table></div>
        <p>La vitesse du son dans l'air est V<sub>S</sub> = 340 ${MS}.</p>`,
      parties: [
        choix('1.a. Quel est le phénomène à l\'origine du décalage des fréquences entre l\'onde émise et l\'onde perçue ?', [['dop', 'l\'effet Doppler'], ['ref', 'la réflexion de l\'onde'], ['abs', 'l\'absorption par l\'air']], 'dop',
          '<p>L\'effet Doppler : l\'émetteur (le train) est en mouvement par rapport aux récepteurs (les musiciens le long de la voie).</p>', { indices: { ref: 'Une réflexion ne change pas la fréquence ; ici, c\'est l\'émetteur qui se déplace.', abs: 'L\'absorption diminue le niveau sonore, pas la fréquence.' } }),
        choix('1.b. Quelle est la fréquence f<sub>R</sub> de la note entendue par les musiciens situés au bord de la voie ferrée ?', [['466', '466 Hz'], ['440', '440 Hz'], ['415', '415 Hz'], ['494', '494 Hz']], '466',
          '<p>Ils entendent un la♯ : f<sub>R</sub> = 466 Hz, plus grand que 440 Hz, car le train s\'approche.</p>', { indices: { '440': 'C\'est la fréquence émise, celle du la. Les musiciens entendent un la♯.', '415': 'C\'est un la♭, plus grave ; le train s\'approche, le son perçu est plus aigu.', '494': 'C\'est un si. Cherche le la♯ dans le tableau.' } }),
        nombre(`2. Pour un émetteur sonore qui s'approche d'un observateur immobile, les fréquences émise et perçue sont liées par ${fR} = ${fE} × V<sub>S</sub> / (V<sub>S</sub> − ${vE}). Calcule la vitesse du train.`, `${vE} =`, E12.vE, MS,
          demo([`${fR} = ${fE} × ${fr('V<sub>S</sub>', 'V<sub>S</sub> − ' + vE)}`, '> on isole v<sub>E</sub> :', `${fR} × (V<sub>S</sub> − ${vE}) = ${fE} × V<sub>S</sub>`, `V<sub>S</sub> − ${vE} = ${fr(fE + ' × V<sub>S</sub>', fR)}`, `${vE} = V<sub>S</sub> × (1 − ${fr(fE, fR)})`, '= 340 × (1 − ' + fr('440', '466') + ')', `≈ ${c_('19,0 ' + MS)}`, '> soit 19,0 × 3,6 ≈ 68,4 km·h<sup>−1</sup>.']),
          { rel: .01, dec: 1, diag: x => (proche(x, 340 * (1 - 466 / 440), .02) ? 'La fraction est f<sub>E</sub> / f<sub>R</sub> = 440 / 466.' : proche(x, E12.vE * 3.6, .01) ? 'La réponse est demandée en m·s<sup>−1</sup>.' : 'Isole v<sub>E</sub> : v<sub>E</sub> = V<sub>S</sub> × (1 − f<sub>E</sub> / f<sub>R</sub>).') }),
      ] },
    { id: '13', groupe: 'doppler', titre: 'Établir l\'expression du décalage Doppler', desc: 'Émetteur qui s\'approche ; émetteur et récepteur qui se rapprochent',
      contexte: `<p>1. Établir l'expression du décalage Doppler entre un récepteur fixe et un émetteur qui s'approche à la vitesse ${vE}.</p>
        <p>2. Établir l'expression du décalage Doppler entre un émetteur et un récepteur qui se dirigent l'un vers l'autre à la vitesse ${vE} pour l'émetteur et v<sub>R</sub> pour le récepteur.</p>
        <p>On note c la célérité de l'onde et D la distance entre E et R quand E émet le premier « bip », à t = 0.</p>`,
      parties: [
        choix(`1. Le 1<sup>er</sup> bip, émis à t = 0, arrive en R à ${t(1)} = D / c. Le 2<sup>e</sup> bip est émis à ${t(2)}. Que vaut ${t(2)} ?`, [['ok', TE], ['t1', t(1)], ['tr', TR]], 'ok',
          demo(['> deux bips successifs sont émis à une période d\'intervalle ;', '> le 1<sup>er</sup> est émis à t = 0, donc :', `${t(2)} = ${c_(TE)}`]), { indices: { t1: 'C\'est l\'instant d\'arrivée du 1<sup>er</sup> bip en R, pas l\'émission du 2<sup>e</sup>.', tr: 'C\'est la période reçue par R. Les émissions sont séparées de la période de l\'émetteur.' } }),
        choix(`Pendant cette période, E s'est rapproché de R de ${vE} ${TE}. Le 2<sup>e</sup> bip arrive en R à ${t(3)}. Que vaut ${t(3)} ?`, [['ok', `${t(3)} = ${TE} + (D − ${vE} ${TE}) / c`], ['d', `${t(3)} = ${TE} + D / c`], ['p', `${t(3)} = (D − ${vE} ${TE}) / c`]], 'ok',
          demo([`> le 2<sup>e</sup> bip ne parcourt plus que D − ${vE} ${TE} :`, `${t(3)} = ${TE} + ${fr('D − ' + vE + ' ' + TE, 'c')}`, '> moment d\'émission + durée du trajet']), { indices: { d: 'Le 2<sup>e</sup> bip ne parcourt plus D : E s\'est rapproché de v<sub>E</sub> T<sub>E</sub>.', p: 'C\'est la durée du trajet : ajoute l\'instant d\'émission du 2<sup>e</sup> bip, T<sub>E</sub>.' } }),
        choix(`Quelle est la fréquence ${fR} reçue par R ?`, [['ok', `${fR} = ${fE} × c / (c − ${vE})`], ['inv', `${fR} = ${fE} × (c − ${vE}) / c`], ['p', `${fR} = ${fE} × c / (c + ${vE})`]], 'ok',
          demo([`> R reçoit les bips à ${t(1)} et ${t(3)} : la période reçue est la durée entre deux réceptions`, `${TR} = ${t(3)} − ${t(1)}`, `= ${TE} + ${fr('D − ' + vE + ' ' + TE, 'c')} − ${fr('D', 'c')}`,
            `= ${TE} − ${fr(vE + ' ' + TE, 'c')}`, `= ${TE} × ${fr('c − ' + vE, 'c')}`, `${fR} = ${fr('1', TR)}`, `= ${fE} × ${fr('c', 'c − ' + vE)}`]), { indices: { inv: 'C\'est le rapport T<sub>R</sub> / T<sub>E</sub> ; la fréquence est l\'inverse de la période.', p: 'Cette formule donne f<sub>R</sub> < f<sub>E</sub> : c\'est le cas d\'un émetteur qui s\'éloigne.' } }),
        choix('Quelle est l\'expression du décalage Doppler Δf = f<sub>R</sub> − f<sub>E</sub> ?', [['ok', `Δf = ${fE} × ${vE} / (c − ${vE})`], ['c', `Δf = ${fE} × c / (c − ${vE})`], ['m', `Δf = ${fE} × ${vE} / c`]], 'ok',
          demo([`Δf = ${fR} − ${fE}`, `= ${fE} × (${fr('c', 'c − ' + vE)} − 1)`, `= ${c_(fE + ' × ' + vE + ' / (c − ' + vE + ')')}`]), { indices: { c: 'C\'est f<sub>R</sub> : il reste à soustraire f<sub>E</sub>.', m: 'Le dénominateur c − v<sub>E</sub> ne disparaît pas quand on soustrait f<sub>E</sub>.' } }),
        choix(`2. Le récepteur avance aussi vers l'émetteur, à v<sub>R</sub>. Quel est alors le décalage Doppler ?`, [['ok', `Δf = ${fE} × (v<sub>R</sub> + ${vE}) / (c − ${vE})`], ['m', `Δf = ${fE} × (${vE} − v<sub>R</sub>) / (c − ${vE})`], ['s', `Δf = ${fE} × ${vE} / (c − ${vE})`]], 'ok',
          demo([`> quand R reçoit le 1<sup>er</sup> bip, il a avancé de v<sub>R</sub> ${t(1)} :`, `${t(1)} = ${fr('D − v<sub>R</sub> ' + t(1), 'c')}`,
            `> le 2<sup>e</sup> bip est émis à ${TE} ; quand R le reçoit, il a avancé de v<sub>R</sub> ${t(3)} :`, `${t(3)} = ${TE} + ${fr('D − ' + vE + ' ' + TE + ' − v<sub>R</sub> ' + t(3), 'c')}`,
            `> période reçue : ${TR} = ${t(3)} − ${t(1)}`, `${TR} = ${TE} − ${fr(vE + ' ' + TE, 'c')} − ${fr('v<sub>R</sub> ' + TR, 'c')}`,
            `${TR} × (1 + ${fr('v<sub>R</sub>', 'c')}) = ${TE} × (1 − ${fr(vE, 'c')})`,
            `${TR} = ${TE} × ${fr('c − ' + vE, 'c + v<sub>R</sub>')}`,
            `${fR} = ${fE} × ${fr('c + v<sub>R</sub>', 'c − ' + vE)}`, `Δf = ${fR} − ${fE}`, `= ${fE} × ${fr('c + v<sub>R</sub> − c + ' + vE, 'c − ' + vE)}`,
            `= ${c_(fE + ' × ' + fr('v<sub>R</sub> + ' + vE, 'c − ' + vE))}`,
            `> c'est la relation générale de l'exercice 11 : R avance vers E, donc sa vitesse y est comptée négativement.`]), { indices: { m: 'R avance à la rencontre des bips : il les reçoit encore plus rapprochés, le décalage augmente.', s: 'C\'est le résultat pour un récepteur fixe.' } }),
      ] },

    /* ================= Effet Doppler-Fizeau ================= */
    { id: '14', groupe: 'fizeau', titre: 'L\'effet Doppler-Fizeau', desc: 'Galaxies qui s\'éloignent et origine de l\'Univers',
      contexte: `<p>D'après H. et G. W<span style="font-variant:small-caps">alter</span>, <i>Les sciences racontées à ma petite-fille</i> (2009) : la loi établie par D<span style="font-variant:small-caps">oppler</span> pour les phénomènes acoustiques a été appliquée par le physicien français Hippolyte F<span style="font-variant:small-caps">izeau</span> (1819-1896) aux radiations électromagnétiques. Lorsque la source s'éloigne de l'observateur, la longueur d'onde observée se décale vers les infrarouges ; si elle se rapproche, vers les ultraviolets. Par la simple observation d'un spectre de raies d'hydrogène venant d'un astre, on peut donc savoir s'il s'éloigne ou se rapproche de la Terre. L'astronome américain Edwin H<span style="font-variant:small-caps">ubble</span> (1889-1953) constata que toutes ces galaxies s'éloignaient les unes des autres, et d'autant plus rapidement qu'elles étaient plus lointaines ; il fit alors l'hypothèse qu'avant de s'éloigner, à une certaine époque, ces galaxies avaient dû être rassemblées dans un même point.</p>
        <p><b>Données :</b> relation entre les fréquences des ondes de célérité V émises et reçues lorsqu'un émetteur est en mouvement à la vitesse V<sub>E</sub> par rapport à un récepteur. E s'éloigne de R : ${fr(fE, fR)} = 1 + ${fr('V<sub>E</sub>', 'V')} ; E se rapproche de R : ${fr(fE, fR)} = 1 − ${fr('V<sub>E</sub>', 'V')}.</p>`,
      parties: [
        choix('1. Dans le cas du mouvement des galaxies, que représentent f<sub>E</sub>, f<sub>R</sub>, V<sub>E</sub> et V ?', [['ok', 'f<sub>E</sub> : fréquence d\'une radiation émise par la galaxie ; f<sub>R</sub> : fréquence reçue sur Terre ; V<sub>E</sub> : vitesse de la galaxie par rapport à la Terre ; V : célérité de la lumière'],
          ['s', 'f<sub>E</sub> : fréquence du son émis par la galaxie ; f<sub>R</sub> : fréquence reçue ; V<sub>E</sub> : vitesse de la Terre ; V : vitesse du son'], ['i', 'f<sub>E</sub> : fréquence reçue sur Terre ; f<sub>R</sub> : fréquence émise par la galaxie ; V<sub>E</sub> : célérité de la lumière ; V : vitesse de la galaxie']], 'ok',
          '<p>L\'émetteur est la galaxie (ses atomes d\'hydrogène émettent ou absorbent des radiations de fréquence f<sub>E</sub>), le récepteur est sur Terre (f<sub>R</sub>) ; V<sub>E</sub> est la vitesse (radiale) de la galaxie, V = c, la célérité de la lumière.</p>', { indices: { s: 'Le son ne se propage pas dans le vide : on reçoit la lumière des galaxies.', i: 'E désigne l\'émetteur (la galaxie), R le récepteur (sur Terre) ; V est la célérité de l\'onde.' } }),
        choix('2. Compare les rapports f<sub>E</sub> / f<sub>R</sub> selon que l\'émetteur s\'éloigne ou s\'approche du récepteur.', [['ok', 's\'éloigne : f<sub>E</sub> / f<sub>R</sub> > 1 ; s\'approche : f<sub>E</sub> / f<sub>R</sub> < 1'], ['inv', 's\'éloigne : f<sub>E</sub> / f<sub>R</sub> < 1 ; s\'approche : f<sub>E</sub> / f<sub>R</sub> > 1']], 'ok',
          '<p>S\'éloigne : f<sub>E</sub> / f<sub>R</sub> = 1 + V<sub>E</sub> / V > 1, donc f<sub>R</sub> < f<sub>E</sub> (λ<sub>R</sub> > λ<sub>E</sub>, vers le rouge). S\'approche : f<sub>E</sub> / f<sub>R</sub> < 1, f<sub>R</sub> > f<sub>E</sub> (vers le bleu).</p>', { indices: { inv: 'Utilise les relations données : 1 + V<sub>E</sub> / V > 1 quand E s\'éloigne.' } }),
        choix('3. Comment déterminer si une galaxie s\'approche ou s\'éloigne du système solaire ?', [['ok', 'on compare les raies de l\'hydrogène de son spectre à celles d\'un spectre de référence : décalées vers le rouge, elle s\'éloigne ; vers le bleu, elle s\'approche'], ['lum', 'on mesure sa luminosité : plus elle est faible, plus elle s\'éloigne'], ['col', 'on regarde sa couleur à l\'œil nu']], 'ok',
          '<p>On compare son spectre de raies à un spectre de référence (hydrogène au laboratoire) : décalage vers le rouge (redshift), la galaxie s\'éloigne ; vers le bleu (blueshift), elle s\'approche.</p>', { indices: { lum: 'La luminosité dépend aussi de la taille et de la distance ; elle ne donne pas la vitesse.', col: 'Le décalage est trop petit pour être vu à l\'œil nu : on mesure la position des raies.' } }),
        choix('4. Quelle conception de l\'origine de l\'Univers l\'effet Doppler-Fizeau permet-il de valider ?', [['bb', 'le Big Bang : un Univers en expansion, issu d\'un état très dense'], ['st', 'un Univers statique, éternel et immuable'], ['co', 'un Univers en contraction']], 'bb',
          '<p>Toutes les galaxies s\'éloignent les unes des autres, d\'autant plus vite qu\'elles sont lointaines : l\'Univers est en expansion, ce qui valide le modèle du Big Bang.</p>', { indices: { st: 'Dans un Univers statique, les galaxies ne s\'éloigneraient pas les unes des autres.', co: 'En contraction, les galaxies se rapprocheraient : le décalage serait vers le bleu.' } }),
      ] },
    { id: '15', groupe: 'fizeau', titre: 'Spectre d\'une étoile lointaine', desc: 'Raie H<sub>γ</sub>, vitesse radiale, redshift ou blueshift',
      contexte: `<p>Le graphique ci-dessous représente le spectre de l'étoile HD45282 entre 4 340 Å et 4 350 Å (1 Å = 10<sup>−10</sup> m). On a repéré le pic correspondant à la raie H<sub>γ</sub> de l'hydrogène, dont la longueur d'onde de référence est λ<sub>γ</sub> = 4 340,47 Å.</p>${figEx15()}`,
      parties: [
        choix('1. Que représentent les pics de ce graphe (les creux d\'intensité lumineuse) ?', [['abs', 'des raies d\'absorption'], ['em', 'des raies d\'émission'], ['bruit', 'du bruit de mesure']], 'abs',
          '<p>L\'intensité lumineuse diminue fortement à certaines longueurs d\'onde : ce sont des raies d\'absorption (dues aux éléments de l\'atmosphère de l\'étoile).</p>', { indices: { em: 'Une raie d\'émission serait un maximum d\'intensité ; ici l\'intensité diminue.', bruit: 'Le bruit donne de petites variations au hasard, pas un creux aussi net à une longueur d\'onde précise.' } }),
        nombre('2. Quelle est la longueur d\'onde observée λ du pic correspondant à la raie H<sub>γ</sub> ?', 'λ =', E15.l, 'Å',
          '<p>Le pic H<sub>γ</sub> est à λ = 4 344,5 Å (lecture sur le graphe, à 0,2 Å près).</p>', { rel: undefined, tol: .25, dec: 1, calc: false }),
        scient('3. Calcule la vitesse radiale de l\'étoile : v = c × (λ − λ<sub>γ</sub>) / λ<sub>γ</sub>, avec c = 3,00 × 10<sup>8</sup> ' + MS + '.', 'v =', E15.v, MS,
          demo(['v = c × ' + fr('λ − λ<sub>γ</sub>', 'λ<sub>γ</sub>'), '= 3,00 × 10<sup>8</sup> × ' + fr('4 344,5 − 4 340,47', '4 340,47'), `≈ ${c_('2,79 × 10<sup>5</sup> ' + MS)}`]),
          { cs: 3, rel: .06, diag: x => (proche(x, E15.v / 3e8, .06) ? 'Multiplie par c.' : proche(x, 3e8 * 4.03, .06) ? 'Divise par λ<sub>γ</sub>.' : 'v = c × (λ − λ<sub>γ</sub>) / λ<sub>γ</sub>.') }),
        choix('4.a. Le décalage est-il observé vers le bleu (blueshift) ou vers le rouge (redshift) ?', [['rouge', 'vers le rouge (redshift)'], ['bleu', 'vers le bleu (blueshift)']], 'rouge',
          '<p>λ = 4 344,5 Å > λ<sub>γ</sub> = 4 340,47 Å : la raie est décalée vers les grandes longueurs d\'onde, vers le rouge (redshift).</p>', { indices: { bleu: 'λ > λ<sub>γ</sub> : la raie est décalée vers les grandes longueurs d\'onde.' } }),
        choix('4.b. L\'étoile s\'éloigne-t-elle ou s\'approche-t-elle de la Terre ?', [['el', 'elle s\'éloigne'], ['ap', 'elle s\'approche']], 'el',
          '<p>Décalage vers le rouge : l\'étoile s\'éloigne de la Terre (v > 0).</p>', { indices: { ap: 'Si elle s\'approchait, la raie serait décalée vers le bleu (λ < λ<sub>γ</sub>).' } }),
      ] },
  ];

  Object.assign(OD, { EXERCICES, GROUPES_EX, VALEURS_EX: { E1, E2, E3, E4, E5, E7, E8, E11, E12, E15 } });
})();
