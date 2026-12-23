/* ============================================================
   Atelier « Calculer un rendement » (module 1), sur un écran, sans fin.
   Un protocole est tiré d'une banque (acétate d'isoamyle, aspirine, savon, éthanoate de butyle,
   méthanoate d'éthyle, paracétamol) avec des quantités et des données présentées de façons
   variées : masse pesée, liquide pur avec sa densité ou sa masse volumique (g·mL⁻¹ ou g·L⁻¹),
   solution de concentration donnée, solution commerciale en pourcentage massique ; masse molaire
   donnée ou formule brute.
   Schéma de méthode en quatre cases : réactif 1 et réactif 2 (données → m → n), tableau
   d'avancement (réactif limitant, x_max), produit (n_attendue, m_attendue, m_obtenue, r).
   « Vérifier » contrôle les champs dans l'ordre et s'arrête à la première erreur, avec un
   diagnostic (d utilisée comme ρ en g/L, V × d oublié, M fausse, coefficients oubliés,
   r > 1…) ; après deux erreurs sur un même champ, le calcul détaillé est donné.
   Compteur de réussites ; page faite après 5 réussites (et défis).
   SOR.atelierRendement(zone)   construit la page (cadre SOR.cadre, défis SOR.defis : sim.js)
   SOR.PROTOCOLES, SOR.tirerProtocole(cle, forcer)   banque (vérifications)
   ============================================================ */
