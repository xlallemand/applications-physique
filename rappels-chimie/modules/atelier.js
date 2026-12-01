/* ============================================================
   Atelier : dissolution (module 5 de « Rappels de chimie »), page sur un écran
   À charger après rc.js ; styles rc-sim… et rc-at… de rc.css
   (cadre repris de transformations-acide-base/modules/manip.js, modèle atome-ions/).

   RC.cadre(zone, cfg) → { $, zone, onglet, message, fig, tel() }
     ordinateur : figure à gauche, panneau à onglets à droite ; téléphone : figure en haut, panneau dessous.
   RC.atelier(zone)  un solide ionique tiré dans une banque et une préparation (masse et volume) :
     1. l'élève écrit l'équation de dissolution (ions choisis et nombres stœchiométriques, conservation
        des atomes et des charges vérifiée avec RC.atomes et RC.charge) ;
     2. la concentration en soluté apporté ; 3. la concentration de chaque ion.
     Entraînement sans fin (« Autre solide »), compteur de réussites ; page faite après 5 réussites
     ou à l'affichage du bilan.
   Diagnostics : ion mal formé (Cl₂⁻ au lieu de 2 Cl⁻), charge oubliée, ion qui ne vient pas du solide,
   atomes ou charges non conservés, volume en mL, coefficient oublié dans [ion], notation [CuSO₄].
   ============================================================ */
