/* ============================================================
   Situations de mesure de l'application « Incertitudes de mesure » (cours, séries, simulateur, exercices).
   INC.SERIES_A          contextes de mesures répétées ; INC.tirerSerie(c) → { L, st } (valeurs tirées, INC.stats)
   INC.TYPE_B            appareils : formule de u fournie, ou « graduation / √3 » à connaître (fournie: false)
   INC.COMPOSEES         grandeurs calculées : { id, titre, G (HTML), unite, formule, calc(v), gr: [{ id, nom, unite, x, u ou tol }] }
                         les formules sont des produits et des quotients : u(G)/G = √(Σ (exposant × u(x)/x)²)
   INC.uComposee(S, v, u)     incertitude-type calculée avec cette formule
   INC.monteCarlo(S, v, u, N) { L, moy, s } : N expériences simulées (loi normale)
   INC.programme(S, v, u)     lignes du programme Python fourni ; INC.partieProgramme(o) : programme à compléter
   INC.Z(xexp, xref, u)       z-score
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { fmt, cs, fr, rac, carre, stats, el, secouer, boutonValider } = INC;

  /* ---------- Mesures répétées (type A) ---------- */
  const SERIES_A = [
    { id: 've', gr: 'V<sub>E</sub>', moy: 'V̄<sub>E</sub>', unite: 'mL', mu: 12.4, s: .16, dec: 2, pas: .05, txt: n => `Lors d'un titrage, ${n} groupes d'une classe mesurent le volume à l'équivalence V<sub>E</sub> :` },
    { id: 't', gr: 'T', moy: 'T̄', unite: 's', mu: 1.42, s: .035, dec: 2, pas: .01, txt: n => `On mesure ${n} fois la période T d'un pendule avec un chronomètre :` },
    { id: 'f', gr: 'f \'', moy: 'f̄ \'', unite: 'cm', mu: 12.5, s: .25, dec: 1, pas: .1, txt: n => `${n} groupes mesurent la distance focale f ' de la même lentille :` },
    { id: 'v', gr: 'v', moy: 'v̄', unite: 'm·s<sup>−1</sup>', mu: 342, s: 4.5, dec: 0, pas: 1, txt: n => `On mesure ${n} fois la célérité v du son dans l'air :` },
    { id: 'm', gr: 'm', moy: 'm̄', unite: 'g', mu: 5.18, s: .025, dec: 2, pas: .01, txt: n => `On pèse ${n} fois la même quantité de solide, prélevée avec la même dose :` },
    { id: 'c', gr: 'c<sub>m</sub>', moy: 'c̄<sub>m</sub>', unite: 'g·L<sup>−1</sup>', mu: 47.6, s: .8, dec: 1, pas: .1, txt: n => `${n} groupes déterminent la concentration en masse c<sub>m</sub> d'un sérum :` },
  ];
  function gauss() { let a = 0; while (!a) a = Math.random(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * Math.random()); }
  function tirerSerie(c, n) {
    for (;;) {
      const L = []; for (let i = 0; i < n; i++) L.push(+(Math.round((c.mu + c.s * gauss()) / c.pas) * c.pas).toFixed(c.dec));
      const st = stats(L);
      // série ni trop resserrée ni trop étalée, sans médiane confondue avec la moyenne
      if (st.s > c.s * .7 && st.s < c.s * 1.3 && Math.abs(st.med - st.moy) > 1e-6) return { L, st };
    }
  }
  const ecrireSerie = (L, dec) => `<p class="inc-serie">${L.map(x => `<span class="inc-nobr">${fmt(x, dec)}</span>`).join(' ; ')}</p>`;

  /* ---------- Une seule mesure (type B) ---------- */
  const TYPE_B = [
    { id: 'pipette', nom: 'une pipette jaugée de 10,0 mL', gr: 'V', unite: 'mL', x: 10, tol: .04, fournie: true, donnee: 'tolérance t = 0,04 mL', formule: fr('t', rac('3')), h: '0,04', b: 3, u: .04 / Math.sqrt(3) },
    { id: 'fiole', nom: 'une fiole jaugée de 250,0 mL', gr: 'V', unite: 'mL', x: 250, tol: .15, fournie: true, donnee: 'tolérance t = 0,15 mL', formule: fr('t', rac('3')), h: '0,15', b: 3, u: .15 / Math.sqrt(3) },
    { id: 'regle', nom: 'une règle graduée au millimètre', gr: 'L', unite: 'mm', x: 143, grad: 1, fournie: true, donnee: '1 graduation = 1 mm (deux lectures : le zéro et l\'autre bout)', formule: fr('graduation', rac('6')), h: '1', b: 6, u: 1 / Math.sqrt(6) },
    { id: 'balance', nom: 'une balance au centième de gramme', gr: 'm', unite: 'g', x: 2.25, grad: .01, fournie: true, donnee: 'précision d = 0,01 g', formule: fr('d', `2 × ${rac('3')}`), h: '0,01', b: 12, bh: `2 × ${rac('3')}`, u: .01 / (2 * Math.sqrt(3)) },
    { id: 'thermometre', nom: 'un thermomètre gradué tous les 0,5 °C', gr: 'T', unite: '°C', x: 21.5, grad: .5, fournie: false, donnee: '1 graduation = 0,5 °C', formule: fr('graduation', rac('3')), h: '0,5', b: 3, u: .5 / Math.sqrt(3) },
    { id: 'eprouvette', nom: 'une éprouvette graduée tous les 1 mL', gr: 'V', unite: 'mL', x: 46, grad: 1, fournie: false, donnee: '1 graduation = 1 mL', formule: fr('graduation', rac('3')), h: '1', b: 3, u: 1 / Math.sqrt(3) },
    { id: 'burette', nom: 'une burette graduée tous les 0,1 mL', gr: 'V', unite: 'mL', x: 14.2, grad: .1, fournie: false, donnee: '1 graduation = 0,1 mL', formule: fr('graduation', rac('3')), h: '0,1', b: 3, u: .1 / Math.sqrt(3) },
    { id: 'dynamometre', nom: 'un dynamomètre gradué tous les 0,2 N', gr: 'F', unite: 'N', x: 3.4, grad: .2, fournie: false, donnee: '1 graduation = 0,2 N', formule: fr('graduation', rac('3')), h: '0,2', b: 3, u: .2 / Math.sqrt(3) },
  ];

  /* ---------- Grandeurs calculées ---------- */
  const GL = 'g·L<sup>−1</sup>', MOLL = 'mol·L<sup>−1</sup>', MS = 'm·s<sup>−1</sup>';
  const COMPOSEES = [
    { id: 'cm', titre: 'Concentration en masse', G: 'c<sub>m</sub>', py: 'cm', unite: GL, uniteTxt: 'g/L', formule: `c<sub>m</sub> = ${fr('m', 'V')}`, pyf: 'm_sim / V_sim', calc: v => v.m / v.V,
      desc: 'On dissout une masse m dans une fiole de volume V.',
      gr: [{ id: 'm', nom: 'm', unite: 'g', x: 2.25, u: .0029, e: 1 }, { id: 'V', nom: 'V', unite: 'L', x: .1, tol: .0001, e: -1 }] },
    { id: 'dilution', titre: 'Dilution', G: 'c<sub>1</sub>', py: 'c1', unite: MOLL, uniteTxt: 'mol/L', formule: `c<sub>1</sub> = ${fr('c<sub>0</sub> × V<sub>0</sub>', 'V<sub>1</sub>')}`, pyf: 'c0_sim * V0_sim / V1_sim', calc: v => v.c0 * v.V0 / v.V1,
      desc: 'On prélève V<sub>0</sub> de solution mère c<sub>0</sub> et on complète à V<sub>1</sub>.',
      gr: [{ id: 'c0', nom: 'c<sub>0</sub>', unite: MOLL, x: .5, u: .004, e: 1 }, { id: 'V0', nom: 'V<sub>0</sub>', unite: 'mL', x: 10, tol: .04, e: 1 }, { id: 'V1', nom: 'V<sub>1</sub>', unite: 'mL', x: 100, tol: .2, e: -1 }] },
    { id: 'titrage', titre: 'Titrage', G: 'c<sub>A</sub>', py: 'cA', unite: MOLL, uniteTxt: 'mol/L', formule: `c<sub>A</sub> = ${fr('c<sub>B</sub> × V<sub>E</sub>', 'V<sub>A</sub>')}`, pyf: 'cB_sim * VE_sim / VA_sim', calc: v => v.cB * v.VE / v.VA,
      desc: 'On titre V<sub>A</sub> de solution acide par une base de concentration c<sub>B</sub> ; volume à l\'équivalence V<sub>E</sub>.',
      gr: [{ id: 'cB', nom: 'c<sub>B</sub>', unite: MOLL, x: .1, u: .0005, e: 1 }, { id: 'VE', nom: 'V<sub>E</sub>', unite: 'mL', x: 12.4, u: .1, e: 1 }, { id: 'VA', nom: 'V<sub>A</sub>', unite: 'mL', x: 10, tol: .02, e: -1 }] },
    { id: 'vitesse', titre: 'Célérité du son', G: 'v', py: 'v', unite: MS, uniteTxt: 'm/s', formule: `v = ${fr('d', 'Δt')}`, pyf: 'd_sim / dt_sim', calc: v => v.d / v.dt,
      desc: 'Le son parcourt la distance d entre deux micros pendant la durée Δt.',
      gr: [{ id: 'd', nom: 'd', unite: 'm', x: 1.2, u: .002, e: 1 }, { id: 'dt', nom: 'Δt', unite: 's', x: .0035, u: .00004, e: -1 }] },
    { id: 'rho', titre: 'Masse volumique', G: 'ρ', py: 'rho', unite: 'g·mL<sup>−1</sup>', uniteTxt: 'g/mL', formule: `ρ = ${fr('m', 'V')}`, pyf: 'm_sim / V_sim', calc: v => v.m / v.V,
      desc: 'On pèse un volume V de liquide mesuré à l\'éprouvette.',
      gr: [{ id: 'm', nom: 'm', unite: 'g', x: 39.45, u: .003, e: 1 }, { id: 'V', nom: 'V', unite: 'mL', x: 50, tol: 1, e: -1 }] },
  ];
  const uDe = g => (g.u != null ? g.u : g.tol / Math.sqrt(3));
  const valeurs = S => { const v = {}; S.gr.forEach(g => { v[g.id] = g.x; }); return v; };
  const incert = S => { const u = {}; S.gr.forEach(g => { u[g.id] = uDe(g); }); return u; };
  const relatives = (S, v, u) => S.gr.map(g => ({ id: g.id, nom: g.nom, r: Math.abs(g.e) * u[g.id] / Math.abs(v[g.id]) * 100 }));
  const uComposee = (S, v, u) => Math.abs(S.calc(v)) * Math.sqrt(S.gr.reduce((a, g) => a + Math.pow(g.e * u[g.id] / v[g.id], 2), 0));
  // u(G)/G = √((u(x)/x)² + …)
  const formuleU = S => `${fr(`u(${S.G})`, S.G)} = ${rac(S.gr.map(g => carre(`${Math.abs(g.e) !== 1 ? Math.abs(g.e) + ' × ' : ''}u(${g.nom})`, g.nom)).join(' + '))}`;

  function monteCarlo(S, v, u, N) {
    const L = new Float64Array(N); let som = 0;
    const w = Object.assign({}, v);   // les grandeurs sans incertitude gardent leur valeur
    for (let i = 0; i < N; i++) { S.gr.forEach(g => { w[g.id] = v[g.id] + u[g.id] * gauss(); }); L[i] = S.calc(w); som += L[i]; }
    const moy = som / N; let c = 0; for (let i = 0; i < N; i++) c += (L[i] - moy) * (L[i] - moy);
    return { L, moy, s: Math.sqrt(c / (N - 1)) };
  }

  /* ---------- Programme Python fourni ----------
     ligne : texte, ou { t: texte avant, trou: { v, quoi }, … } ; les nombres y sont écrits avec un point */
  const py = v => String(+v.toPrecision(4)).replace(/e([-+]?\d+)/, 'e$1');
  function programme(S, v, saisie) {
    return ['import numpy as np', 'N = 100000   # nombre d\'expériences simulées', '', '# valeurs mesurées et incertitudes-types']
      .concat(...S.gr.map(g => { const q = saisie ? saisie[g.id] : g; return [`${g.id} = ${py(v[g.id])}`, q.tol != null ? `u_${g.id} = ${py(q.tol)} / np.sqrt(3)   # tolérance` : `u_${g.id} = ${py(q.u)}`]; }))
      .concat(['', '# N expériences simulées'], S.gr.map(g => `${g.id}_sim = np.random.normal(${g.id}, u_${g.id}, N)`), [`${S.py}_sim = ${S.pyf}`, '', `print("moyenne :", np.mean(${S.py}_sim))`, `print("écart-type :", np.std(${S.py}_sim, ddof=1))`]);
  }
  const echap = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  // espaces ordinaires : le programme peut être copié tel quel dans un éditeur Python
  const ligneCode = t => { t = t.replace(/\u00a0/g, ' '); const i = t.indexOf('#'); return i < 0 ? echap(t) : echap(t.slice(0, i)) + `<span class="com">${echap(t.slice(i))}</span>`; };
  const codeHtml = L => `<pre class="inc-code"><code>${L.map(ligneCode).join('\n')}</code></pre>`;

  /* Programme à compléter : o.S (grandeur calculée), o.v (valeurs), o.u { id: { u } ou { tol } } ; chaque valeur est un trou.
     Une incertitude donnée par une tolérance se complète dans « tolérance / np.sqrt(3) » */
  function partieProgramme(o) {
    const S = o.S;
    return Object.assign({ type: 'perso', monter(zone, api) {
      const trous = [], num = (v, quoi, nom, unite) => { trous.push({ v, quoi, nom, unite }); return `<input type="text" class="inc-code-ch" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" data-t="${trous.length - 1}" aria-label="${quoi} ${nom.replace(/<[^>]+>/g, '')}">`; };
      const L = programme(S, o.v, o.u).map(ligneCode);
      const i0 = 4;
      S.gr.forEach((g, i) => {
        const q = o.u[g.id];
        L[i0 + 2 * i] = `${g.id} = ${num(o.v[g.id], 'valeur de', g.nom)}`;
        L[i0 + 2 * i + 1] = `u_${g.id} = ${num(q.tol != null ? q.tol : q.u, q.tol != null ? 'tolérance de' : 'incertitude-type de', g.nom)}${q.tol != null ? ' / np.sqrt(3)   <span class="com"># tolérance</span>' : ''}`;
      });
      const box = el('div', 'inc-prog', `<pre class="inc-code"><code>${L.join('\n')}</code></pre>`);
      zone.appendChild(box);
      const b = boutonValider(zone), ch = Array.from(box.querySelectorAll('input'));
      ch.forEach((c, k) => { c.addEventListener('input', () => { c.classList.remove('ko'); api.effacer(); }); c.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); const s = ch.find(x => !x.value.trim()); if (s) s.focus(); else valider(); }); });
      const fin = () => { ch.forEach(c => { c.disabled = true; c.classList.remove('ko'); }); b.fermer(); };
      function valider() {
        if (api.fini()) return;
        if (ch.some(c => !c.value.trim())) { secouer(box); api.message('Complète toutes les cases du programme.'); return; }
        if (ch.some(c => /,/.test(c.value))) { ch.forEach(c => c.classList.toggle('ko', /,/.test(c.value))); secouer(box); api.erreur('En Python, le séparateur décimal est le <b>point</b> : avec une virgule, le programme ne marche pas.'); return; }
        const v = ch.map(c => INC.lire(c.value)), ok = trous.map((t, k) => Math.abs(v[k] - t.v) <= Math.abs(t.v) * .02);
        ch.forEach((c, k) => c.classList.toggle('ko', !ok[k]));
        if (ok.every(Boolean)) { fin(); api.reussi(); return; }
        const k = ok.indexOf(false), t = trous[k], pair = trous[k ^ 1];
        api.erreur(Math.abs(v[k] - pair.v) <= Math.abs(pair.v) * .02 ? `Tu as inversé la valeur de ${t.nom} et son incertitude.`
          : t.quoi === 'tolérance de' && Math.abs(v[k] - t.v / Math.sqrt(3)) < t.v * .02 ? 'Écris la <b>tolérance</b> : le programme la divise lui-même par √3.'
            : [1000, .001, 10, .1, 100, .01].some(f => Math.abs(v[k] - t.v * f) <= Math.abs(t.v * f) * .02) ? `Vérifie l'unité de ${t.nom}${t.quoi === 'valeur de' ? '' : ' (incertitude)'} : l'énoncé impose les unités du programme.`
              : `La ${t.quoi} ${t.nom} est fausse : relis les données.`);
        secouer(box);
      }
      b.onclick = valider;
      return { montrer() { ch.forEach((c, k) => { c.value = py(trous[k].v); }); fin(); } };
    } }, o);
  }

  const Z = (x, ref, u) => Math.abs(x - ref) / u;
  // z-score calculé, une étape par ligne
  const demoZ = (nom, x, ref, u, dx, du) => INC.demo([`z = ${fr(`|${nom}<sub>exp</sub> − ${nom}<sub>ref</sub>|`, `u(${nom})`)}`, `= ${fr(`|${fmt(x, dx)} − ${fmt(ref, dx)}|`, fmt(u, du))}`, `= ${cs(Z(x, ref, u), 2)}`]);
  const FZ = `z = ${fr('|x<sub>exp</sub> − x<sub>ref</sub>|', 'u(x)')}`;

  Object.assign(INC, { SERIES_A, tirerSerie, ecrireSerie, TYPE_B, COMPOSEES, uDe, valeurs, incert, relatives, uComposee, formuleU, monteCarlo, gauss, programme, codeHtml, partieProgramme, Z, demoZ, FZ, GL, MOLL, MS });
})();
