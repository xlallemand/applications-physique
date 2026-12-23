/* ============================================================
   Exercices du module 4 (application « Diffraction et interférences ») :
   les exercices 1 à 16 de la feuille, même ordre, même numérotation.

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML),
   parties: [p] } ; chaque partie suit le format de DI.PARTIES
   (modules/di.js) avec p.q (question) et p.correction (correction
   détaillée, toujours disponible). Les questions « représenter », « tracer »,
   « compléter le schéma » deviennent des choix ou des lectures de figures
   redessinées. Ex. 15 e. et ex. 16 2.a. : questions complexes (un champ, et
   « Je ne sais pas par où commencer » qui donne le réflexe puis les étapes).

   Valeurs vérifiées par un script. Écarts avec la feuille et les corrections :
     ex. 6 : la régression linéaire passant par l'origine des six points donne
       k = 1,92 × 10⁻⁶ m², donc λ ≈ 639 nm ; la correction lit k ≈ 2,0 × 10⁻⁶ m²
       sur le graphique (λ ≈ 667 nm) : les deux sont acceptés (5 %) ;
     ex. 11 : dans cet énoncé, a est la largeur des fentes et b leur distance
       (inverse des notations du cours) : on garde celles de l'énoncé ;
     ex. 12 : la correction écrit λ₀ = 6,00 × 10⁷ m (exposant faux) :
       λ₀ = 6,0 × 10⁻⁷ m = 600 nm ; la question 4 est barrée sur la feuille et
       remplacée par « Calculer u(λ) » : u(λ₀) ≈ 32 nm ;
     ex. 11 : formules du cours fournies (i = λD / a, θ = tan θ = ℓ / 2D),
       pas θ = λ / a (à connaître) ;
     ex. 9 : la donnée « i = λD / a » imprimée sous l'exercice ne sert pas.
   ============================================================ */