(function () {
  'use strict';
  const RC = window.RC;
  const { f, fr, demo, CALC, NB, fmt, cs, hasard, melanger, el, secouer } = RC;

  /* ---------- Cadre de la page sur un écran ---------- */
  function cadre(zone, cfg) {
    zone.innerHTML = `<div class="rc-sim">
      <div class="er-card rc-sim-tete">
        <div class="rc-sim-titre"><span class="er-badge">${cfg.badge}</span><h2 class="er-titre">${cfg.titre}</h2></div>
        <span data-plein></span>
      </div>
      <div class="rc-sim-corps">
        <div class="er-card rc-sim-scene">
          ${cfg.bande ? `<div class="rc-sim-bande">${cfg.bande}</div>` : ''}
          <div class="rc-sim-fig" data-a="fig"></div>
          <div class="rc-sim-msg" data-a="msg" aria-live="polite"></div>
        </div>
        <aside class="er-card rc-sim-panneau" aria-label="Panneau">
          <div class="rc-sim-onglets" role="tablist">${cfg.onglets.map(o => `<button type="button" role="tab" data-o="${o.id}" aria-selected="false">${o.nom}</button>`).join('')}</div>
          <div class="rc-sim-blocs">${cfg.sections.map(s => `<section class="rc-sim-bloc" data-s="${s.id}">${s.html}</section>`).join('')}</div>
        </aside>
      </div></div>`;
    const $ = a => zone.querySelector(`[data-a="${a}"]`);
    const mq = matchMedia('(max-width: 899px)');
    let courant = cfg.onglets[0].id;
    function onglet(id) {
      const o = cfg.onglets.find(x => x.id === id) || cfg.onglets[0];
      courant = o.id;
      zone.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-selected', b.dataset.o === o.id ? 'true' : 'false'));
      zone.querySelectorAll('[data-s]').forEach(s => s.classList.toggle('actif', o.sections.indexOf(s.dataset.s) !== -1));
      if (cfg.surOnglet) cfg.surOnglet(o.id);
    }
    zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => onglet(b.dataset.o); });
    const placer = () => {
      // bouton plein écran : dans l'en-tête sur ordinateur, au bout des onglets sur téléphone (l'en-tête y est caché)
      const pe = zone.querySelector('.pe-bouton');
      if (pe) (mq.matches ? zone.querySelector('.rc-sim-onglets') : zone.querySelector('.rc-sim-tete')).appendChild(pe);
    };
    setTimeout(placer, 0);
    if (mq.addEventListener) mq.addEventListener('change', placer); else mq.addListener(placer);
    onglet(courant);
    function message(h, type) {
      const m = $('msg');
      if (!h) { m.innerHTML = ''; return; }
      const cls = type === 'refus' ? 'callout-danger' : type === 'ok' ? 'callout-success' : 'callout-accent';
      m.innerHTML = `<div class="${cls} rc-sim-msg-in">${h}</div>`;
    }
    return { $, zone, onglet, message, fig: $('fig'), tel: () => mq.matches };
  }

  /* ---------- Banque de solides ioniques : formule, nom, ions [formule, nombre] ---------- */
  const SOLIDES = [
    ['NaCl', 'chlorure de sodium', [['Na^+', 1], ['Cl^-', 1]]],
    ['KCl', 'chlorure de potassium', [['K^+', 1], ['Cl^-', 1]]],
    ['CuSO4', 'sulfate de cuivre (II)', [['Cu^2+', 1], ['SO4^2-', 1]]],
    ['CuCl2', 'chlorure de cuivre (II)', [['Cu^2+', 1], ['Cl^-', 2]]],
    ['Na2SO4', 'sulfate de sodium', [['Na^+', 2], ['SO4^2-', 1]]],
    ['FeCl3', 'chlorure de fer (III)', [['Fe^3+', 1], ['Cl^-', 3]]],
    ['Al2(SO4)3', 'sulfate d\'aluminium', [['Al^3+', 2], ['SO4^2-', 3]]],
    ['K2Cr2O7', 'dichromate de potassium', [['K^+', 2], ['Cr2O7^2-', 1]]],
    ['KMnO4', 'permanganate de potassium', [['K^+', 1], ['MnO4^-', 1]]],
    ['MgCl2', 'chlorure de magnésium', [['Mg^2+', 1], ['Cl^-', 2]]],
    ['CaCl2', 'chlorure de calcium', [['Ca^2+', 1], ['Cl^-', 2]]],
    ['Na3PO4', 'phosphate de sodium', [['Na^+', 3], ['PO4^3-', 1]]],
    ['(NH4)2SO4', 'sulfate d\'ammonium', [['NH4^+', 2], ['SO4^2-', 1]]],
    ['Fe2(SO4)3', 'sulfate de fer (III)', [['Fe^3+', 2], ['SO4^2-', 3]]],
    ['NaOH', 'hydroxyde de sodium', [['Na^+', 1], ['HO^-', 1]]],
  ].map(([F, nom, ions]) => ({ F, nom, ions: ions.map(([x, n]) => ({ x, n })), M: +RC.M(F).toPrecision(4) }));
  const AUTRES_IONS = ['Na^+', 'K^+', 'Cu^2+', 'Fe^2+', 'Fe^3+', 'Mg^2+', 'Ca^2+', 'Cl^-', 'SO4^2-', 'HO^-', 'NO3^-', 'PO4^3-'];
  const nomCharge = q => (q > 0 ? `+${q}` : `−${-q}`);
  // ion « mal formé » : le nombre d'ions écrit en indice (Cl2⁻ au lieu de 2 Cl⁻)
  function malForme(ion) {
    const [corps, ch] = ion.x.split('^');
    if (ion.n < 2) return null;
    return /\d|\)/.test(corps) && corps.length > 2 ? `(${corps})${ion.n}^${ch}` : `${corps}${ion.n}^${ch}`;
  }
  const sansCharge = ion => ion.x.split('^')[0];

  /* ============================================================
     L'ATELIER
     ============================================================ */
  function atelier(zone) {
    let anim = null;                              // animation de la dissolution (onglet Animation)
    let reussites = 0, marque = false, s = null, etape = 0, prec = null, prep = null, choix = [null, null], coefs = [1, 1], slot = 0, palette = [], notation = null;
    const C = cadre(zone, {
      badge: 'MODULE 5 · ATELIER', titre: 'Dissolution : équation et concentrations',
      bande: '<span data-a="solide"></span><span class="rc-at-compte" data-a="compte"></span>',
      onglets: [{ id: 'calculs', nom: 'Calculs', sections: ['travail'] }, { id: 'anim', nom: 'Animation', sections: ['anim'] }, { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }],
      sections: [
        { id: 'travail', html: '<div class="rc-etapes" data-a="etapes"></div><div class="rc-suite" data-a="suite"></div>' },
        { id: 'anim', html: '<p class="rc-p-t">Le solide se sépare lentement en ses ions : compte-les avec les barres à droite du bécher.</p><div data-a="animTexte"></div>' },
        { id: 'bilan', html: `<div class="rc-bilan">
          <div class="cle"><p><b>Dissolution</b> : solide (s) → ions (aq), sans eau dans les réactifs. Atomes et charges conservés.</p></div>
          <div class="cle"><p>Plusieurs ions identiques : le nombre <b>devant</b> l'ion. CuCl<sub>2</sub>(s) → Cu<sup>2+</sup>(aq) + 2 Cl<sup>−</sup>(aq), pas Cl<sub>2</sub><sup>−</sup>.</p></div>
          <div class="cle"><p><b>Soluté apporté</b> : c = n / V<sub>solution</sub> = m / (M × V<sub>solution</sub>), V en L.</p></div>
          <div class="cle"><p><b>Ion</b> : [ion] = nombre stœchiométrique × c ; [Cl<sup>−</sup>] = 2 c pour CuCl<sub>2</sub>. Crochets pour un ion, pas c<sub>Cl⁻</sub>.</p></div></div>` },
      ],
      surOnglet(id) {
        if (id === 'bilan') marquer();
        // onglet Animation : le solide de l'atelier se dissout dans la figure ; en le quittant, l'équation revient
        if (id === 'anim') animer();
        else if (anim) { anim.arreter(); anim = null; dessiner(); }
      },
    });
    function marquer() { if (!marque) { marque = true; window.SOM.marquer({ fait: true }); } }
    function animer() {
      if (!s || !RC.animDissolution) return;
      if (anim) anim.arreter();
      anim = RC.animDissolution(C.fig, { solide: s.F, texte: false });
      $('animTexte').innerHTML = `<div class="rc-ad-expl">${RC.explicationIons(s)}</div>`;
    }
    const $ = C.$;

    function nouveau() {
      do { s = hasard(SOLIDES); } while (s === prec);
      prec = s;
      const c = hasard([0.050, 0.10, 0.20, 0.25, 0.50]), V = hasard([100, 200, 250, 500]);
      prep = { c, V, m: +(c * V / 1000 * s.M).toPrecision(3) };
      prep.c = prep.m / s.M / (V / 1000);        // concentration exacte à partir de la masse arrondie
      etape = 0; choix = [null, null]; coefs = [1, 1]; slot = 0; notation = Math.random() < .5 ? hasard(s.ions) : null;
      // ions proposés : les bons, l'ion mal formé, l'ion sans charge, et d'autres ions
      const p = new Set(s.ions.map(i => i.x));
      s.ions.forEach(i => { const m = malForme(i); if (m) p.add(m); });
      p.add(sansCharge(hasard(s.ions)));
      melanger(AUTRES_IONS).forEach(x => { if (p.size < 8) p.add(x); });
      palette = melanger(Array.from(p));
      $('solide').innerHTML = `On dissout <b>${fmt(prep.m)} g</b> ${RC.de(s.nom).replace(s.nom, '<b>' + s.nom + '</b>')} ${f(s.F)}(s) dans une fiole jaugée de <b>${prep.V},0 mL</b>. M<sub>${f(s.F)}</sub> = ${fmt(s.M)} g/mol.`;
      C.message('');
      if (anim) animer(); else dessiner();
      panneau();
    }

    /* ---------- figure : l'équation à construire et les ions dispersés ---------- */
    function dessiner() {
      const fini = etape > 0;
      const ionsHTML = palette.map(x => `<button type="button" class="rc-at-ion" data-ion="${x}"${fini ? ' disabled' : ''}>${f(x)}</button>`).join('');
      const case_ = k => `<span class="rc-at-terme"><span class="rc-at-coef">${fini ? '' : `<button type="button" data-c="${k}" data-d="1" aria-label="Augmenter le nombre devant l'ion ${k + 1}">▲</button>`}<b>${coefs[k]}</b>${fini ? '' : `<button type="button" data-c="${k}" data-d="-1" aria-label="Diminuer le nombre devant l'ion ${k + 1}">▼</button>`}</span>
        <button type="button" class="rc-at-case${slot === k && !fini ? ' actif' : ''}${choix[k] ? ' rempli' : ''}" data-slot="${k}"${fini ? ' disabled' : ''} aria-label="Ion ${k + 1}">${choix[k] ? f(choix[k]) + '(aq)' : '?'}</button></span>`;
      C.fig.innerHTML = `<div class="rc-at-fig">
        <div class="rc-at-eq"><span class="rc-at-solide">${f(s.F)}(s)</span><span class="rc-at-fl">→</span>${case_(0)}<span class="rc-at-plus">+</span>${case_(1)}</div>
        <div class="rc-at-palette" role="group" aria-label="Ions à choisir">${ionsHTML}</div>
        <div class="rc-at-bilan" data-a="bilanEq"></div>
        <div class="rc-at-becher" data-a="becher"></div></div>`;
      C.fig.querySelectorAll('[data-ion]').forEach(b => { b.onclick = () => { choix[slot] = b.dataset.ion; slot = choix[0] && !choix[1] ? 1 : choix[1] && !choix[0] ? 0 : slot; C.message(''); dessiner(); }; });
      C.fig.querySelectorAll('[data-slot]').forEach(b => { b.onclick = () => { slot = +b.dataset.slot; dessiner(); }; });
      C.fig.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { const k = +b.dataset.c; coefs[k] = Math.max(1, Math.min(4, coefs[k] + (+b.dataset.d))); C.message(''); dessiner(); }; });
      bilanEq();
      if (fini) becher();
    }
    // décompte des atomes et des charges sous l'équation
    function bilanEq() {
      const z = $('bilanEq');
      if (!choix[0] || !choix[1]) { z.innerHTML = '<p class="rc-at-aide">Touche une case, puis un ion ; règle le nombre devant chaque ion.</p>'; return; }
      const g = RC.atomes(s.F), d = {};
      choix.forEach((x, k) => { const a = RC.atomes(x); Object.keys(a).forEach(e => { d[e] = (d[e] || 0) + a[e] * coefs[k]; }); });
      const els = Array.from(new Set(Object.keys(g).concat(Object.keys(d))));
      const q = choix.reduce((t, x, k) => t + coefs[k] * RC.charge(x), 0);
      z.innerHTML = `<p>Atomes : ${els.map(e => `<span class="${(g[e] || 0) === (d[e] || 0) ? 'ok' : 'ko'}">${e} ${g[e] || 0} → ${d[e] || 0}</span>`).join(' ')}
        · Charges : <span class="${q === 0 ? 'ok' : 'ko'}">0 → ${choix.map((x, k) => `${coefs[k]} × (${nomCharge(RC.charge(x)) === '+0' ? '0' : nomCharge(RC.charge(x))})`).join(' + ')} = ${q > 0 ? '+' : ''}${String(q).replace('-', '−')}</span></p>`;
    }
    // trois unités du solide dissoutes : les ions dispersés dans le bécher (autant que les nombres stœchiométriques)
    function becher() {
      let h = '<svg viewBox="0 0 300 150" class="rc-at-svg" role="img" aria-label="Ions dispersés dans l\'eau">';
      h += '<path d="M40,8 L40,140 L260,140 L260,8" class="rc-at-verre"/><rect x="42" y="40" width="216" height="98" class="rc-at-eau"/>';
      let k = 0;
      for (let u = 0; u < 3; u++) s.ions.forEach((ion, j) => {
        for (let r = 0; r < ion.n; r++) {
          const x = 62 + ((k * 53) % 180), y = 58 + ((k * 29) % 70);
          h += `<g class="${j === 0 ? 'rc-at-cat' : 'rc-at-an'}"><circle cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y + 4}" text-anchor="middle">${RC.charge(ion.x) > 0 ? '+' : '−'}</text></g>`;
          k++;
        }
      });
      h += `<text x="150" y="28" text-anchor="middle" class="rc-at-leg">3 ${f(s.F).replace(/<\/?sub>/g, '')} dissous : ${s.ions.map(i => `${3 * i.n} ${i.x.replace(/\^.*/, '')}`).join(', ')}</text></svg>`;
      $('becher').innerHTML = h;
    }

    /* ---------- vérification de l'équation ---------- */
    function verifierEq() {
      if (!choix[0] || !choix[1]) return 'Choisis deux ions (touche une case, puis un ion).';
      for (const x of choix) {
        if (!/\^/.test(x)) return `${f(x)} n'a pas de charge : un ion porte une charge (écris-la en exposant).`;
        const bon = s.ions.find(i => malForme(i) === x);
        if (bon) return `${f(x)} n'existe pas : ${f(s.F)} libère ${bon.n} ions ${f(bon.x)} ; le nombre d'ions s'écrit <b>devant</b> : ${bon.n} ${f(bon.x)}.`;
        if (!s.ions.some(i => i.x === x)) return `${f(x)} ne vient pas de ${f(s.F)} : quels ions forment ce solide ?`;
      }
      if (choix[0] === choix[1]) return 'Il faut deux ions différents : un cation (+) et un anion (−).';
      const g = RC.atomes(s.F), d = {};
      choix.forEach((x, k) => { const a = RC.atomes(x); Object.keys(a).forEach(e => { d[e] = (d[e] || 0) + a[e] * coefs[k]; }); });
      const faux = Object.keys(g).filter(e => g[e] !== (d[e] || 0));
      if (faux.length) return `Les atomes ne sont pas conservés (${faux.map(e => `${e} : ${g[e]} à gauche, ${d[e] || 0} à droite`).join(' ; ')}) : règle les nombres devant les ions.`;
      const q = choix.reduce((t, x, k) => t + coefs[k] * RC.charge(x), 0);
      if (q !== 0) return `Les charges ne se compensent pas (total ${q > 0 ? '+' : '−'}${Math.abs(q)}) : règle les nombres devant les ions.`;
      return null;
    }

    /* ---------- panneau : étapes ---------- */
    function panneau() {
      const z = $('etapes');
      z.innerHTML = '';
      const eq = `${f(s.F)}(s) → ${s.ions.map(i => `${i.n > 1 ? i.n + ' ' : ''}${f(i.x)}(aq)`).join(' + ')}`;
      // 1. équation
      const p1 = el('div', 'ph-partie', `<p class="ph-partie-q">1. Écris l'équation de dissolution dans la figure, puis valide.</p><div data-x="ret"></div>`);
      z.appendChild(p1);
      if (etape === 0) {
        p1.insertAdjacentHTML('beforeend', '<div class="er-actions"><button type="button" class="btn-primary" data-x="val">Valider l\'équation</button><button type="button" class="btn-small" data-x="rep">Afficher la réponse</button></div>');
        p1.querySelector('[data-x="val"]').onclick = () => {
          const m = verifierEq();
          if (m) { p1.querySelector('[data-x="ret"]').innerHTML = `<div class="callout-danger"><p><b class="er-ko">Ce n'est pas ça.</b> ${m}</p></div>`; secouer(C.fig.querySelector('.rc-at-eq')); return; }
          etape = 1; dessiner(); panneau(); defiler();
        };
        p1.querySelector('[data-x="rep"]').onclick = () => {
          s.ions.forEach((i, k) => { choix[k] = i.x; coefs[k] = i.n; });
          etape = 1; dessiner(); panneau(); defiler();
        };
        return;
      }
      p1.querySelector('[data-x="ret"]').innerHTML = `<div class="callout-success"><p><b class="er-ok">Juste !</b> ${eq}</p></div>`;
      // 2. concentration en soluté apporté
      const n = prep.m / s.M, Vl = prep.V / 1000;
      const sol2 = demo([`c<sub>${f(s.F)}</sub> = ${fr(`n<sub>${f(s.F)}</sub>`, 'V<sub>solution</sub>')} = ${fr('m', 'M × V')}`, `= ${fr(fmt(prep.m), `${fmt(s.M)} × ${fmt(Vl)}`)}`, `≈ <span class="c">${cs(prep.c, 2)} mol/L</span>`]);
      partie(z, 2, 'Calcule la concentration en soluté apporté.', [{ label: `c<sub>${f(s.F)}</sub> =`, valeur: prep.c }], vs => {
        const v = vs[0];
        if (Math.abs(v - n / prep.V) < .02 * n / prep.V) return `Le volume doit être en L : ${prep.V} mL = ${fmt(Vl)} L.`;
        if (Math.abs(v - prep.m / Vl) < .02 * prep.m / Vl) return 'Tu as divisé la masse par le volume : c\'est la concentration massique (g/L). Pour c, divise d\'abord par M.';
        if (Math.abs(v - prep.m * s.M / Vl) < .02 * prep.m * s.M / Vl) return 'n = m / M : on divise la masse par M.';
        return null;
      }, sol2);
      if (etape < 2) return;
      // 2 bis : notation (une fois sur deux)
      if (notation) {
        const ion = notation;
        if (etape === 2) {
          const pn = el('div', 'ph-partie', `<p class="ph-partie-q">Comment écrit-on la concentration des ions ${f(ion.x)} ?</p><div class="ph-choix"></div><div data-x="ret"></div>`);
          z.appendChild(pn);
          const opts = melanger([['ok', `[${f(ion.x)}]`], ['c', `c<sub>${f(ion.x)}</sub>`], ['s', `[${f(s.F)}]`]]);
          opts.forEach(([id, h]) => {
            const b = el('button', 'btn-secondary', h); b.type = 'button';
            pn.querySelector('.ph-choix').appendChild(b);
            b.onclick = () => {
              if (id === 'ok') { etape = 3; panneau(); defiler(); return; }
              b.classList.add('faux'); b.disabled = true;
              pn.querySelector('[data-x="ret"]').innerHTML = `<div class="callout-danger"><p><b class="er-ko">Ce n'est pas ça.</b> ${id === 'c' ? 'Pour un ion, on écrit la concentration entre crochets.' : `${f(s.F)} est dissous : il n'existe plus en solution. c<sub>${f(s.F)}</sub> pour le soluté apporté, crochets pour un ion.`}</p></div>`;
            };
          });
          return;
        }
      } else if (etape === 2) etape = 3;
      // 3. concentration de chaque ion
      const champs = s.ions.map(i => ({ label: `[${f(i.x)}] =`, valeur: i.n * prep.c }));
      const sol3 = demo([eq].concat(s.ions.map(i => `[${f(i.x)}] = ${i.n > 1 ? i.n + ' × ' : ''}c<sub>${f(s.F)}</sub> = <span class="c">${cs(i.n * prep.c, 2)} mol/L</span>`)));
      partie(z, 3, 'Calcule la concentration de chaque ion.', champs, vs => {
        const k = s.ions.findIndex((i, j) => Math.abs(vs[j] - i.n * prep.c) > .02 * i.n * prep.c);
        if (k < 0) return null;
        const i = s.ions[k];
        if (i.n > 1 && Math.abs(vs[k] - prep.c) < .02 * prep.c) return `Une mole de ${f(s.F)} donne ${i.n} moles de ${f(i.x)} : [${f(i.x)}] = ${i.n} × c.`;
        if (i.n === 1 && s.ions.some(j => j.n > 1 && Math.abs(vs[k] - j.n * prep.c) < .02 * j.n * prep.c)) return `Un seul ion ${f(i.x)} par ${f(s.F)} : [${f(i.x)}] = c.`;
        return `[${f(i.x)}] = (nombre devant ${f(i.x)} dans l'équation) × c.`;
      }, sol3);
    }
    // une partie numérique du panneau (k : numéro de l'étape)
    function partie(z, k, q, champs, diag, solution) {
      const fait = k === 2 ? etape >= 2 : etape >= 4;          // étapes : 0 équation, 1 c, 2 notation, 3 ions, 4 fini
      const p = el('div', 'ph-partie', `<p class="ph-partie-q">${k}. ${q}</p>`);
      z.appendChild(p);
      const lignes = champs.map(c => {
        const d = el('div', 'ph-valeur');
        d.innerHTML = `<span class="ph-lab">${c.label}</span>`;
        const ch = RC.champ({ petit: true, aria: c.label.replace(/<[^>]+>/g, '') });
        d.appendChild(ch.el);
        d.insertAdjacentHTML('beforeend', `<span class="ph-unite">mol/L</span>${k === 2 ? CALC : ''}`);
        p.appendChild(d);
        ch.input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
        return { c, d, ch };
      });
      const ret = el('div', null);
      p.appendChild(ret);
      if (fait) {
        lignes.forEach(l => { l.ch.input.value = cs(l.c.valeur, 2).replace(/<[^>]+>/g, ''); l.ch.desactiver(true); });
        ret.innerHTML = `<div class="callout-success ph-solution"><p><b class="er-ok">Juste !</b></p>${solution}</div>`;
        return;
      }
      const act = el('div', 'er-actions', '<button type="button" class="btn-primary">Valider</button><button type="button" class="btn-small">Afficher la réponse</button>');
      p.appendChild(act);
      function valider() {
        const vs = lignes.map(l => RC.lire(l.ch.input.value));
        if (vs.some(isNaN)) { ret.innerHTML = '<p class="ph-msg">Écris un nombre (avec une virgule si besoin).</p>'; return; }
        const ok = lignes.map((l, j) => Math.abs(vs[j] - l.c.valeur) <= .02 * l.c.valeur);
        if (ok.every(Boolean)) { suivant(k, true); return; }
        ret.innerHTML = `<div class="callout-danger"><p><b class="er-ko">Ce n'est pas ça.</b> ${diag(vs) || 'Vérifie ton calcul.'}</p></div>`;
        secouer(p);
      }
      act.querySelector('.btn-primary').onclick = valider;
      act.querySelector('.btn-small').onclick = () => suivant(k, false);
    }
    function suivant(k, juste) {
      if (k === 2) etape = 2;
      if (k === 3) {
        etape = 4;
        if (juste) reussites++;
        compte();
        C.message(juste ? `<b>Réussi !</b> ${reussites >= 5 ? 'Tu as réussi 5 solides : l\'atelier est fait. Continue si tu veux.' : `Encore ${5 - reussites} pour terminer l'atelier.`}` : 'Réponse affichée : essaie un autre solide.', juste ? 'ok' : 'info');
        if (reussites >= 5) marquer();
      }
      panneau();
      if (etape === 4) $('suite').innerHTML = '<button type="button" class="btn-primary" data-x="autre">Autre solide →</button>';
      const b = $('suite').querySelector('[data-x="autre"]');
      if (b) b.onclick = () => { $('suite').innerHTML = ''; nouveau(); };
      defiler();
    }
    // la partie suivante (ou le bouton « Autre solide ») est amenée à l'écran dans le panneau
    function defiler() {
      const z = $('suite').innerHTML ? $('suite') : $('etapes').lastElementChild;
      if (z) setTimeout(() => z.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
    }
    function compte() { $('compte').innerHTML = ` · Réussites : <b>${reussites}</b>${reussites >= 5 ? ' ✓' : ' / 5'}`; }
    nouveau(); compte();
  }

  Object.assign(RC, { cadre, atelier, SOLIDES });
})();
