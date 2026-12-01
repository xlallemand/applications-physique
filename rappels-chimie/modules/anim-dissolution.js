/* ============================================================
   Animation : un solide ionique se dissout (module 5 de « Rappels de chimie »)
   À charger après rc.js et atelier.js (banque RC.SOLIDES) ; styles rc-ad… de rc.css.

   Le cristal (empilement d'ions positifs et négatifs) est au fond du bécher ;
   lentement, une « unité » du solide après l'autre (par exemple 1 Cu²⁺ et 2 Cl⁻
   pour CuCl₂) se détache et ses ions se dispersent séparément dans l'eau.
   À droite du bécher, des barres verticales (hauteur proportionnelle au nombre, nombre
   écrit au-dessus) suivent le nombre d'unités dissoutes et le nombre de chaque ion :
   on voit qu'il y a toujours 2 fois plus d'ions Cl⁻ que de CuCl₂ dissous, d'où
   [Cl⁻] = 2 × c dans le même volume de solution.
   Commandes : Lecture / Pause, Pas à pas (une unité), Recommencer ; choix du solide
   (option). Mouvement réduit demandé par le système : les ions vont directement à leur place.

   RC.animDissolution(zone, o) → { arreter(), solide(F) }
     o.solide   formule du solide (défaut 'CuCl2')
     o.choix    true : pastilles pour choisir le solide
     o.texte    true : explication sous l'animation (sinon o.surFin(s) pour l'afficher ailleurs)
     o.auto     true (défaut) : la lecture démarre seule
   RC.explicationIons(s)  HTML de l'explication pour le solide s (aussi dans le panneau de l'atelier)
   ============================================================ */