(function () {
  'use strict';
  const SOR = window.SOR;
  const { fmt, cs, fr, demo, lire, proche, hasard, CALC, GMOL, GML, GL, MOLL, ESPECES: E } = SOR;
  const NB = '\u00a0';
  // masse molaire écrite avec ses chiffres significatifs : 60,0 ; 88,0 ; 130
  const fM = M => (M < 100 ? fmt(M, 1) : fmt(M));
  const pioche = t => t[Math.floor(Math.random() * t.length)];
  const AT = { C: '12,0', H: '1,0', O: '16,0', N: '14,0', Na: '23,0' };
  const detailM = e => Object.keys(e.f).map(k => (e.f[k] > 1 ? `${e.f[k]} × ` : '') + AT[k]).join(' + ');

  /* ---------- Banque de protocoles ----------
     réactif : { e (espèce de SOR.ESPECES), coef, sorte: 'solide' | 'liquide' | 'solution' | 'pourcent',
                 m (g), V (mL), c (mol·L⁻¹), P (fraction massique), d (densité de la solution) }
     produit : { e, coef, obtenu: 'm' | 'V' } */
  const PROTOCOLES = {
    isoamyle: { titre: 'Arôme de banane : acétate d\'isoamyle', autre: 'eau',
      A: () => ({ e: E.isoamylique, coef: 1, sorte: 'liquide', V: pioche([15.0, 20.0, 25.0]) }),
      B: () => ({ e: E.ethanoique, coef: 1, sorte: 'liquide', V: pioche([15.0, 20.0, 30.0]) }),
      P: () => ({ e: E.acetateIsoamyle, coef: 1, obtenu: pioche(['m', 'V']) }) },
    aspirine: { titre: 'Synthèse de l\'aspirine', autre: 'acide éthanoïque',
      A: () => ({ e: E.salicylique, coef: 1, sorte: 'solide', m: pioche([3.0, 5.0, 10.0]) }),
      B: () => ({ e: E.anhydride, coef: 1, sorte: 'liquide', V: pioche([5.0, 7.0, 10.0]) }),
      P: () => ({ e: E.aspirine, coef: 1, obtenu: 'm' }) },
    savon: { titre: 'Saponification de l\'oléine', autre: 'glycérol', debut: true,
      A: () => ({ e: E.oleine, coef: 1, sorte: 'solide', m: pioche([6.0, 8.0, 10.0, 12.0]) }),
      B: () => ({ e: E.soude, coef: 3, sorte: 'solution', c: pioche([1.0, 2.0, 5.0]), V: pioche([10.0, 20.0]), nomIon: 'ions hydroxyde HO<sup>−</sup>' }),
      P: () => ({ e: E.savon, coef: 3, obtenu: 'm' }) },
    butyle: { titre: 'Éthanoate de butyle', autre: 'eau',
      A: () => ({ e: E.butanol, coef: 1, sorte: 'liquide', V: pioche([10.0, 15.0]) }),
      B: () => ({ e: E.ethanoique, coef: 1, sorte: 'liquide', V: pioche([9.0, 12.0]) }),
      P: () => ({ e: E.acetateButyle, coef: 1, obtenu: 'V' }) },
    methanoate: { titre: 'Méthanoate d\'éthyle', autre: 'eau',
      A: () => ({ e: E.methanoique, coef: 1, sorte: 'pourcent', V: pioche([8.0, 10.0]), P: 0.85, d: 1.19 }),
      B: () => ({ e: E.ethanol, coef: 1, sorte: 'liquide', V: pioche([15.0, 20.0]) }),
      P: () => ({ e: E.methanoateEthyle, coef: 1, obtenu: 'V' }) },
    paracetamol: { titre: 'Synthèse du paracétamol', autre: 'acide éthanoïque',
      A: () => ({ e: E.aminophenol, coef: 1, sorte: 'solide', m: pioche([3.0, 4.0]) }),
      B: () => ({ e: E.anhydride, coef: 1, sorte: 'liquide', V: pioche([3.0, 4.0, 5.0]) }),
      P: () => ({ e: E.paracetamol, coef: 1, obtenu: 'm' }) },
  };
  const CLES = Object.keys(PROTOCOLES);

  // masse (g) et quantité (mol) d'un réactif
  function calculer(r) {
    if (r.sorte === 'solide') r.mv = r.m;
    else if (r.sorte === 'liquide') r.mv = r.rho * r.V;
    else if (r.sorte === 'pourcent') r.mv = r.P * r.d * r.V;
    r.n = r.sorte === 'solution' ? r.c * r.V / 1000 : r.mv / r.e.M;
  }
  /* tirage d'un protocole : cle (au hasard sinon), forcer = { forme: 'd' } (un liquide donné par sa densité) */
  function tirerProtocole(cle, forcer) {
    forcer = forcer || {};
    const def = PROTOCOLES[cle || pioche(CLES)];
    const p = { def, titre: def.titre, A: def.A(), B: def.B(), P: def.P() };
    [p.A, p.B].forEach(r => {
      if (r.sorte === 'liquide') { r.rho = r.e.d; r.forme = forcer.forme || pioche(['d', 'gml', 'gl']); }
      r.formule = r.sorte !== 'solution' && Math.random() < 0.35;     // masse molaire à calculer
      calculer(r);
    });
    p.P.formule = Math.random() < 0.3;
    // réactif limitant et quantité attendue
    const a = p.A.n / p.A.coef, b = p.B.n / p.B.coef;
    p.lim = a <= b ? 'A' : 'B';
    p.xmax = Math.min(a, b);
    p.natt = p.P.coef * p.xmax;
    p.matt = p.natt * p.P.e.M;
    // produit recueilli : rendement entre 55 et 88 %
    const rv = 0.55 + Math.random() * 0.33;
    if (p.P.obtenu === 'V') { p.P.d = p.P.e.d; p.P.V = Math.round(rv * p.matt / p.P.d * 10) / 10; p.mobt = p.P.d * p.P.V; }
    else { p.P.m = Math.round(rv * p.matt * 10) / 10; p.mobt = p.P.m; }
    p.r = p.mobt / p.matt;
    return p;
  }

  /* ---------- Textes des données ---------- */
  const Mtxt = (e, formule) => (formule ? `${e.formule} (M à calculer)` : `M = ${fM(e.M)}${NB}${GMOL}`);
  function donnees(r) {
    const l = [];
    if (r.sorte === 'solide') l.push(`m = ${fmt(r.m, 1)}${NB}g`);
    if (r.sorte === 'liquide') {
      l.push(`V = ${fmt(r.V, 1)}${NB}mL`);
      l.push(r.forme === 'd' ? `d = ${fmt(r.rho)}` : r.forme === 'gml' ? `ρ = ${fmt(r.rho)}${NB}${GML}` : `ρ = ${fmt(r.rho * 1000)}${NB}${GL}`);
    }
    if (r.sorte === 'solution') { l.push(`c = ${fmt(r.c, 1)}${NB}${MOLL}`); l.push(`V = ${fmt(r.V, 1)}${NB}mL`); }
    if (r.sorte === 'pourcent') { l.push(`solution à ${fmt(r.P * 100)}${NB}% en masse`); l.push(`V = ${fmt(r.V, 1)}${NB}mL ; d = ${fmt(r.d)}`); }
    if (r.sorte !== 'solution') l.push(Mtxt(r.e, r.formule));
    return l;
  }
  const coefTxt = k => (k > 1 ? k + NB : '');
  const nomR = r => (r.nomIon || r.e.nom);
  const equation = p => `${coefTxt(p.A.coef)}${p.A.sorte === 'solution' ? 'HO<sup>−</sup>' : p.A.e.nom} + ${coefTxt(p.B.coef)}${p.B.sorte === 'solution' ? 'HO<sup>−</sup>' : p.B.e.nom} → ${coefTxt(p.P.coef)}${p.P.coef > 1 ? 'ions oléate' : p.P.e.nom} + ${p.def.autre}`;

  /* ---------- Diagnostics ---------- */
  // masse d'un liquide (réactif ou produit) ; forme 'd' | 'gml' | 'gl'
  function diagMasseLiquide(u, m, V, rho, forme) {
    if (proche(u, m / 1000, .03)) return `${forme === 'd' ? 'La densité s\'utilise' : 'ρ en g·mL<sup>−1</sup> s\'utilise'} avec V en mL : ρ = d en ${GML}, m = ${fmt(rho)} × ${fmt(V, 1)}.`;
    if (proche(u, m * 1000, .03)) return `Avec ρ en ${GL}, convertis le volume en litres : V = ${fmt(V / 1000)}${NB}L.`;
    if (proche(u, V / rho, .03) || proche(u, V / rho / 1000, .03)) return 'On multiplie : m = ρ × V.';
    if (proche(u, V, .01)) return 'Le volume n\'est pas une masse : m = ρ × V.';
    return `m = ρ × V, avec ρ = ${fmt(rho)}${NB}${GML} et V en mL.`;
  }
  function diagMasse(r, u) {
    if (r.sorte === 'liquide') return diagMasseLiquide(u, r.mv, r.V, r.rho, r.forme);
    if (r.sorte === 'pourcent') {
      if (proche(u, r.d * r.V, .03)) return `C'est la masse de solution : la masse d'acide en est ${fmt(r.P * 100)}${NB}%.`;
      if (proche(u, r.P * r.V, .03)) return 'Calcule d\'abord la masse de solution : m = ρ × V (ρ = d en g·mL<sup>−1</sup>).';
      return 'm<sub>solution</sub> = ρ × V, puis m<sub>acide</sub> = P × m<sub>solution</sub>.';
    }
    return 'Relis la masse pesée.';
  }
  function diagQuantite(r, u) {
    const M = r.e.M;
    if (r.sorte === 'solution') {
      if (proche(u, r.c * r.V, .03)) return 'Le volume doit être en litres : n = c × V.';
      if (proche(u, r.c / (r.V / 1000), .03)) return 'On multiplie : n = c × V.';
      return 'n = c × V, V en litres.';
    }
    if ((r.sorte === 'liquide' || r.sorte === 'pourcent') && proche(u, r.V / M, .03)) return 'V × d oublié : le volume n\'est pas une masse. Calcule d\'abord m = ρ × V, puis n = m / M.';
    if (proche(u, M / r.mv, .03)) return 'C\'est l\'inverse : n = m / M.';
    if (proche(u, r.mv * M, .03)) return 'On divise la masse par la masse molaire : n = m / M.';
    const Mu = r.mv / u;
    if (Mu > 10 && Mu < 1200 && !proche(Mu, M, .03)) return `Vérifie la masse molaire : M(${r.e.formule}) = ${detailM(r.e)} = ${fM(M)}${NB}${GMOL}.`;
    return 'n = m / M.';
  }
  // calcul détaillé d'un champ (après deux erreurs)
  function solution(p, id) {
    const r = id[0] === 'A' ? p.A : id[0] === 'B' ? p.B : null;
    if (id.endsWith('m') && r) {
      if (r.sorte === 'liquide') return demo([r.forme === 'gl' ? `m = ${fmt(r.rho * 1000)} × ${fmt(r.V / 1000)}` : `m = ${fmt(r.rho)} × ${fmt(r.V, 1)}`, `= ${cs(r.mv, 3)}${NB}g`]);
      return demo([`m<sub>solution</sub> = ${fmt(r.d)} × ${fmt(r.V, 1)} = ${cs(r.d * r.V, 3)}${NB}g`, `m = ${fmt(r.P)} × ${cs(r.d * r.V, 3)}`, `= ${cs(r.mv, 3)}${NB}g`]);
    }
    if (id.endsWith('n') && r) {
      if (r.sorte === 'solution') return demo([`n = ${fmt(r.c, 1)} × ${fmt(r.V / 1000)}`, `= ${cs(r.n, 3)}${NB}mol`]);
      return demo([`M = ${fM(r.e.M)}${NB}${GMOL}`, `n = ${fr(cs(r.mv, 3), fM(r.e.M))}`, `= ${cs(r.n, 3)}${NB}mol`]);
    }
    if (id === 'xmax') return demo([`${fr('n<sub>1</sub>', p.A.coef)} = ${cs(p.A.n / p.A.coef, 3)} ; ${fr('n<sub>2</sub>', p.B.coef)} = ${cs(p.B.n / p.B.coef, 3)}`, `x<sub>max</sub> = ${cs(p.xmax, 3)}${NB}mol`]);
    if (id === 'natt') return demo([`n<sub>attendue</sub> = ${p.P.coef > 1 ? p.P.coef + ' × ' : ''}x<sub>max</sub>`, `= ${cs(p.natt, 3)}${NB}mol`]);
    if (id === 'matt') return demo([`m<sub>attendue</sub> = ${cs(p.natt, 3)} × ${fM(p.P.e.M)}`, `= ${cs(p.matt, 3)}${NB}g`]);
    if (id === 'mobt') return demo([`m<sub>obtenue</sub> = ${fmt(p.P.d)} × ${fmt(p.P.V, 1)}`, `= ${cs(p.mobt, 3)}${NB}g`]);
    if (id === 'r') return demo([`r = ${fr(cs(p.mobt, 3), cs(p.matt, 3))}`, `= ${cs(p.r, 2)}`, `soit ${fmt(Math.round(p.r * 100))}${NB}%`]);
    return '';
  }

  /* ---------- Page ---------- */
  function atelierRendement(zone) {
    const methode = `<div class="sor-bilan">
      <div class="cle"><p><b>Réactifs.</b> Masse pesée : n = m / M. Liquide pur : m = ρ × V puis n = m / M (ρ = d en ${GML} ; ρ en ${GL} : V en L). Solution : n = c × V (V en L). Pourcentage massique : m = P × ρ × V.</p></div>
      <div class="cle"><p><b>Tableau d'avancement.</b> Réactif limitant : la plus petite valeur de n / coefficient ; elle vaut x<sub>max</sub>. n<sub>attendue</sub> = coefficient du produit × x<sub>max</sub> ; m<sub>attendue</sub> = n<sub>attendue</sub> × M.</p></div>
      <div class="cle"><p><b>Rendement.</b> r = m<sub>obtenue</sub> / m<sub>attendue</sub>, en %. Masses molaires atomiques : C 12,0 ; H 1,0 ; O 16,0 ; N 14,0 ; Na 23,0 ${GMOL}.</p></div></div>`;
    const bilan = `<div class="sor-bilan">
      <div class="cle"><p>Un volume de liquide ne se divise jamais par M : d'abord m = ρ × V, avec ρ = d en ${GML}.</p></div>
      <div class="cle"><p>Le réactif limitant se trouve avec n / coefficient, pas avec n seul ; il fixe x<sub>max</sub> et la quantité attendue.</p></div>
      <div class="cle"><p>r = m<sub>obtenue</sub> / m<sub>attendue</sub> ≤ 1 : un rendement supérieur à 100${NB}% signale une erreur.</p></div></div>`;
    const C_ = SOR.cadre(zone, {
      badge: 'MODULE 1 · ATELIER', titre: 'Calculer un rendement', cls: 'sor-rdt',
      bande: '<div data-a="enonce" aria-live="polite"></div>',
      bas: `<div class="sor-anim-ctrl"><button type="button" class="btn-primary" data-a="verifier">Vérifier</button><button type="button" class="btn-secondary" data-a="nouveau">Nouveau protocole</button><span class="sor-compteur" data-a="compteur"></span></div>`,
      onglets: [
        { id: 'methode', nom: 'Méthode', sections: ['methode'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'methode', html: methode },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: bilan },
      ],
    });
    const $ = C_.$, fig = C_.fig;
    fig.classList.add('sor-rdt-fig');
    let p = null, erreurs = {}, reussites = 0, fini = false, lim = null;
    const faits = { d: false, pourcent: false, coef: false };

    // un champ du schéma
    const champ = (id, lab, unite) => `<label class="sor-rdt-l" data-c="${id}"><span>${lab}</span><input type="text" inputmode="decimal" autocomplete="off" data-in="${id}" aria-label="${lab.replace(/<[^>]+>/g, '')}"><span class="sor-rdt-u">${unite}${CALC}</span></label>`;
    function reactif(r, k) {
      const dl = donnees(r).map(t => `<li>${t}</li>`).join('');
      const m = r.sorte === 'solution' ? '<p class="sor-rdt-sans">m : inutile (n = c × V)</p>' : champ(k + 'm', r.sorte === 'pourcent' ? 'm<sub>acide</sub>' : 'm', 'g');
      return `<section class="sor-rdt-case"><h3>Réactif ${k === 'A' ? 1 : 2}</h3><p class="sor-rdt-nom">${nomR(r)}</p><ul class="sor-rdt-don">${dl}</ul>${m}${champ(k + 'n', 'n', 'mol')}</section>`;
    }
    function dessiner() {
      const P = p.P;
      const obt = P.obtenu === 'V' ? `<li>recueilli : V = ${fmt(P.V, 1)}${NB}mL, d = ${fmt(P.d)}</li>` : `<li>recueilli : m<sub>obtenue</sub> = ${fmt(P.m, 1)}${NB}g</li>`;
      fig.innerHTML = `<div class="sor-rdt-schema">
        ${reactif(p.A, 'A')}${reactif(p.B, 'B')}
        <section class="sor-rdt-case"><h3>Tableau d'avancement</h3><p class="sor-rdt-nom">Coefficients : ${p.A.coef} et ${p.B.coef}</p>
          <span class="sor-lab">Réactif limitant</span>
          <div class="sor-seg sor-rdt-lim" role="group" aria-label="Réactif limitant"><button type="button" data-lim="A" aria-pressed="false">réactif 1</button><button type="button" data-lim="B" aria-pressed="false">réactif 2</button></div>
          ${champ('xmax', 'x<sub>max</sub>', 'mol')}</section>
        <section class="sor-rdt-case"><h3>Produit</h3><p class="sor-rdt-nom">${P.e.nom}</p><ul class="sor-rdt-don"><li>${Mtxt(P.e, P.formule)}</li>${obt}</ul>
          ${champ('natt', 'n<sub>attendue</sub>', 'mol')}${champ('matt', 'm<sub>attendue</sub>', 'g')}${P.obtenu === 'V' ? champ('mobt', 'm<sub>obtenue</sub>', 'g') : ''}${champ('r', 'r', '%')}</section></div>`;
      $('enonce').innerHTML = `<b>${p.titre}</b> · ${equation(p)}`;
      fig.querySelectorAll('[data-lim]').forEach(b => { b.onclick = () => { if (b.closest('.juste')) return; lim = b.dataset.lim; fig.querySelectorAll('[data-lim]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); }; });
      fig.querySelectorAll('input').forEach(i => i.addEventListener('keydown', ev => { if (ev.key === 'Enter') verifier(); }));
      fig.scrollTop = 0;
    }
    function nouveau(cle, forcer) {
      p = tirerProtocole(cle, forcer); erreurs = {}; fini = false; lim = null;
      dessiner();
      zone.protocole = p;                         // protocole en cours (vérifications automatiques)
      C_.message('Remplis le schéma de gauche à droite, puis « Vérifier ». Garde 3 chiffres significatifs.');
    }
    // champs dans l'ordre : [id, valeur juste, diagnostic(u)]
    function liste() {
      const L = [];
      [['A', p.A], ['B', p.B]].forEach(([k, r]) => {
        if (r.sorte !== 'solution') L.push([k + 'm', r.mv, u => diagMasse(r, u)]);
        L.push([k + 'n', r.n, u => diagQuantite(r, u)]);
      });
      L.push(['lim']);
      L.push(['xmax', p.xmax, u => {
        const autre = p.lim === 'A' ? p.B.n / p.B.coef : p.A.n / p.A.coef, nl = p.lim === 'A' ? p.A.n : p.B.n;
        if (proche(u, autre, .03)) return 'C\'est le réactif limitant qui fixe x<sub>max</sub>.';
        if (proche(u, nl, .03)) return 'x<sub>max</sub> = n / coefficient du réactif limitant.';
        return 'x<sub>max</sub> = n / coefficient, pour le réactif limitant.';
      }]);
      L.push(['natt', p.natt, u => (p.P.coef > 1 && proche(u, p.xmax, .03) ? `Coefficient ${p.P.coef} du produit : n<sub>attendue</sub> = ${p.P.coef} x<sub>max</sub>.` : `n<sub>attendue</sub> = ${p.P.coef > 1 ? p.P.coef + ' ' : ''}x<sub>max</sub>.`)]);
      L.push(['matt', p.matt, u => (proche(u, p.natt / p.P.e.M, .03) ? 'On multiplie : m = n × M.' : proche(u / p.natt, p.P.e.M, .03) ? 'Relis ta quantité attendue.' : `m<sub>attendue</sub> = n<sub>attendue</sub> × M, avec M(${p.P.e.formule}) = ${detailM(p.P.e)} = ${fM(p.P.e.M)}${NB}${GMOL}.`)]);
      if (p.P.obtenu === 'V') L.push(['mobt', p.mobt, u => diagMasseLiquide(u, p.mobt, p.P.V, p.P.d, 'd')]);
      L.push(['r', p.r * 100, u => (u > 100 ? 'Impossible : r ≤ 100' + NB + '%. Vérifie n<sub>attendue</sub> (réactif limitant, coefficients).' : proche(u, p.r, .03) ? 'Exprime r en pourcentage : multiplie par 100.' : proche(u, 100 / p.r, .03) ? 'C\'est l\'inverse : r = m<sub>obtenue</sub> / m<sub>attendue</sub>.' : 'r = m<sub>obtenue</sub> / m<sub>attendue</sub>, en %.')]);
      return L;
    }
    function marquer(id, ok) {
      const c = id === 'lim' ? fig.querySelector('.sor-rdt-lim') : fig.querySelector(`[data-c="${id}"]`);
      if (!c) return;
      c.classList.toggle('juste', ok); c.classList.toggle('faux', !ok);
      const i = c.querySelector('input');
      if (i) { i.readOnly = ok; if (!ok) { i.focus({ preventScroll: true }); c.scrollIntoView({ block: 'nearest' }); } }
    }
    function verifier() {
      if (fini) { nouveau(); return; }
      for (const [id, val, diag] of liste()) {
        if (id === 'lim') {
          if (!lim) { marquer('lim', false); C_.message('Choisis le réactif limitant.', 'refus'); return; }
          if (lim !== p.lim) {
            const brut = p.A.n <= p.B.n ? 'A' : 'B';
            marquer('lim', false);
            C_.message(brut === lim && p.A.coef !== p.B.coef ? `Compare n / coefficient : il faut ${p.B.coef} ${nomR(p.B)} pour 1 ${nomR(p.A)}.` : 'Le réactif limitant a la plus petite valeur de n / coefficient.', 'refus');
            return;
          }
          marquer('lim', true); continue;
        }
        const inp = fig.querySelector(`[data-in="${id}"]`);
        if (inp.readOnly) continue;
        const u = lire(inp.value);
        const ok = !isNaN(u) && (id === 'r' ? Math.abs(u - val) <= 1.5 : proche(u, val, .025));
        if (ok) { marquer(id, true); continue; }
        marquer(id, false);
        if (inp.value.trim() === '') { C_.message('Complète ce champ.', 'refus'); return; }
        erreurs[id] = (erreurs[id] || 0) + 1;
        C_.message(isNaN(u) ? 'Écris un nombre (virgule ou point).' : diag(u) + (erreurs[id] >= 2 ? `<div class="sor-rdt-sol">${solution(p, id)}</div>` : ''), 'refus');
        return;
      }
      // tout est juste
      fini = true; reussites++;
      if (p.A.forme === 'd' || p.B.forme === 'd') faits.d = true;
      if (p.A.sorte === 'pourcent' || p.B.sorte === 'pourcent') faits.pourcent = true;
      if (p.A.coef !== p.B.coef) faits.coef = true;
      C_.message(`Juste ! r = ${fmt(Math.round(p.r * 100))}${NB}%. « Nouveau protocole » (ou Vérifier) pour continuer.`, 'ok');
      compteur();
      D.verifier(etat());
      if (reussites >= 5) window.SOM.marquer({ fait: true });
    }
    const compteur = () => { $('compteur').innerHTML = `Réussites : <b>${reussites}</b>${reussites < 5 ? ' / 5' : ' ✓'}`; };
    const etat = () => ({ reussites, faits });
    const D = SOR.defis($('zoneDefis'), [
      { t: 'Réussis un <b>premier rendement</b> complet, du protocole jusqu\'à r.', ok: e => e.reussites >= 1 },
      { t: 'Réussis un protocole où un liquide est donné par sa <b>densité</b> (ρ = d en g·mL<sup>−1</sup>).', ok: e => e.faits.d,
        preparer: () => { nouveau(pioche(['isoamyle', 'butyle']), { forme: 'd' }); C_.message('Liquide donné par sa densité : m = d × V (V en mL), puis n = m / M.'); } },
      { t: 'Réussis un protocole avec une <b>solution commerciale</b> en pourcentage massique.', ok: e => e.faits.pourcent,
        preparer: () => { nouveau('methanoate'); C_.message('m<sub>acide</sub> = P × ρ × V.'); } },
      { t: 'Réussis la <b>saponification</b> : 3 ions hydroxyde par molécule d\'oléine.', ok: e => e.faits.coef,
        preparer: () => { nouveau('savon'); C_.message('Compare n / coefficient pour trouver le réactif limitant.'); } },
      { t: 'Atteins <b>5 réussites</b>.', ok: e => e.reussites >= 5 },
    ], { bilan: 'Tous les défis sont réussis : données → m → n, tableau d\'avancement → n<sub>attendue</sub> → m<sub>attendue</sub>, puis r.' });
    $('verifier').onclick = verifier;
    $('nouveau').onclick = () => nouveau();
    compteur();
    nouveau('isoamyle', { forme: 'd' });
  }

  Object.assign(SOR, { atelierRendement, PROTOCOLES, tirerProtocole });
})();
