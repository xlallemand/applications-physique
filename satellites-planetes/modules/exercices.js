/* ============================================================
   Exercices du module 3 (application « Mouvement des satellites et des
   planètes ») : les exercices 1 à 10 de la feuille, même ordre, même
   numérotation, puis le sujet de bac 2013 du cours (A) et deux contextes
   de bac (B : masse de Mars par deux méthodes ; C : transit d'une exoplanète),
   enfin la démonstration complète à remettre dans l'ordre (D).

   Chaque exercice : { id, groupe, titre, desc, contexte (HTML), parties: [p] } ;
   chaque partie suit le format de SPL.PARTIES (modules/sp.js) avec p.q (question)
   et p.correction (correction détaillée, toujours disponible). Les questions
   « montrer », « exprimer », « représenter » deviennent des choix entre plusieurs
   expressions ou figures ; les calculs longs (ex. 9 d., B 4., C 3.) sont des
   questions complexes : un champ, et « Je ne sais pas par où commencer » qui
   donne le réflexe puis les étapes.

   Valeurs vérifiées par un script. Écarts avec la feuille et les corrections :
     ex. 2 Q5 : la correction ne donne pas la valeur de v : v ≈ 2,98 × 10⁴ m·s⁻¹ ;
     ex. 10 f : la correction écrit « 90.10⁹ » pour k : k = 9,0 × 10⁹ SI ;
     A (bac 2013) : le sujet parle d'un satellite « GPS » ; les satellites GPS
       tournent à environ 20 200 km d'altitude, celui-ci est géostationnaire :
       on écrit simplement « satellite ».
   ============================================================ */
