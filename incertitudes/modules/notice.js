/* ============================================================
   Notice d'un appareil numérique : précision Δ donnée par un pourcentage de la valeur lue et un nombre de digits.
   Partagé par « Incertitudes de mesure » (Tle spé, incertitudes/) et sa version STI2D (incertitudes-sti2d/).
     Δ = p % × valeur lue + n × (1 digit)     u(x) = Δ / √3 (formule fournie)
     1 digit = une unité du dernier chiffre affiché
   INC.APPAREILS            { id, nom, gr, unite, x, res (valeur d'un digit), dec, p (%), nd (nombre de digits) }
   INC.MULTIMETRE           lignes de la notice d'un multimètre { id, f (fonction), cal, …, comme un appareil }
   INC.tirerAppareil(id)    appareil avec une nouvelle valeur lue, choisie pour que les arrondis soient sans ambiguïté
   INC.precision(A), INC.ecrireNotice(A), INC.ecrireLu(A)   Δ, « ± (0,5 % + 3 digits) », valeur affichée
   INC.demoDelta(A), INC.demoU(A)                           lignes de calcul pour INC.demo
   INC.figEcran(o)          écran d'un appareil, dernier chiffre encadré : o.val, o.unite, o.nom, o.digit (texte, facultatif)
   INC.tableNotice(L)       tableau de la notice du multimètre
   INC.partiesNotice(A)     { digit, delta, resultat } : parties de question (INC.PARTIES)
   INC.QN                   questions pour les séries : digit(), notice(), ligne(), erreur(), autre()
   INC.coursNotice(o)       étapes du cours (assets/cours.js) ; o.suite = [href, texte], o.fiche = href ;
                           o.partie = 'digit' (digit, de Δ à u) ou 'ligne' (bonne ligne de la notice)
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { fmt, cs, fr, rac, demo, proche, o, fq, hasard, melanger, versCours, ecrireU, ecrireX, resultat, decimales, fig, outil, svg, svgTxt, txt, fl, COUL, ENCRE, ENCRE2, f1 } = INC;
  const WM2 = 'W·m<sup>−2</sup>', MS = 'm·s<sup>−1</sup>';

  /* ---------- Appareils ---------- */
  const APPAREILS = [
    { id: 'volt', nom: 'un voltmètre', gr: 'U', quoi: 'la tension aux bornes d\'une batterie', unite: 'V', x: 12.47, res: .01, dec: 2, p: .5, nd: 3 },
    { id: 'amp', nom: 'un ampèremètre', gr: 'I', quoi: 'l\'intensité dans un circuit', unite: 'mA', x: 245.3, res: .1, dec: 1, p: 1.2, nd: 5 },
    { id: 'ohm', nom: 'un ohmmètre', gr: 'R', quoi: 'la résistance d\'un capteur', unite: 'kΩ', x: 4.68, res: .01, dec: 2, p: .8, nd: 2 },
    { id: 'thermo', nom: 'un thermomètre numérique', gr: 'T', quoi: 'la température d\'une boisson', unite: '°C', x: 37.6, res: .1, dec: 1, p: 1, nd: 2 },
    { id: 'watt', nom: 'un wattmètre', gr: 'P', quoi: 'la puissance d\'un radiateur', unite: 'W', x: 1262, res: 1, dec: 0, p: 1, nd: 5 },
    { id: 'solar', nom: 'un solarimètre', gr: 'E', quoi: 'l\'éclairement reçu par un panneau solaire', unite: WM2, x: 786, res: 1, dec: 0, p: 5, nd: 10 },
    { id: 'anemo', nom: 'un anémomètre', gr: 'v', quoi: 'la vitesse du vent', unite: MS, x: 6.84, res: .01, dec: 2, p: 3, nd: 5 },
    { id: 'lux', nom: 'un luxmètre', gr: 'E', quoi: 'l\'éclairement d\'un bureau', unite: 'lx', x: 842, res: 1, dec: 0, p: 4, nd: 10 },
  ];
  const MULTIMETRE = [
    { id: 'v20', f: 'Tension continue', nomF: 'une tension continue', cal: '20 V', gr: 'U', unite: 'V', max: 20, res: .01, dec: 2, p: .5, nd: 3 },
    { id: 'v200', f: 'Tension continue', nomF: 'une tension continue', cal: '200 V', gr: 'U', unite: 'V', max: 200, res: .1, dec: 1, p: .5, nd: 3 },
    { id: 'a200', f: 'Tension alternative', nomF: 'une tension alternative', cal: '200 V', gr: 'U', unite: 'V', max: 200, res: .1, dec: 1, p: 1.2, nd: 5 },
    { id: 'i200', f: 'Intensité continue', nomF: 'une intensité continue', cal: '200 mA', gr: 'I', unite: 'mA', max: 200, res: .1, dec: 1, p: 1.5, nd: 3 },
    { id: 'i10', f: 'Intensité continue', nomF: 'une intensité continue', cal: '10 A', gr: 'I', unite: 'A', max: 10, res: .01, dec: 2, p: 2, nd: 5 },
  ];
  const ligne = (id, x) => Object.assign({}, MULTIMETRE.find(l => l.id === id), { x });

  const precision = A => A.p / 100 * A.x + A.nd * A.res;
  const uNotice = A => precision(A) / Math.sqrt(3);
  const digits = n => `${n} digit${n > 1 ? 's' : ''}`;
  const ecrireNotice = A => `± (${fmt(A.p)} % + ${digits(A.nd)})`;
  const ecrireLu = A => fmt(A.x, A.dec);
  // Δ écrite avec 3 chiffres significatifs ; le résultat est le même en partant de Δ arrondie à 2 chiffres
  const DL = A => cs(precision(A), 3);
  function net(A) {
    const u = uNotice(A), d = precision(A);
    return [2, 3].every(n => ecrireU(INC.lire(cs(d, n)) / Math.sqrt(3)) === ecrireU(u) && ecrireX(A.x, INC.lire(cs(d, n)) / Math.sqrt(3)) === ecrireX(A.x, u));
  }
  // nouvelle valeur lue, entre 75 % et 125 % de la valeur de départ (ou dans la moitié haute du calibre)
  function tirer(A) {
    for (let k = 0; k < 400; k++) {
      const x = A.max ? A.max * (.25 + .65 * Math.random()) : A.x * (.75 + .5 * Math.random()), B = Object.assign({}, A, { x: +(Math.round(x / A.res) * A.res).toFixed(A.dec) });
      // dernier chiffre jamais nul : on voit bien lequel c'est
      if (net(B) && Math.round(B.x / B.res) % 10) return B;
    }
    return A;
  }
  const tirerAppareil = id => tirer(id ? APPAREILS.find(a => a.id === id) : hasard(APPAREILS));

  /* ---------- Calculs, une étape par ligne ---------- */
  // pourcentage de la valeur lue : 3 chiffres s'ils sont exacts, sinon un de plus (la somme écrite redonne Δ)
  const ecrirePc = A => { const v = A.p / 100 * A.x; return cs(v, proche(v, +v.toPrecision(3), 1e-9) ? 3 : 4); };
  const demoDelta = A => ['> Pourcentage de la valeur lue :', `${fr(fmt(A.p), '100')} × ${ecrireLu(A)} = ${ecrirePc(A)} ${A.unite}`,
    `> 1 digit = ${fmt(A.res)} ${A.unite}, donc :`, `${digits(A.nd)} = ${A.nd} × ${fmt(A.res)}`, `= ${fmt(A.nd * A.res)} ${A.unite}`,
    '> On ajoute :', `Δ = ${ecrirePc(A)} + ${fmt(A.nd * A.res)}`, `= ${DL(A)} ${A.unite}`];
  const demoU = A => [`u(${A.gr}) = ${fr('Δ', rac('3'))}`, `= ${fr(DL(A), rac('3'))}`, `= ${ecrireU(uNotice(A))} ${A.unite}`];

  /* ---------- Écran d'un appareil : le dernier chiffre est encadré ---------- */
  function figEcran(a) {
    return fig(Wt => {
      const W = Math.min(Wt, 400), T = 46, v = String(a.val).replace(/[\s\u00a0\u202f]/g, ''), lc = c => (c === ',' ? 13 : 28), nu = String(a.unite).replace(/<[^>]+>/g, '').length;
      const larg = [...v].reduce((s, c) => s + lc(c), 0), lu = nu * 11 + 8, x0 = (W - larg - lu - 8) / 2, y = 82, H = a.digit === false ? 116 : 150;
      let c = `<rect x="6" y="4" width="${W - 12}" height="104" rx="14" fill="#f3f1ec" stroke="${ENCRE2}" stroke-width="1.4"/>` + txt(20, 23, a.nom || '', { t: 13, g: 700 }) + (a.cal ? txt(W - 20, 23, `calibre ${a.cal}`, { t: 13, g: 700, a: 'end' }) : '');
      c += `<rect x="18" y="32" width="${W - 36}" height="64" rx="6" fill="#ffffff" stroke="${ENCRE}" stroke-width="1.2"/>`;
      let x = x0, xd = 0;
      [...v].forEach((k, i) => {
        const l = lc(k), der = i === v.length - 1;
        if (der) { xd = x + l / 2; if (a.digit !== false) c += `<rect x="${f1(x - 1)}" y="40" width="${l + 2}" height="49" rx="5" fill="${COUL.refFond}" stroke="${COUL.ref}" stroke-width="2"/>`; }
        c += txt(x + l / 2, y, k, { t: T, g: 700, c: ENCRE, a: 'middle' }); x += l;
      });
      c += txt(x + 10, y, svgTxt(a.unite, 20), { t: 20, g: 700, c: ENCRE });
      if (a.digit !== false) {
        const t = a.digit || 'dernier chiffre', lt = t.length * 7.6, xt = Math.min(Math.max(xd, lt / 2 + 8), W - lt / 2 - 8);
        c += fl(xd, 126, xd, 93, COUL.ref, { ep: 2, lt: 9 }) + txt(xt, 143, t, { t: 14, g: 800, c: COUL.ref, a: 'middle' });
      }
      return svg(W, H, c, `Écran : ${v} ${String(a.unite).replace(/<[^>]+>/g, '')}${a.digit ? '. ' + a.digit : ''}`);
    });
  }

  /* même tension mesurée sur trois calibres : la valeur d'un digit change */
  const outilCalibres = () => outil(z => {
    const C = [{ cal: '20 V', v: '12,47', r: .01 }, { cal: '200 V', v: '12,5', r: .1 }, { cal: '600 V', v: '12', r: 1 }];
    z.innerHTML = `<p><b>Change de calibre</b> et regarde ce que vaut 1 digit :</p><div class="inc-seg" role="group" aria-label="Calibre du voltmètre">${C.map((c, i) => `<button type="button" data-c="${i}">${c.cal}</button>`).join('')}</div><div data-z aria-live="polite"></div>`;
    const montrer = i => {
      const c = C[i];
      z.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.c === i)));
      z.querySelector('[data-z]').innerHTML = figEcran({ val: c.v, unite: 'V', nom: 'Voltmètre', cal: c.cal, digit: `1 digit = ${fmt(c.r)} V` }) + `<p class="inc-centre">3 digits = 3 × ${fmt(c.r)} V = <b>${fmt(3 * c.r)} V</b></p>`;
    };
    z.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => montrer(+b.dataset.c); });
    montrer(0);
  });

  const tableNotice = (L, choix) => `<div class="ph-defile"><table class="inc-tab inc-notice"><thead><tr><th>Fonction</th><th>Calibre</th><th>1 digit</th><th>Précision Δ</th></tr></thead><tbody>${(L || MULTIMETRE).map(l =>
    `<tr${choix === l.id ? ' class="choisie"' : ''}><td>${l.f}</td><td class="inc-nobr">${l.cal}</td><td class="inc-nobr">${fmt(l.res)} ${l.unite}</td><td>${ecrireNotice(l)}</td></tr>`).join('')}</tbody></table></div>`;

  /* ---------- Parties de question ---------- */
  const FU = gr => `u(${gr}) = ${fr('Δ', rac('3'))}`;
  function partiesNotice(A) {
    const d = precision(A), pc = A.p / 100 * A.x, dg = A.nd * A.res, der = +String(ecrireLu(A)).slice(-1);
    return {
      digit: fq.nombre('Que vaut 1 digit sur cet écran ?', '1 digit =', A.res, A.unite, { signe: false, tol: A.res * 1e-6, affiche: fmt(A.res),
        diag: v => (v === der ? `${der} est le dernier chiffre. Un digit, c'est <b>une unité</b> de ce chiffre : de combien change la valeur s'il augmente de 1 ?` : proche(v, A.res * 10, .001) || proche(v, A.res / 10, .001) ? 'Regarde la place du dernier chiffre affiché : unités, dixièmes, centièmes ?' : v === A.nd ? 'C\'est le nombre de digits de la notice. On demande la valeur d\'un seul.' : 'De combien change la valeur affichée quand le dernier chiffre augmente de 1 ?'),
        solution: `<p>Le dernier chiffre est celui des ${A.dec === 2 ? 'centièmes' : A.dec === 1 ? 'dixièmes' : 'unités'} : 1 digit = ${fmt(A.res)} ${A.unite}.</p>` }),
      delta: fq.nombre('Calcule la précision Δ.', 'Δ =', d, A.unite, { signe: false, calc: true, rel: .021, affiche: DL(A),
        diag: v => (proche(v, pc, .02) ? `Tu as oublié les ${digits(A.nd)}.` : proche(v, dg, .02) ? `Tu as oublié les ${fmt(A.p)} % de la valeur lue.`
          : proche(v, pc + A.nd, .01) ? `${digits(A.nd)}, ce n'est pas ${A.nd} ${A.unite} : 1 digit vaut ${fmt(A.res)} ${A.unite}.`
            : proche(v, pc + A.res, .01) ? `Il y a ${digits(A.nd)}, pas un seul.` : proche(v, A.p + dg, .01) || proche(v, A.p + A.nd, .01) ? `Le pourcentage s'applique à la valeur lue : calcule ${fmt(A.p)} % de ${ecrireLu(A)}.`
              : proche(v, pc * 100 + dg, .01) ? `${fmt(A.p)} %, c'est ${fmt(A.p)} ÷ 100.` : proche(v, pc + dg * 10, .01) || proche(v, pc + dg / 10, .01) ? 'Vérifie la valeur d\'un digit : c\'est la place du dernier chiffre affiché.' : proche(v, d / Math.sqrt(3), .02) ? 'C\'est déjà u : on demande d\'abord Δ.' : `Δ = ${fmt(A.p)} % de la valeur lue + ${digits(A.nd)}.`),
        solution: demo(demoDelta(A)) }),
      resultat: { type: 'resultat', q: `Calcule u(${A.gr}), puis écris le résultat.`, nom: A.gr, x: A.x, u: uNotice(A), unite: A.unite,
        diag: (vx, vu) => (vu == null ? '' : proche(vu, d, .02) ? 'C\'est Δ : divise par √3.' : proche(vu, d / 3, .02) ? 'Divise par √3, pas par 3.' : proche(vu, d / Math.sqrt(3), .06) ? '' : 'Vérifie le calcul : u = Δ ÷ √3.'),
        solution: demo(demoU(A)) + `<p class="inc-res">${resultat(A.gr, A.x, uNotice(A), A.unite)}</p>` },
    };
  }
  const majuscule = t => t.charAt(0).toUpperCase() + t.slice(1);
  const enonceNotice = A => `<p>On mesure ${A.quoi} avec ${A.nom}.</p>${figEcran({ val: ecrireLu(A), unite: A.unite, nom: majuscule(A.nom.replace(/^une? /, '')), digit: false })}<p>Notice : précision Δ = ${ecrireNotice(A)}.</p>`;

  /* ---------- Questions pour les séries ---------- */
  let dernier = '';
  // deux questions de suite ne portent pas sur le même appareil
  const autreAppareil = () => { const A = tirer(hasard(APPAREILS.filter(a => a.id !== dernier))); dernier = A.id; return A; };
  const QN = {
    digit() {
      const A = autreAppareil();
      return { theme: 'La valeur d\'un digit', enonce: enonceNotice(A), parties: [partiesNotice(A).digit,
        fq.nombre(`Que valent ${digits(A.nd)} ?`, `${digits(A.nd)} =`, A.nd * A.res, A.unite, { signe: false, tol: A.res * 1e-6, affiche: fmt(A.nd * A.res), diag: v => (v === A.nd ? `1 digit ne vaut pas 1 ${A.unite} ici.` : `Multiplie la valeur d'un digit par ${A.nd}.`), solution: demo([`${A.nd} × ${fmt(A.res)} = ${fmt(A.nd * A.res)} ${A.unite}`]) })] };
    },
    notice() {
      const A = autreAppareil(), P = partiesNotice(A);
      return { theme: 'Notice d\'un appareil', enonce: enonceNotice(A) + `<p>Formule fournie : ${FU(A.gr)}</p>`, parties: [P.delta, P.resultat] };
    },
    ligne() {
      const A = tirer(hasard(MULTIMETRE)), P = partiesNotice(A);
      return { theme: 'Choisir la bonne ligne', enonce: `<p>On mesure ${A.nomF} sur le calibre ${A.cal}. Le multimètre affiche ${ecrireLu(A)} ${A.unite}.</p>${tableNotice()}<p>Formule fournie : ${FU(A.gr)}</p>`, parties: [
        fq.choix('Quelle précision faut-il utiliser ?', MULTIMETRE.filter((l, i, a) => a.findIndex(k => ecrireNotice(k) === ecrireNotice(l) && k.res === l.res) === i).map(l => o(ecrireNotice(l) + l.res, `${ecrireNotice(l)}, 1 digit = ${fmt(l.res)} ${l.unite}`)), ecrireNotice(A) + A.res, { colonne: true, melanger: false, indice: `Cherche la ligne « ${A.f} », puis le calibre ${A.cal}.`, solution: tableNotice(MULTIMETRE, A.id) }), P.delta, P.resultat] };
    },
    erreur() {
      const A = autreAppareil(), pc = A.p / 100 * A.x, dg = A.nd * A.res;
      const F = [
        { v: pc + A.nd, id: 'd', quand: A.res < 1 }, { v: pc, id: 'o', quand: true }, { v: A.p + dg, id: 'p', quand: Math.abs(A.p - pc) > .1 * pc }].filter(f => f.quand), f = hasard(F);
      return { theme: 'Trouver l\'erreur', enonce: enonceNotice(A) + `<p>Un élève écrit : <b>Δ = ${cs(f.v, 3)} ${A.unite}</b>.</p>`, parties: [
        fq.choix('Quelle erreur a-t-il faite ?', [o('d', `Il a compté 1 digit = 1 ${A.unite}.`), o('o', 'Il a oublié les digits.'), o('p', `Il a pris ${fmt(A.p)} ${A.unite} au lieu de ${fmt(A.p)} % de la valeur lue.`), o('r', 'Il a oublié de diviser par √3.')], f.id, { colonne: true, melanger: false, indices: { r: 'Δ ne se divise pas par √3 : c\'est pour passer de Δ à u.' }, indice: `Calcule séparément ${fmt(A.p)} % de ${ecrireLu(A)} et ${digits(A.nd)}, puis compare.`, solution: demo(demoDelta(A)) }), partiesNotice(A).resultat] };
    },
    // notices plus simples : une valeur fixe, ou un pourcentage seul
    autre() {
      const S = hasard([{ t: 'La notice d\'un thermomètre indique « précision : ± 0,5 °C ». On lit T = 21,4 °C.', gr: 'T', x: 21.4, d: .5, U: '°C', l: ['Δ = 0,5 °C'] }, { t: 'La notice d\'un sonomètre indique « précision : ± 1,5 dB ». On lit L = 68,3 dB.', gr: 'L', x: 68.3, d: 1.5, U: 'dB', l: ['Δ = 1,5 dB'] },
        { t: 'La notice d\'un capteur de pression indique « précision : ± 2 % de la valeur lue ». On lit p = 3,45 bar.', gr: 'p', x: 3.45, d: .069, U: 'bar', l: [`Δ = ${fr('2', '100')} × 3,45`, '= 0,069 bar'] }, { t: 'La notice d\'un débitmètre indique « précision : ± 3 % de la valeur lue ». On lit D = 12,6 L·min<sup>−1</sup>.', gr: 'D', x: 12.6, d: .378, U: 'L·min<sup>−1</sup>', l: [`Δ = ${fr('3', '100')} × 12,6`, '= 0,378 L·min<sup>−1</sup>'] }]);
      return { theme: 'Une notice plus simple', enonce: `<p>${S.t}</p><p>Formule fournie : ${FU(S.gr)}</p>`, parties: [{ type: 'resultat', q: `Calcule u(${S.gr}), puis écris le résultat.`, nom: S.gr, x: S.x, u: S.d / Math.sqrt(3), unite: S.U,
        diag: (vx, vu) => (vu == null ? '' : proche(vu, S.d, .02) ? 'C\'est Δ : divise par √3.' : proche(vu, 2 / Math.sqrt(3), .02) || proche(vu, 3 / Math.sqrt(3), .02) ? 'Calcule d\'abord le pourcentage de la valeur lue.' : ''),
        solution: demo(S.l.concat([`u(${S.gr}) = ${fr(fmt(S.d), rac('3'))}`, `= ${ecrireU(S.d / Math.sqrt(3))} ${S.U}`])) + `<p class="inc-res">${resultat(S.gr, S.x, S.d / Math.sqrt(3), S.U)}</p>` }] };
    },
  };

  /* ---------- Cours ---------- */
  function coursNotice(opts) {
    const { exemple } = window.COURS, V = APPAREILS[0], AM = APPAREILS[1], OH = APPAREILS[2], TH = APPAREILS[3], WA = APPAREILS[4];
    const ex = A => `<p>On mesure ${A.quoi} avec ${A.nom}. Notice : Δ = ${ecrireNotice(A)}.</p>${figEcran({ val: ecrireLu(A), unite: A.unite, nom: majuscule(A.nom.replace(/^une? /, '')), digit: `1 digit = ${fmt(A.res)} ${A.unite}` })}${demo(demoDelta(A).concat(['> Formule fournie :'], demoU(A)))}<p class="inc-res">${resultat(A.gr, A.x, uNotice(A), A.unite)}</p>`;
    function etape1(c_) {
      const carte = c_.carte('1. Qu\'est-ce qu\'un digit ?');
      c_.ajouter(carte, `<div class="cours-bloc">
          <div class="cle"><p><b class="cle-titre">1 digit</b> = <b>une unité du dernier chiffre affiché</b>.</p><p>C'est le plus petit changement que l'écran peut montrer.</p></div>
          ${figEcran({ val: '12,47', unite: 'V', nom: 'Voltmètre', digit: '1 digit = 0,01 V' })}
          <p>Le dernier chiffre est celui des centièmes : quand il augmente de 1, on passe de 12,47 V à 12,48 V. Donc 1 digit = 0,01 V.</p>
          <div class="crs-attention"><p><b class="cle-titre">« 3 digits »</b>, ce n'est ni 3 V, ni 3 chiffres sur l'écran.</p><p>C'est 3 fois la valeur d'un digit : 3 × 0,01 V = 0,03 V.</p></div>
          ${outilCalibres()}
          <p>Sur un calibre trop grand, un digit vaut plus : la mesure est moins précise.</p>
        </div>
        ${exemple(`<div class="ph-defile"><table class="inc-tab"><thead><tr><th>Écran</th><th>1 digit</th><th>5 digits</th></tr></thead><tbody>
          <tr><td class="inc-nobr">245,3 mA</td><td class="inc-nobr">0,1 mA</td><td class="inc-nobr">0,5 mA</td></tr><tr><td class="inc-nobr">4,68 kΩ</td><td class="inc-nobr">0,01 kΩ</td><td class="inc-nobr">0,05 kΩ</td></tr>
          <tr><td class="inc-nobr">1 245 W</td><td class="inc-nobr">1 W</td><td class="inc-nobr">5 W</td></tr><tr><td class="inc-nobr">8,30 V</td><td class="inc-nobr">0,01 V</td><td class="inc-nobr">0,05 V</td></tr></tbody></table></div><p>8,30 V : le zéro affiché compte, le dernier chiffre est bien celui des centièmes.</p>`, 'Exemples')}`);
      const nb = (q, v, U, d, s) => versCours(fq.nombre(q, '', v, U, { signe: false, tol: v * 1e-6, affiche: fmt(v), diag: d, solution: s }));
      c_.aToi(carte, [
        { titre: 'Un thermomètre', enonce: figEcran({ val: '21,4', unite: '°C', nom: 'Thermomètre', digit: false }), parties: [
          nb('Que vaut 1 digit ?', .1, '°C', v => (v === 4 ? '4 est le dernier chiffre. De combien change la température quand il augmente de 1 ?' : v === 1 ? 'Le dernier chiffre est celui des dixièmes.' : 'Le dernier chiffre est celui des dixièmes : après 21,4 vient 21,5.'), '<p>Après 21,4 vient 21,5 : 1 digit = 0,1 °C.</p>'),
          nb('La notice parle de 2 digits. Combien cela fait-il ?', .2, '°C', v => (v === 2 ? '2 digits, ce n\'est pas 2 °C : 1 digit vaut 0,1 °C.' : 'Multiplie la valeur d\'un digit par 2.'), demo(['2 × 0,1 = 0,2 °C'])) ] },
        { titre: 'Un wattmètre', enonce: figEcran({ val: '1840', unite: 'W', nom: 'Wattmètre', digit: false }), parties: [
          nb('Combien valent 5 digits ?', 5, 'W', v => (v === 50 ? 'Le dernier chiffre est le 0, celui des unités : 1 digit = 1 W.' : 'Le dernier chiffre est celui des unités : 1 digit = 1 W.'), demo(['> Dernier chiffre : les unités.', '1 digit = 1 W', '5 digits = 5 W'])) ] },
        { titre: 'Un ampèremètre', enonce: figEcran({ val: '0,250', unite: 'A', nom: 'Ampèremètre', digit: false }), parties: [
          nb('Combien valent 3 digits ?', .003, 'A', v => (proche(v, .03, .001) ? 'Le dernier chiffre est le 0 : c\'est celui des millièmes.' : v === 3 ? '3 digits, ce n\'est pas 3 A.' : 'Le dernier chiffre affiché est celui des millièmes.'), demo(['> Dernier chiffre : les millièmes.', '1 digit = 0,001 A', '3 digits = 0,003 A'])) ] }]);
      return carte;
    }
    function etape2(c_) {
      const carte = c_.carte('2. De la notice à l\'incertitude-type');
      c_.ajouter(carte, `<div class="cours-bloc">
          <p>La notice donne la précision Δ de l'appareil, par exemple :</p><p class="ph-formule grand">Δ = ± (0,5 % + 3 digits)</p>
          <div class="cle"><p>Δ est la somme de deux termes :</p><ul class="inc-liste"><li><b>le pourcentage</b>, appliqué à la <b>valeur lue</b> ;</li><li><b>les digits</b>, convertis dans l'unité de la mesure.</li></ul>
            <p>Puis on calcule l'incertitude-type avec la formule fournie :</p><p class="ph-formule">u(x) = ${fr('Δ', rac('3'))}</p></div>
          <p>Autres écritures possibles :</p>
          <div class="ph-defile"><table class="inc-tab"><thead><tr><th>Notice</th><th>Précision Δ</th></tr></thead><tbody><tr><td class="inc-nobr">± 0,5 °C</td><td>directement 0,5 °C</td></tr><tr><td class="inc-nobr">± 2 %</td><td>2 % de la valeur lue</td></tr><tr><td class="inc-nobr">± (0,8 % + 2 dgt)</td><td>0,8 % de la valeur lue + 2 digits</td></tr></tbody></table></div>
        </div>
        ${exemple(ex(V), 'Exemple 1 : un voltmètre')}${exemple(ex(AM), 'Exemple 2 : un ampèremètre')}`);
      const T = partiesNotice(TH), O = partiesNotice(OH), W = partiesNotice(WA);
      c_.aToi(carte, [
        { titre: 'Un thermomètre numérique', enonce: enonceNotice(TH) + `<p>Formule fournie : ${FU('T')}</p>`, parties: [
          versCours(fq.nombre('Calcule d\'abord 1 % de la valeur lue.', '', .376, '°C', { signe: false, rel: .03, affiche: '0,376', diag: v => (v === 1 ? '1 % de 37,6 °C, pas 1 °C.' : 'Calcule 1 ÷ 100 × 37,6.'), solution: demo([`${fr('1', '100')} × 37,6 = 0,376 °C`]) })),
          versCours(T.delta), versCours(T.resultat)] },
        { titre: 'Un ohmmètre', enonce: enonceNotice(OH) + `<p>Formule fournie : ${FU('R')}</p>`, parties: [versCours(O.delta), versCours(O.resultat)] },
        { titre: 'Un wattmètre', enonce: enonceNotice(WA) + `<p>Formule fournie : ${FU('P')}</p>`, parties: [versCours(W.delta), versCours(W.resultat)] }]);
      return carte;
    }
    function etape3(c_) {
      const carte = c_.carte('Choisir la bonne ligne de la notice'), B = ligne('v200', 48.6), I = ligne('i10', 8.24), P = partiesNotice(I);
      c_.ajouter(carte, `<div class="cours-bloc">
          <p>Un multimètre a plusieurs fonctions et plusieurs calibres. La précision dépend des deux.</p>${tableNotice()}
          <div class="cle"><p>1. Je cherche la <b>fonction</b> : tension ou intensité, continue ou alternative.</p><p>2. Je cherche le <b>calibre</b> utilisé.</p><p>3. Je lis la précision Δ sur cette ligne.</p></div>
        </div>
        ${exemple(`<p>On mesure une tension continue sur le calibre 200 V. L'écran affiche 48,6 V.</p>${tableNotice(MULTIMETRE, 'v200')}${demo(demoDelta(B).concat(demoU(B)))}<p class="inc-res">${resultat('U', B.x, uNotice(B), 'V')}</p>`)}`);
      c_.aToi(carte, [{ titre: 'L\'intensité d\'un panneau solaire', enonce: `<p>On mesure une intensité continue sur le calibre 10 A. L'écran affiche 8,24 A.</p>${tableNotice()}<p>Formule fournie : ${FU('I')}</p>`, parties: [
        versCours(fq.choix('Quelle ligne de la notice faut-il utiliser ?', MULTIMETRE.map(l => o(l.id, `${l.f}, calibre ${l.cal}`)), 'i10', { colonne: true, melanger: false, indices: { i200: 'C\'est la bonne fonction, mais pas le bon calibre.' }, indice: 'On mesure une intensité, en ampères.', solution: `<p>Δ = ${ecrireNotice(I)} et 1 digit = 0,01 A.</p>` })), versCours(P.delta), versCours(P.resultat)] }]);
      return carte;
    }
    function aRetenir(c_) {
      const carte = c_.carte('À retenir');
      c_.ajouter(carte, (opts.partie === 'ligne'
        ? `<div class="cle"><p>La précision dépend de la fonction et du calibre du multimètre.</p><p>Je lis Δ sur la ligne de la fonction et du calibre utilisés.</p></div><div class="cle"><p>1 digit = une unité du dernier chiffre affiché : sa valeur change avec le calibre.</p></div>`
        : `<div class="cle"><p>1 digit = une unité du dernier chiffre affiché.</p></div><div class="cle"><p>Δ = pourcentage de la valeur lue + nombre de digits × valeur d'un digit.</p></div><div class="cle"><p class="ph-formule">u(x) = ${fr('Δ', rac('3'))}</p><p>Cette formule est fournie.</p></div>`) + `
        <div class="er-actions"><a class="btn-primary" style="text-decoration:none" href="${opts.suite[0]}">${opts.suite[1]}</a><a class="btn-secondary" style="text-decoration:none" href="${opts.fiche}">Fiche récapitulative</a></div>`);
      return carte;
    }
    return opts.partie === 'ligne' ? [etape3, aRetenir] : [etape1, etape2, aRetenir];
  }

  Object.assign(INC, { APPAREILS, MULTIMETRE, ligneNotice: ligne, tirerAppareil, precision, uNotice, ecrireNotice, ecrireLu, demoDelta, demoU, figEcran, tableNotice, partiesNotice, enonceNotice, QN, coursNotice, FU, WM2 });
})();
