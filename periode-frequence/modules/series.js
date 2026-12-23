/* ============================================================
   Module 4 : entraînement (série de 10 questions notée sur 20)
   PF.questionsSerie() → 10 questions : quatre mesures complètes (A, B, C) et six questions
   d'une seule étape (D, E) :
     A. signal à l'axe gradué : T tombe sur des valeurs écrites (une ou plusieurs périodes), puis f ;
     B. signal « papier » à l'échelle : règle, tableau, n périodes, puis f ;
     C. oscilloscope (simulateur du module 3) : en comptant les carreaux ou avec les curseurs, puis f ;
     D. T ↔ f : f à partir de T (ms, µs), T à partir de f (Hz, kHz) ;
     E. trouver le signal non périodique, juger un motif surligné, choisir la base de temps,
        comparer deux fréquences sur deux écrans.
   Dans A et B, la méthode de mesure est au choix (lecture directe ou règle et tableau), avec la même
   règle d'acceptation que dans le module 2 ; T n'est pas dessinée sur le graphique et le tableau
   a une case pour n (vide : n = 1).
   ============================================================ */
(function () {
  'use strict';

  const fmt = PF.fmt, hasard = PF.hasard, el = PF.el;
  const AY = { min: -1.5, max: 1.5, pas: 0.5, nom: 'u', unite: 'V' };
  const G = { symbole: 'T', nom: 'période', noms: 'périodes' };
  const entre = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const SOURCES = {
    sinus: 'un microphone placé devant un diapason', triangle: 'un générateur de signaux (GBF)', clarinette: 'un microphone placé devant une clarinette',
    trompette: 'un microphone placé devant une trompette', carre: 'un générateur de signaux (GBF)', ecg: 'un électrocardiographe (activité du cœur)',
  };

  // périodes (ms) que chaque instrument peut produire ; en dehors, le signal vient d'un GBF
  const DOMAINES = { sinus: [1, 4.2], clarinette: [0.6, 6.5], trompette: [1, 6] };
  // forme et source d'un signal de période T (en ms) : jamais un instrument à une fréquence impossible
  function source(T) {
    const f = hasard(['sinus', 'triangle', 'clarinette', 'trompette']), d = DOMAINES[f];
    if (!d || (T >= d[0] && T <= d[1])) return { forme: f, texte: SOURCES[f] };
    return { forme: hasard(['sinus', 'triangle']), texte: SOURCES.triangle };
  }

  /* ---------- Partie « mesurer T » sur un graphique LG, suivie des parties de la fréquence ----------
     Les parties de la fréquence sont fabriquées une fois T connue (valeur de l'élève, ou réponse affichée). */
  function questionGraphique(def, o) {
    const u = def.axeX.unite, T = def.signal.periode;
    const nFreq = u === 's' ? 1 : 2;
    const q = { theme: o.theme, consigne: o.consigne, enonce: o.enonce, parties: [], def };   // def : utile pour vérifier l'application
    let Tval = null;
    const remplirFrequence = v => {
      const pf = PF.partiesFrequence({ T: +v.toPrecision(3), unite: u, exact: T });
      for (let i = 0; i < nFreq; i++) q.parties[1 + i] = pf[i];
    };
    const partie = {
      type: 'perso',
      q: 'Détermine la période T du signal (méthode au choix).',
      monter(zone, api) {
        const lg = LG.poserQuestion(zone, def, {
          choixMethode: true, methode: o.methode, frequence: true, lienRegle: PF.revois(['lecture']),
          boutonSuivant: false, boutonSolution: false, sansPoints: true,
          onErreur() { api.compter(); },
          onFini(tot, max, info) { Tval = info.valeur; remplirFrequence(info.valeur); api.reussi(true); },
        });
        return {
          montrer() {
            lg.detruire();
            Tval = T; remplirFrequence(T);
            zone.innerHTML = LG.figure(def, [], true);
            partie.solution = `<p class="pf-corr">${o.correction}</p>`;   // dans l'encadré « Réponse »
          },
        };
      },
    };
    q.parties.push(partie);
    for (let i = 0; i < nFreq; i++) q.parties.push(null);         // remplacées une fois T connue
    q.bilan = o.bilan;
    return q;
  }

  /* ---------- A. Signal à l'axe gradué : n périodes tombent sur des valeurs écrites ---------- */
  function axeGradue() {
    const cas = hasard([
      { T: 4, pas: 2 }, { T: 5, pas: 1 }, { T: 2.5, pas: 2 }, { T: 1.5, pas: 1 }, { T: 6, pas: 2 },
      { T: 0.4, pas: 0.2 }, { T: 20, pas: 10 }, { T: 0.8, pas: 0.5, unite: 's', forme: 'ecg' }, { T: 2.4, pas: 2 },
    ]);
    const src = cas.forme ? { forme: cas.forme, texte: SOURCES[cas.forme] } : source(cas.T), forme = src.forme;
    // plus petit nombre de périodes qui tombe sur une graduation écrite
    let nB = 1;
    while (Math.abs(nB * cas.T / cas.pas - Math.round(nB * cas.T / cas.pas)) > 1e-9) nB++;
    const g0 = cas.pas * entre(1, 2), max = cas.pas * Math.ceil((g0 + Math.max(nB, 3) * cas.T + 0.4 * cas.T) / cas.pas);
    const unite = cas.unite || 'ms';
    const def = {
      type: 'periode', caseN: true, sansReperage: true, grandeur: G,
      axeX: { min: 0, max, pas: cas.pas, nom: 't', unite, libelle: 't' },
      axeY: forme === 'ecg' ? { min: -0.5, max: 1.5, pas: 0.5, nom: 'u', unite: 'mV' } : AY,
      signal: { forme, periode: cas.T, ampl: forme === 'ecg' ? 1.2 : 1.1, phase: PF.phaseSommet(forme, cas.T, g0) },
      unites: ['cm', 'mm', unite, unite === 's' ? 'ms' : 's', forme === 'ecg' ? 'mV' : 'V'],
    };
    const f = 1 / (cas.T * (unite === 's' ? 1 : 1e-3));
    return questionGraphique(def, {
      theme: 'Signal à l\'axe gradué', methode: 'directe',
      consigne: 'Détermine la période T, puis la fréquence f du signal.',
      enonce: `<p>Tension délivrée par ${src.texte}.</p>`,
      correction: `${nB > 1 ? `${nB} périodes tombent sur des graduations écrites : ${nB}T = ${fmt(nB * cas.T)} ${unite}, donc T = ${fmt(nB * cas.T)} / ${nB} = ` : 'Une période tombe sur des graduations écrites : T = '}<b>${fmt(cas.T)} ${unite}</b>.`,
      bilan: `T = ${fmt(cas.T)} ${unite} et f = 1 / T ${PF.egal(f)} ${PF.court(f)} Hz.`,
    });
  }

  /* ---------- B. Signal « papier » à l'échelle : valeurs non lisibles directement ---------- */
  function papier() {
    const ecg = Math.random() < 0.2;
    const unite = ecg ? 's' : 'ms', pas = ecg ? 0.5 : hasard([1, 2]);
    let T, max, ok = false;
    // période à trois chiffres significatifs, aucun nombre de périodes ne tombe sur une graduation
    while (!ok) {
      T = ecg ? entre(62, 110) / 100 : entre(160, 420) / 100;
      max = pas * Math.round(4.3 * T / pas);
      const mm = 154 / max, nLim = Math.floor(159 / (T * mm));
      ok = max >= 4 * pas;
      for (let n = 1; n <= nLim && ok; n++) {
        const q = n * T / pas;
        if (Math.abs(q - Math.round(q)) * pas * mm < 0.8) ok = false;
      }
    }
    const src = ecg ? null : source(T), forme = ecg ? 'ecg' : src.forme;
    const def = {
      type: 'periode', caseN: true, sansReperage: true, grandeur: G,
      axeX: { min: 0, max, pas, nom: 't', unite, libelle: 't' },
      axeY: ecg ? { min: -0.5, max: 1.5, pas: 0.5, nom: 'u', unite: 'mV' } : AY,
      signal: { forme, periode: T, ampl: ecg ? 1.2 : 1.1, phase: Math.random() * T * 0.5 },
      unites: ['cm', 'mm', unite, unite === 's' ? 'ms' : 's', ecg ? 'mV' : 'V'],
    };
    const R = LG.repere(def), A = LG.analyser(def, R), f = 1 / (T * (unite === 's' ? 1 : 1e-3));
    return questionGraphique(def, {
      theme: 'Signal à l\'échelle', methode: 'regle',
      consigne: 'Détermine la période T, puis la fréquence f du signal.',
      enonce: `<p>Tension délivrée par ${ecg ? SOURCES.ecg : src.texte}. Les périodes ne tombent pas sur des valeurs écrites de l'axe.</p>`,
      correction: `On mesure à la règle l'échelle et ${A.nMax} périodes, puis le tableau de proportionnalité donne ${A.nMax > 1 ? `${A.nMax}T ≈ ${PF.court(A.nMax * T)} ${unite}, donc ` : ''}<b>T ≈ ${PF.court(T)} ${unite}</b>.`,
      bilan: `T ≈ ${PF.court(T)} ${unite} et f = 1 / T ≈ ${PF.court(f)} Hz.`,
    });
  }

  /* ---------- C. Oscilloscope : en comptant les carreaux ou avec les curseurs ---------- */
  function oscilloscope() {
    const base = hasard([0.1, 0.2, 0.5, 1, 5]);
    // le plus souvent, la période se compte au cinquième de carreau ; sinon, seuls les curseurs conviennent
    const net = Math.random() < 0.8;
    const q1 = net ? hasard([2, 2.5, 3, 3.2, 4, 4.4, 5, 6]) : hasard([2.37, 3.63, 4.27, 2.83]);
    const T = +(q1 * base).toPrecision(4), forme = hasard(['sinus', 'clarinette', 'trompette']);
    const c0 = entre(2, 12) / 10;
    const sit = { signal: { forme, periode: T, ampl: entre(5, 9) / 2, phase: PF.phaseSommet(forme, T, c0 * base) }, baseTemps: base, sensibilite: 2 };
    const u = OSC.unite(base), Tu = OSC.enU(T, u);
    const q = { theme: 'Oscilloscope', consigne: 'Détermine la période T du signal sur l\'écran, puis sa fréquence f.',
      enonce: '<p>Réglages affichés sous l\'écran : sensibilité verticale (CH1) à gauche, base de temps (Time) à droite.</p>', parties: [], sit, c0, net };
    const remplir = v => { const pf = PF.partiesFrequence({ T: +v.toPrecision(3), unite: u, exact: Tu }); q.parties[1] = pf[0]; q.parties[2] = pf[1]; };
    const partie = {
      type: 'perso',
      q: 'Mesure la période T (méthode au choix).',
      monter(zone, api) {
        const fig = el('div'), ch = el('div');
        zone.appendChild(fig); zone.appendChild(ch);
        const oq = OSC.question({ figure: fig, champs: ch }, sit, {
          methodes: ['carreaux', 'curseurs'], methode: 'carreaux',
          onErreur() { api.compter(); },
          onFini(t, info) { remplir(info.Tu); api.reussi(true); },
        });
        return {
          montrer() {
            const r = oq.montrer(), k = r.k, d = +(k * q1 * OSC.enU(base, u)).toPrecision(4);
            remplir(Tu);
            ch.innerHTML = '';
            partie.solution = `<p class="pf-corr">${k > 1 ? `${k} périodes occupent ${fmt(r.carreaux)} carreaux : ${k}T = ${fmt(r.carreaux)} × ${OSC.baseTexte(base).replace(/,0+\s/, ' ')} = ${fmt(d)} ${u}, donc ` : `Une période occupe ${fmt(r.carreaux)} carreaux : `}<b>T = ${PF.court(Tu)} ${u}</b>.</p>`;   // dans l'encadré « Réponse »
          },
        };
      },
    };
    q.parties.push(partie, null, null);
    q.bilan = `T = ${PF.court(Tu)} ${u} et f = 1 / T ${PF.egal(1000 / T)} ${PF.court(1000 / T)} Hz.`;
    return q;
  }

  /* ---------- D. T ↔ f ---------- */
  // sens : 'f' (f à partir de T) ou 'T' (T à partir de f)
  function periodeFrequence(sens) {
    if (sens ? sens === 'f' : Math.random() < 0.5) {
      // f à partir de T
      const c = hasard([{ T: 4, u: 'ms' }, { T: 5, u: 'ms' }, { T: 2.5, u: 'ms' }, { T: 8, u: 'ms' }, { T: 1.25, u: 'ms' }, { T: 20, u: 'ms' },
        { T: 500, u: 'µs' }, { T: 250, u: 'µs' }, { T: 800, u: 'µs' }, { T: 2.27, u: 'ms' }]);
      const f = 1 / (c.T * (c.u === 'ms' ? 1e-3 : 1e-6));
      return { theme: 'Période et fréquence', consigne: 'Calcule la fréquence du signal.',
        enonce: `<p>Un signal sonore a une période <b>T = ${fmt(c.T)} ${c.u}</b>.</p>`,
        parties: PF.partiesFrequence({ T: c.T, unite: c.u }), bilan: `f = 1 / T ${PF.egal(f)} ${PF.court(f)} Hz.` };
    }
    // T à partir de f
    const c = hasard([{ f: 250, u: 'Hz' }, { f: 440, u: 'Hz' }, { f: 500, u: 'Hz' }, { f: 50, u: 'Hz' }, { f: 1, u: 'kHz' }, { f: 2, u: 'kHz' }, { f: 1.25, u: 'kHz' }, { f: 0.8, u: 'kHz' }]);
    const fHz = c.f * (c.u === 'kHz' ? 1000 : 1), Ts = 1 / fHz;
    return { theme: 'Période et fréquence', consigne: 'Calcule la période du signal.',
      enonce: `<p>Un signal sonore a une fréquence <b>f = ${fmt(c.f)} ${c.u}</b>.</p>`,
      parties: [
        { type: 'nombre', sci: true, q: 'Calcule la période T en secondes.', label: 'T = 1 / f =', unite: 's', calc: true,
          aide: 'Écris le nombre, puis l\'exposant de 10 (laisse 0 si tu écris un nombre décimal comme 0,002).',
          verifier(v) {
            if (PF.proche(v, Ts, 0.012)) return { ok: true };
            if (PF.proche(v, fHz, 0.02) || PF.proche(v, c.f, 0.02)) return { diag: 'T = 1 / f : la période est l\'inverse de la fréquence.' };
            if (c.u === 'kHz' && PF.proche(v, 1 / c.f, 0.02)) return { diag: 'Convertis d\'abord f en hertz : 1 kHz = 10<sup>3</sup> Hz.' };
            return { diag: `T = 1 / f, avec f en hertz : calcule 1 / ${fmt(fHz)}.` };
          },
          solution: `T = 1 / ${fmt(fHz)} ${Number.isInteger(1e6 / fHz) ? '=' : '≈'} ${PF.sciCourt(Ts)} s`,
          remplir(ins) { const e = Math.floor(Math.log10(Ts)); ins[0].value = fmt(+(Ts / Math.pow(10, e)).toPrecision(3)); ins[1].value = String(e).replace('-', '−'); } },
        { type: 'nombre', q: 'Convertis T en millisecondes.', label: 'T =', unite: 'ms',
          verifier(v) {
            if (PF.proche(v, Ts * 1e3, 0.012)) return { ok: true };
            if (PF.proche(v, Ts * 1e-3, 0.02)) return { diag: '1 s = 10<sup>3</sup> ms : T en ms est plus grand que T en secondes.' };
            if (PF.proche(v, Ts, 0.02)) return { diag: 'Tu as recopié la valeur en secondes : 1 s = 10<sup>3</sup> ms.' };
            return { diag: '1 s = 10<sup>3</sup> ms : multiplie T (en s) par 10<sup>3</sup>.' };
          },
          solution: `T = ${PF.sciCourt(Ts)} s ${PF.egal(Ts * 1e3)} ${PF.court(Ts * 1e3)} ms`,
          remplir(ins) { ins[0].value = PF.court(Ts * 1e3).replace(/\s/g, ''); } },
      ],
      bilan: `T = 1 / f ${PF.egal(Ts * 1e3)} ${PF.court(Ts * 1e3)} ms.` };
  }

  /* ---------- E. Questions d'une seule étape ---------- */
  const X = PF.signaux, opt = (id, label) => ({ id, label });
  const trois = figs => `<div class="pf-tri">${figs.map((f, i) => `<div class="pf-tri-sig"><p class="pf-tri-nom">Signal ${i + 1}</p>${f}</div>`).join('')}</div>`;

  // un signal non périodique parmi trois
  function periodique() {
    const formes = PF.melanger(['sinus', 'triangle', 'carre', 'clarinette', 'trompette']).slice(0, 2);
    const per = formes.map(forme => ({ axeX: X.axe(12, 2), axeY: X.AY, signal: { forme, periode: entre(22, 38) / 10, ampl: forme === 'carre' ? 1 : 1.15, phase: Math.random() * 2 } }));
    const T = entre(20, 26) / 10, tau = entre(50, 80) / 10;
    const non = hasard([
      { f: X.bruit(entre(1, 400)), pourquoi: 'aucun morceau ne revient à l\'identique' },
      { f: t => 1.35 * Math.exp(-t / tau) * Math.sin(2 * Math.PI * t / T + 0.5), pourquoi: 'les sommets sont régulièrement espacés, mais de plus en plus bas : il ne se répète pas à l\'identique' },
      { f: t => 1.1 * Math.sin(2 * Math.PI * (0.16 * t + 0.021 * t * t)), pourquoi: 'ses sommets ont la même hauteur, mais sont de plus en plus rapprochés : l\'intervalle de temps n\'est pas régulier' },
    ]);
    const tous = PF.melanger([...per, { axeX: X.axe(12, 2), axeY: X.AY, f: non.f, non: true }]), k = tous.findIndex(s => s.non) + 1;
    return { theme: 'Signal périodique', consigne: 'Un de ces signaux n\'est pas périodique.', enonce: trois(tous.map(PF.figureSignal)),
      parties: [{ type: 'choix', q: 'Lequel ?', options: [1, 2, 3].map(i => opt(String(i), 'Signal ' + i)), bonne: String(k), melanger: false,
        indice: 'Ce signal-là se répète à l\'identique à intervalle de temps régulier. Cherche celui qui change d\'un morceau au suivant.',
        solution: `<p><b>Signal ${k}</b> : ${non.pourquoi}.</p>` }] };
  }

  // un morceau surligné : motif élémentaire, partie du motif ou deux motifs ?
  function motifFaux() {
    const cas = hasard(['ok', 'court', 'court', 'long', 'long']);
    let def, t1, t2, A;
    do {
      const forme = hasard(['sinus', 'triangle', 'clarinette', 'trompette']), T = entre(24, 36) / 10;
      def = { axeX: X.axe(12, 2), axeY: X.AY, signal: { forme, periode: T, ampl: 1.15, phase: Math.random() * T } };
      A = LG.analyser(Object.assign({ type: 'libre', grandeur: G }, def), LG.repere(def));
      t1 = 0.6 + Math.random() * 2.5;
      t2 = cas === 'ok' ? t1 + T : cas === 'long' ? t1 + 2 * T : null;
      // « court » : le signal repasse par la même valeur avant la fin du motif
      if (cas === 'court') for (let k = 30; k < 75; k++) {
        const a = t1 + T * k / 100, b = a + T / 100, v = A.f(t1);
        if ((A.f(a) - v) * (A.f(b) - v) <= 0) { t2 = a + (b - a) * Math.abs(A.f(a) - v) / (Math.abs(A.f(a) - v) + Math.abs(A.f(b) - v) || 1); break; }
      }
    } while (t2 == null || t2 > 11.4);
    const EX = {
      ok: 'La fin correspond au début : même valeur, et le signal repart de la même façon. C\'est le plus petit morceau qui se répète.',
      court: 'La valeur est la même aux deux bouts, mais le signal ne repart pas de la même façon : ce n\'est qu\'une partie du motif.',
      long: 'Le morceau se répète, mais il contient lui-même deux fois le même motif : sa durée est 2T.',
    };
    return { theme: 'Motif élémentaire', enonce: `<p>Un élève a surligné un morceau de ce signal.</p><div class="pf-fig-large">${PF.figureMotif(def, t1, t2)}</div>`,
      parties: [{ type: 'choix', q: 'A-t-il surligné un motif élémentaire ?', colonne: true, melanger: false, bonne: cas,
        options: [opt('ok', 'oui'), opt('court', 'non : ce n\'est qu\'une partie du motif'), opt('long', 'non : il contient deux motifs')],
        indices: { ok: cas === 'court' ? 'Regarde comment le signal repart aux deux bouts : il ne fait pas la même chose.' : 'Cherche un morceau plus petit qui se répète.',
          court: cas === 'ok' ? 'Regarde après le morceau : le signal recommence exactement pareil.' : 'Regarde la moitié du morceau : elle se répète déjà.',
          long: 'Cherche deux morceaux identiques à l\'intérieur : il n\'y en a pas.' },
        solution: `<p>${EX[cas]}</p>` }] };
  }

  // choisir la base de temps qui montre deux ou trois périodes
  const BASES = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50];
  const texteBase = b => (b < 1 ? `${fmt(b * 1000)} µs` : `${fmt(b)} ms`);
  function baseTemps() {
    const i = entre(3, 8), b = BASES[i], T = +(b * hasard([4, 5])).toPrecision(3), u = T < 1 ? 'µs' : 'ms';
    const choix = [i - 3, i - 2, i, i + 3].map(k => BASES[k]);
    const texteT = T < 1 ? `${fmt(T * 1000)} µs` : `${fmt(T)} ms`;
    const largeur = x => (u === 'µs' && 10 * x < 1 ? `${fmt(10 * x * 1000)} µs` : u === 'µs' ? `${fmt(10 * x)} ms = ${fmt(10 * x * 1000)} µs` : 10 * x < 1 ? `${fmt(10 * x * 1000)} µs = ${fmt(10 * x)} ms` : `${fmt(10 * x)} ms`);
    const indices = {};
    choix.forEach(x => { if (x !== b) indices[String(x)] = `Avec ${texteBase(x)} par carreau, l'écran montre 10 × ${texteBase(x)} = ${largeur(x)} : ${10 * x < T ? 'moins d\'une période' : `${Math.round(10 * x / T)} périodes, trop serrées pour mesurer`}.`; });
    const sit = { signal: { forme: hasard(['sinus', 'clarinette']), periode: T, ampl: 4, phase: 0 }, baseTemps: b, sensibilite: 2 };
    return { theme: 'Base de temps', enonce: `<p>Un signal a une période <b>T = ${texteT}</b>. L'écran de l'oscilloscope a 10 carreaux en largeur.</p>`, sit,
      parties: [{ type: 'choix', q: 'Quelle base de temps montre deux ou trois périodes ?', melanger: false, bonne: String(b), indices,
        options: choix.map(x => opt(String(x), `${texteBase(x)} par carreau`)),
        solution: `<p>L'écran montre 10 × ${texteBase(b)} = ${largeur(b)}.</p><p>${largeur(b).split(' = ').pop()} / ${texteT} = <b>${fmt(10 * b / T)} périodes</b>.</p><div class="osc-fig">${OSC.svg(sit)}</div>` }] };
  }

  // comparer deux fréquences sur deux écrans
  function comparer() {
    const [k1, b1, k2, b2] = PF.melanger([hasard([
      [2, 1, 5, 1], [2.5, 0.5, 4, 0.5], [2, 0.2, 4, 0.2],            // même base de temps
      [4, 1, 4, 0.2], [3, 2, 3, 5], [2.5, 1, 2.5, 2],                // même allure, bases différentes
      [2, 5, 4, 1], [2, 1, 5, 0.2],                                  // le plus serré n'a pas la plus grande fréquence
      [2, 2, 4, 1], [5, 0.2, 2, 0.5],                                // même fréquence
    ])])[0];
    const inv = Math.random() < 0.5, forme = hasard(['sinus', 'clarinette', 'trompette']);
    const E = (inv ? [[k2, b2], [k1, b1]] : [[k1, b1], [k2, b2]]).map(([k, b], i) => ({ k, b, T: +(k * b).toPrecision(6), n: i + 1,
      sit: { signal: { forme, periode: k * b, ampl: 5, phase: PF.phaseSommet(forme, k * b, 0.6 * b) }, baseTemps: b, sensibilite: 2 } }));
    const egales = Math.abs(E[0].T - E[1].T) < 1e-9, bonne = egales ? 'egal' : E[0].T < E[1].T ? '1' : '2';
    const ligne = e => `<p>Signal ${e.n} : T = ${fmt(e.k)} × ${texteBase(e.b)} = ${e.b < 1 ? `${fmt(e.T * 1000)} µs = ` : ''}${fmt(e.T)} ms</p>`;
    return { theme: 'Comparer deux fréquences', enonce: `<div class="pf-duo">${E.map(e => `<div><p class="pf-tri-nom">Signal ${e.n}</p><div class="osc-fig">${OSC.svg(e.sit)}</div></div>`).join('')}</div>`, sits: E,
      parties: [{ type: 'choix', q: 'Quel signal a la plus grande fréquence ?', melanger: false, bonne, options: [opt('1', 'le signal 1'), opt('2', 'le signal 2'), opt('egal', 'les deux ont la même fréquence')],
        indice: `${E[0].b === E[1].b ? 'Les deux bases de temps sont les mêmes : compare le nombre de carreaux d\'une période.' : 'Les bases de temps (Time) sont différentes : calcule chaque période, nombre de carreaux × base de temps.'} Plus la période est petite, plus la fréquence est grande.`,
        solution: `${E.map(ligne).join('')}<p>${egales ? 'Même période, donc <b>même fréquence</b>.' : `La période la plus petite donne la plus grande fréquence : <b>signal ${bonne}</b>.`}</p>` }] };
  }

  // 10 questions : 4 mesures complètes (2 axes gradués, 1 à l'échelle, 1 oscilloscope) et 6 questions d'une étape
  function questionsSerie() {
    return [periodique(), axeGradue(), periodeFrequence('f'), motifFaux(), papier(), baseTemps(), oscilloscope(), comparer(), axeGradue(), periodeFrequence('T')];
  }

  PF.questionsSerie = questionsSerie;
  PF.fabriques = { axeGradue, papier, oscilloscope, periodeFrequence, periodique, motifFaux, baseTemps, comparer };
})();