(function () {
  'use strict';
  const SPL = window.SPL;
  const { o, fmt, sci, fr, rac, rac3, V, demo, CALC, MS, MS2, newton, figMercure, figTrajectoires, figSolstices, figTransfert, figBohr, figTransit, figForceChoix } = SPL;
  const NB = ' ';
  const c_ = h => `<span class="c">${h}</span>`;
  // grandes parenthèses autour d'une fraction : (a / b)³
  const par = x => `<span class="sp-par">(</span>${x}<span class="sp-par">)</span>`;
  const sans = h => String(h).replace(/<[^>]+>/g, '');
  // fabriques de parties
  const choix = (q, options, bonne, correction, opts) => Object.assign({ type: 'choix', q, options: options.map(x => o(x[0], x[1])), bonne, correction, colonne: options.some(x => sans(x[1]).length > 22) }, opts);
  const nombre = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'nombre', q, label, valeur, unite, correction, signe: false, rel: .02, calc: true, cs: 3 }, opts);
  const scient = (q, label, valeur, unite, correction, opts) => Object.assign({ type: 'sci', q, label, valeur, unite, correction, cs: 3, rel: .02, calc: true }, opts);
  const proche = (a, b, r) => Math.abs(a - b) <= r * Math.abs(b);

  /* Question complexe : un champ, « Valider », et « Je ne sais pas par où commencer »
     qui affiche le réflexe puis les étapes (p.reflexe, p.etapes) ; 1 point au mieux après les étapes
     (repris de diffraction-interferences/modules/exercices.js) ; p.sci : saisie a × 10ⁿ */
  function complexe(p) {
    return Object.assign({ type: 'perso', monter(zone, api) {
      const d = document.createElement('div');
      d.className = 'sp-complexe';
      d.innerHTML = `<div class="ph-valeur"><span class="ph-lab">${p.label}</span><span data-ch></span><span class="ph-unite">${p.unite}</span>${CALC}</div>
        <div class="er-actions"><button type="button" class="btn-primary" data-v>Valider</button><button type="button" class="btn-secondary" data-e>Je ne sais pas par où commencer</button></div>
        <div class="sp-complexe-etapes" hidden></div>`;
      zone.appendChild(d);
      // saisie : un champ, ou deux (nombre et exposant) pour l'écriture scientifique
      const box = d.querySelector('[data-ch]');
      let chs;
      if (p.sci) {
        const a = SPL.champ({ petit: true, signe: false, aria: 'Nombre devant la puissance de 10' }), n = SPL.champ({ petit: true, aria: 'Exposant de la puissance de 10' });
        n.el.classList.add('ph-exposant');
        const s = document.createElement('span');
        s.className = 'ph-sci';
        s.appendChild(a.el); s.insertAdjacentHTML('beforeend', '<span class="ph-x10">× 10</span>'); s.appendChild(n.el);
        box.appendChild(s);
        chs = [a, n];
      } else {
        const c = SPL.champ({ signe: false });
        box.appendChild(c.el);
        chs = [c];
      }
      const bV = d.querySelector('[data-v]'), bE = d.querySelector('[data-e]'), et = d.querySelector('.sp-complexe-etapes');
      const finir = () => { chs.forEach(c => c.desactiver(true)); bV.disabled = true; bE.disabled = true; };
      const lireValeur = () => {
        if (!p.sci) return SPL.lire(chs[0].input.value);
        const a = SPL.lire(chs[0].input.value), n = SPL.lire(chs[1].input.value);
        return isNaN(a) || isNaN(n) || !Number.isInteger(n) ? NaN : a * Math.pow(10, n);
      };
      const valider = () => {
        if (api.fini()) return;
        const v = lireValeur();
        if (isNaN(v)) { api.message(p.sci ? 'Écris le nombre devant la puissance de 10 et l\'exposant (entier).' : 'Écris un nombre (avec une virgule si besoin).'); return; }
        if (proche(v, p.valeur, p.rel)) { finir(); et.hidden = true; api.reussi(); return; }
        api.erreur((p.diag && p.diag(v)) || 'Vérifie ton raisonnement, ou demande les étapes.');
      };
      bV.onclick = valider;
      chs.forEach(c => {
        c.input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
        c.input.addEventListener('input', () => api.effacer());
      });
      bE.onclick = () => {
        if (api.fini() || !et.hidden) return;
        api.compterErreur();
        et.hidden = false; bE.disabled = true;
        et.innerHTML = `<p class="ph-msg"><b>Le réflexe${NB}:</b> ${p.reflexe}</p><div></div>`;
        SPL.question(et.lastElementChild, { parties: p.etapes.map(x => Object.assign({}, x)) }, { fin() { finir(); api.reussi(); } }, 'exercice');
        setTimeout(() => et.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
      };
      return { montrer() {
        if (p.sci) {
          let e = Math.floor(Math.log10(p.valeur) + 1e-12), m = +(p.valeur / Math.pow(10, e)).toFixed(2);
          if (m >= 10) { m /= 10; e++; }
          chs[0].input.value = fmt(m, 2); chs[1].input.value = String(e).replace('-', '−');
        } else chs[0].input.value = p.affiche || fmt(p.valeur);
        finir(); et.hidden = true;
      } };
    } }, p);
  }

  /* Partie « remets la démonstration dans l'ordre » (reprise de lois-newton/modules/ln.js, avec des étapes intruses)
     o = { q, etapes: [{ t (HTML), ind (indice si elle est mal placée) }] données dans l'ordre, intrus: [{ t, ind }], solution }
     On touche les étapes dans l'ordre : elles se numérotent ; on retouche une étape pour enlever son numéro. */
  function partieOrdre(o_) {
    return { type: 'perso', q: o_.q, correction: o_.solution, monter(zone, api) {
      const intrus = o_.intrus || [], vues = SPL.melanger(o_.etapes.concat(intrus)), d = document.createElement('div');
      let ordre = [];                                   // étapes choisies, dans l'ordre
      d.innerHTML = `<div class="sp-ordre" role="group" aria-label="Étapes de la démonstration">${vues.map((e, i) => `<button type="button" class="sp-ordre-e" data-i="${i}"><span class="sp-ordre-n"></span><span>${e.t}</span></button>`).join('')}</div>
        <div class="er-actions"><button type="button" class="btn-primary" data-v>Valider</button><button type="button" class="btn-secondary" data-z>Tout effacer</button></div>`;
      zone.appendChild(d);
      const boutons = Array.from(d.querySelectorAll('.sp-ordre-e')), bV = d.querySelector('[data-v]'), bZ = d.querySelector('[data-z]');
      const maj = () => boutons.forEach((b, i) => {
        const k = ordre.indexOf(vues[i]);
        b.querySelector('.sp-ordre-n').textContent = k >= 0 ? k + 1 : '';
        b.classList.toggle('pris', k >= 0);
        b.setAttribute('aria-pressed', k >= 0 ? 'true' : 'false');
      });
      // fin : les intruses sont barrées, les boutons ne servent plus
      const fermer = () => { boutons.concat(bV, bZ).forEach(b => { b.disabled = true; }); boutons.forEach((b, i) => b.classList.toggle('intrus', intrus.includes(vues[i]))); };
      boutons.forEach((b, i) => { b.onclick = () => {
        if (api.fini()) return;
        const k = ordre.indexOf(vues[i]);
        if (k >= 0) ordre.splice(k, 1); else ordre.push(vues[i]);
        api.effacer(); maj();
      }; });
      bZ.onclick = () => { ordre = []; api.effacer(); maj(); };
      bV.onclick = () => {
        if (api.fini()) return;
        const n = o_.etapes.length, faux = ordre.find(e => intrus.includes(e));
        if (ordre.length < n) { api.message(`La démonstration a ${n} étapes : il en manque ${n - ordre.length}.`); return; }
        if (faux) { api.erreur(`L'étape n° ${ordre.indexOf(faux) + 1} est une intruse. ${faux.ind}`); return; }
        const k = ordre.findIndex((e, i) => e !== o_.etapes[i]);
        if (k < 0) { fermer(); api.reussi(); return; }
        api.erreur(`L'étape que tu as mise en n° ${k + 1} n'est pas à sa place. ${ordre[k].ind}`);
      };
      maj();
      return { montrer() { ordre = o_.etapes.slice(); maj(); fermer(); } };
    } };
  }

  const GROUPES_EX = [
    { id: 'feuille', titre: 'Exercices de la feuille' },
    { id: 'bac', titre: 'Sujets et contextes de bac' },
    { id: 'demo', titre: 'La démonstration du chapitre' },
  ];

  /* ---------- valeurs (vérifiées par un script) ---------- */
  const G = SPL.G, PI2 = 4 * Math.PI * Math.PI;
  const E2 = { d: 149.6e9, M: 1.99e30 }; E2.v = Math.sqrt(G * E2.M / E2.d); E2.T = 2 * Math.PI * E2.d / E2.v; E2.j = E2.T / 86400;
  const E3 = { r: 3.84e8, v: 1.02e3 }; E3.T = 2 * Math.PI * E3.r / E3.v; E3.j = E3.T / 86400;
  const E5 = { r: 23460e3, T: 30 + 18 / 60, r2: 9380e3 }; E5.T2 = E5.T * Math.pow(E5.r2 / E5.r, 1.5); E5.M = PI2 * Math.pow(E5.r, 3) / (G * Math.pow(E5.T * 3600, 2));
  const E6 = { TL: 27.32 }; E6.j = E6.TL / Math.pow(60, 1.5); E6.h = E6.j * 24;
  const E9 = { h: 200e3, hg: 36000e3, R: 6.38e6, Tg: 24 }; E9.a = (E9.hg + E9.h + 2 * E9.R) / 2; E9.ag = E9.R + E9.hg;
  E9.Tt = E9.Tg * Math.pow(E9.a / E9.ag, 1.5); E9.dt = E9.Tt / 2;
  const E10 = { k: 9.0e9, e: 1.602e-19 }; E10.r1 = E10.k * E10.e * E10.e / (2 * 13.6 * E10.e);
  const EA = { h: 35800e3, R: 6370e3, M: 5.972e24 }; EA.r = EA.R + EA.h; EA.v = Math.sqrt(G * EA.M / EA.r); EA.T = 2 * Math.PI * EA.r / EA.v; EA.Th = EA.T / 3600;
  const EB = { r: 9376e3, T: 7.654, L: 1.00, Tp: 3.26, R: 3390e3 }; EB.M1 = PI2 * Math.pow(EB.r, 3) / (G * Math.pow(EB.T * 3600, 2));
  EB.g = PI2 * EB.L / (EB.Tp * EB.Tp); EB.M2 = EB.g * EB.R * EB.R / G; EB.ecart = Math.abs(EB.M1 - EB.M2) / EB.M1;
  const EC = { M: 1.79e30, t: [1.2, 4.7, 8.2] }; EC.T = (EC.t[2] - EC.t[0]) / 2; EC.Ts = EC.T * 86400; EC.a = Math.cbrt(G * EC.M * EC.Ts * EC.Ts / PI2); EC.rapport = 1.496e11 / EC.a;

  // écritures qui reviennent
  const uN = V('u', 'n'), uT = V('u', 't');
  const P = (h, u) => `${h}${NB}${u}`;

  const EXERCICES = [
    /* ---------- Exercice 1 : QCM ---------- */
    { id: '1', groupe: 'feuille', titre: 'Indiquer la réponse exacte', desc: 'Huit questions à choix : Frenet, vitesse, géostationnaire, lois de Kepler',
      contexte: '<p>Pour chaque question, indique la réponse exacte.</p>',
      parties: [
        choix(`1. Dans le repère de Frenet, les coordonnées du vecteur vitesse ${V('v')} d'un point en mouvement circulaire sont :`,
          [['a', `a. v<sub>x</sub> ; v<sub>y</sub>`], ['b', `b. v<sub>t</sub> = v ; v<sub>n</sub> = 0`], ['c', `c. v<sub>t</sub> = 0 ; v<sub>n</sub> = v`]], 'b',
          `<p>${V('v')} est toujours tangent à la trajectoire, donc porté par ${uT}${NB}: v<sub>t</sub> = v et v<sub>n</sub> = 0. Réponse <b>b</b>.</p>`, { melanger: false, colonne: true, indices: { a: 'v<sub>x</sub> et v<sub>y</sub> sont les coordonnées dans un repère fixe (x ; y), pas dans le repère de Frenet.', c: `Le vecteur vitesse est tangent à la trajectoire : sa seule coordonnée non nulle est sur ${uT}.` } }),
        choix(`2. Dans le repère de Frenet, si un point M est en mouvement circulaire selon un cercle de rayon R, les coordonnées de son vecteur accélération ${V('a')} sont :`,
          [['a', 'a. a<sub>x</sub> ; a<sub>y</sub> ; a<sub>z</sub>'], ['b', `b. a<sub>t</sub> = ${fr('dv<sub>t</sub>', 'dt')} ; a<sub>n</sub> = ${fr('dv<sub>n</sub>', 'dt')}`], ['c', `c. a<sub>t</sub> = ${fr('dv', 'dt')} ; a<sub>n</sub> = ${fr('v<sup>2</sup>', 'R')}`]], 'c',
          `<p>Réponse <b>c</b>${NB}: ${V('a')} = ${fr('dv', 'dt')} ${uT} + ${fr('v<sup>2</sup>', 'R')} ${uN}.</p>`, { melanger: false, colonne: true, indices: { a: 'a<sub>x</sub>, a<sub>y</sub> et a<sub>z</sub> sont les coordonnées dans un repère fixe, pas dans le repère de Frenet.', b: 'v<sub>n</sub> est toujours nulle : sa dérivée donnerait a<sub>n</sub> = 0. Or l\'accélération normale fait tourner le vecteur vitesse.' } }),
        choix(`3. La valeur v de la vitesse du centre de masse d'un satellite de masse m en orbite circulaire de rayon R autour d'un astre de masse M est égale à (la seconde loi de Newton donne, selon ${uN} : ${fr('v<sup>2</sup>', 'R')} = ${fr('G M', 'R<sup>2</sup>')}) :`,
          [['a', `a. v = ${rac(fr('G m M', 'R'))}`], ['b', `b. v = ${rac(fr('G M', 'R'))}`], ['c', `c. v = ${rac(fr('G m', 'R'))}`]], 'b',
          `<p>Réponse <b>b</b>${NB}:</p>${demo([`${fr('v<sup>2</sup>', 'R')} = ${fr('G M', 'R<sup>2</sup>')}`, `⟺ v<sup>2</sup> = ${fr('G M', 'R')}`, `⟺ v = ${rac(fr('G M', 'R'))}`])}<p>La masse m du satellite n'intervient pas dans sa vitesse.</p>`, { melanger: false, colonne: true, indices: { a: 'La masse m du satellite se simplifie : elle n\'apparaît pas dans la relation donnée.', c: 'C\'est la masse M de l\'astre attracteur qui compte, pas celle du satellite.' } }),
        choix('4. Un satellite géostationnaire :',
          [['a', 'a. est immobile dans le référentiel terrestre.'], ['b', 'b. est immobile dans le référentiel géocentrique.'], ['c', 'c. peut être situé à la verticale de Paris.']], 'a',
          '<p>Réponse <b>a</b> : il reste à la verticale d\'un même point de la surface de la Terre. Il tourne dans le plan de l\'équateur : il ne peut pas être à la verticale de Paris, qui n\'est pas sur l\'équateur.</p>', { melanger: false, colonne: true, indices: { b: 'Dans le référentiel géocentrique, il tourne autour de la Terre en 24 h.', c: 'Son orbite est dans le plan de l\'équateur : il ne peut être qu\'à la verticale d\'un point de l\'équateur. Paris n\'y est pas.' } }),
        choix('5. La valeur a de l\'accélération du centre de masse d\'un satellite de masse m en orbite circulaire de rayon R autour d\'un astre de masse M est égale à :',
          [['a', `a. ${fr('dv', 'dt')}`], ['b', `b. ${fr('M', 'R<sup>2</sup>')}`], ['c', `c. ${fr('v<sup>2</sup>', 'R')}`]], 'c',
          `<p>Réponse <b>c</b>${NB}: le mouvement est uniforme, ${fr('dv', 'dt')} = 0 et a = a<sub>n</sub> = ${fr('v<sup>2</sup>', 'R')} (c'est aussi ${fr('G M', 'R<sup>2</sup>')}, pas ${fr('M', 'R<sup>2</sup>')}).</p>`, { melanger: false, indices: { a: 'C\'est l\'accélération tangentielle : elle est nulle, car le mouvement est uniforme.', b: 'Il manque la constante G : l\'accélération vaut aussi G M / R<sup>2</sup>.' } }),
        choix('6. Mercure décrit une orbite elliptique autour du Soleil. Les valeurs de sa vitesse v<sub>A</sub> en A et v<sub>B</sub> en B vérifient :',
          [['a', 'a. v<sub>A</sub> < v<sub>B</sub>'], ['b', 'b. v<sub>A</sub> = v<sub>B</sub>'], ['c', 'c. v<sub>A</sub> > v<sub>B</sub>']], 'a',
          '<p>Réponse <b>a</b> : d\'après la loi des aires, plus la planète est proche du Soleil, plus sa vitesse est grande. B est plus proche du Soleil que A : v<sub>A</sub> < v<sub>B</sub>.</p>',
          { melanger: false, figure: z => { z.innerHTML = figMercure(); }, indices: { b: 'La distance au Soleil change : d\'après la loi des aires, la vitesse change aussi.', c: 'C\'est l\'inverse : plus la planète est proche du Soleil, plus elle va vite. B est le point le plus proche.' } }),
        choix('7. La période de révolution T d\'un système en orbite circulaire de rayon R autour d\'un astre attracteur vérifie la relation, avec k une constante :',
          [['a', `a. ${fr('T<sup>2</sup>', 'R<sup>3</sup>')} = k`], ['b', `b. ${fr('R<sup>2</sup>', 'T<sup>3</sup>')} = k`], ['c', `c. ${fr('T', 'R')} = k`]], 'a',
          `<p>Réponse <b>a</b>${NB}: troisième loi de Kepler, ${fr('T<sup>2</sup>', 'R<sup>3</sup>')} = k.</p>`, { melanger: false, indices: { b: 'Les exposants sont inversés : le carré porte sur la période, le cube sur le rayon.', c: 'T et R ne sont pas proportionnels : la loi relie le carré de T au cube de R.' } }),
        choix('8. Dans la relation précédente, la valeur de k :',
          [['a', 'a. est une constante universelle.'], ['b', 'b. dépend de la masse du système en orbite.'], ['c', 'c. dépend uniquement de la masse de l\'astre attracteur.']], 'c',
          `<p>Réponse <b>c</b>${NB}: k = ${fr('4π<sup>2</sup>', 'G M')}, où M est la masse de l'astre attracteur.</p>`, { melanger: false, colonne: true, indices: { a: 'k = 4π<sup>2</sup> / (G M) dépend de l\'astre attracteur : elle n\'est pas la même autour du Soleil et autour de la Terre.', b: 'La masse du système en orbite se simplifie dans la démonstration : k n\'en dépend pas.' } }),
      ] },

    /* ---------- Exercice 2 : la Terre autour du Soleil ---------- */
    { id: '2', groupe: 'feuille', titre: 'Mouvement de la Terre autour du Soleil', desc: 'Référentiel, force, accélération, mouvement uniforme, vitesse et période',
      contexte: `<p>On souhaite étudier le mouvement de la Terre autour du Soleil dans le cadre de l'approximation des trajectoires circulaires.</p>
        <p class="ph-donnees"><b>Données</b>${NB}: distance entre les centres de la Terre et du Soleil d<sub>ST</sub> = 149,6 × 10<sup>9</sup> m ; masse du Soleil M<sub>S</sub> = 1,99 × 10<sup>30</sup> kg ; G = 6,67 × 10<sup>−11</sup> ${SPL.GU}.</p>`,
      parties: [
        choix('1. Dans quel référentiel doit-on se placer afin d\'étudier ce mouvement ?', [['helio', 'le référentiel héliocentrique'], ['geo', 'le référentiel géocentrique'], ['terr', 'le référentiel terrestre']], 'helio',
          '<p>On étudie le mouvement autour du Soleil : on se place dans le <b>référentiel héliocentrique</b> (centre du Soleil et trois étoiles lointaines), supposé galiléen.</p>', {
            indices: { geo: 'Le référentiel géocentrique est lié au centre de la Terre : la Terre y est immobile. Il sert pour la Lune et les satellites.', terr: 'Le référentiel terrestre est lié au sol. On étudie ici la Terre autour du Soleil : il faut un référentiel lié au Soleil.' } }),
        choix(`2.a. Laquelle de ces figures représente la force ${V('F', 'S/T')} exercée par le Soleil (S) sur la Terre (T) ?`,
          [['vers', figForceChoix('vers')], ['oppose', figForceChoix('oppose')], ['tangent', figForceChoix('tangent')]], 'vers',
          '<p>La force de gravitation est <b>attractive</b> : appliquée au centre de la Terre, elle est dirigée vers le centre du Soleil.</p>', { colonne: false, indices: { oppose: 'La gravitation est attractive : le Soleil attire la Terre vers lui.', tangent: 'La force est portée par la droite Terre-Soleil. C\'est la vitesse qui est tangente à la trajectoire.' } }),
        choix(`2.b. Avec ${uN} le vecteur unitaire du repère de Frenet, dirigé de la Terre vers le Soleil, l'expression vectorielle de la force est :`,
          [['ok', `${V('F', 'S/T')} = G ${fr('M<sub>T</sub> M<sub>S</sub>', 'd<sub>ST</sub><sup>2</sup>')} ${uN}`], ['moins', `${V('F', 'S/T')} = −G ${fr('M<sub>T</sub> M<sub>S</sub>', 'd<sub>ST</sub><sup>2</sup>')} ${uN}`], ['d', `${V('F', 'S/T')} = G ${fr('M<sub>T</sub> M<sub>S</sub>', 'd<sub>ST</sub>')} ${uN}`]], 'ok',
          `<p>${V('F', 'S/T')} = G ${fr('M<sub>T</sub> M<sub>S</sub>', 'd<sub>ST</sub><sup>2</sup>')} ${uN}${NB}: même sens que ${uN} (vers le Soleil), et la distance est au carré.</p>`, { colonne: false, indices: { moins: `${uN} est déjà dirigé vers le Soleil, comme la force : pas de signe moins.`, d: 'La distance est au carré dans la loi de gravitation.' } }),
        choix(`3. En appliquant la deuxième loi de Newton, l'accélération ${V('a', 'T')} de la Terre est :`,
          [['ok', `${V('a', 'T')} = G ${fr('M<sub>S</sub>', 'd<sub>ST</sub><sup>2</sup>')} ${uN}`], ['mt', `${V('a', 'T')} = G ${fr('M<sub>T</sub>', 'd<sub>ST</sub><sup>2</sup>')} ${uN}`], ['les2', `${V('a', 'T')} = G ${fr('M<sub>T</sub> M<sub>S</sub>', 'd<sub>ST</sub><sup>2</sup>')} ${uN}`]], 'ok',
          demo(['> ' + newton('la Terre', 'héliocentrique'), `M<sub>T</sub> ${V('a', 'T')} = ${V('F', 'S/T')}`, `⟺ M<sub>T</sub> ${V('a', 'T')} = G ${fr('M<sub>T</sub> M<sub>S</sub>', 'd<sub>ST</sub><sup>2</sup>')} ${uN}`, `⟺ ${c_(`${V('a', 'T')} = G ${fr('M<sub>S</sub>', 'd<sub>ST</sub><sup>2</sup>')} ${uN}`)}`]), { colonne: false, indices: { mt: 'La masse de la Terre se simplifie : il reste celle du Soleil, l\'astre attracteur.', les2: 'C\'est la force. On divise par la masse M<sub>T</sub> de la Terre pour obtenir l\'accélération.' } }),
        choix('4. Pourquoi le mouvement de la Terre est-il uniforme ?', [['ok', `${V('a', 'T')} n'a pas de composante sur ${uT} : ${fr('dv', 'dt')} = 0, donc v est constante`], ['nul', `${V('a', 'T')} est nulle`], ['cercle', 'parce que la trajectoire est un cercle']], 'ok',
          demo(['> Pour un mouvement circulaire :', `${V('a', 'T')} = ${fr('dv', 'dt')} ${uT} + ${fr('v<sup>2</sup>', 'd<sub>ST</sub>')} ${uN}`, '> On identifie avec la question 3 :', `${fr('dv', 'dt')} = 0`, '> donc v est constante : le mouvement est uniforme.', `${fr('v<sup>2</sup>', 'd<sub>ST</sub>')} = ${fr('G M<sub>S</sub>', 'd<sub>ST</sub><sup>2</sup>')}`]), {
            indices: { nul: `La Terre tourne : la direction de sa vitesse change, son accélération n'est pas nulle. Elle est portée par ${uN}.`, cercle: 'Un mouvement circulaire peut être accéléré ou ralenti. Il faut regarder l\'accélération tangentielle dv/dt.' } }),
        choix('5.a. L\'expression littérale de la vitesse de la Terre est :', [['ok', `v = ${rac(fr('G M<sub>S</sub>', 'd<sub>ST</sub>'))}`], ['mt', `v = ${rac(fr('G M<sub>T</sub>', 'd<sub>ST</sub>'))}`], ['d2', `v = ${rac(fr('G M<sub>S</sub>', 'd<sub>ST</sub><sup>2</sup>'))}`]], 'ok',
          demo([`${fr('v<sup>2</sup>', 'd<sub>ST</sub>')} = ${fr('G M<sub>S</sub>', 'd<sub>ST</sub><sup>2</sup>')}`, `⟺ v<sup>2</sup> = ${fr('G M<sub>S</sub>', 'd<sub>ST</sub>')}`, `⟺ ${c_(`v = ${rac(fr('G M<sub>S</sub>', 'd<sub>ST</sub>'))}`)}`]), { colonne: false, indices: { mt: 'C\'est la masse de l\'astre attracteur, le Soleil, qui intervient.', d2: 'On part de v<sup>2</sup> / d<sub>ST</sub> = G M<sub>S</sub> / d<sub>ST</sub><sup>2</sup> : en multipliant par d<sub>ST</sub>, il reste d<sub>ST</sub> au dénominateur, sans carré.' } }),
        scient('5.b. Calcule sa valeur.', 'v =', E2.v, MS,
          demo([`v = ${rac(fr('6,67 × 10<sup>−11</sup> × 1,99 × 10<sup>30</sup>', '149,6 × 10<sup>9</sup>'))}`, `≈ ${c_(P(sci(E2.v, 3), MS))}`]),
          { diag: x => (proche(x, E2.v * E2.v, .05) ? 'N\'oublie pas la racine carrée.' : proche(x, E2.v * Math.sqrt(1000), .05) || proche(x, E2.v / Math.sqrt(1000), .05) ? 'La distance doit être en mètres.' : 'v = √(G M<sub>S</sub> / d<sub>ST</sub>), avec d<sub>ST</sub> en m.') }),
        scient('6.a. Calcule la période de révolution T<sub>T</sub> de la Terre autour du Soleil, en seconde.', 'T<sub>T</sub> =', E2.T, 's',
          demo([`v = ${fr('distance parcourue en un tour', 'durée d\'un tour')} = ${fr('2π d<sub>ST</sub>', 'T<sub>T</sub>')}`, `⟺ T<sub>T</sub> = ${fr('2π d<sub>ST</sub>', 'v')}`, `⟺ T<sub>T</sub> = 2π ${rac(fr('d<sub>ST</sub><sup>3</sup>', 'G M<sub>S</sub>'))}`, `= ${fr('2π × 149,6 × 10<sup>9</sup>', sci(E2.v, 3))}`, `≈ ${c_(P(sci(E2.T, 3), 's'))}`]),
          { diag: x => (proche(x, E2.v / (2 * Math.PI * E2.d), .05) ? 'T = 2π d / v : la vitesse est au dénominateur.' : 'T = 2π d<sub>ST</sub> / v.') }),
        nombre('6.b. Convertis cette période en jours.', 'T<sub>T</sub> =', E2.j, 'jours',
          demo([`T<sub>T</sub> = ${fr(sci(E2.T, 3), '24 × 3 600')}`, `≈ ${c_(P(fmt(E2.j, 1), 'jours'))}`, '> Garde la valeur non arrondie de T dans la calculatrice.']),
          { rel: .004, affiche: fmt(E2.j, 1), diag: x => (proche(x, E2.T / 3600, .02) ? 'Ça, ce sont des heures : divise encore par 24.' : 'Un jour dure 24 × 3 600 = 86 400 s.') }),
      ] },

    /* ---------- Exercice 3 : la Lune ---------- */
    { id: '3', groupe: 'feuille', titre: 'Période de révolution de la Lune', desc: 'T = 2πr / v, la Lune montre toujours la même face',
      contexte: `<p>La Lune est l'unique satellite naturel de la Terre. Son orbite peut être considérée comme circulaire et sa vitesse de rotation autour de la Terre comme constante.</p>
        <p class="ph-donnees"><b>Données</b>${NB}: rayon de l'orbite lunaire r<sub>L</sub> = 3,84 × 10<sup>5</sup> km ; vitesse de la Lune autour de la Terre v<sub>L</sub> = 1,02 × 10<sup>3</sup> ${MS}.</p>`,
      parties: [
        scient('1.a. Calcule la période de révolution T<sub>L</sub> de la Lune autour de la Terre, en seconde.', 'T<sub>L</sub> =', E3.T, 's',
          demo([`v<sub>L</sub> = ${fr('distance parcourue en un tour', 'durée d\'un tour')} = ${fr('2π r<sub>L</sub>', 'T<sub>L</sub>')}`, `⟺ T<sub>L</sub> = ${fr('2π r<sub>L</sub>', 'v<sub>L</sub>')}`, `= ${fr('2π × 3,84 × 10<sup>8</sup>', '1,02 × 10<sup>3</sup>')}`, `≈ ${c_(P(sci(E3.T, 3), 's'))}`]),
          { diag: x => (proche(x, E3.T / 1000, .05) ? 'r<sub>L</sub> doit être en mètres : 3,84 × 10<sup>5</sup> km = 3,84 × 10<sup>8</sup> m.' : 'T<sub>L</sub> = 2π r<sub>L</sub> / v<sub>L</sub>, en unités SI.') }),
        nombre('1.b. Convertis T<sub>L</sub> en jours.', 'T<sub>L</sub> =', E3.j, 'jours',
          demo([`T<sub>L</sub> = ${fr(sci(E3.T, 3), '24 × 3 600')}`, `≈ ${c_(P(fmt(E3.j, 1), 'jours'))}`]), { rel: .01, affiche: fmt(E3.j, 1) }),
        choix('2.a. La période de rotation de la Lune sur elle-même est égale à 27,3 jours. Compare-la à T<sub>L</sub>.', [['egal', 'Les deux périodes sont égales.'], ['plus', 'La rotation sur elle-même est beaucoup plus rapide.'], ['moins', 'La rotation sur elle-même est beaucoup plus lente.']], 'egal',
          '<p>La période de rotation de la Lune sur elle-même (27,3 jours) est la même que sa période de révolution autour de la Terre (≈ 27,4 jours).</p>', {
            indices: { plus: 'Une rotation plus rapide aurait une période plus courte. Compare 27,3 jours à la valeur de T<sub>L</sub> que tu as calculée.', moins: 'Une rotation plus lente aurait une période plus longue. Compare 27,3 jours à la valeur de T<sub>L</sub> que tu as calculée.' } }),
        choix('2.b. Quelle est la conséquence de ce résultat ?', [['face', 'La Lune présente toujours la même face à la Terre.'], ['pas', 'La Lune ne tourne pas sur elle-même.'], ['toutes', 'On voit toutes les faces de la Lune en un mois.']], 'face',
          '<p>La Lune présente <b>toujours la même face</b> à la Terre ; l\'autre face, qu\'on ne voit jamais depuis la Terre, est appelée « face cachée de la Lune ».</p>', {
            indices: { pas: 'Elle tourne sur elle-même, en 27,3 jours : exactement un tour pendant qu\'elle fait le tour de la Terre.', toutes: 'Pendant qu\'elle fait un tour de la Terre, la Lune fait un tour sur elle-même : le même côté reste tourné vers nous.' } }),
      ] },

    /* ---------- Exercice 4 : trajectoires ---------- */
    { id: '4', groupe: 'feuille', titre: 'Trajectoires de satellites', desc: 'Orbite centrée sur la Terre, orbite géostationnaire',
      contexte: `<p>Voici trois trajectoires de satellites autour de la Terre.</p>${figTrajectoires()}`,
      parties: [
        { type: 'grille', q: 'a. Lesquelles de ces trajectoires sont compatibles avec les lois de la mécanique ?',
          options: [o('oui', 'compatible'), o('non', 'impossible')],
          lignes: [{ id: 't1', label: 'Trajectoire 1', bonne: 'oui' }, { id: 't2', label: 'Trajectoire 2', bonne: 'non', indice: 'La force de gravitation est dirigée vers le centre de la Terre : l\'orbite est centrée sur ce centre.' }, { id: 't3', label: 'Trajectoire 3', bonne: 'oui', indice: 'Une orbite peut être inclinée sur l\'équateur, du moment qu\'elle est centrée sur le centre de la Terre.' }],
          correction: '<p>La force de gravitation, seule force, est dirigée vers le centre de la Terre : l\'orbite circulaire est centrée sur le centre de la Terre. La trajectoire <b>2</b> n\'est pas centrée sur ce centre : elle est impossible. Les trajectoires 1 et 3 sont possibles.</p>' },
        choix('b. Laquelle peut être celle d\'un satellite géostationnaire ?', [['1', 'la trajectoire 1'], ['2', 'la trajectoire 2'], ['3', 'la trajectoire 3']], '1',
          '<p>Un satellite géostationnaire reste fixe par rapport à un point de la surface de la Terre : son orbite est dans le <b>plan de l\'équateur</b>, avec une période de 24 h (rotation de la Terre sur elle-même). C\'est la trajectoire <b>1</b>.</p>', { melanger: false, indices: { 2: 'Cette trajectoire n\'est pas centrée sur le centre de la Terre : elle est impossible.', 3: 'Son plan est incliné sur l\'équateur : le satellite monterait vers le nord puis vers le sud, il ne resterait pas au-dessus du même point.' } }),
      ] },

    /* ---------- Exercice 5 : satellites de Mars ---------- */
    { id: '5', groupe: 'feuille', titre: 'Satellites de Mars', desc: 'Troisième loi de Kepler pour Deimos et Phobos, masse de Mars',
      contexte: '<p>Mars a deux satellites, Deimos et Phobos, dont les orbites sont considérées comme circulaires. Le rayon de l\'orbite de Deimos est r = 23 460 km et sa période de révolution est T = 30 heures et 18 minutes. Phobos a un rayon orbital r′ = 9 380 km et une période de révolution T′.</p>',
      parties: [
        choix('a. La troisième loi de Kepler, dans le cas de Deimos et Phobos, s\'écrit :', [['ok', `${fr('T<sup>2</sup>', 'r<sup>3</sup>')} = ${fr('T′<sup>2</sup>', 'r′<sup>3</sup>')} = k`], ['lin', `${fr('T', 'r')} = ${fr('T′', 'r′')} = k`], ['inv', `${fr('r<sup>2</sup>', 'T<sup>3</sup>')} = ${fr('r′<sup>2</sup>', 'T′<sup>3</sup>')} = k`]], 'ok',
          `<p>Deimos et Phobos tournent autour du même astre (Mars) : ${fr('T<sup>2</sup>', 'r<sup>3</sup>')} = ${fr('T′<sup>2</sup>', 'r′<sup>3</sup>')} = k, la même constante pour les deux.</p>`, { colonne: false, indices: { lin: 'T et r ne sont pas proportionnels : la loi relie le carré de T au cube de r.', inv: 'Les exposants sont inversés : le carré porte sur T, le cube sur r.' } }),
        nombre('b. Déduis-en la période de révolution T′ de Phobos, en heures.', 'T′ =', E5.T2, 'h',
          demo([`${fr('T′<sup>2</sup>', 'r′<sup>3</sup>')} = ${fr('T<sup>2</sup>', 'r<sup>3</sup>')}`, `⟺ T′<sup>2</sup> = T<sup>2</sup> × ${fr('r′<sup>3</sup>', 'r<sup>3</sup>')}`, `⟺ T′ = T × ${rac(`${par(fr('r′', 'r'))}<sup>3</sup>`)}`, '> avec T = 30 h 18 min = 30 + 18 / 60 = 30,3 h :', `T′ = 30,3 × ${rac(`${par(fr('9 380', '23 460'))}<sup>3</sup>`)}`, `≈ ${c_('7,66 h')} (7 h 40 min)`]),
          { rel: .01, affiche: '7,66', diag: x => (proche(x, 30.18 * Math.pow(E5.r2 / E5.r, 1.5), .005) ? '30 h 18 min ne fait pas 30,18 h : 18 min = 18 / 60 h = 0,3 h.' : proche(x, E5.T * Math.pow(E5.r2 / E5.r, 2 / 3), .02) || proche(x, E5.T * E5.r2 / E5.r, .02) ? 'T′² / r′³ = T² / r³ : T′ = T × (r′ / r)<sup>3/2</sup>.' : 'Écris l\'égalité de la troisième loi, puis isole T′.') }),
        choix(`c.1. Pour un satellite en orbite circulaire autour de Mars, T = 2π ${rac(fr('r<sup>3</sup>', 'G M<sub>Mars</sub>'))}. Pourquoi l'étude des satellites de Mars permet-elle de déterminer la masse de Mars${NB}?`, [['ok', `parce que k = ${fr('4π<sup>2</sup>', 'G M<sub>Mars</sub>')} ne dépend que de la masse de Mars`], ['sat', 'parce que k dépend de la masse des satellites'], ['r', 'parce que la masse de Mars est égale à r<sup>3</sup> / T<sup>2</sup>']], 'ok',
          `${demo(['T = 2π ' + rac(fr('r<sup>3</sup>', 'G M<sub>Mars</sub>')), '⟺ ' + fr('T<sup>2</sup>', 'r<sup>3</sup>') + ' = ' + fr('4π<sup>2</sup>', 'G M<sub>Mars</sub>'), '> ce rapport est la constante k de la troisième loi de Kepler :', 'k = ' + fr('4π<sup>2</sup>', 'G M<sub>Mars</sub>')])}<p>La masse de Mars intervient dans la constante k.</p>`, {
            indices: { sat: 'La masse du satellite n\'apparaît pas dans l\'expression de T : k n\'en dépend pas.', r: 'r<sup>3</sup> / T<sup>2</sup> n\'est pas une masse. Élève T au carré pour faire apparaître k = T<sup>2</sup> / r<sup>3</sup>.' } }),
        scient('c.2. Calcule la masse de Mars.', 'M<sub>Mars</sub> =', E5.M, 'kg',
          demo([`T<sup>2</sup> = ${fr('4π<sup>2</sup> r<sup>3</sup>', 'G M<sub>Mars</sub>')}`, `⟺ M<sub>Mars</sub> = ${fr('4π<sup>2</sup> r<sup>3</sup>', 'G T<sup>2</sup>')}`, `= ${fr('4π<sup>2</sup> × (23 460 × 10<sup>3</sup>)<sup>3</sup>', '6,67 × 10<sup>−11</sup> × (30,3 × 3 600)<sup>2</sup>')}`, `≈ ${c_(P(sci(E5.M, 3), 'kg'))}`, '> r en m et T en s.']),
          { diag: x => (proche(x, E5.M * 3600 * 3600, .05) ? 'T doit être en secondes : 30,3 h = 30,3 × 3 600 s.' : proche(x, E5.M / 1e9, .05) ? 'r doit être en mètres.' : 'M = 4π² r³ / (G T²), r en m et T en s.') }),
      ] },

    /* ---------- Exercice 6 : orbite rasante ---------- */
    { id: '6', groupe: 'feuille', titre: 'Satellite en orbite rasante', desc: 'Troisième loi de Kepler entre la Lune et un satellite rasant, loi des aires',
      contexte: '<p>Les observations astronomiques montrent que la période de révolution de la Lune autour de la Terre est T<sub>L</sub> = 27,32 jours. Le rayon de son orbite est égal à 60 fois le rayon terrestre R<sub>T</sub>.</p>',
      parties: [
        choix('a. Quelle relation la troisième loi de Kepler permet-elle d\'écrire entre la période T et le rayon r de l\'orbite circulaire d\'un satellite terrestre ?', [['ok', `${fr('T<sup>2</sup>', 'r<sup>3</sup>')} = k (constante)`], ['tr', `T × r = k (constante)`], ['t3', `${fr('T<sup>3</sup>', 'r<sup>2</sup>')} = k (constante)`]], 'ok',
          `<p>${fr('T<sup>2</sup>', 'r<sup>3</sup>')} = k, la même constante pour tous les satellites de la Terre (la Lune comprise).</p>`, { colonne: false, indices: { tr: 'Le produit T × r n\'est pas constant : si r augmente, T augmente aussi.', t3: 'Les exposants sont inversés : le carré porte sur T, le cube sur r.' } }),
        nombre('b. Déduis-en la période d\'un satellite terrestre en orbite rasante (altitude négligeable devant R<sub>T</sub>), en heures.', 'T =', E6.h, 'h',
          demo([`${fr('T<sup>2</sup>', 'r<sup>3</sup>')} = ${fr('T<sub>L</sub><sup>2</sup>', 'r<sub>L</sub><sup>3</sup>')}`, '> avec r = R<sub>T</sub> (altitude négligeable) et r<sub>L</sub> = 60 R<sub>T</sub> :', `${fr('T<sup>2</sup>', 'R<sub>T</sub><sup>3</sup>')} = ${fr('T<sub>L</sub><sup>2</sup>', '60<sup>3</sup> R<sub>T</sub><sup>3</sup>')}`, `⟺ T = ${fr('T<sub>L</sub>', rac('60<sup>3</sup>'))}`, `= ${fr('27,32', rac('60<sup>3</sup>'))}`, `≈ ${fmt(E6.j, 4)} jour`, `≈ ${fmt(E6.j, 4)} × 24 ≈ ${c_(P(fmt(E6.h, 2), 'h'))}`]),
          { rel: .02, affiche: fmt(E6.h, 2), diag: x => (proche(x, E6.j, .02) ? 'Ce résultat est en jours : convertis en heures.' : proche(x, E6.TL / 60, .02) || proche(x, E6.TL * 24 / 60, .02) ? 'T² / r³ est constant : T = T<sub>L</sub> / √(60³), pas T<sub>L</sub> / 60.' : 'T = T<sub>L</sub> / √(60³), puis conversion en heures.') }),
        choix('c. À l\'aide de la loi des aires, pourquoi le mouvement de ce satellite est-il uniforme ?', [['ok', 'Des aires égales sont balayées pendant des durées égales ; sur un cercle, elles correspondent à des arcs de même longueur : la vitesse est constante.'], ['centre', 'Parce que le satellite est proche de la Terre.'], ['ellipse', 'Parce que l\'orbite est une ellipse.']], 'ok',
          '<p>D\'après la deuxième loi de Kepler, les aires balayées pendant des durées égales sont égales (A<sub>1</sub> = A<sub>2</sub>). Sur un cercle, deux secteurs de même aire ont des arcs de même longueur (d<sub>1</sub> = d<sub>2</sub>) : le satellite parcourt la même distance pendant la même durée, sa vitesse est constante. Le mouvement est <b>uniforme</b>.</p>', {
            indices: { centre: 'Être proche de la Terre ne suffit pas : sur une ellipse, la vitesse varie. Ici, c\'est la distance constante qui compte.', ellipse: 'L\'orbite est un cercle. Sur une ellipse, la vitesse ne serait pas constante.' } }),
      ] },

    /* ---------- Exercice 7 : Starlink ---------- */
    { id: '7', groupe: 'feuille', titre: 'Train de satellites Starlink', desc: 'Force dans le repère de Frenet, vitesse indépendante de la masse',
      contexte: '<p>Le premier train de satellites <i>Starlink</i> de la compagnie <i>SpaceX</i> a été lancé le 24 mai 2019 : une file de satellites qui se suivent sur la même orbite.</p>',
      parties: [
        choix(`a. Dans le repère de Frenet, la force d'attraction gravitationnelle exercée par la Terre de masse M<sub>T</sub> sur un satellite de masse m en orbite circulaire à l'altitude h est :`,
          [['ok', `${V('F')} = G ${fr('M<sub>T</sub> m', '(R<sub>T</sub> + h)<sup>2</sup>')} ${uN}`], ['h', `${V('F')} = G ${fr('M<sub>T</sub> m', 'h<sup>2</sup>')} ${uN}`], ['ut', `${V('F')} = G ${fr('M<sub>T</sub> m', '(R<sub>T</sub> + h)<sup>2</sup>')} ${uT}`]], 'ok',
          `<p>La distance entre les centres est r = R<sub>T</sub> + h (et non h)${NB}; la force est dirigée vers le centre de la Terre, comme ${uN}${NB}:</p><p>${V('F')} = G ${fr('M<sub>T</sub> m', '(R<sub>T</sub> + h)<sup>2</sup>')} ${uN}</p>`, { colonne: false, indices: { h: 'La distance se mesure depuis le centre de la Terre : R<sub>T</sub> + h.', ut: `La force est dirigée vers le centre de la Terre : elle est portée par ${uN}, pas par ${uT}.` } }),
        choix('b.1. En appliquant la deuxième loi de Newton, on montre que la vitesse du satellite est :', [['ok', `v = ${rac(fr('G M<sub>T</sub>', 'R<sub>T</sub> + h'))}`], ['m', `v = ${rac(fr('G M<sub>T</sub> m', 'R<sub>T</sub> + h'))}`], ['h', `v = ${rac(fr('G M<sub>T</sub>', 'h'))}`]], 'ok',
          demo(['> ' + newton('le satellite'), `m ${V('a')} = ${V('F')} = G ${fr('M<sub>T</sub> m', '(R<sub>T</sub> + h)<sup>2</sup>')} ${uN}`, `⟺ ${V('a')} = ${fr('G M<sub>T</sub>', '(R<sub>T</sub> + h)<sup>2</sup>')} ${uN}`, `> Or, pour un mouvement circulaire, ${V('a')} = ${fr('dv', 'dt')} ${uT} + ${fr('v<sup>2</sup>', 'R<sub>T</sub> + h')} ${uN}. Donc :`, `${fr('dv', 'dt')} = 0 : la valeur de la vitesse est constante`, `${fr('v<sup>2</sup>', 'R<sub>T</sub> + h')} = ${fr('G M<sub>T</sub>', '(R<sub>T</sub> + h)<sup>2</sup>')}`, `⟺ ${c_(`v = ${rac(fr('G M<sub>T</sub>', 'R<sub>T</sub> + h'))}`)}`]), { colonne: false, indices: { m: 'La masse m du satellite se simplifie dans la deuxième loi de Newton.', h: 'Le rayon de l\'orbite se mesure depuis le centre de la Terre : R<sub>T</sub> + h.' } }),
        choix('b.2. De quoi la valeur de cette vitesse dépend-elle ?', [['ok', 'seulement de M<sub>T</sub>, R<sub>T</sub> (la Terre) et de l\'altitude h'], ['m', 'de la masse m du satellite'], ['tout', 'de la masse du satellite et de l\'altitude']], 'ok',
          '<p>m n\'apparaît pas dans l\'expression : sur une même orbite (h fixée), tous les satellites ont la même vitesse, qui ne dépend que de la Terre (M<sub>T</sub>, R<sub>T</sub>) et de l\'altitude h.</p>', {
            indices: { m: 'm n\'apparaît pas dans l\'expression de v : elle s\'est simplifiée.', tout: 'L\'altitude compte, mais pas la masse du satellite : m n\'apparaît pas dans l\'expression de v.' } }),
        choix('c. Pourquoi les satellites du train Starlink ne rentrent-ils pas en collision ?', [['ok', 'Ils sont sur la même orbite et ont tous la même vitesse : les distances entre eux restent constantes.'], ['freins', 'Ils se freinent les uns les autres.'], ['masse', 'Les plus lourds vont plus vite et s\'écartent.']], 'ok',
          '<p>Ils sont tous sur la même orbite, donc ils ont tous la <b>même vitesse</b> : aucun ne rattrape celui qui le précède.</p>', {
            indices: { freins: 'Aucun frottement ni contact entre eux : la seule force est la gravitation de la Terre.', masse: 'La vitesse ne dépend pas de la masse du satellite : à la même altitude, ils vont tous à la même vitesse.' } }),
      ] },

    /* ---------- Exercice 8 : solstices ---------- */
    { id: '8', groupe: 'feuille', titre: 'Orbite de la Terre et solstices', desc: 'Position du Soleil sur l\'ellipse, loi des aires',
      contexte: `<p>L'orbite de la Terre autour du Soleil n'est pas tout à fait un cercle mais une ellipse dont les foyers F<sub>1</sub> et F<sub>2</sub> sont représentés ci-dessous (excentricité très exagérée).</p>${figSolstices()}`,
      parties: [
        choix('a. Où se trouve le Soleil, sachant que la distance Terre-Soleil est minimale au solstice d\'hiver (dans l\'hémisphère Nord) ?', [['f2', 'au foyer F<sub>2</sub>'], ['f1', 'au foyer F<sub>1</sub>'], ['centre', 'au centre de l\'ellipse']], 'f2',
          `<p>Le Soleil est à un foyer (première loi de Kepler). La Terre est la plus proche du Soleil au solstice d'hiver : le Soleil est au foyer le plus proche de cette position, <b>F<sub>2</sub></b>.</p>${figSolstices({ soleil: true })}`, { melanger: false, indices: { f1: 'F<sub>1</sub> est le foyer le plus éloigné de la position de la Terre au solstice d\'hiver.', centre: 'D\'après la première loi de Kepler, le Soleil est à un foyer de l\'ellipse, pas au centre.' } }),
        choix('b. Pourquoi la vitesse de la Terre est-elle plus élevée en hiver qu\'en été (saisons dans l\'hémisphère Nord) ?', [['ok', 'Pendant des durées égales, les aires balayées sont égales ; près du Soleil (hiver), l\'arc parcouru est plus long.'], ['inv', 'Pendant des durées égales, la Terre parcourt des distances égales.'], ['froid', 'Parce qu\'il fait plus froid en hiver.']], 'ok',
          '<p>D\'après la deuxième loi de Kepler, les aires balayées pendant des durées égales sont égales (A<sub>1</sub> = A<sub>2</sub>). En hiver, la Terre est plus proche du Soleil : pour balayer la même aire, elle parcourt un arc plus long pendant la même durée. Sa vitesse est donc plus élevée en hiver qu\'en été, dans l\'hémisphère Nord.</p>', {
            indices: { inv: 'Ce sont les aires balayées qui sont égales, pas les distances parcourues.', froid: 'Le froid n\'a pas d\'effet sur la vitesse de la Terre. Utilise la loi des aires et la distance au Soleil.' } }),
      ] },

    /* ---------- Exercice 9 : transfert d'orbite ---------- */
    { id: '9', groupe: 'feuille', titre: 'Transfert vers l\'orbite géostationnaire', desc: 'Orbite de transfert elliptique, demi-grand axe, durée du voyage',
      contexte: `<p>On souhaite transférer un satellite placé en orbite circulaire autour de la Terre à l'altitude basse h = 200 km vers l'orbite géostationnaire d'altitude h<sub>géo</sub> = 36 000 km. Le transfert s'effectue en faisant transiter le satellite sur une orbite elliptique dont la Terre est l'un des foyers, par modification instantanée de sa vitesse aux points P et A.</p>
        <p class="ph-donnees"><b>Données</b>${NB}: masse de la Terre M<sub>T</sub> = 5,97 × 10<sup>24</sup> kg ; rayon de la Terre R<sub>T</sub> = 6,38 × 10<sup>6</sup> m.</p>${figTransfert()}`,
      parties: [
        choix('a. Un satellite géostationnaire est :', [['ok', 'immobile par rapport à un point de la surface de la Terre (à la verticale d\'un point fixe)'], ['geo', 'immobile dans le référentiel géocentrique'], ['pole', 'à la verticale d\'un pôle']], 'ok',
          '<p>Un satellite géostationnaire est à la verticale d\'un point fixe de la surface de la Terre : il est immobile dans le référentiel terrestre.</p>', {
            indices: { geo: 'Dans le référentiel géocentrique, il tourne en 24 h. Il est immobile par rapport au sol, donc dans le référentiel terrestre.', pole: 'Son orbite est centrée sur le centre de la Terre et tourne comme elle : elle est dans le plan de l\'équateur, pas au-dessus d\'un pôle.' } }),
        nombre('b.1. Quelle est la période de révolution T<sub>géo</sub> du satellite sur l\'orbite géostationnaire, en heures ?', 'T<sub>géo</sub> =', 24, 'h',
          '<p>Il tourne avec la Terre : T<sub>géo</sub> = période de rotation de la Terre sur elle-même = <b>24 h</b>.</p>', { tol: .2, calc: false, affiche: '24' }),
        choix('b.2. Dans quel plan sont les trois orbites successives du satellite ?', [['eq', 'le plan de l\'équateur'], ['pol', 'un plan passant par les pôles'], ['ecl', 'le plan de l\'orbite de la Terre autour du Soleil']], 'eq',
          '<p>L\'orbite géostationnaire est dans le plan de l\'équateur ; le transfert se fait dans ce même plan : les trois orbites sont dans le <b>plan de l\'équateur</b>.</p>', {
            indices: { pol: 'Un satellite dont l\'orbite passe par les pôles ne reste pas au-dessus du même point : l\'orbite géostationnaire n\'est pas dans ce plan.', ecl: 'Ce plan est incliné par rapport à l\'équateur. L\'orbite d\'arrivée, géostationnaire, impose son plan.' } }),
        choix('c. La longueur a du demi-grand axe de l\'orbite de transfert est :', [['ok', `a = ${fr('h<sub>géo</sub> + h + 2R<sub>T</sub>', '2')}`], ['sansR', `a = ${fr('h<sub>géo</sub> + h', '2')}`], ['tout', 'a = h<sub>géo</sub> + h + 2R<sub>T</sub>']], 'ok',
          demo(['> On ne connaît pas le centre de l\'orbite de transfert, mais la distance AP est le grand axe 2a :', '2a = AP = (R<sub>T</sub> + h<sub>géo</sub>) + (R<sub>T</sub> + h)', `⟺ ${c_(`a = ${fr('h<sub>géo</sub> + h + 2R<sub>T</sub>', '2')}`)}`]), { colonne: false, indices: { sansR: 'Les altitudes se mesurent depuis le sol. Le grand axe AP traverse aussi la Terre : ajoute deux fois R<sub>T</sub>.', tout: 'C\'est le grand axe AP = 2a : divise par 2 pour avoir le demi-grand axe.' } }),
        complexe({ q: 'd. Calcule la durée Δt du voyage du satellite sur l\'orbite de transfert (de P à A), en heures.', label: 'Δt =', valeur: E9.dt, unite: 'h', rel: .02, affiche: fmt(E9.dt, 2),
          reflexe: 'De P à A, le satellite parcourt une demi-ellipse : Δt est la moitié de la période T<sub>transf</sub> de l\'orbite de transfert. La troisième loi de Kepler relie T<sub>transf</sub> à la période et au rayon de l\'orbite géostationnaire (même astre attracteur).',
          diag: v => (proche(v, E9.Tt, .02) ? 'Ça, c\'est la période complète de l\'orbite de transfert : le voyage de P à A n\'en dure que la moitié.' : 'Δt = T<sub>transf</sub> / 2, avec T<sub>transf</sub> = T<sub>géo</sub> × (a / a<sub>géo</sub>)<sup>3/2</sup>.'),
          etapes: [
            scient('Calcule le demi-grand axe a de l\'orbite de transfert, en m.', 'a =', E9.a, 'm',
              demo([`a = ${fr('h<sub>géo</sub> + h + 2R<sub>T</sub>', '2')}`, `= ${fr('36 000 × 10<sup>3</sup> + 200 × 10<sup>3</sup> + 2 × 6,38 × 10<sup>6</sup>', '2')}`, `≈ ${c_(P(sci(E9.a, 3), 'm'))}`])),
            scient('Le rayon de l\'orbite géostationnaire est a<sub>géo</sub> = R<sub>T</sub> + h<sub>géo</sub>. Calcule-le, en m.', 'a<sub>géo</sub> =', E9.ag, 'm',
              demo(['a<sub>géo</sub> = 6,38 × 10<sup>6</sup> + 36 000 × 10<sup>3</sup>', `≈ ${c_(P(sci(E9.ag, 4), 'm'))}`])),
            nombre(`D'après la troisième loi de Kepler, ${fr('T<sub>transf</sub><sup>2</sup>', 'a<sup>3</sup>')} = ${fr('T<sub>géo</sub><sup>2</sup>', 'a<sub>géo</sub><sup>3</sup>')}. Calcule T<sub>transf</sub>, en heures.`, 'T<sub>transf</sub> =', E9.Tt, 'h',
              demo([`T<sub>transf</sub><sup>2</sup> = T<sub>géo</sub><sup>2</sup> × ${fr('a<sup>3</sup>', 'a<sub>géo</sub><sup>3</sup>')}`, `⟺ T<sub>transf</sub> = T<sub>géo</sub> × ${rac(`${par(fr('a', 'a<sub>géo</sub>'))}<sup>3</sup>`)}`, `= 24 × ${rac(`${par(fr(sci(E9.a, 3), sci(E9.ag, 4)))}<sup>3</sup>`)}`, `≈ ${c_(P(fmt(E9.Tt, 1), 'h'))}`]), { rel: .02, affiche: fmt(E9.Tt, 1) }),
            nombre('Déduis-en la durée Δt du voyage de P à A, en heures.', 'Δt =', E9.dt, 'h',
              demo([`Δt = ${fr('T<sub>transf</sub>', '2')}`, `≈ ${c_(P(fmt(E9.dt, 2), 'h'))}`]), { rel: .02, affiche: fmt(E9.dt, 2) }),
          ],
          correction: demo(['> De P à A, le satellite parcourt une demi-ellipse :', `Δt = ${fr('T<sub>transf</sub>', '2')}`, '> D\'après la troisième loi de Kepler (même astre attracteur), avec a<sub>géo</sub> = R<sub>T</sub> + h<sub>géo</sub> :', `${fr('T<sub>transf</sub><sup>2</sup>', 'a<sup>3</sup>')} = ${fr('T<sub>géo</sub><sup>2</sup>', 'a<sub>géo</sub><sup>3</sup>')}`, `⟺ T<sub>transf</sub> = T<sub>géo</sub> × ${rac(`${par(fr('a', 'a<sub>géo</sub>'))}<sup>3</sup>`)}`, '> donc :', `Δt = ${fr('1', '2')} × T<sub>géo</sub> × ${rac(`${par(fr('h<sub>géo</sub> + h + 2R<sub>T</sub>', '2 (R<sub>T</sub> + h<sub>géo</sub>)'))}<sup>3</sup>`)}`, `= ${fr('1', '2')} × 24 × ${rac(`${par(fr('36 000 × 10<sup>3</sup> + 200 × 10<sup>3</sup> + 2 × 6,38 × 10<sup>6</sup>', '2 × (6,38 × 10<sup>6</sup> + 36 000 × 10<sup>3</sup>)'))}<sup>3</sup>`)}`, `≈ ${c_(P(fmt(E9.dt, 2), 'h'))}`]) }),
      ] },

    /* ---------- Exercice 10 : modèle de Bohr ---------- */
    { id: '10', groupe: 'feuille', titre: 'Modèle de Bohr de l\'atome d\'hydrogène', desc: 'Force centripète, mouvement uniforme, vitesse et rayon de l\'orbite de l\'électron',
      contexte: `<p>L'atome d'hydrogène est constitué d'un proton central de charge électrique +e et d'un électron de charge électrique −e. Dans le modèle de Bohr, l'électron de masse m, modélisé par le point M, est en orbite circulaire autour du proton situé en O, dans le référentiel lié au proton supposé galiléen. On suppose que l'électron n'est soumis qu'à l'effet de la force d'interaction électrostatique ${V('F')} exercée par le proton. Cette force est centripète et de norme F = k × ${fr('e<sup>2</sup>', 'r<sup>2</sup>')} où k est une constante et r = OM.</p>
        <p class="ph-donnees"><b>Données</b>${NB}: e = 1,602 × 10<sup>−19</sup> C ; k = 9,0 × 10<sup>9</sup> SI ; 1 eV = 1,602 × 10<sup>−19</sup> J ; rayon atomique de l'hydrogène r<sub>h</sub> = 53 × 10<sup>−12</sup> m.</p>`,
      parties: [
        choix('a.1. Une force centripète est une force :', [['ok', 'toujours dirigée vers le centre de la trajectoire circulaire'], ['tan', 'toujours tangente à la trajectoire'], ['ext', 'dirigée vers l\'extérieur de la trajectoire']], 'ok',
          '<p>Une force centripète est toujours dirigée vers le centre de la trajectoire circulaire.</p>', {
            indices: { tan: '« Centripète » veut dire « qui se dirige vers le centre ». Une force tangente changerait la valeur de la vitesse.', ext: 'Vers l\'extérieur, ce serait « centrifuge ». « Centripète » veut dire « qui se dirige vers le centre ».' } }),
        choix(`a.2. L'expression vectorielle de ${V('F')}, dans le repère de Frenet associé à l'électron, est :`, [['ok', `${V('F')} = k ${fr('e<sup>2</sup>', 'r<sup>2</sup>')} ${uN}`], ['moins', `${V('F')} = −k ${fr('e<sup>2</sup>', 'r<sup>2</sup>')} ${uN}`], ['ut', `${V('F')} = k ${fr('e<sup>2</sup>', 'r<sup>2</sup>')} ${uT}`]], 'ok',
          `<p>${V('F')} est dirigée vers le proton, comme ${uN}${NB}: ${V('F')} = k ${fr('e<sup>2</sup>', 'r<sup>2</sup>')} ${uN}.</p>${figBohr()}`, { colonne: false, indices: { moins: `${uN} est dirigé vers le proton, au centre, et la force attire l'électron vers le proton : même sens, pas de signe moins.`, ut: `La force est dirigée vers le proton, donc vers le centre : elle est portée par ${uN}.` } }),
        choix(`b. Pour un mouvement circulaire, le vecteur accélération ${V('a')} de l'électron s'écrit :`, [['ok', `${V('a')} = ${fr('dv', 'dt')} ${uT} + ${fr('v<sup>2</sup>', 'r')} ${uN}`], ['inv', `${V('a')} = ${fr('v<sup>2</sup>', 'r')} ${uT} + ${fr('dv', 'dt')} ${uN}`], ['r2', `${V('a')} = ${fr('dv', 'dt')} ${uT} + ${fr('v<sup>2</sup>', 'r<sup>2</sup>')} ${uN}`]], 'ok',
          `<p>${V('a')} = ${fr('dv', 'dt')} ${uT} + ${fr('v<sup>2</sup>', 'r')} ${uN}${NB}: composante tangentielle dv / dt et composante normale v² / r.</p>`, { colonne: false, indices: { inv: 'Les deux termes sont échangés : dv/dt est la composante tangentielle, v<sup>2</sup> / r la composante normale.', r2: 'L\'accélération normale est v<sup>2</sup> / r : le rayon n\'est pas au carré.' } }),
        choix('c. En appliquant la deuxième loi de Newton, on obtient :', [['ok', `${fr('dv', 'dt')} = 0 (mouvement uniforme) et v = e × ${rac(fr('k', 'm × r'))}`], ['nonu', `${fr('dv', 'dt')} = ${fr('k e<sup>2</sup>', 'm r<sup>2</sup>')} : le mouvement est accéléré`], ['r2', `${fr('dv', 'dt')} = 0 et v = e × ${rac(fr('k', 'm × r<sup>2</sup>'))}`]], 'ok',
          demo(['> ' + newton('l\'électron', 'lié au proton'), `m ${V('a')} = ${V('F')} = k ${fr('e<sup>2</sup>', 'r<sup>2</sup>')} ${uN}`, `⟺ ${V('a')} = ${fr('k e<sup>2</sup>', 'm r<sup>2</sup>')} ${uN}`, '> On identifie avec la question b :', `${fr('dv', 'dt')} = 0 : le mouvement est uniforme`, `${fr('v<sup>2</sup>', 'r')} = ${fr('k e<sup>2</sup>', 'm r<sup>2</sup>')}`, `⟺ v<sup>2</sup> = ${fr('k e<sup>2</sup>', 'm r')}`, `⟺ ${c_(`v = e × ${rac(fr('k', 'm × r'))}`)}`]), { colonne: false, indices: { nonu: `La force est portée par ${uN} : elle n'a pas de composante sur ${uT}, donc dv/dt = 0.`, r2: 'On part de m v<sup>2</sup> / r = k e<sup>2</sup> / r<sup>2</sup> : en multipliant par r, il reste r au dénominateur, sans carré.' } }),
        choix('d. L\'énergie cinétique de l\'électron est :', [['ok', `ℰ<sub>c</sub> = ${fr('k e<sup>2</sup>', '2r')}`], ['sans2', `ℰ<sub>c</sub> = ${fr('k e<sup>2</sup>', 'r')}`], ['r2', `ℰ<sub>c</sub> = ${fr('k e<sup>2</sup>', '2r<sup>2</sup>')}`]], 'ok',
          demo([`ℰ<sub>c</sub> = ${fr('1', '2')} m v<sup>2</sup>`, `= ${fr('1', '2')} m × ${fr('k e<sup>2</sup>', 'm r')}`, `⟺ ${c_(`ℰ<sub>c</sub> = ${fr('k e<sup>2</sup>', '2r')}`)}`]), { colonne: false, indices: { sans2: 'Il manque le facteur 1/2 de l\'énergie cinétique : (1/2) m v<sup>2</sup>.', r2: 'v<sup>2</sup> = k e<sup>2</sup> / (m r) : le rayon n\'est pas au carré.' } }),
        choix(`e. Dans le modèle de Bohr, ℰ<sub>c,n</sub> = ${fr('13,6', 'n<sup>2</sup>')} (en eV), où n est un entier strictement positif. Le rayon r<sub>n</sub> de l'orbite est alors :`, [['ok', `r<sub>n</sub> = ${fr('k e<sup>2</sup> n<sup>2</sup>', '2 × 13,6 × 1,602 × 10<sup>−19</sup>')}`], ['inv', `r<sub>n</sub> = ${fr('k e<sup>2</sup>', '2 × 13,6 × 1,602 × 10<sup>−19</sup> × n<sup>2</sup>')}`], ['ev', `r<sub>n</sub> = ${fr('k e<sup>2</sup> n<sup>2</sup>', '2 × 13,6')}`]], 'ok',
          demo([`ℰ<sub>c,n</sub> = ${fr('k e<sup>2</sup>', '2 r<sub>n</sub>')}`, `⟺ r<sub>n</sub> = ${fr('k e<sup>2</sup>', '2 ℰ<sub>c,n</sub>')}`, `> avec ℰ<sub>c,n</sub> = ${fr('13,6', 'n<sup>2</sup>')} eV = ${fr('13,6 × 1,602 × 10<sup>−19</sup>', 'n<sup>2</sup>')} J :`, `${c_(`r<sub>n</sub> = ${fr('k e<sup>2</sup> n<sup>2</sup>', '2 × 13,6 × 1,602 × 10<sup>−19</sup>')}`)} (en m)`]), { colonne: false, indices: { inv: 'Quand n augmente, l\'énergie cinétique diminue, donc le rayon augmente : n<sup>2</sup> est au numérateur.', ev: 'L\'énergie doit être en joules : multiplie 13,6 eV par 1,602 × 10<sup>−19</sup>.' } }),
        scient('f.1. Calcule le rayon r<sub>1</sub> de l\'orbite de l\'électron pour n = 1.', 'r<sub>1</sub> =', E10.r1, 'm',
          demo([`r<sub>1</sub> = ${fr('9,0 × 10<sup>9</sup> × (1,602 × 10<sup>−19</sup>)<sup>2</sup> × 1<sup>2</sup>', '2 × 13,6 × 1,602 × 10<sup>−19</sup>')}`, `≈ ${c_(P(sci(E10.r1, 2), 'm'))}`]), { cs: 2, rel: .03,
            diag: x => (proche(x, E10.r1 * 1.602e-19, .05) || proche(x, E10.r1 / 1.602e-19, .05) ? 'L\'énergie doit être en joules : 13,6 eV = 13,6 × 1,602 × 10<sup>−19</sup> J.' : 'r<sub>1</sub> = k e² / (2 × 13,6 × 1,602 × 10<sup>−19</sup>).') }),
        choix('f.2. Compare r<sub>1</sub> au rayon atomique de l\'hydrogène r<sub>h</sub> = 53 × 10<sup>−12</sup> m.', [['egal', 'r<sub>1</sub> est égal à r<sub>h</sub> (même ordre de grandeur, même valeur)'], ['plus', 'r<sub>1</sub> est 1 000 fois plus grand que r<sub>h</sub>'], ['moins', 'r<sub>1</sub> est 1 000 fois plus petit que r<sub>h</sub>']], 'egal',
          `<p>r<sub>1</sub> ≈ 5,3 × 10<sup>−11</sup> m = 53 × 10<sup>−12</sup> m = r<sub>h</sub>${NB}: le modèle de Bohr retrouve le rayon de l'atome d'hydrogène.</p>`, {
            indices: { plus: 'Vérifie la conversion : 1 pm = 10<sup>−12</sup> m. Compare les deux valeurs avec la même puissance de 10.', moins: 'Vérifie la conversion : 1 pm = 10<sup>−12</sup> m. Compare les deux valeurs avec la même puissance de 10.' } }),
        choix('g. Lorsque n augmente :', [['ok', 'le rayon r de l\'orbite augmente ; l\'électron est plus éloigné du proton, plus lent, et son énergie cinétique diminue'], ['inv', 'le rayon diminue et l\'énergie cinétique augmente'], ['rien', 'le rayon ne change pas, seule l\'énergie change']], 'ok',
          '<p>r<sub>n</sub> est proportionnel à n² : quand n augmente, r augmente. L\'électron a une trajectoire circulaire plus éloignée du proton, avec une vitesse plus faible (ℰ<sub>c,n</sub> = 13,6 / n² diminue).</p>', {
            indices: { inv: 'r<sub>n</sub> est proportionnel à n<sup>2</sup> : si n augmente, le rayon augmente.', rien: 'r<sub>n</sub> est proportionnel à n<sup>2</sup> : le rayon change avec n.' } }),
      ] },

    /* ---------- A : sujet de bac 2013 (cours) ---------- */
    { id: 'A', groupe: 'bac', titre: 'Satellite géostationnaire (bac 2013)', desc: 'Mouvement uniforme, vitesse, période : vérifier qu\'un satellite est géostationnaire',
      contexte: `<p>Le mouvement d'un satellite est étudié dans le référentiel géocentrique supposé galiléen. Ce référentiel est associé au centre de la Terre ainsi qu'à trois étoiles lointaines, considérées comme fixes. Le satellite est à l'altitude h = 35 800 km.</p>
        <p class="ph-donnees"><b>Données</b>${NB}: rayon de la Terre R<sub>T</sub> = 6 370 km ; masse de la Terre M<sub>T</sub> = 5,972 × 10<sup>24</sup> kg ; G = 6,67 × 10<sup>−11</sup> ${SPL.GU}.</p>`,
      parties: [
        choix(`1.a. On suppose l'orbite circulaire, de rayon r = R<sub>T</sub> + h. D'après la deuxième loi de Newton, l'accélération ${V('a')} du satellite de masse m est :`, [['ok', `${V('a')} = ${fr('G M<sub>T</sub>', 'r<sup>2</sup>')} ${uN}`], ['m', `${V('a')} = ${fr('G M<sub>T</sub> m', 'r<sup>2</sup>')} ${uN}`], ['h', `${V('a')} = ${fr('G M<sub>T</sub>', 'h<sup>2</sup>')} ${uN}`]], 'ok',
          demo(['> Bilan des forces : la force de gravitation de la Terre,', `${V('F', 'T')} = G ${fr('M<sub>T</sub> m', 'r<sup>2</sup>')} ${uN}`, '> ' + newton('le satellite'), `m ${V('a')} = ${V('F', 'T')}`, `⟺ ${c_(`${V('a')} = ${fr('G M<sub>T</sub>', 'r<sup>2</sup>')} ${uN}`)}`]), { colonne: false, indices: { m: 'C\'est la force. On divise par la masse m du satellite pour obtenir l\'accélération.', h: 'La distance se mesure depuis le centre de la Terre : r = R<sub>T</sub> + h.' } }),
        choix('1.b. Le mouvement du satellite est uniforme, car :', [['ok', `${V('a')} n'a pas de composante sur ${uT} : ${fr('dv', 'dt')} = 0, v est constante`], ['cercle', 'la trajectoire est circulaire'], ['nul', `${V('a')} est nulle`]], 'ok',
          demo([`> Or, pour un mouvement circulaire, ${V('a')} = ${fr('dv', 'dt')} ${uT} + ${fr('v<sup>2</sup>', 'r')} ${uN}. Donc :`, `${fr('dv', 'dt')} = 0 et ${fr('v<sup>2</sup>', 'r')} = ${fr('G M<sub>T</sub>', 'r<sup>2</sup>')}`, '> v est constante : le mouvement est uniforme.']), {
            indices: { cercle: 'Un mouvement circulaire peut être accéléré ou ralenti. Il faut regarder l\'accélération tangentielle dv/dt.', nul: 'L\'accélération n\'est pas nulle : elle vaut G M<sub>T</sub> / r<sup>2</sup>, dirigée vers le centre de la Terre.' } }),
        scient(`2. Montre que v = ${rac(fr('G M<sub>T</sub>', 'R<sub>T</sub> + h'))} et calcule sa valeur.`, 'v =', EA.v, MS,
          demo([`${fr('v<sup>2</sup>', 'r')} = ${fr('G M<sub>T</sub>', 'r<sup>2</sup>')}`, `⟺ v = ${rac(fr('G M<sub>T</sub>', 'r'))} = ${rac(fr('G M<sub>T</sub>', 'R<sub>T</sub> + h'))}`, `= ${rac(fr('6,67 × 10<sup>−11</sup> × 5,972 × 10<sup>24</sup>', '6 370 × 10<sup>3</sup> + 35 800 × 10<sup>3</sup>'))}`, `≈ ${c_(P(sci(EA.v, 3), MS))}`, '> R<sub>T</sub> et h en mètres.']), { rel: .01,
            diag: x => (proche(x, Math.sqrt(G * EA.M / EA.h), .02) ? 'La distance au centre de la Terre est R<sub>T</sub> + h, pas h.' : proche(x, EA.v * Math.sqrt(1000), .03) ? 'R<sub>T</sub> et h doivent être en mètres.' : proche(x, EA.v * EA.v, .05) ? 'N\'oublie pas la racine carrée.' : 'v = √(G M<sub>T</sub> / (R<sub>T</sub> + h)), en unités SI.') }),
        scient('3.a. Établis l\'expression de la période de révolution T du satellite et calcule sa valeur, en seconde.', 'T =', EA.T, 's',
          demo([`v = ${fr('2π r', 'T')}`, `⟺ T = ${fr('2π (R<sub>T</sub> + h)', 'v')}`, `= 2π ${rac(fr('(R<sub>T</sub> + h)<sup>3</sup>', 'G M<sub>T</sub>'))}`, `= ${fr('2π × (6 370 × 10<sup>3</sup> + 35 800 × 10<sup>3</sup>)', sci(EA.v, 3))}`, `≈ ${c_(P(sci(EA.T, 3), 's'))}`]), { rel: .01 }),
        nombre('3.b. Convertis T en heures.', 'T =', EA.Th, 'h',
          demo([`T = ${fr(sci(EA.T, 3), '3 600')}`, `≈ ${c_('23,9 h')}, soit environ 24 h`]), { rel: .01, affiche: fmt(EA.Th, 1) }),
        choix('3.c. Ce satellite est-il géostationnaire ?', [['ok', 'Oui, s\'il tourne dans le plan de l\'équateur, dans le sens de rotation de la Terre : sa période vaut 24 h, comme celle de la rotation de la Terre.'], ['non', 'Non : sa période devrait être de 1 h.'], ['toujours', 'Oui, quel que soit le plan de son orbite.']], 'ok',
          `<p>Sa période (≈ 24 h) est égale à la période de rotation de la Terre sur elle-même : il fait un tour pendant que la Terre fait un tour. Placé dans le plan de l'équateur, il reste à la verticale du même point : il est <b>géostationnaire</b>. ${window.BULLE ? BULLE.info('La Terre fait un tour sur elle-même, par rapport aux étoiles, en 23 h 56 min (jour sidéral). C\'est avec cette période qu\'on trouve l\'altitude de 35 800 km du sujet : d\'où T ≈ 23,9 h et non exactement 24 h.', 'Pourquoi 23,9 h et pas 24 h') : ''}</p>`, {
            indices: { non: 'La Terre tourne sur elle-même en 24 h environ, pas en 1 h. Compare avec la période que tu as calculée.', toujours: 'Dans un autre plan que celui de l\'équateur, il passerait au nord puis au sud : il ne resterait pas au-dessus du même point.' } }),
      ] },

    /* ---------- B : masse de Mars par deux méthodes ---------- */
    { id: 'B', groupe: 'bac', titre: 'Masse de Mars par deux méthodes', desc: 'Par la période de Phobos, puis par un pendule posé sur Mars',
      contexte: `<p>On veut déterminer la masse M de Mars de deux façons indépendantes.</p>
        <p><b>Méthode 1</b>${NB}: Phobos, satellite de Mars, décrit une orbite circulaire de rayon r = 9 376 km avec une période de révolution T = 7,654 h.</p>
        <p><b>Méthode 2</b>${NB}: un robot posé sur Mars mesure la période d'oscillation d'un pendule simple de longueur L = 1,00 m : T<sub>p</sub> = 3,26 s. La période d'un pendule simple est T<sub>p</sub> = 2π ${rac(fr('L', 'g'))}, où g est l'intensité de la pesanteur à la surface de Mars.</p>
        <p class="ph-donnees"><b>Données</b>${NB}: rayon de Mars R = 3 390 km ; G = 6,67 × 10<sup>−11</sup> ${SPL.GU}.</p>`,
      parties: [
        choix(`1. Pour un satellite en orbite circulaire autour de Mars, la période est T = 2π ${rac(fr('r<sup>3</sup>', 'G M'))}. La masse de Mars s'exprime :`, [['ok', `M = ${fr('4π<sup>2</sup> r<sup>3</sup>', 'G T<sup>2</sup>')}`], ['inv', `M = ${fr('G T<sup>2</sup>', '4π<sup>2</sup> r<sup>3</sup>')}`], ['r2', `M = ${fr('4π<sup>2</sup> r<sup>2</sup>', 'G T<sup>3</sup>')}`]], 'ok',
          demo(['T = 2π ' + rac(fr('r<sup>3</sup>', 'G M')), `⟺ T<sup>2</sup> = ${fr('4π<sup>2</sup> r<sup>3</sup>', 'G M')}`, `⟺ ${c_(`M = ${fr('4π<sup>2</sup> r<sup>3</sup>', 'G T<sup>2</sup>')}`)}`]), { colonne: false, indices: { inv: 'L\'expression est à l\'envers : élève T au carré, puis isole M.', r2: 'Les exposants sont inversés : r est au cube et T au carré, comme dans la troisième loi de Kepler.' } }),
        scient('2. Calcule la masse de Mars par la méthode 1.', 'M<sub>1</sub> =', EB.M1, 'kg',
          demo([`M<sub>1</sub> = ${fr('4π<sup>2</sup> × (9 376 × 10<sup>3</sup>)<sup>3</sup>', '6,67 × 10<sup>−11</sup> × (7,654 × 3 600)<sup>2</sup>')}`, `≈ ${c_(P(sci(EB.M1, 3), 'kg'))}`, '> r en m, T en s.']),
          { diag: x => (proche(x, EB.M1 * 3600 * 3600, .05) ? 'T doit être en secondes : 7,654 h = 7,654 × 3 600 s.' : proche(x, EB.M1 / 1e9, .05) ? 'r doit être en mètres.' : 'M = 4π² r³ / (G T²), r en m et T en s.') }),
        choix('3. À la surface de Mars, le poids d\'un objet de masse m est égal à la force de gravitation exercée par Mars. On en déduit :', [['ok', `g = ${fr('G M', 'R<sup>2</sup>')}, donc M = ${fr('g R<sup>2</sup>', 'G')}`], ['r', `g = ${fr('G M', 'R')}, donc M = ${fr('g R', 'G')}`], ['m', `g = ${fr('G M m', 'R<sup>2</sup>')}`]], 'ok',
          demo([`m g = G ${fr('M m', 'R<sup>2</sup>')}`, `⟺ g = ${fr('G M', 'R<sup>2</sup>')}`, `⟺ ${c_(`M = ${fr('g R<sup>2</sup>', 'G')}`)}`]), { colonne: false, indices: { r: 'La distance est au carré dans la loi de gravitation.', m: 'La masse m de l\'objet se simplifie : m g = G M m / R<sup>2</sup>.' } }),
        complexe({ q: '4. Calcule la masse de Mars par la méthode 2.', label: 'M<sub>2</sub> =', valeur: EB.M2, unite: 'kg', rel: .02, sci: true,
          reflexe: 'La période du pendule donne g ; puis M = g R² / G, avec R en mètres.',
          diag: v => (proche(v, EB.M2 / 1e6, .05) ? 'R doit être en mètres : 3 390 km = 3,39 × 10<sup>6</sup> m.' : 'Commence par isoler g dans T<sub>p</sub> = 2π √(L / g).'),
          etapes: [
            nombre(`Isole g dans T<sub>p</sub> = 2π ${rac(fr('L', 'g'))} et calcule sa valeur.`, 'g =', EB.g, MS2,
              demo([`T<sub>p</sub><sup>2</sup> = 4π<sup>2</sup> ${fr('L', 'g')}`, `⟺ g = ${fr('4π<sup>2</sup> L', 'T<sub>p</sub><sup>2</sup>')}`, `= ${fr('4π<sup>2</sup> × 1,00', '3,26<sup>2</sup>')}`, `≈ ${c_(P(fmt(EB.g, 2), MS2))}`]), { rel: .015, affiche: fmt(EB.g, 2) }),
            scient('Calcule M<sub>2</sub> = g R<sup>2</sup> / G.', 'M<sub>2</sub> =', EB.M2, 'kg',
              demo([`M<sub>2</sub> = ${fr('g R<sup>2</sup>', 'G')}`, `= ${fr(`${fmt(EB.g, 2)} × (3 390 × 10<sup>3</sup>)<sup>2</sup>`, '6,67 × 10<sup>−11</sup>')}`, `≈ ${c_(P(sci(EB.M2, 3), 'kg'))}`])),
          ],
          correction: demo([`g = ${fr('4π<sup>2</sup> L', 'T<sub>p</sub><sup>2</sup>')} = ${fr('4π<sup>2</sup> × 1,00', '3,26<sup>2</sup>')} ≈ ${P(fmt(EB.g, 2), MS2)}`, `M<sub>2</sub> = ${fr('g R<sup>2</sup>', 'G')}`, `= ${fr(`${fmt(EB.g, 2)} × (3 390 × 10<sup>3</sup>)<sup>2</sup>`, '6,67 × 10<sup>−11</sup>')}`, `≈ ${c_(P(sci(EB.M2, 3), 'kg'))}`]) }),
        choix('5. Les deux méthodes sont-elles cohérentes ?', [['ok', `Oui : les deux valeurs diffèrent de moins de 1 % (écart relatif ≈ ${fmt(EB.ecart * 100, 1)} %).`], ['non', 'Non : elles diffèrent d\'un facteur 10.'], ['seule', 'On ne peut pas comparer deux méthodes différentes.']], 'ok',
          demo([`> Écart relatif :`, `${fr('|M<sub>1</sub> − M<sub>2</sub>|', 'M<sub>1</sub>')} = ${fr(`|${sci(EB.M1, 3)} − ${sci(EB.M2, 3)}|`, sci(EB.M1, 3))}`, `≈ ${fmt(EB.ecart * 100, 1)} %`, '> Les deux méthodes donnent la même masse, à moins de 1 % près.']), {
            indices: { non: 'Compare les deux valeurs trouvées : même puissance de 10 et nombres très proches.', seule: 'Les deux méthodes donnent la même grandeur, la masse de Mars : on peut calculer leur écart relatif.' } }),
      ] },

    /* ---------- C : transit d'une exoplanète ---------- */
    { id: 'C', groupe: 'bac', titre: 'Transit d\'une exoplanète', desc: 'Période lue sur une courbe de lumière, rayon de l\'orbite par la troisième loi de Kepler',
      contexte: `<p>Lorsqu'une planète passe devant son étoile (vue depuis la Terre), la luminosité de l'étoile baisse légèrement : c'est un <b>transit</b>. On a mesuré la luminosité d'une étoile de masse M = 1,79 × 10<sup>30</sup> kg pendant 12 jours. On suppose l'orbite de la planète circulaire.</p>${figTransit({ T: EC.T, t0: EC.t[0] })}
        <p class="ph-donnees"><b>Données</b>${NB}: G = 6,67 × 10<sup>−11</sup> ${SPL.GU} ; distance Terre-Soleil : 1,496 × 10<sup>11</sup> m ; période d'une planète en orbite circulaire de rayon a autour d'une étoile de masse M : T = 2π ${rac(fr('a<sup>3</sup>', 'G M'))}.</p>`,
      parties: [
        choix('1. Pourquoi la luminosité de l\'étoile baisse-t-elle régulièrement ?', [['ok', 'La planète passe devant l\'étoile à chaque tour : elle en masque une petite partie.'], ['eteint', 'L\'étoile s\'éteint et se rallume.'], ['ombre', 'La Terre passe dans l\'ombre de la planète.']], 'ok',
          '<p>À chaque révolution, la planète passe une fois devant l\'étoile et en masque une petite partie : deux baisses successives sont séparées d\'une période de révolution T.</p>', {
            indices: { eteint: 'Une étoile ne s\'éteint pas tous les quelques jours. La baisse est petite et régulière : quelque chose passe devant.', ombre: 'La planète est très loin de nous et bien trop petite pour faire de l\'ombre à la Terre. C\'est l\'étoile qui est un peu masquée.' } }),
        nombre('2. Lis sur la courbe la période de révolution T de la planète, en jours.', 'T =', EC.T, 'jours',
          demo(['> Les transits ont lieu vers 1,2 j, 4,7 j et 8,2 j. On mesure sur deux périodes, pour être plus précis :', `2T = 8,2 − 1,2 = 7,0 jours`, `⟺ ${c_('T = 3,5 jours')}`]),
          { tol: .15, calc: false, affiche: '3,5', diag: x => (proche(x, 2 * EC.T, .05) ? 'Tu as mesuré deux périodes : divise par 2.' : 'Mesure la durée entre deux baisses successives de luminosité.') }),
        choix('3.a. À partir de l\'expression de la période, le rayon a de l\'orbite s\'exprime :', [['ok', `a = ${rac3(fr('G M T<sup>2</sup>', '4π<sup>2</sup>'))}`], ['inv', `a = ${rac3(fr('4π<sup>2</sup>', 'G M T<sup>2</sup>'))}`], ['carre', `a = ${rac(fr('G M T<sup>2</sup>', '4π<sup>2</sup>'))}`]], 'ok',
          demo([`T = 2π ${rac(fr('a<sup>3</sup>', 'G M'))}`, `⟺ T<sup>2</sup> = ${fr('4π<sup>2</sup> a<sup>3</sup>', 'G M')}`, `⟺ a<sup>3</sup> = ${fr('G M T<sup>2</sup>', '4π<sup>2</sup>')}`, `⟺ ${c_(`a = ${rac3(fr('G M T<sup>2</sup>', '4π<sup>2</sup>'))}`)}`]), { colonne: false, indices: { inv: 'L\'expression est à l\'envers : pars de T<sup>2</sup> = 4π<sup>2</sup> a<sup>3</sup> / (G M) et isole a<sup>3</sup>.', carre: 'On obtient a<sup>3</sup>, pas a<sup>2</sup> : il faut une racine cubique.' } }),
        complexe({ q: '3.b. Calcule le rayon a de l\'orbite de la planète.', label: 'a =', valeur: EC.a, unite: 'm', rel: .03, sci: true,
          reflexe: 'Dans l\'expression de a, T est en secondes : convertis d\'abord les jours en secondes.',
          diag: v => (proche(v, Math.cbrt(G * EC.M * EC.T * EC.T / PI2), .05) ? 'T doit être en secondes, pas en jours.' : proche(v, Math.sqrt(G * EC.M * EC.Ts * EC.Ts / PI2), .05) ? 'C\'est une racine cubique, pas une racine carrée.' : `a = ${rac3(fr('G M T<sup>2</sup>', '4π<sup>2</sup>'))}, avec T en s.`),
          etapes: [
            scient('Convertis T en secondes.', 'T =', EC.Ts, 's', demo(['T = 3,5 × 24 × 3 600', `≈ ${c_(P(sci(EC.Ts, 3), 's'))}`])),
            scient('Calcule a.', 'a =', EC.a, 'm',
              demo([`a = ${rac3(fr(`6,67 × 10<sup>−11</sup> × 1,79 × 10<sup>30</sup> × (${sci(EC.Ts, 3)})<sup>2</sup>`, '4π<sup>2</sup>'))}`, `≈ ${c_(P(sci(EC.a, 2), 'm'))}`])),
          ],
          correction: demo(['T = 3,5 × 24 × 3 600 ≈ ' + P(sci(EC.Ts, 3), 's'), `a = ${rac3(fr('G M T<sup>2</sup>', '4π<sup>2</sup>'))}`, `= ${rac3(fr(`6,67 × 10<sup>−11</sup> × 1,79 × 10<sup>30</sup> × (${sci(EC.Ts, 3)})<sup>2</sup>`, '4π<sup>2</sup>'))}`, `≈ ${c_(P(sci(EC.a, 2), 'm'))}`]) }),
        choix('4. Compare a à la distance Terre-Soleil.', [['23', 'a est environ 23 fois plus petit.'], ['2', 'a est environ 2 fois plus petit.'], ['230', 'a est environ 230 fois plus petit.']], '23',
          demo([`${fr('1,496 × 10<sup>11</sup>', sci(EC.a, 2))} ≈ ${fmt(EC.rapport, 0)}`, '> La planète est environ 23 fois plus proche de son étoile que la Terre du Soleil (plus proche même que Mercure) : c\'est pour cela qu\'elle fait un tour en 3,5 jours seulement.']), {
            indices: { 2: 'Calcule le quotient d<sub>TS</sub> / a, avec les deux distances dans la même unité.', 230: 'Vérifie les puissances de 10 dans le quotient d<sub>TS</sub> / a : tu as un facteur 10 en trop.' } }),
      ] },

    /* ---------- D : la démonstration complète, à remettre dans l'ordre ---------- */
    { id: 'D', groupe: 'demo', titre: 'Reconstruis la démonstration', desc: 'De la seconde loi de Newton jusqu\'à T² / r³ : sept étapes à remettre dans l\'ordre, deux intruses à écarter',
      contexte: `<p>Un satellite de masse m décrit une orbite circulaire de rayon r autour de la Terre, de masse M<sub>T</sub>. On veut démontrer que son mouvement est uniforme, puis établir sa vitesse v, sa période T et le rapport ${fr('T<sup>2</sup>', 'r<sup>3</sup>')}.</p>`,
      parties: [
        partieOrdre({ q: 'Touche les sept étapes de la démonstration dans l\'ordre. Attention : deux étapes sont fausses, laisse-les de côté.',
          etapes: [
            { t: '<b>Système et référentiel.</b> Le satellite, de masse m constante, dans le référentiel géocentrique supposé galiléen.', ind: 'Le système et le référentiel se choisissent en tout premier : la seconde loi de Newton ne s\'applique que dans un référentiel galiléen.' },
            { t: `<b>Bilan des forces.</b> Une seule force : <span class="sp-nobr">${V('F')} = G ${fr('M<sub>T</sub> m', 'r<sup>2</sup>')} ${uN}</span>`, ind: 'Le bilan des forces vient juste après le choix du système et du référentiel : il en faut le résultat dans la seconde loi de Newton.' },
            { t: `<b>Seconde loi de Newton.</b> <span class="sp-nobr">m ${V('a')} = ${V('F')}</span>, donc <span class="sp-nobr">${V('a')} = ${fr('G M<sub>T</sub>', 'r<sup>2</sup>')} ${uN}</span>`, ind: 'La seconde loi de Newton utilise la force du bilan et donne l\'accélération, que l\'on compare ensuite avec le repère de Frenet.' },
            { t: `<b>Repère de Frenet.</b> <span class="sp-nobr">${V('a')} = ${fr('dv', 'dt')} ${uT} + ${fr('v<sup>2</sup>', 'r')} ${uN}</span> ; par identification : ${fr('dv', 'dt')} = 0 (mouvement uniforme) et ${fr('v<sup>2</sup>', 'r')} = ${fr('G M<sub>T</sub>', 'r<sup>2</sup>')}`, ind: 'L\'identification compare deux expressions de l\'accélération : il faut déjà celle de la seconde loi de Newton. Elle prépare le calcul de v.' },
            { t: `<b>Vitesse.</b> v = ${rac(fr('G M<sub>T</sub>', 'r'))}`, ind: 'La vitesse s\'obtient en isolant v dans v<sup>2</sup> / r = G M<sub>T</sub> / r<sup>2</sup>. Elle sert ensuite à établir la période.' },
            { t: `<b>Période.</b> T = ${fr('2π r', 'v')} = 2π ${rac(fr('r<sup>3</sup>', 'G M<sub>T</sub>'))}`, ind: 'La période utilise l\'expression de v : elle vient après elle, et avant le rapport T<sup>2</sup> / r<sup>3</sup>.' },
            { t: `<b>Troisième loi de Kepler.</b> ${fr('T<sup>2</sup>', 'r<sup>3</sup>')} = ${fr('4π<sup>2</sup>', 'G M<sub>T</sub>')}, qui ne dépend pas du satellite`, ind: 'C\'est la conclusion : on élève au carré l\'expression de T.' }],
          intrus: [
            { t: `<b>Forces compensées.</b> La gravitation est compensée par une force dirigée vers l'extérieur : <span class="sp-nobr">Σ${V('F')} = ${V('0')}</span>, donc le mouvement est uniforme`, ind: 'Aucune force n\'est dirigée vers l\'extérieur. Si les forces se compensaient, le mouvement serait rectiligne uniforme (principe d\'inertie).' },
            { t: `<b>Rayon.</b> On remplace r par l'altitude h du satellite : <span class="sp-nobr">v = ${rac(fr('G M<sub>T</sub>', 'h'))}</span>`, ind: 'r se mesure depuis le centre de la Terre : r = R<sub>T</sub> + h, pas h.' }],
          solution: demo(['> 1. Système : le satellite, dans le référentiel géocentrique supposé galiléen.', '> 2. Bilan des forces : la gravitation exercée par la Terre.', `${V('F')} = G ${fr('M<sub>T</sub> m', 'r<sup>2</sup>')} ${uN}`,
            '> 3. Seconde loi de Newton, m constante :', `m ${V('a')} = ${V('F')}`, `⟺ ${V('a')} = ${fr('G M<sub>T</sub>', 'r<sup>2</sup>')} ${uN}`,
            '> 4. Dans le repère de Frenet :', `${V('a')} = ${fr('dv', 'dt')} ${uT} + ${fr('v<sup>2</sup>', 'r')} ${uN}`, `> Selon ${uT} (v est constante, le mouvement est uniforme) :`, `${fr('dv', 'dt')} = 0`, `> Selon ${uN} :`, `${fr('v<sup>2</sup>', 'r')} = ${fr('G M<sub>T</sub>', 'r<sup>2</sup>')}`,
            '> 5. Vitesse :', `v<sup>2</sup> = ${fr('G M<sub>T</sub>', 'r')}`, `⟺ v = ${rac(fr('G M<sub>T</sub>', 'r'))}`,
            '> 6. Période, durée d\'un tour :', `T = ${fr('2π r', 'v')}`, `= 2π ${rac(fr('r<sup>3</sup>', 'G M<sub>T</sub>'))}`,
            '> 7. En élevant au carré :', `T<sup>2</sup> = ${fr('4π<sup>2</sup> r<sup>3</sup>', 'G M<sub>T</sub>')}`, `⟺ ${c_(`${fr('T<sup>2</sup>', 'r<sup>3</sup>')} = ${fr('4π<sup>2</sup>', 'G M<sub>T</sub>')}`)}`]) }),
      ] },
  ];

  Object.assign(SPL, { EXERCICES, GROUPES_EX, VALEURS_EX: { E2, E3, E5, E6, E9, E10, EA, EB, EC } });
})();