(function () {
  'use strict';
  const DI = window.DI;
  const { o, fmt, sci, fr, demo, lignesTan, CALC, formulesCours, figMontage, figTriangle, figTache, figDroite, figPort, figCorde, figCuve, figProfil, figEx12, figEx13, figCote, figAntireflet, figBulle } = DI;
  const NB = '\u00a0';
  const c_ = h => `<span class="c">${h}</span>`;
  // fabriques de parties
  // choix mélangés à chaque ouverture, sauf oui / non
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, melanger: options.every(x => /^(oui|non)\b/.test(x[1])) ? false : undefined, colonne: options.some(x => x[1].replace(/<[^>]+>/g, '').length > 22) }, opts);
  const nombre = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false, rel: .02, calc: true, cs: 3 }, opts);
  const scient = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'sci', q, label, valeur, unite, correction, cs: 2, rel: .03, calc: true }, opts);
  const proche = (a, b, r) => Math.abs(a - b) <= r * Math.abs(b);
  const P9 = '10<sup>−9</sup>', P6 = '10<sup>−6</sup>', P3 = '10<sup>−3</sup>';

  /* Question complexe : un champ, « Valider », et « Je ne sais pas par où commencer »
     qui affiche le réflexe puis les étapes (p.reflexe, p.etapes) ; 1 point au mieux après les étapes
     (repris de ondes-doppler/modules/exercices.js) */
  function complexe(p) {
    return Object.assign({ type: 'perso', monter(zone, api) {
      const d = document.createElement('div');
      d.className = 'di-complexe';
      d.innerHTML = `<div class="ph-valeur"><span class="ph-lab">${p.label}</span><span data-ch></span><span class="ph-unite">${p.unite}</span>${CALC}</div>
        <div class="er-actions"><button type="button" class="btn-primary" data-v>Valider</button><button type="button" class="btn-secondary" data-e>Je ne sais pas par où commencer</button></div>
        <div class="di-complexe-etapes" hidden></div>`;
      zone.appendChild(d);
      const ch = DI.champ({ signe: false });
      d.querySelector('[data-ch]').appendChild(ch.el);
      const bV = d.querySelector('[data-v]'), bE = d.querySelector('[data-e]'), et = d.querySelector('.di-complexe-etapes');
      const finir = () => { ch.desactiver(true); bV.disabled = true; bE.disabled = true; };
      const valider = () => {
        if (api.fini()) return;
        const v = DI.lire(ch.input.value);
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
        DI.question(et.lastElementChild, { parties: p.etapes.map(x => Object.assign({}, x)) }, { fin() { finir(); api.reussi(); } }, 'exercice');
        setTimeout(() => et.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
      };
      return { montrer() { ch.input.value = p.affiche || fmt(p.valeur); finir(); et.hidden = true; } };
    } }, p);
  }

  // Ex. 8 : hauteur d'eau sous les flotteurs au cours du temps, courbes (a) et (b)
  function figHauteurs() {
    const W = 360, H = 150, x0 = 40, L = 290;
    const courbe = (A, y0, coul) => { let d = ''; for (let x = 0; x <= L; x += 3) d += (x ? 'L' : 'M') + (x0 + x) + ',' + (y0 - A * Math.sin(2 * Math.PI * x / 96)).toFixed(1); return `<path d="${d}" fill="none" stroke="${coul}" stroke-width="2.6"/>`; };
    let s = DI.fl(x0, H - 14, x0 + L + 14, H - 14, DI.ENCRE, { ep: 1.5, lt: 8 }) + DI.fl(x0, H - 10, x0, 8, DI.ENCRE, { ep: 1.5, lt: 8 });
    s += `<line x1="${x0}" y1="75" x2="${x0 + L}" y2="75" stroke="${DI.ENCRE3}" stroke-dasharray="4 4"/>`;
    s += courbe(48, 75, DI.ENCRE) + courbe(6, 75, DI.COUL.s2);
    s += DI.txt(x0 + L - 4, 24, '(a)', { t: 14, g: 700, c: DI.ENCRE }) + DI.txt(x0 + L - 4, 96, '(b)', { t: 14, g: 700, c: DI.COUL.s2 });
    s += DI.txt(x0 + 6, 16, 'Hauteur d’eau', { t: 13, g: 700, c: DI.ENCRE }) + DI.txt(x0 + L + 10, H - 2, 'Temps', { t: 12, a: 'end', c: DI.ENCRE }) + DI.txt(x0 - 6, 79, '0', { t: 12, a: 'end', c: DI.ENCRE });
    return DI.svg(W, H, s, 'Hauteur d’eau au cours du temps : courbe (a) de grande amplitude, courbe (b) d’amplitude presque nulle.', 'di-fig-moyenne');
  }

  const GROUPES_EX = [
    { id: 'diff', titre: 'Diffraction' },
    { id: 'inter', titre: 'Interférences' },
    { id: 'frange', titre: 'Interfrange, fentes et trous d’Young' },
    { id: 'appli', titre: 'Applications' },
  ];

  /* ---------- valeurs (vérifiées par un script) ---------- */
  const E3 = { th: 632.8e-9 / 50e-6 };
  const E5 = { a: 0.200e-3, D: 2.00, l: 12.6e-3 }; E5.th = E5.l / (2 * E5.D); E5.lam = E5.a * E5.th;
  E5.ua = 0.005e-3; E5.ul = 0.2e-3 / Math.sqrt(3); E5.uD = 0.02 / Math.sqrt(3);
  E5.u = E5.lam * Math.sqrt(Math.pow(E5.ua / E5.a, 2) + Math.pow(E5.ul / E5.l, 2) + Math.pow(E5.uD / E5.D, 2)); E5.z = Math.abs(640e-9 - E5.lam) / E5.u;
  const E6 = { D: 1.50, a: [100, 120, 200, 250, 300, 340], l: [19, 16, 10, 7.5, 6.5, 5.5] };
  E6.x = E6.a.map(v => 1 / (v * 1e-6)); E6.y = E6.l.map(v => v * 1e-3);
  E6.k = E6.x.reduce((s, x, j) => s + x * E6.y[j], 0) / E6.x.reduce((s, x) => s + x * x, 0); E6.lam = E6.k / (2 * E6.D);
  const E9 = { lam: 340 / 4.25e4 };
  const E10 = { i: 800 / 9 }; E10.mm = E10.i * 30 / 1000;
  const E11 = { a: 60e-6, b: 300e-6, lam: 520e-9, D: 2.50 }; E11.i = E11.lam * E11.D / E11.b; E11.L = 2 * E11.lam * E11.D / E11.a; E11.n = E11.L / E11.i;
  const E12 = { i: 6.0e-3, D: 2.00, b: 0.20e-3 }; E12.lam = E12.b * E12.i / E12.D;
  E12.u = E12.lam * Math.sqrt(Math.pow(0.1 / 6.0, 2) + Math.pow(0.01 / 0.20, 2) + Math.pow(0.01 / 2.00, 2));
  const E13 = { i: 650e-9 * 2.0 / 0.20e-3 };
  const E14 = { x: 680e-9 * 1.20 / (2 * 0.20e-3) }; E14.i = 2 * E14.x;
  const E15 = { n: Math.sqrt(1.5) }; E15.e = 650e-9 / (4 * E15.n);
  const E16 = { er: 633e-9 / (4 * 1.35), eb: 488e-9 / (4 * 1.35) };

  const EXERCICES = [
    { id: '1', groupe: 'diff', titre: 'Objet diffractant', desc: 'Reconnaître une fente et une ouverture circulaire',
      contexte: `<p>Préciser la forme de l'obstacle ou de l'ouverture donnant les figures de diffraction suivantes${NB}:</p><p><b>Figure 1</b>${NB}:</p>${figTache('fente', { largeur: 360 })}<p><b>Figure 2</b>${NB}:</p>${figTache('trou', { largeur: 220, nm: 532 })}`,
      parties: [
        choix('1. La figure 1 (taches alignées horizontalement) est donnée par :', [['fv', 'une fente (ou un fil) verticale'], ['fh', 'une fente (ou un fil) horizontale'], ['trou', 'une ouverture circulaire']], 'fv',
          '<p>La figure s\'étale perpendiculairement à l\'objet : des taches alignées horizontalement viennent d\'une fente ou d\'un fil <b>vertical</b>.</p>', { indices: { fh: 'La figure s\'étale perpendiculairement à l\'objet : une fente horizontale donnerait des taches alignées verticalement.', trou: 'Une ouverture circulaire donne des anneaux.' } }),
        choix('2. La figure 2 (tache ronde entourée d\'anneaux) est donnée par :', [['trou', 'une ouverture circulaire'], ['fente', 'une fente'], ['fil', 'un fil']], 'trou',
          '<p>Tache centrale ronde et anneaux : ouverture circulaire (trou).</p>', { indices: { fente: 'Une fente donne des taches alignées, pas des anneaux.', fil: 'Un fil donne la même figure qu\'une fente : des taches alignées.' } }),
      ] },
    { id: '2', groupe: 'diff', titre: 'Conditions de diffraction', desc: 'Ondes radio dans une vallée, houle à l\'entrée d\'un port, DVD et BD',
      contexte: `<p><b>1.</b> Dans une vallée de montagne, les ondes de radio et de télévision peuvent être diffractées par les parois rocheuses. On considère une étroite vallée de 800 m de large.</p>
        <p><b>3.</b> Des bateaux au mouillage dans un port peuvent être mis en mouvement et abîmés par la houle venant du large. L'entrée du port a une largeur ℓ = 25 m.</p>${figPort()}
        <p><b>4.</b> Un lecteur DVD fonctionne avec une lumière de longueur d'onde λ<sub>1</sub> = 650 nm produite par un laser dont l'ouverture a un diamètre d<sub>1</sub> = 1,3 µm. Les lecteurs BD utilisent des faisceaux laser de diamètre d<sub>2</sub> = 0,58 µm.</p>`,
      parties: [
        choix('1. La diffraction est-elle plus importante pour les ondes radio de longueur d\'onde λ<sub>1</sub> = 1 850 m ou λ<sub>2</sub> = 12 m ?', [['l1', 'λ<sub>1</sub> = 1 850 m'], ['l2', 'λ<sub>2</sub> = 12 m']], 'l1',
          '<p>La diffraction est d\'autant plus marquée que λ est grande devant (ou proche de) la largeur de l\'ouverture : λ<sub>1</sub> = 1 850 m est du même ordre de grandeur que 800 m, alors que λ<sub>2</sub> = 12 m est très petite devant 800 m. La diffraction est plus importante pour λ<sub>1</sub>.</p>', { indices: { l2: '12 m est très petit devant 800 m : la diffraction est négligeable.' } }),
        choix('3. Quel phénomène explique que la houle agite les bateaux à l\'intérieur du port ?', [['diff', 'la diffraction de la houle par l\'entrée du port'], ['refl', 'la réflexion sur la digue'], ['vent', 'le vent dans le port']], 'diff',
          '<p>La longueur d\'onde de la houle est du même ordre de grandeur que la largeur de l\'entrée du port (25 m) : la houle est diffractée et se propage dans tout le port.</p>', { indices: { refl: 'La houle vient du large et passe par l\'entrée : elle s\'étale ensuite dans tout le port.', vent: 'La houle agite le port même sans vent : elle vient du large.' } }),
        choix('4. Pour limiter la diffraction, la lumière utilisée dans un BD a-t-elle une longueur d\'onde plus grande ou plus petite que λ<sub>1</sub> ?', [['petite', 'plus petite'], ['grande', 'plus grande']], 'petite',
          '<p>L\'ouverture est plus petite (0,58 µm au lieu de 1,3 µm) ; θ = λ / d : pour garder une diffraction limitée, il faut une longueur d\'onde <b>plus petite</b> (laser bleu, 405 nm).</p>', { indices: { grande: 'θ = λ / d : une longueur d\'onde plus grande augmenterait la diffraction.' } }),
      ] },
    { id: '3', groupe: 'diff', titre: 'Calculer un demi-angle de diffraction', desc: 'Cheveu de 50 µm, laser 632,8 nm',
      contexte: '<p>On réalise une figure de diffraction en éclairant un cheveu de 50 µm de diamètre avec un laser de longueur d\'onde dans le vide λ = 632,8 nm.</p>',
      parties: [
        choix('1. Sur le schéma de la situation, le demi-angle de diffraction θ est l\'angle entre :', [['ok', 'la direction du faisceau et la direction du bord de la tache centrale (première extinction)'], ['tout', 'les deux bords de la tache centrale'], ['ecran', 'le faisceau et l\'écran']], 'ok',
          `<p>θ est le <b>demi</b>-angle : entre l'axe du faisceau et la direction du milieu de la première extinction.</p>${figMontage({ objet: 'cheveu' })}`, { indices: { tout: 'C\'est l\'angle entier, 2θ. θ est le demi-angle.', ecran: 'L\'écran est perpendiculaire au faisceau : cet angle vaut 90°.' } }),
        scient('2. Calcule cet angle θ.', 'θ =', E3.th, 'rad',
          demo(['θ = ' + fr('λ', 'a'), '= ' + fr(`632,8 × ${P9}`, `50 × ${P6}`), `≈ ${c_('1,3 × 10<sup>−2</sup> rad')}`]),
          { diag: x => (proche(x, 1 / E3.th, .05) ? 'θ = λ / a : λ au numérateur.' : 'θ = λ / a, avec λ et a en mètres.') }),
      ] },
    { id: '4', groupe: 'diff', titre: 'Largeur d\'une tache centrale', desc: 'θ = λ / a, θ = tan θ = ℓ / (2D), influence de a et de D',
      contexte: `<p>On réalise une figure de diffraction en éclairant une fente de largeur a à l'aide d'un faisceau laser de longueur d'onde λ dans le vide. Cette figure est obtenue sur un écran situé à une distance D de la fente.</p>${figMontage({ ell: true })}`,
      parties: [
        choix('1. Sur le schéma, ℓ est :', [['ell', 'la largeur de la tache centrale'], ['d', 'la demi-largeur de la tache centrale'], ['a', 'la largeur de la fente']], 'ell',
          '<p>ℓ est la largeur de la tache centrale (entre les deux premières extinctions) ; sa moitié est d = ℓ / 2.</p>', { indices: { d: 'ℓ va d\'un bord à l\'autre de la tache : c\'est la largeur entière.', a: 'La largeur de la fente est notée a.' } }),
        choix('2. Quelle relation existe-t-il entre θ, λ et a ?', [['ok', 'θ = λ / a'], ['b', 'θ = a / λ'], ['c', 'θ = λ × a']], 'ok', '<p>θ = λ / a (θ en rad, λ et a en m).</p>', { indices: { b: 'θ augmente quand la fente est plus fine : a est au dénominateur.', c: 'θ est sans dimension (en rad) : λ × a serait une surface.' } }),
        choix('3.a. L\'angle θ étant petit et exprimé en radian, θ = tan θ. La relation entre ℓ, θ et D est :', [['ok', 'θ = tan θ = ℓ / (2D)'], ['b', 'θ = tan θ = ℓ / D'], ['c', 'θ = tan θ = 2ℓ / D']], 'ok',
          `${figTriangle({ ell: true })}${demo(lignesTan('ℓ'))}`, { indices: { b: 'ℓ est la largeur entière : le côté opposé à θ est ℓ / 2, d\'où le facteur 2.', c: 'Le côté opposé à θ est ℓ / 2 : le 2 est au dénominateur.' } }),
        choix('3.b. On en déduit la relation entre ℓ, λ, D et a :', [['ok', 'ℓ = 2λD / a'], ['b', 'ℓ = λD / a'], ['c', 'ℓ = 2aD / λ']], 'ok',
          demo([fr('λ', 'a') + ' = ' + fr('ℓ', '2D'), '⟺ ℓ = ' + fr('2λD', 'a')]), { indices: { b: 'Le 2 de ℓ / (2D) passe au numérateur quand on isole ℓ.', c: 'Pars de λ / a = ℓ / (2D) et multiplie par 2D : λ reste au numérateur.' } }),
        choix('4.a. La largeur de la fente double. La largeur de la tache centrale :', [['d2', 'est divisée par deux'], ['x2', 'double'], ['=', 'ne change pas']], 'd2', '<p>ℓ = 2λD / a : a au dénominateur ; si a double, ℓ est divisée par deux.</p>', { indices: { x2: 'a est au dénominateur dans ℓ = 2λD / a : si a augmente, ℓ diminue.', '=': 'ℓ = 2λD / a dépend de a.' } }),
        choix('4.a (suite). La largeur de la fente est divisée par deux. La largeur de la tache :', [['x2', 'double'], ['d2', 'est divisée par deux'], ['=', 'ne change pas']], 'x2', '<p>ℓ = 2λD / a : si a est divisée par deux, ℓ double.</p>', { indices: { d2: 'a est au dénominateur dans ℓ = 2λD / a : si a diminue, ℓ augmente.', '=': 'ℓ = 2λD / a dépend de a.' } }),
        choix('4.b. La distance entre la fente et l\'écran double. La largeur de la tache :', [['x2', 'double'], ['d2', 'est divisée par deux'], ['=', 'ne change pas']], 'x2', '<p>ℓ = 2λD / a est proportionnelle à D : elle double.</p>', { indices: { d2: 'D est au numérateur dans ℓ = 2λD / a.', '=': 'ℓ = 2λD / a dépend de D : le faisceau s\'étale plus si l\'écran est loin.' } }),
      ] },
    { id: '5', groupe: 'diff', titre: 'Caractère ondulatoire de la lumière', desc: 'λ à partir de ℓ, incertitude, compatibilité',
      contexte: `<p>On réalise une expérience avec un laser, une fente de largeur réglable et un écran blanc.</p>${figMontage({ ell: true })}
        <p>Mesures${NB}: a = 0,200 mm avec une incertitude-type u(a) = 0,005 mm${NB}; D = 2,00 m avec une tolérance de 2 cm${NB}; ℓ = 12,6 mm avec une tolérance de 0,2 mm.</p>
        <p><b>Données.</b> Incertitude-type liée à une tolérance Δx${NB}: u(x) = ${fr('Δx', '√3')}${NB}; ${fr('u(λ)', 'λ')} = √( (${fr('u(a)', 'a')})² + (${fr('u(ℓ)', 'ℓ')})² + (${fr('u(D)', 'D')})² )${NB}; une mesure est compatible avec la référence si ${fr('|x<sub>mes</sub> − x<sub>réf</sub>|', 'u(x<sub>mes</sub>)')} ≤ 2.</p>`,
      parties: [
        choix('1. Quel est le nom du phénomène observé ?', [['diff', 'la diffraction'], ['int', 'les interférences'], ['refr', 'la réfraction']], 'diff', '<p>La lumière s\'étale après la fente : c\'est la diffraction.</p>', { indices: { int: 'Il faudrait deux ondes qui se superposent : ici, une seule fente.', refr: 'La réfraction est un changement de direction au passage d\'un milieu à un autre.' } }),
        choix('2. Relation entre θ, λ et a :', [['ok', 'θ = λ / a'], ['b', 'θ = a / λ']], 'ok', '<p>θ = λ / a.</p>', { indices: { b: 'θ augmente quand la fente est plus fine : a est au dénominateur.' } }),
        scient('3. Exprime θ en fonction de D et ℓ (triangle rectangle, puis θ = tan θ pour un petit angle en radian), puis calcule θ.', 'θ =', E5.th, 'rad',
          demo([...lignesTan('ℓ'), '= ' + fr(`12,6 × ${P3}`, '2 × 2,00'), `= ${c_('3,15 × 10<sup>−3</sup> rad')}`]), { cs: 3 }),
        nombre('4. Déduis-en la longueur d\'onde λ, en nm.', 'λ =', E5.lam * 1e9, 'nm',
          demo(['θ = ' + fr('λ', 'a') + ' ⟺ λ = a × θ', `= 0,200 × ${P3} × 3,15 × ${P3}`, `= 6,30 × 10<sup>−7</sup> m = ${c_('630 nm')}`]),
          { diag: x => (proche(x, E5.lam * 1e9 * 2, .03) ? 'tan θ = (ℓ / 2) / D : n\'oublie pas le 2.' : 'λ = a × θ, avec a en mètres.') }),
        nombre('5. Calcule l\'incertitude-type u(λ), en nm.', 'u(λ) =', E5.u * 1e9, 'nm',
          demo([`u(ℓ) = ${fr('0,2', '√3')} ≈ 0,12 mm ; u(D) = ${fr('2', '√3')} ≈ 1,2 cm`, `${fr('u(λ)', 'λ')} = √( (${fr('0,005', '0,200')})² + (${fr('0,115', '12,6')})² + (${fr('0,0115', '2,00')})² )`, '≈ 0,027', `u(λ) ≈ 0,027 × 630 ≈ ${c_('17 nm')}`]),
          { rel: .08, diag: x => (proche(x, 630 * Math.sqrt(Math.pow(0.025, 2) + Math.pow(0.2 / 12.6, 2) + Math.pow(0.01, 2)), .08) ? 'Les tolérances doivent d\'abord être divisées par √3.' : 'Calcule u(ℓ) et u(D) (tolérance / √3), puis la formule donnée.') }),
        choix('6. λ<sub>réf</sub> = 640 nm. La valeur mesurée est-elle compatible avec la valeur de référence ?', [['oui', 'oui'], ['non', 'non']], 'oui',
          demo([fr('|630 − 640|', '17') + ' ≈ 0,6', '> 0,6 ≤ 2 : la mesure est compatible avec la valeur de référence.']), { indices: { non: 'Calcule |630 − 640| / u(λ), puis compare à 2.' } }),
        choix('7. Relation entre λ, c et ν (unités SI : λ en m, c en m·s<sup>−1</sup>, ν en Hz) :', [['ok', 'λ = c / ν'], ['b', 'λ = c × ν'], ['c', 'λ = ν / c']], 'ok', '<p>λ = c / ν, avec λ en m, c en m·s<sup>−1</sup>, ν en Hz.</p>', { indices: { b: 'Vérifie les unités : c × ν est en m·s<sup>−2</sup>, pas en m.', c: 'Vérifie les unités : ν / c est en m<sup>−1</sup>, pas en m.' } }),
        choix('8. Relation entre ℓ et λ :', [['ok', 'ℓ = 2λD / a'], ['b', 'ℓ = λD / a'], ['c', 'ℓ = 2aD / λ']], 'ok', demo([fr('λ', 'a') + ' = ' + fr('ℓ', '2D'), '⟺ ℓ = ' + fr('2λD', 'a')]), { indices: { b: 'Pars de λ / a = ℓ / (2D) : il manque le facteur 2.', c: 'Pars de λ / a = ℓ / (2D) : λ reste au numérateur.' } }),
        choix('9. Longueurs d\'onde approximatives dans le vide du bleu et du rouge :', [['ok', 'bleu ≈ 450 nm ; rouge ≈ 650 nm'], ['b', 'bleu ≈ 650 nm ; rouge ≈ 450 nm'], ['c', 'bleu ≈ 45 nm ; rouge ≈ 65 nm']], 'ok', '<p>Visible : de 400 nm (violet) à 800 nm (rouge) ; bleu ≈ 450 nm, rouge ≈ 650 nm.</p>', { indices: { b: 'C\'est l\'inverse : le rouge a la plus grande longueur d\'onde.', c: 'Le visible s\'étend de 400 nm à 800 nm : il manque un facteur 10.' } }),
        choix('10.a. On remplace le laser rouge par un laser bleu. La largeur ℓ :', [['dim', 'diminue'], ['aug', 'augmente']], 'dim', '<p>ℓ = 2λD / a : λ diminue, ℓ diminue.</p>', { indices: { aug: 'Le bleu a une longueur d\'onde plus petite que le rouge ; ℓ = 2λD / a.' } }),
        choix('10.b. On diminue la largeur a de la fente. La largeur ℓ :', [['aug', 'augmente'], ['dim', 'diminue']], 'aug', '<p>ℓ = 2λD / a : a diminue, ℓ augmente.</p>', { indices: { dim: 'a est au dénominateur dans ℓ = 2λD / a.' } }),
      ] },
    { id: '6', groupe: 'diff', titre: 'Détermination expérimentale d\'une longueur d\'onde', desc: 'Droite ℓ = f(1/a), λ / a = ℓ / (2D), λ',
      contexte: `<p>Des élèves placent un laser de longueur d'onde λ devant une fente de largeur a. Ils observent la figure sur un écran à D = 1,50 m de la fente, puis modifient a et mesurent la largeur ℓ de la tache centrale.</p>
        <table class="di-tab"><tr><th>a (µm)</th>${E6.a.map(v => `<td>${v}</td>`).join('')}</tr><tr><th>ℓ (mm)</th>${E6.l.map(v => `<td>${fmt(v)}</td>`).join('')}</tr></table>`,
      parties: [
        choix('1. Comment se nomme le phénomène observé ?', [['diff', 'la diffraction'], ['int', 'les interférences']], 'diff', '<p>La diffraction de la lumière par la fente.</p>', { indices: { int: 'Il faudrait deux ondes qui se superposent : ici, une seule fente.' } }),
        choix('2.a. On trace ℓ en fonction de 1/a. On obtient :', [['ok', 'une droite qui passe par l\'origine'], ['b', 'une droite qui ne passe pas par l\'origine'], ['c', 'une courbe']], 'ok',
          figDroite({ pts: E6.x.map((x, j) => [x / 1e4, E6.l[j]]), k: E6.k * 1e4 * 1e3, xmax: 1.0, ymax: 20, fx: x => fmt(x), fy: y => fmt(y), xlab: '1/a (× 10⁴ m⁻¹)', ylab: 'ℓ (mm)' }), { indices: { b: 'Prolonge la droite tracée : elle passe par le point (0 ; 0).', c: 'C\'est ℓ en fonction de a qui donne une courbe. En fonction de 1/a, les points sont alignés.' } }),
        choix('2.b. Quelle relation peut-on écrire entre ces deux grandeurs ?', [['ok', 'ℓ = k × (1/a) : ℓ est proportionnelle à 1/a'], ['b', 'ℓ = k × a']], 'ok', '<p>Droite passant par l\'origine : ℓ est proportionnelle à 1/a, ℓ = k / a.</p>', { indices: { b: 'L\'abscisse est 1/a, pas a.' } }),
        choix('3.a. Expression du demi-angle de diffraction θ en fonction de λ et a :', [['ok', 'θ = λ / a'], ['b', 'θ = a / λ']], 'ok', '<p>θ = λ / a.</p>', { indices: { b: 'θ augmente quand la fente est plus fine : a est au dénominateur.' } }),
        choix('3.b. Le schéma donne tan θ = (ℓ / 2) / D et, pour un petit angle en radian, θ = tan θ. Donc :', [['ok', 'λ / a = ℓ / (2D)'], ['b', 'λ / a = ℓ / D'], ['c', 'λ / a = 2ℓ / D']], 'ok',
          demo([...lignesTan('ℓ'), '> et θ = λ / a :', fr('λ', 'a') + ' = ' + fr('ℓ', '2D')]), { indices: { b: '(ℓ / 2) / D = ℓ / (2D) : il manque le facteur 2.', c: '(ℓ / 2) / D = ℓ / (2D) : le 2 est au dénominateur.' } }),
        nombre(`3.c. La modélisation de la droite donne ℓ = k × ${fr('1', 'a')} avec k = ${sci(E6.k, 3)} m². Déduis-en λ, en nm.`, 'λ =', E6.lam * 1e9, 'nm',
          demo([fr('λ', 'a') + ' = ' + fr('ℓ', '2D') + ' ⟺ ℓ = 2λD × ' + fr('1', 'a'), '> donc k = 2λD :', 'λ = ' + fr('k', '2D'), '= ' + fr(sci(E6.k, 3), '2 × 1,50'), `≈ ${c_('6,4 × 10<sup>−7</sup> m ≈ 640 nm')}`, '> la correction lit k ≈ 2,0 × 10<sup>−6</sup> m² sur le graphique, soit λ ≈ 667 nm : même ordre de grandeur.']),
          { rel: .05, diag: x => (proche(x, E6.lam * 2e9, .05) ? 'k = 2λD : divise par 2D.' : proche(x, E6.lam, .05) ? 'Donne λ en nm.' : 'k = 2λD, donc λ = k / (2D).') }),
      ] },
    { id: '7', groupe: 'inter', titre: 'Connaître le phénomène d\'interférence', desc: 'Deux déformations qui se croisent sur une corde',
      contexte: `<p>On produit au même instant aux deux extrémités d'une corde une perturbation de même amplitude.</p><p><b>Cas 1</b>${NB}:</p>${figCorde(1)}<p><b>Cas 2</b>${NB}:</p>${figCorde(2)}`,
      parties: [
        choix('a. À quel endroit de la corde les deux déformations vont-elles se croiser ?', [['milieu', 'au milieu de la corde'], ['gauche', 'plus près du bord gauche'], ['jamais', 'elles ne se croisent pas']], 'milieu',
          '<p>Elles partent au même instant et avancent à la même célérité (même corde) : elles parcourent la même distance et se croisent au milieu.</p>', { indices: { gauche: 'Les deux déformations ont la même célérité et partent au même instant.', jamais: 'Elles vont l\'une vers l\'autre sur la même corde : elles se croisent.' } }),
        choix('b. Cas 1 : à l\'instant où les deux déformations se croisent, la corde présente :', [['double', 'une bosse deux fois plus haute'], ['plate', 'une corde plate'], ['deux', 'deux bosses côte à côte']], 'double',
          '<p>Les déformations s\'ajoutent : une bosse d\'amplitude double (superposition constructive).</p>', { indices: { plate: 'Les deux bosses sont du même côté : elles s\'ajoutent.', deux: 'Au même endroit au même instant, elles ne forment plus qu\'une seule bosse.' } }),
        choix('b. Cas 2 : à l\'instant où elles se croisent, la corde est :', [['plate', 'plate (les déformations s\'annulent)'], ['double', 'une bosse deux fois plus haute']], 'plate',
          '<p>Une bosse vers le haut et une vers le bas, de même amplitude : leur somme est nulle, la corde est plate à cet instant.</p>', { indices: { double: 'Les bosses sont de part et d\'autre de la corde : l\'une vers le haut, l\'autre vers le bas.' } }),
        choix('b. Après le croisement :', [['ok', 'chaque déformation continue son chemin, inchangée'], ['dispa', 'les déformations disparaissent'], ['rebond', 'elles rebondissent l\'une sur l\'autre']], 'ok',
          '<p>Les ondes se superposent sans se modifier : après le croisement, chacune continue avec sa forme.</p>', { indices: { dispa: 'Les ondes se superposent seulement pendant le croisement, puis chacune continue.', rebond: 'Les ondes se traversent sans se modifier.' } }),
      ] },
    { id: '8', groupe: 'inter', titre: 'Conditions d\'interférences', desc: 'Cuve à ondes, flotteurs A et B',
      contexte: `<p>Deux vibreurs frappent la surface de l'eau d'une cuve à ondes et donnent naissance à des interférences. On place deux flotteurs (A) et (B) sur ce plan d'eau.</p>${figCuve({ flotteurs: true })}
        <p>Hauteur d'eau sous les flotteurs au cours du temps${NB}:</p>${figHauteurs()}`,
      parties: [
        choix('1. À quelle condition peut-on observer le phénomène d\'interférences ?', [['ok', 'les deux sources doivent être synchrones'], ['amp', 'les deux sources doivent être très proches'], ['loin', 'les flotteurs doivent être loin des sources']], 'ok',
          '<p>Il faut deux sources <b>synchrones</b> : même fréquence, émission en même temps (les deux pointes sont reliées au même vibreur).</p>', { indices: { amp: 'Des sources proches mais non synchrones ne donnent pas d\'interférences stables.', loin: 'La distance des flotteurs change leur agitation, pas l\'existence des interférences.' } }),
        choix('2. La courbe (a) correspond au flotteur :', [['A', '(A)'], ['B', '(B)']], 'A',
          '<p>(A) est sur une zone très agitée (interférences constructives) : grande amplitude, courbe (a). (B) est sur une zone presque immobile (destructives) : courbe (b).</p>', { indices: { B: 'Le flotteur (B) est dans une zone presque immobile : amplitude très faible.' } }),
      ] },
    { id: '9', groupe: 'inter', titre: 'Connaître les conditions d\'interférences', desc: 'Ultrasons : λ, sources synchrones, points M, N, P',
      contexte: `<p>Deux émetteurs ultrasonores E<sub>1</sub> et E<sub>2</sub> branchés sur le même GBF émettent des ondes de fréquence f = 4,25 × 10<sup>4</sup> Hz. Célérité des ultrasons${NB}: v = 340 m·s<sup>−1</sup>.</p>
        <table class="di-tab"><tr><th>Points</th><td>M</td><td>N</td><td>P</td></tr><tr><th>Distance à E<sub>1</sub> (mm)</th><td>234</td><td>252</td><td>312</td></tr><tr><th>Distance à E<sub>2</sub> (mm)</th><td>226</td><td>256</td><td>328</td></tr></table>`,
      parties: [
        nombre('a. Calcule la longueur d\'onde des ultrasons, en mm.', 'λ =', E9.lam * 1e3, 'mm',
          demo(['λ = ' + fr('v', 'f'), '= ' + fr('340', '4,25 × 10<sup>4</sup>'), `= 8,00 × 10<sup>−3</sup> m = ${c_('8,00 mm')}`]), { diag: x => (proche(x, E9.lam, .02) ? 'Donne λ en mm.' : 'λ = v / f.') }),
        choix('b. Pourquoi peut-on observer des interférences dans la partie commune aux deux faisceaux ?', [['ok', 'les deux émetteurs sont synchrones (même GBF)'], ['b', 'les deux émetteurs sont identiques'], ['c', 'les ultrasons sont inaudibles']], 'ok',
          '<p>Branchés sur le même GBF, les émetteurs émettent à la même fréquence, en même temps : ce sont des sources synchrones.</p>', { indices: { b: 'Cela ne suffit pas : deux émetteurs identiques sur deux GBF différents ne seraient pas synchrones.', c: 'L\'audibilité n\'a rien à voir avec les interférences.' } }),
        choix('c. Les interférences sont constructives en un point si :', [['ok', 'δ = kλ (et destructives si δ = (k + ½)λ)'], ['b', 'δ = (k + ½)λ (et destructives si δ = kλ)']], 'ok',
          '<p>Constructives : δ = kλ, ondes en phase. Destructives : δ = (k + ½)λ, opposition de phase (k entier relatif).</p>', { indices: { b: 'Pour δ = kλ, les ondes arrivent en phase : elles se renforcent.' } }),
        choix('d. En M :', [['c', 'constructives'], ['d', 'destructives']], 'c', demo(['δ = d<sub>2</sub> − d<sub>1</sub> = 226 − 234 = −8 mm', fr('δ', 'λ') + ' = ' + fr('−8', '8,00') + ' = −1', '> δ = −λ (k = −1) : interférences constructives en M.']), { indices: { d: 'Calcule δ / λ : −8 / 8,00 = −1, un nombre entier.' } }),
        choix('d. En N :', [['c', 'constructives'], ['d', 'destructives']], 'd', demo(['δ = 256 − 252 = 4 mm', fr('δ', 'λ') + ' = ' + fr('4', '8,00') + ' = 0,5', '> δ = (0 + ½)λ : interférences destructives en N.']), { indices: { c: 'Calcule δ / λ : 4 / 8,00 = 0,5, un entier plus un demi.' } }),
        choix('d. En P :', [['c', 'constructives'], ['d', 'destructives']], 'c', demo(['δ = 328 − 312 = 16 mm', fr('δ', 'λ') + ' = ' + fr('16', '8,00') + ' = 2', '> δ = 2λ (k = 2) : interférences constructives en P.']), { indices: { d: 'Calcule δ / λ : 16 / 8,00 = 2, un nombre entier.' } }),
      ] },
    { id: '10', groupe: 'frange', titre: 'Interfrange', desc: 'Profil d\'intensité d\'une photo de franges',
      contexte: `<p>Pour mesurer avec précision l'interfrange d'une figure d'interférences obtenue avec des fentes d'Young et la lumière rouge d'une diode laser, un élève photographie l'écran avec une webcam, puis trace l'intensité de chaque point de la photo selon sa position sur une droite.</p>${figProfil()}`,
      parties: [
        choix('a. Sur le graphique, le milieu des franges brillantes correspond :', [['max', 'aux maximums d\'intensité'], ['min', 'aux minimums d\'intensité']], 'max', '<p>Franges brillantes : maximums d\'intensité ; franges sombres : minimums (intensité presque nulle).</p>', { indices: { min: 'Une frange brillante reçoit beaucoup de lumière : l\'intensité y est grande.' } }),
        nombre('b. Calcule l\'interfrange en pixels avec la précision maximale (mesure sur le plus grand nombre d\'interfranges).', 'i =', E10.i, 'pixels',
          demo(['> on mesure entre les deux minimums extrêmes (0 et 800 pixels), qui encadrent 9 interfranges :', 'i = ' + fr('800', '9'), `≈ ${c_('89 pixels')}`]),
          { rel: .04, diag: x => (proche(x, 100, .04) ? 'Compte les interfranges : entre les minimums extrêmes, il y en a 9.' : 'Mesure la distance entre deux franges éloignées et divise par le nombre d\'interfranges.') }),
        nombre('c. 1 000 pixels sur la photo couvrent 3,0 cm sur l\'écran. Calcule l\'interfrange en mm.', 'i =', E10.mm, 'mm',
          demo(['i = 89 × ' + fr('30 mm', '1 000') , `≈ ${c_('2,7 mm')}`]), { rel: .04, diag: x => (proche(x, E10.mm / 10, .04) ? 'Donne i en mm (3,0 cm = 30 mm).' : '1 000 pixels ↔ 30 mm : i = 89 × 30 / 1 000.') }),
      ] },
    { id: '11', groupe: 'frange', titre: 'Figure d\'interférence', desc: 'Interfrange, tache centrale, nombre de franges',
      contexte: `<p>Deux fentes de largeur a = 60 µm distantes de b = 300 µm sont placées devant un laser vert de longueur d'onde λ = 520 nm. La figure est observée sur un écran à D = 2,50 m des fentes. On observe des franges d'interférences à l'intérieur de la tache de diffraction qui a la taille que donnerait une fente unique de largeur a.</p>
        ${formulesCours(false)}
        <p class="er-petit">Attention${NB}: dans cet énoncé, a est la <b>largeur</b> des fentes et b leur <b>distance</b>${NB}; l'interfrange s'écrit donc i = λD / b.</p>`,
      parties: [
        nombre('a. Calcule l\'interfrange, en mm.', 'i =', E11.i * 1e3, 'mm',
          demo(['i = ' + fr('λD', 'b'), '= ' + fr(`520 × ${P9} × 2,50`, `300 × ${P6}`), `≈ ${c_('4,33 × 10<sup>−3</sup> m = 4,33 mm')}`]),
          { diag: x => (proche(x, E11.lam * E11.D / E11.a * 1e3, .03) ? 'L\'interfrange dépend de la distance entre les fentes (b), pas de leur largeur.' : 'i = λD / b, en mètres.') }),
        nombre('b. Quelle est la largeur L de la tache centrale de diffraction, en mm ?', 'L =', E11.L * 1e3, 'mm',
          demo(['L = ' + fr('2λD', 'a'), '= ' + fr(`2 × 520 × ${P9} × 2,50`, `60 × ${P6}`), `≈ ${c_('43,3 mm')}`]),
          { diag: x => (proche(x, E11.L * 500, .03) ? 'L est la largeur totale : L = 2λD / a.' : 'Tache de diffraction d\'une fente de largeur a : L = 2λD / a.') }),
        nombre('c. Déduis-en le nombre de franges brillantes (à une unité près) visibles dans la tache centrale.', 'N =', E11.n, '',
          demo([fr('L', 'i') + ' = ' + fr('43,3', '4,33') + ' = 10', `> environ ${c_('10 franges brillantes')} (à une unité près).`]), { tol: 1.01, calc: false, cs: 2 }),
      ] },
    { id: '12', groupe: 'frange', titre: 'Expression de l\'interfrange', desc: 'ΔL = b x / D, i = λ₀D / b, λ₀ et son incertitude',
      contexte: `<p>Une source de longueur d'onde λ<sub>0</sub> éclaire deux fentes étroites S<sub>1</sub> et S<sub>2</sub>, distantes de b (SS<sub>1</sub> = SS<sub>2</sub>). Le point P, d'abscisse x<sub>k</sub>, est un point de l'écran proche de O (D ≫ b et D ≫ x<sub>k</sub>). La différence de chemin optique des rayons issus de S<sub>1</sub> et S<sub>2</sub> est ΔL = ${fr('b × x<sub>k</sub>', 'D')}.</p>${figEx12()}
        <p><b>Données.</b> i = (6,0 ± 0,1) mm${NB}; D = (2,00 ± 0,01) m${NB}; b = (0,20 ± 0,01) mm${NB}; u(λ<sub>0</sub>) = λ<sub>0</sub> × √( (${fr('u(i)', 'i')})² + (${fr('u(b)', 'b')})² + (${fr('u(D)', 'D')})² ).</p>`,
      parties: [
        choix('1.a. On observe une frange brillante en P pour :', [['ok', 'ΔL = kλ<sub>0</sub>'], ['b', 'ΔL = (k + ½)λ<sub>0</sub>']], 'ok', '<p>Frange brillante : interférences constructives, ΔL = kλ<sub>0</sub> (k entier).</p>', { indices: { b: 'C\'est la condition pour une frange sombre (opposition de phase).' } }),
        choix('1.b. On observe une frange sombre en P pour :', [['ok', 'ΔL = (k + ½)λ<sub>0</sub>'], ['b', 'ΔL = kλ<sub>0</sub>']], 'ok', '<p>Frange sombre : destructives, ΔL = (k + ½)λ<sub>0</sub>.</p>', { indices: { b: 'C\'est la condition pour une frange brillante (ondes en phase).' } }),
        choix('2. Expression de l\'interfrange :', [['ok', 'i = λ<sub>0</sub>D / b'], ['b', 'i = bD / λ<sub>0</sub>'], ['c', 'i = λ<sub>0</sub>b / D']], 'ok',
          demo(['> frange brillante k : ΔL = kλ<sub>0</sub> et x<sub>k</sub> = k i', 'kλ<sub>0</sub> = ' + fr('b × k i', 'D'), '⟺ i = ' + fr('λ<sub>0</sub>D', 'b')]), { indices: { b: 'Isole i dans kλ<sub>0</sub> = b × k i / D : λ<sub>0</sub> et D restent au numérateur.', c: 'Isole i dans kλ<sub>0</sub> = b × k i / D : multiplie par D, divise par b.' } }),
        nombre('3. Calcule λ<sub>0</sub>, en nm.', 'λ<sub>0</sub> =', E12.lam * 1e9, 'nm',
          demo(['λ<sub>0</sub> = ' + fr('b × i', 'D'), '= ' + fr(`0,20 × ${P3} × 6,0 × ${P3}`, '2,00'), `= 6,0 × 10<sup>−7</sup> m = ${c_('600 nm')}`]),
          { diag: x => (proche(x, E12.lam, .03) ? 'Donne λ<sub>0</sub> en nm.' : 'i = λ<sub>0</sub>D / b ⟺ λ<sub>0</sub> = b × i / D.') }),
        nombre('4. Calcule u(λ<sub>0</sub>), en nm.', 'u(λ<sub>0</sub>) =', E12.u * 1e9, 'nm',
          demo([fr('u(λ<sub>0</sub>)', 'λ<sub>0</sub>') + ' = √( (' + fr('0,1', '6,0') + ')² + (' + fr('0,01', '0,20') + ')² + (' + fr('0,01', '2,00') + ')² )', '≈ 0,053', `u(λ<sub>0</sub>) ≈ 0,053 × 600 ≈ ${c_('32 nm')}`]), { rel: .06 }),
      ] },
    { id: '13', groupe: 'frange', titre: 'Largeur de la fente source', desc: 'Sources en phase, interfrange, fente source déplacée',
      contexte: `<p>On réalise une expérience d'interférences en lumière monochromatique avec deux sources secondaires S<sub>1</sub> et S<sub>2</sub> éclairées par une source placée derrière une fente S très fine. Dans un premier temps, la fente S est sur l'axe de symétrie des sources secondaires.</p>
        <p><b>Données</b>${NB}: λ = 650 nm, D = 2,0 m et a<sub>1−2</sub> = 0,20 mm${NB}; i = ${fr('λD', 'a<sub>1−2</sub>')}.</p>`,
      parties: [
        choix('a. Les sources S<sub>1</sub> et S<sub>2</sub> émettent-elles en phase ?', [['oui', 'oui : SS<sub>1</sub> = SS<sub>2</sub>'], ['non', 'non']], 'oui', '<p>S est sur l\'axe de symétrie : la lumière parcourt la même distance jusqu\'à S<sub>1</sub> et S<sub>2</sub>, elles émettent en phase.</p>', { indices: { non: 'S est sur l\'axe de symétrie : compare SS<sub>1</sub> et SS<sub>2</sub>.' } }),
        choix('b. Au point O, les interférences sont :', [['c', 'constructives'], ['d', 'destructives']], 'c', '<p>O est à égale distance de S<sub>1</sub> et S<sub>2</sub> : δ = 0 = 0 × λ, sources en phase : constructives.</p>', { indices: { d: 'O est à égale distance de S<sub>1</sub> et S<sub>2</sub> : δ = 0.' } }),
        nombre('c. Calcule l\'interfrange, en mm.', 'i =', E13.i * 1e3, 'mm', demo(['i = ' + fr('λD', 'a<sub>1−2</sub>'), '= ' + fr(`650 × ${P9} × 2,0`, `0,20 × ${P3}`), `= ${c_('6,5 mm')}`]),
          { diag: x => (proche(x, E13.i, .02) ? 'Donne i en mm.' : 'i = λD / a<sub>1−2</sub>, en mètres.') }),
        choix('d. Le point M d\'abscisse x = 13 mm est au centre :', [['b', 'd\'une frange brillante'], ['s', 'd\'une frange sombre']], 'b', demo([fr('x', 'i') + ' = ' + fr('13', '6,5') + ' = 2', '> x = 2i : frange brillante (k = 2).']), { indices: { s: 'x / i = 13 / 6,5 = 2 : un nombre entier d\'interfranges.' } }),
        Object.assign(choix('e. On déplace la fente source S vers le haut. Les deux sources secondaires émettent-elles toujours en phase ?', [['non', 'non : SS<sub>1</sub> ≠ SS<sub>2</sub>'], ['oui', 'oui']], 'non', '<p>S n\'est plus sur l\'axe : SS<sub>2</sub> > SS<sub>1</sub>, la lumière n\'arrive plus en même temps sur S<sub>1</sub> et S<sub>2</sub>.</p>', { indices: { oui: 'S n\'est plus sur l\'axe de symétrie : SS<sub>1</sub> et SS<sub>2</sub> ne sont plus égales.' } }), { q: `e. On déplace la fente source S vers le haut. Les deux sources secondaires émettent-elles toujours en phase ?${figEx13()}` }),
        choix('f. Quelle source est en retard sur l\'autre ?', [['s2', 'S<sub>2</sub>'], ['s1', 'S<sub>1</sub>']], 's2', '<p>SS<sub>2</sub> > SS<sub>1</sub> : la lumière arrive plus tard en S<sub>2</sub>, S<sub>2</sub> est en retard.</p>', { indices: { s1: 'S est monté, il s\'est rapproché de S<sub>1</sub> : la lumière y arrive en premier.' } }),
        choix('g. Le retard correspond à une demi-période. Nature de la frange en O :', [['s', 'frange sombre'], ['b', 'frange brillante']], 's', '<p>En O, δ = 0 mais S<sub>2</sub> est en retard d\'une demi-période : les ondes arrivent en opposition de phase, interférences destructives, frange sombre.</p>', { indices: { b: 'Un retard d\'une demi-période met les ondes en opposition de phase en O.' } }),
      ] },
    { id: '14', groupe: 'frange', titre: 'Interférences lumineuses', desc: 'Frange centrale, première frange sombre, interfrange',
      contexte: `<p>Des fentes d'Young distantes de a<sub>1−2</sub> = 0,20 mm sont éclairées par un laser de longueur d'onde λ = 680 nm. Les deux sources émettent en phase. On observe la figure sur un écran à 1,20 m du plan des fentes.</p>${figCote({ a12: true })}`,
      parties: [
        choix('a. La frange centrale (point O) est-elle noire ou brillante ?', [['b', 'brillante'], ['n', 'noire']], 'b', '<p>En O, d<sub>1</sub> = d<sub>2</sub> : δ = 0 = 0 × λ, sources en phase : constructives, frange brillante.</p>', { indices: { n: 'En O, les deux ondes parcourent la même distance : elles arrivent en phase.' } }),
        nombre(`b. En M d'abscisse x, δ = ${fr('a<sub>1−2</sub> x', 'D')}. À quelle distance x de O se trouve le milieu de la première frange sombre (en mm) ?`, 'x =', E14.x * 1e3, 'mm',
          demo(['> première frange sombre : δ = ' + fr('λ', '2'), fr('a<sub>1−2</sub> x', 'D') + ' = ' + fr('λ', '2'), '⟺ x = ' + fr('λD', '2a<sub>1−2</sub>'), '= ' + fr(`680 × ${P9} × 1,20`, `2 × 0,20 × ${P3}`), `≈ ${c_('2,0 × 10<sup>−3</sup> m = 2,0 mm')}`]),
          { rel: .03, diag: x => (proche(x, E14.i * 1e3, .03) ? 'C\'est l\'interfrange : la première frange sombre est à i / 2.' : 'Première frange sombre : δ = λ / 2.') }),
        nombre('b (suite). Déduis-en l\'interfrange, en mm.', 'i =', E14.i * 1e3, 'mm', demo(['> la frange sombre est à mi-chemin entre deux brillantes : x = i / 2', `i = 2x ≈ ${c_('4,1 mm')}`]), { rel: .03, calc: false }),
      ] },
    { id: '15', groupe: 'appli', titre: 'Couche antireflet', desc: 'Indice et épaisseur d\'une couche antireflet (question complexe)',
      contexte: `<p>Un laser de longueur d'onde dans le vide λ<sub>0</sub> = 650 nm éclaire l'intérieur d'une cuve en verre d'indice N = 1,5. Pour éviter les réflexions du faisceau sur la face d'entrée, on recouvre le verre d'une couche antireflet d'indice n et d'épaisseur e (incidence normale ; les rayons sont dessinés légèrement inclinés).</p>${figAntireflet()}
        <p><b>Donnée</b>${NB}: dans un milieu d'indice n, la différence de marche entre deux sources S<sub>1</sub> et S<sub>2</sub> est δ = n × (S<sub>2</sub>M − S<sub>1</sub>M).</p>`,
      parties: [
        choix('a. Pour supprimer le reflet, les interférences des rayons 1 et 2 doivent être :', [['d', 'destructives'], ['c', 'constructives']], 'd', '<p>Les rayons réfléchis 1 et 2 doivent s\'annuler : interférences destructives.</p>', { indices: { c: 'Des interférences constructives renforceraient le reflet.' } }),
        choix('b. À quelle condition l\'amplitude de l\'onde résultante est-elle nulle ?', [['ok', 'les deux ondes ont la même amplitude (et sont en opposition de phase)'], ['b', 'les deux ondes ont la même fréquence seulement']], 'ok', '<p>En opposition de phase, la somme est nulle seulement si les deux amplitudes sont égales.</p>', { indices: { b: 'Avec des amplitudes différentes, la somme de deux ondes en opposition de phase n\'est pas nulle.' } }),
        nombre('c. On admet que cette condition est réalisée lorsque n = √N. Calcule n.', 'n =', E15.n, '', demo(['n = √1,5', `≈ ${c_('1,2')}`]), { rel: .02 }),
        choix('d. En incidence normale, la différence de marche entre les deux rayons est :', [['ok', 'δ = 2ne'], ['b', 'δ = ne'], ['c', 'δ = 2e']], 'ok', '<p>Le rayon 2 fait un aller-retour dans la couche : chemin supplémentaire 2e, dans un milieu d\'indice n : δ = n × 2e = 2ne.</p>', { indices: { b: 'Le rayon 2 traverse la couche à l\'aller et au retour : le chemin est 2e.', c: 'Le chemin est dans un milieu d\'indice n : multiplie par n.' } }),
        complexe({ q: 'e. Pour ce laser, calcule la plus petite valeur de l\'épaisseur e de la couche antireflet (en nm).', label: 'e =', valeur: E15.e * 1e9, unite: 'nm', rel: .04,
          diag: v => (proche(v, E15.e * 2e9, .04) ? 'Destructives : δ = (k + ½)λ, la plus petite valeur est λ / 2.' : proche(v, 650 / 2 / 1.5, .05) ? 'L\'indice de la couche est n ≈ 1,22, pas N.' : 'Écris la condition de destructives avec δ = 2ne.'),
          reflexe: 'interférences destructives : δ = (k + ½)λ ; la plus petite épaisseur correspond à k = 0.',
          etapes: [
            choix('Condition pour la plus petite épaisseur :', [['ok', '2ne = λ<sub>0</sub> / 2'], ['b', '2ne = λ<sub>0</sub>'], ['c', 'ne = λ<sub>0</sub>']], 'ok', '<p>Destructives avec k = 0 : δ = λ<sub>0</sub> / 2, donc 2ne = λ<sub>0</sub> / 2.</p>', { indices: { b: 'δ = λ<sub>0</sub> donne des interférences constructives.', c: 'Destructives : δ = 2ne = λ<sub>0</sub> / 2 pour k = 0.' } }),
            choix('Donc :', [['ok', 'e = λ<sub>0</sub> / (4n)'], ['b', 'e = λ<sub>0</sub> / (2n)'], ['c', 'e = 4nλ<sub>0</sub>']], 'ok', demo(['2ne = ' + fr('λ<sub>0</sub>', '2'), '⟺ e = ' + fr('λ<sub>0</sub>', '4n')]), { indices: { b: '2ne = λ<sub>0</sub> / 2 : divise encore par 2n, cela fait 4n.', c: 'Pour isoler e, divise par 2n, ne multiplie pas.' } }),
            nombre('Calcule e, en nm.', 'e =', E15.e * 1e9, 'nm', demo(['e = ' + fr('λ<sub>0</sub>', '4n'), '= ' + fr(`650 × ${P9}`, '4 × √1,5'), `≈ 1,33 × 10<sup>−7</sup> m ≈ ${c_('133 nm')}`]), { rel: .04 }),
          ],
          correction: demo(['> destructives, plus petite épaisseur (k = 0) :', '2ne = ' + fr('λ<sub>0</sub>', '2'), '⟺ e = ' + fr('λ<sub>0</sub>', '4n'), '= ' + fr(`650 × ${P9}`, '4 × √1,5'), `≈ ${c_('1,33 × 10<sup>−7</sup> m ≈ 0,13 µm')}`]) }),
      ] },
    { id: '16', groupe: 'appli', titre: 'Bulle de savon', desc: 'Épaisseur minimale du film pour une couleur (question complexe)',
      contexte: `<p><b>Document 1.</b> En observant une bulle de savon, on voit apparaître des irisations dont les couleurs changent suivant l'angle d'observation (iridescence). Une bulle de savon est constituée d'un mince film d'eau savonneuse emprisonnant de l'air. Quand la lumière traverse ce film, il se produit des interférences entre la lumière réfléchie sur la face supérieure du film et celle réfléchie sur la face inférieure. Pour un angle d'incidence très faible, la différence de marche entre les ondes qui interfèrent s'écrit${NB}: δ = 2n·e + ${fr('λ', '2')}, où e est l'épaisseur du film et n l'indice de l'eau savonneuse.</p>${figBulle()}
        <p><b>Document 2.</b> Indice de l'eau savonneuse${NB}: n = 1,35${NB}; λ<sub>rouge</sub> = 633 nm${NB}; λ<sub>bleu</sub> = 488 nm.</p>`,
      parties: [
        choix('1. Pour des interférences constructives avec la plus petite épaisseur, on écrit :', [['ok', '2ne + λ / 2 = λ'], ['b', '2ne + λ / 2 = 0'], ['c', '2ne + λ / 2 = λ / 2']], 'ok',
          demo(['> constructives : δ = kλ ; avec e > 0, la plus petite valeur est k = 1 :', '2ne + ' + fr('λ', '2') + ' = λ', '⟺ 2ne = ' + fr('λ', '2'), `⟺ ${c_('e = ' + fr('λ', '4n'))}`]), { indices: { b: 'L\'épaisseur e serait négative : impossible.', c: 'Cela donnerait e = 0 : il n\'y aurait pas de film.' } }),
        complexe({ q: '2.a. Calcule l\'épaisseur minimale du film pour que la bulle paraisse rouge (en nm).', label: 'e =', valeur: E16.er * 1e9, unite: 'nm', rel: .03,
          diag: v => (proche(v, E16.er * 2e9, .03) ? 'e = λ / (4n) : le facteur est 4n.' : proche(v, 633 / 4, .03) ? 'N\'oublie pas l\'indice n = 1,35.' : 'Utilise e = λ / (4n) avec λ<sub>rouge</sub>.'),
          reflexe: 'la couleur vue est celle dont les interférences sont constructives : e = λ / (4n) avec la longueur d\'onde de cette couleur.',
          etapes: [
            choix('Quelle longueur d\'onde utiliser ?', [['r', 'λ<sub>rouge</sub> = 633 nm'], ['b', 'λ<sub>bleu</sub> = 488 nm']], 'r', '<p>Pour que la bulle paraisse rouge, le rouge doit être renforcé : λ = 633 nm.</p>', { indices: { b: 'La bulle paraît rouge si c\'est le rouge qui est renforcé.' } }),
            nombre('Calcule e = λ / (4n), en nm.', 'e =', E16.er * 1e9, 'nm', demo(['e = ' + fr('633', '4 × 1,35'), `≈ ${c_('117 nm')}`]), { rel: .03 }),
          ],
          correction: demo(['e = ' + fr('λ<sub>rouge</sub>', '4n'), '= ' + fr('633', '4 × 1,35'), `≈ ${c_('117 nm')}`]) }),
        nombre('2.b. Même question pour que la bulle paraisse bleue (en nm).', 'e =', E16.eb * 1e9, 'nm', demo(['e = ' + fr('λ<sub>bleu</sub>', '4n'), '= ' + fr('488', '4 × 1,35'), `≈ ${c_('90,4 nm')}`]), { rel: .03 }),
        choix('3. De quelle grandeur dépendent les couleurs irisées d\'une bulle éclairée en lumière blanche ?', [['e', 'de l\'épaisseur du film (et de l\'angle d\'observation)'], ['n', 'de la couleur du savon'], ['air', 'de l\'air dans la bulle']], 'e',
          '<p>e = λ / (4n) : pour chaque épaisseur, une couleur différente est renforcée. Le film n\'a pas partout la même épaisseur : les couleurs varient.</p>', { indices: { n: 'Le savon est transparent : les couleurs viennent des interférences.', air: 'L\'air est incolore ; c\'est le film qui compte.' } }),
      ] },
  ];

  Object.assign(DI, { EXERCICES, GROUPES_EX, VALEURS_EX: { E3, E5, E6, E9, E10, E11, E12, E13, E14, E15, E16 } });
})();