(function () {
  'use strict';
  const RC = window.RC;
  const { f, fr, demo } = RC;
  const LISTE = ['NaCl', 'CuCl2', 'Na2SO4', 'FeCl3', 'Al2(SO4)3'];
  const DUREE = 2600, ECART = 450, PAUSE = 900;      // ms : trajet d'un ion, décalage entre ions d'une unité, pause entre unités
  const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // barres : colonnes de COL de large à droite du bécher ; haut des barres YH, ligne de base YB
  const X0B = 600, COL = 104, YH = 128, YB = 340, LARG = X0B + 3 * COL;

  // écriture SVG d'un ion ou d'une formule : chiffres en indice, charge en exposant (caractères Unicode)
  const IND = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
  const EXP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻' };
  function uni(x) {
    const [corps, ch] = x.split('^');
    return corps.replace(/\d/g, d => IND[d]) + (ch ? ch.replace(/./g, c => EXP[c] || c) : '');
  }
  const charge = x => RC.charge(x);
  const trouver = F => (RC.SOLIDES || []).find(s => s.F === F);

  // explication : chaque unité libère a ions → [ion] = a × c
  function explicationIons(s) {
    const unites = s.ions.map(i => `${i.n} ion${i.n > 1 ? 's' : ''} ${f(i.x)}`).join(' et ');
    const plus = s.ions.find(i => i.n > 1);
    let h = `<p>Chaque ${f(s.F)} qui se dissout libère <b>${unites}</b>.`;
    if (plus) h += ` Il y a donc toujours <b>${plus.n} fois plus</b> d'ions ${f(plus.x)} que de ${f(s.F)} dissous.`;
    h += ' Tous ces ions sont dans le <b>même volume V</b> de solution :</p>';
    const c = `c<sub>${f(s.F)}</sub>`;
    const lignes = [];
    s.ions.forEach(i => {
      if (i.n > 1) lignes.push(`[${f(i.x)}] = ${fr(`n<sub>${f(i.x)}</sub>`, 'V')}`, `= ${fr(`${i.n} × n<sub>${f(s.F)}</sub>`, 'V')}`, `= <span class="c">${i.n} × ${c}</span>`);
      else lignes.push(`[${f(i.x)}] = ${fr(`n<sub>${f(i.x)}</sub>`, 'V')}`, `= ${fr(`n<sub>${f(s.F)}</sub>`, 'V')}`, `= <span class="c">${c}</span>`);
    });
    return h + demo(lignes);
  }

  function animDissolution(zone, o) {
    o = Object.assign({ solide: 'CuCl2', choix: false, texte: true, auto: true }, o);
    let s = null, ions = [], unites = 0, faites = 0, anim = null, lecture = false, prochain = 0, raf = 0, fini = false;
    zone.innerHTML = `<div class="rc-ad">
        ${o.choix ? `<div class="rc-ad-choix" role="group" aria-label="Choisir le solide">${LISTE.map(F => `<button type="button" class="rc-ad-sol" data-f="${F}">${f(F)}</button>`).join('')}</div>` : ''}
        <p class="rc-ad-eq" data-a="eq"></p>
        <div class="rc-ad-scene"><svg viewBox="0 0 ${LARG} 360" class="rc-ad-svg" role="img" aria-label="Un solide ionique se dissout dans l'eau : ses ions se dispersent ; à droite, des barres comptent le solide dissous et chaque ion" data-a="svg"></svg></div>
        <div class="rc-ad-compte" data-a="compte" aria-live="polite"></div>
        <div class="rc-ad-cmd">
          <button type="button" class="btn-primary" data-a="lire">⏸ Pause</button>
          <button type="button" class="btn-secondary" data-a="pas">Pas à pas</button>
          <button type="button" class="btn-small" data-a="zero">↺ Recommencer</button>
        </div>
        ${o.texte ? '<div class="rc-ad-texte" data-a="texte"></div>' : ''}
      </div>`;
    const $ = a => zone.querySelector(`[data-a="${a}"]`);

    /* ---------- préparation : cristal, places des ions dispersés ---------- */
    function preparer(F) {
      s = trouver(F) || trouver('CuCl2');
      const parUnite = s.ions.reduce((t, i) => t + i.n, 0);
      unites = Math.max(3, Math.min(6, Math.floor(24 / parUnite)));
      // ions d'une unité dans l'ordre : ions négatifs autour de l'ion positif
      const pos = s.ions.filter(i => charge(i.x) > 0), neg = s.ions.filter(i => charge(i.x) < 0);
      const seqUnite = [];
      const listeP = [], listeN = [];
      pos.forEach(i => { for (let k = 0; k < i.n; k++) listeP.push(i.x); });
      neg.forEach(i => { for (let k = 0; k < i.n; k++) listeN.push(i.x); });
      // alternance + / − autant que possible
      while (listeP.length || listeN.length) { if (listeN.length) seqUnite.push(listeN.shift()); if (listeP.length) seqUnite.push(listeP.shift()); }
      const total = unites * parUnite, larg = Math.ceil(Math.sqrt(total * 1.4)), rangs = Math.ceil(total / larg), d = 38;
      const x0 = 300 - (larg - 1) * d / 2, yBas = 322;
      ions = [];
      let k = 0;
      for (let u = 0; u < unites; u++) seqUnite.forEach(x => {
        const ligne = Math.floor(k / larg), col = k % larg;
        // rangées en quinconce (cristal) ; les premières unités sont en bas, les dernières en haut (dissoutes d'abord)
        ions.push({ x, u, q: charge(x), cx: x0 + col * d + (ligne % 2 ? d / 4 : -d / 4), cy: yBas - ligne * d * .9 });
        k++;
      });
      // les unités du haut du cristal se dissolvent les premières
      ions.forEach(i => { i.ordre = unites - 1 - i.u; });
      const haut = yBas - (rangs - 1) * d * .9 - 26;
      // places dans l'eau : grille au-dessus et sur les côtés du cristal, mélangée
      const places = [];
      for (let y = 100; y <= 322; y += 48) for (let x = 92; x <= 512; x += 52) {
        const dansCristal = x > x0 - d * 1.2 && x < x0 + larg * d + d * .2 && y > haut - 20;
        if (!dansCristal) places.push({ x: x + (Math.random() * 8 - 4), y: y + (Math.random() * 6 - 3) });
      }
      const melangees = RC.melanger(places);
      ions.forEach((i, n) => { const p = melangees[n % melangees.length]; i.fx = p.x; i.fy = p.y; i.x0 = i.cx; i.y0 = i.cy; i.px = i.cx; i.py = i.cy; });
      faites = 0; anim = null; fini = false;
      $('eq').innerHTML = `${f(s.F)}(s) <span class="rc-fleche-eau"><small>eau</small>→</span> ${s.ions.map(i => `${i.n > 1 ? i.n + ' ' : ''}${f(i.x)}(aq)`).join(' + ')}`;
      if (o.choix) zone.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === s.F ? 'true' : 'false'));
      dessiner(); compter();
      if (o.texte) $('texte').innerHTML = `<div class="rc-ad-expl">${explicationIons(s)}</div>`;
    }

    /* ---------- dessin ---------- */
    function dessiner() {
      const r = x => (uni(x).length > 4 ? 21 : uni(x).length > 2 ? 18 : 16);
      $('svg').innerHTML = `<path d="M60 26 L60 338 Q60 350 72 350 L528 350 Q540 350 540 338 L540 26" class="rc-ad-becher"/>
        <rect x="62" y="70" width="476" height="278" rx="10" class="rc-ad-eau"/><line x1="62" y1="70" x2="538" y2="70" class="rc-ad-surface"/>
        <text x="526" y="92" text-anchor="end" class="rc-ad-leg">eau</text>
        ${barresSVG()}
        ${ions.map((i, n) => `<g class="rc-ad-ion ${i.q > 0 ? 'pos' : 'neg'}" data-i="${n}" transform="translate(${i.px} ${i.py})"><circle r="${r(i.x)}"/><text y="${uni(i.x).length > 4 ? 3.5 : 4.5}" text-anchor="middle" style="font-size:${uni(i.x).length > 4 ? 9.5 : uni(i.x).length > 2 ? 11 : 13}px">${uni(i.x)}</text></g>`).join('')}`;
    }
    // barres : une pour le solide dissous, une par ion ; hauteur ∝ nombre (maximum : toutes les unités dissoutes)
    function barres() {
      return [{ cl: 'sol', nom: uni(s.F), sous: 'dissous', n: 1 }].concat(s.ions.map(i => ({ cl: charge(i.x) > 0 ? 'pos' : 'neg', nom: uni(i.x), sous: 'ions', n: i.n })));
    }
    function barresSVG() {
      const B = barres(), w = 46;
      return `<line x1="${X0B + 6}" y1="${YB}" x2="${X0B + B.length * COL - 6}" y2="${YB}" class="rc-ad-base"/>` + B.map((b, k) => {
        const cx = X0B + k * COL + COL / 2;
        return `<g class="rc-ad-barre ${b.cl}">
          <text x="${cx}" y="30" text-anchor="middle" class="rc-ad-bnom"${b.nom.length > 6 ? ' style="font-size:18px"' : ''}>${b.nom}</text>
          <text x="${cx}" y="52" text-anchor="middle" class="rc-ad-bsous">${b.sous}</text>
          <text x="${cx}" y="106" text-anchor="middle" class="rc-ad-bnb" data-b="${k}">0</text>
          <rect x="${cx - w / 2}" y="${YH}" width="${w}" height="${YB - YH}" rx="4" data-r="${k}" style="transform:scaleY(0)"/></g>`;
      }).join('');
    }
    function majBarres() {
      const B = barres(), max = unites * Math.max(...B.map(b => b.n));
      B.forEach((b, k) => {
        const nb = faites * b.n, t = zone.querySelector(`[data-b="${k}"]`), r = zone.querySelector(`[data-r="${k}"]`);
        if (t) t.textContent = nb;
        if (r) r.style.transform = `scaleY(${(nb / max).toFixed(4)})`;
      });
    }
    function compter() {
      majBarres();
      const lib = s.ions.map(i => `<span class="rc-ad-c ${charge(i.x) > 0 ? 'pos' : 'neg'}">ions ${f(i.x)} : <b>${faites * i.n}</b></span>`).join('');
      $('compte').innerHTML = `<span class="rc-ad-c sol">${f(s.F)} dissous : <b>${faites}</b> / ${unites}</span>${lib}`;
      if (faites === unites && !fini) { fini = true; if (o.surFin) o.surFin(s); zone.querySelector('.rc-ad').classList.add('fini'); }
      if (faites < unites) zone.querySelector('.rc-ad').classList.remove('fini');
    }
    function boutons() {
      $('lire').textContent = lecture ? '⏸ Pause' : faites >= unites ? '▶ Revoir' : '▶ Lecture';
      $('pas').disabled = faites >= unites || !!anim;
    }

    /* ---------- animation : une unité après l'autre ---------- */
    const lisse = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    function lancerUnite(maintenant) {
      if (faites >= unites) return;
      anim = { u: faites, t0: maintenant };
      boutons();
    }
    function boucle(maintenant) {
      raf = 0;
      if (anim) {
        const membres = ions.filter(i => i.ordre === anim.u);
        let fin = true;
        membres.forEach((i, k) => {
          const brut = reduit() ? 1 : (maintenant - anim.t0 - k * ECART) / DUREE;
          const t = Math.max(0, Math.min(1, brut));
          if (t < 1) fin = false;
          const e = lisse(t), onde = Math.sin(t * Math.PI) * 10 * (k % 2 ? 1 : -1);
          i.px = i.x0 + (i.fx - i.x0) * e + onde * .6;
          i.py = i.y0 + (i.fy - i.y0) * e - Math.sin(t * Math.PI) * 6;
          const g = zone.querySelector(`[data-i="${ions.indexOf(i)}"]`);
          if (g) { g.setAttribute('transform', `translate(${i.px.toFixed(1)} ${i.py.toFixed(1)})`); g.classList.toggle('libre', t > 0); }
        });
        if (fin) { anim = null; faites++; compter(); prochain = maintenant + PAUSE; boutons(); if (faites >= unites) { lecture = false; boutons(); } }
      } else if (lecture && faites < unites && maintenant >= prochain) lancerUnite(maintenant);
      if (anim || (lecture && faites < unites)) raf = requestAnimationFrame(boucle);
    }
    function demarrer() { if (!raf) raf = requestAnimationFrame(boucle); }
    $('lire').onclick = () => {
      if (faites >= unites) { preparer(s.F); lecture = true; prochain = performance.now() + 500; }
      else { lecture = !lecture; if (lecture) prochain = 0; }
      boutons(); demarrer();
    };
    $('pas').onclick = () => { lecture = false; if (!anim) { lancerUnite(performance.now()); demarrer(); } boutons(); };
    $('zero').onclick = () => { lecture = false; preparer(s.F); boutons(); };
    if (o.choix) zone.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => { lecture = o.auto; preparer(b.dataset.f); prochain = performance.now() + 700; boutons(); demarrer(); }; });

    preparer(o.solide);
    lecture = o.auto && !reduit();
    prochain = performance.now() + 900;
    boutons(); demarrer();
    return {
      arreter() { lecture = false; if (raf) cancelAnimationFrame(raf); raf = 0; anim = null; },
      solide(F) { lecture = o.auto && !reduit(); preparer(F); prochain = performance.now() + 700; boutons(); demarrer(); },
    };
  }

  Object.assign(RC, { animDissolution, explicationIons });
})();
