/* ============================================================
   Simulateur de Monte-Carlo (module 3), sur un écran.
   L'élève choisit une situation (INC.COMPOSEES, situations.js), recopie la valeur de chaque grandeur
   mesurée et son incertitude-type OU sa tolérance (u = tolérance / √3 est alors calculée ici), puis
   lance 100 000 expériences simulées : histogramme de la grandeur calculée, moyenne et écart-type.
   Onglets : Défis ; Valeurs (champs, programme Python équivalent) ; Résultat (écriture du résultat) ; Bilan.
   Mouvement réduit : l'histogramme s'affiche d'un coup.
   INC.simMonteCarlo(zone)   construit la page (cadre INC.cadre, défis INC.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { COMPOSEES, fmt, cs, fr, rac, COUL, ENCRE, ENCRE2, f1, txt, svgTxt, fl, decimales, lire, proche, el } = INC;
  const N = 100000, NTXT = '100 000', NB = 61;
  // données fournies pour chaque situation (texte affiché au-dessus des champs)
  const DONNEES = {
    cm: ['m = 2,25 g ; u(m) = 0,0029 g', 'V = 0,1000 L ; tolérance de la fiole : 0,0001 L'],
    dilution: ['c<sub>0</sub> = 0,500 mol·L<sup>−1</sup> ; u(c<sub>0</sub>) = 0,004 mol·L<sup>−1</sup>', 'V<sub>0</sub> = 10 mL ; tolérance de la pipette : 0,04 mL', 'V<sub>1</sub> = 100 mL ; tolérance de la fiole : 0,2 mL'],
    titrage: ['c<sub>B</sub> = 0,100 mol·L<sup>−1</sup> ; u(c<sub>B</sub>) = 0,0005 mol·L<sup>−1</sup>', 'V<sub>E</sub> = 12,4 mL ; u(V<sub>E</sub>) = 0,1 mL', 'V<sub>A</sub> = 10 mL ; tolérance de la pipette : 0,02 mL'],
    vitesse: ['d = 1,20 m ; u(d) = 0,002 m', 'Δt = 0,00350 s ; u(Δt) = 0,00004 s'],
    rho: ['m = 39,45 g ; u(m) = 0,003 g', 'V = 50 mL ; tolérance de l\'éprouvette : 1 mL'],
  };

  function simMonteCarlo(zone) {
    const bilan = `<div class="inc-bilan">
      <div class="cle"><p>Le programme tire au hasard chaque grandeur mesurée autour de sa valeur, calcule le résultat, et recommence un très grand nombre de fois.</p></div>
      <div class="cle"><p>Je fournis la valeur et l'incertitude-type, ou la tolérance : u = ${fr('tolérance', rac('3'))}.</p></div>
      <div class="cle"><p>Moyenne des résultats → G. Écart-type des résultats → u(G).</p></div>
      <div class="cle"><p>Je mets une incertitude à 0 et je relance : plus u(G) baisse, plus cette source pesait.</p></div></div>`;
    let D = null;
    const C_ = INC.cadre(zone, {
      badge: 'MODULE 3 · SIMULATEUR', titre: 'Monte-Carlo', cls: 'inc-sim-mc',
      bande: '<div data-a="bande"></div>',
      bas: `<div class="inc-mc-res" data-a="res" aria-live="polite"></div>
        <div class="inc-mc-ctrl"><button type="button" class="btn-primary" data-a="lancer">Lancer la simulation</button>
        <button type="button" class="btn-secondary inc-volet-ouvrir" data-calculatrice="mode">Ma calculatrice</button></div>`,
      onglets: [{ id: 'defis', nom: 'Défis', sections: ['defis'] }, { id: 'val', nom: 'Valeurs', sections: ['val'] }, { id: 'res', nom: 'Résultat', sections: ['ecr'] }, { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }],
      sections: [{ id: 'defis', html: '<div data-a="zoneDefis"></div>' }, { id: 'val', html: `<select class="inc-mc-select" data-a="choix" aria-label="Situation">${COMPOSEES.map(S => `<option value="${S.id}">${S.titre}</option>`).join('')}</select><div data-a="champs"></div>` }, { id: 'ecr', html: '<div data-a="ecr"></div>' }, { id: 'bilan', html: bilan }],
      surOnglet: id => { if (id === 'res') ecriture(); },
    });
    const $ = C_.$;
    // saisie : par situation, { id: { x, q, mode } } (textes des champs) ; sim : dernière simulation
    const saisies = {}, ecrit = {};
    let S = COMPOSEES[0], sim = null, part = 1, anim = 0, ecrSim = null;
    COMPOSEES.forEach(s => { saisies[s.id] = {}; s.gr.forEach(g => { saisies[s.id][g.id] = { x: '', q: '', mode: 'u' }; }); });

    function charger(id) {
      S = COMPOSEES.find(s => s.id === id); sim = null; ecrSim = null;
      $('choix').value = id;
      $('bande').innerHTML = `<b>${S.titre}.</b> ${S.desc}`;
      champs(); resultats(); dessin(); C_.message('');
    }
    const uSaisi = q => { const v = lire(q.q); return isFinite(v) && q.q.trim() ? (q.mode === 't' ? v / Math.sqrt(3) : v) : NaN; };

    function champs() {
      const z = $('champs');
      z.innerHTML = `<p class="inc-mc-f">${S.formule}</p><div class="inc-mc-don">${DONNEES[S.id].map(t => `<p>${t}</p>`).join('')}</div>
        ${S.gr.map(g => { const q = saisies[S.id][g.id], n = g.nom.replace(/<[^>]+>/g, ''); return `<div class="inc-mc-gr" data-g="${g.id}">
          <div class="inc-mc-l"><span class="inc-mc-nom">${g.nom} =</span><span class="ph-champ-box petit"><input type="text" class="ph-champ" inputmode="decimal" autocomplete="off" data-c="x" value="${q.x}" aria-label="Valeur de ${n}"></span><span>${g.unite}</span></div>
          <div class="inc-seg" role="group" aria-label="Incertitude donnée pour ${n}"><button type="button" data-m="u" aria-pressed="${q.mode === 'u'}">incertitude-type</button><button type="button" data-m="t" aria-pressed="${q.mode === 't'}">tolérance</button></div>
          <div class="inc-mc-l"><span class="inc-mc-nom" data-lab></span><span class="ph-champ-box petit"><input type="text" class="ph-champ" inputmode="decimal" autocomplete="off" data-c="q" value="${q.q}" aria-label="Incertitude ou tolérance de ${n}"></span><span>${g.unite}</span></div>
          <p class="inc-mc-u" data-u></p></div>`; }).join('')}
        <button type="button" class="btn-small" data-py>Voir le programme Python</button><div data-code></div>`;
      z.querySelectorAll('[data-g]').forEach(b => {
        const g = S.gr.find(x => x.id === b.dataset.g), q = saisies[S.id][g.id];
        const maj = () => {
          b.querySelector('[data-lab]').innerHTML = q.mode === 't' ? 't =' : `u(${g.nom}) =`;
          b.querySelectorAll('[data-m]').forEach(m => m.setAttribute('aria-pressed', String(m.dataset.m === q.mode)));
          const u = uSaisi(q);
          b.querySelector('[data-u]').innerHTML = q.mode === 't' && isFinite(u) ? `u(${g.nom}) = t ÷ √3 = <b>${cs(u, 2)} ${g.unite}</b>` : '';
        };
        b.querySelectorAll('[data-c]').forEach(c => { c.addEventListener('input', () => { q[c.dataset.c] = c.value; c.classList.remove('ko'); maj(); }); c.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); lancer(); } }); });
        b.querySelectorAll('[data-m]').forEach(m => { m.onclick = () => { q.mode = m.dataset.m; maj(); }; });
        maj();
      });
      z.querySelector('[data-py]').onclick = () => {
        const v = {}, s = {};
        S.gr.forEach(g => { const q = saisies[S.id][g.id], x = lire(q.x), k = lire(q.q); v[g.id] = q.x.trim() && isFinite(x) ? x : g.x; s[g.id] = !q.q.trim() || !isFinite(k) ? g : q.mode === 't' ? { tol: k } : { u: k }; });
        z.querySelector('[data-code]').innerHTML = INC.codeHtml(INC.programme(S, v, s));
        z.querySelector('[data-code]').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
    }

    function lancer() {
      const v = {}, u = {}; let vide = false, faux = null;
      S.gr.forEach(g => {
        const q = saisies[S.id][g.id], x = lire(q.x), k = uSaisi(q), box = zone.querySelector(`[data-g="${g.id}"]`);
        const okx = q.x.trim() !== '' && isFinite(x) && x > 0, oku = isFinite(k) && k >= 0;
        if (!q.x.trim() || !q.q.trim()) vide = true;
        box.querySelector('[data-c="x"]').classList.toggle('ko', !okx); box.querySelector('[data-c="q"]').classList.toggle('ko', !oku);
        v[g.id] = x; u[g.id] = k;
        if ((!okx || !oku) && !faux) faux = g;
        else if (k > x / 4 && !faux) faux = { gros: g };
      });
      if (faux) {
        if (C_.tel() || C_.courant() !== 'val') C_.onglet('val');
        C_.message(vide ? 'Recopie les données de l\'expérience dans l\'onglet « Valeurs », puis lance la simulation.' : faux.gros ? `L'incertitude de ${faux.gros.nom} est énorme par rapport à sa valeur : vérifie que tu n'as pas inversé les deux champs.` : `Vérifie les valeurs de ${faux.nom} : il faut un nombre positif.`, 'refus');
        return;
      }
      const m = INC.monteCarlo(S, v, u, N);
      sim = { S, v, u, L: m.L, moy: m.moy, s: m.s, th: INC.uComposee(S, v, u) };
      ecrSim = null;
      if (C_.courant() === 'res') ecriture();
      C_.message('');
      cancelAnimationFrame(anim);
      if (INC.reduit()) { part = 1; dessin(); fini(); return; }
      const t0 = performance.now(); part = .01;
      const pas = t => { part = Math.min(1, Math.pow(Math.max(0, t - t0) / 900, 2) + .01); dessin(); if (part < 1) anim = requestAnimationFrame(pas); else fini(); };
      anim = requestAnimationFrame(pas);
    }
    const conformes = (s, sauf) => s.S.gr.every(g => (sauf && sauf.indexOf(g.id) >= 0) || (proche(s.v[g.id], g.x, .001) && proche(s.u[g.id], INC.uDe(g), .02)));
    function fini() { resultats(); D.verifier({ sim, ecrit }); }

    function resultats() {
      $('res').innerHTML = sim ? `<span>moyenne : <b>${cs(sim.moy, 6)}</b> ${S.unite}</span><span>écart-type : <b>${sim.s ? cs(sim.s, 4) : '0'}</b> ${S.unite}</span>` : '';
    }

    /* onglet Résultat : écrire le résultat de la dernière simulation */
    function ecriture() {
      const z = $('ecr');
      if (!z) return;
      if (!sim || !sim.s) { z.innerHTML = '<p class="inc-p">Lance d\'abord une simulation : tu écriras ensuite son résultat ici.</p>'; ecrSim = null; return; }
      if (ecrSim === sim) return;
      ecrSim = sim;
      const moi = sim;
      z.innerHTML = `<p class="inc-p">La simulation donne :</p><p class="inc-p">moyenne : <b>${cs(sim.moy, 6)}</b><br>écart-type : <b>${cs(sim.s, 4)}</b></p><p class="inc-p"><b>Écris le résultat.</b></p><div data-r></div>`;
      let ok = false;
      INC.PARTIES.resultat(z.querySelector('[data-r]'), { type: 'resultat', nom: S.G, x: sim.moy, u: sim.s, unite: S.unite }, {
        fini: () => ok, effacer() { C_.message(''); }, message(h) { C_.message(h); }, compterErreur() {},
        erreur(h) { C_.message(`<b>Ce n'est pas ça.</b> ${h || ''}`, 'refus'); },
        reussi() { ok = true; if (conformes(moi)) ecrit[moi.S.id] = true; C_.message(`<b>C'est juste.</b> ${INC.resultat(moi.S.G, moi.moy, moi.s, moi.S.unite)}`, 'ok'); D.verifier({ sim: moi, ecrit }); },
      });
    }

    /* histogramme */
    function dessin() {
      const W = Math.max(260, C_.fig.clientWidth), H = Math.max(140, C_.fig.clientHeight), m = 12, base = H - 46, haut = 26;
      let c = '';
      if (!sim) {
        c = txt(W / 2, H / 2 - 10, 'Complète les valeurs, puis lance la simulation.', { t: W < 420 ? 13 : 16, g: 700, a: 'middle' }) + txt(W / 2, H / 2 + 14, svgTxt(`L'histogramme des ${NTXT} valeurs de ${S.G} s'affichera ici.`, W < 420 ? 12 : 14), { t: W < 420 ? 12 : 14, a: 'middle' });
      } else {
        const u = sim.s || Math.abs(sim.moy) * 1e-3, a = sim.moy - 4 * u, l = 8 * u / NB, n = Math.max(200, Math.floor(N * part)), h = new Array(NB).fill(0);
        for (let i = 0; i < n; i++) { const k = Math.floor((sim.L[i] - a) / l); if (k >= 0 && k < NB) h[k]++; }
        const max = sim.s ? N * l / (u * Math.sqrt(2 * Math.PI)) * 1.08 : N, X = x => m + (x - a) / (8 * u) * (W - 2 * m), Y = k => base - k / max * (base - haut), lb = (W - 2 * m) / NB;
        c += `<rect x="${f1(X(sim.moy - u))}" y="${haut - 6}" width="${f1(X(sim.moy + u) - X(sim.moy - u))}" height="${base - haut + 6}" fill="${COUL.fond}"/>`;
        h.forEach((k, i) => { if (k) c += `<rect x="${f1(m + i * lb + .5)}" y="${f1(Y(k))}" width="${f1(lb - 1)}" height="${f1(base - Y(k))}" fill="${COUL.x}" fill-opacity=".8"/>`; });
        c += fl(m, base, W - m + 6, base, ENCRE, { ep: 1.5 });
        const d = Math.max(0, decimales(u)), larg = fmt(sim.moy, d).length * 8 + 14, saut = larg > (W - 2 * m) / 8 ? 2 : 1;
        for (let k = -4 + (saut === 2 ? 2 : 1); k <= 3; k += saut) c += `<line x1="${f1(X(sim.moy + k * u))}" y1="${base}" x2="${f1(X(sim.moy + k * u))}" y2="${base + 6}" stroke="${ENCRE}"/>` + txt(X(sim.moy + k * u), base + 20, fmt(sim.moy + k * u, d), { t: 12, a: 'middle', c: k ? ENCRE2 : COUL.xTexte, g: k ? 500 : 800 });
        c += txt(W - m, base + 38, svgTxt(`${S.G} (${S.unite})`, 13), { t: 13, g: 700, a: 'end' });
        if (part >= 1) c += `<line x1="${f1(X(sim.moy))}" y1="${haut - 6}" x2="${f1(X(sim.moy))}" y2="${base}" stroke="${ENCRE}" stroke-width="2" stroke-dasharray="5 4"/>` + txt(X(sim.moy), 14, 'moyenne', { t: 13, g: 800, c: ENCRE, a: 'middle' })
          + (sim.s ? fl(X(sim.moy), haut + 8, X(sim.moy + u), haut + 8, COUL.ref, { double: true, ep: 2, lt: 8 }) + txt(X(sim.moy + u) + 6, haut + 13, 'écart-type', { t: 13, g: 800, c: COUL.ref }) : '');
      }
      C_.fig.innerHTML = `<svg class="inc-sim-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${sim ? `Histogramme : moyenne ${cs(sim.moy, 5)}, écart-type ${cs(sim.s || 0, 3)}` : 'Histogramme vide'}">${c}</svg>`;
    }

    const aller = id => () => { charger(id); C_.onglet('val'); };
    D = INC.defis($('zoneDefis'), [
      { t: '<b>Concentration en masse.</b> Recopie les données, lance la simulation, puis écris le résultat dans l\'onglet « Résultat ».', ok: e => !!e.ecrit.cm, preparer: aller('cm') },
      { t: '<b>Titrage.</b> Même travail : données, simulation, écriture du résultat.', ok: e => !!e.ecrit.titrage, preparer: aller('titrage') },
      { t: 'Toujours le <b>titrage</b> : quelle source pèse le plus ? Mets à 0 <b>une seule</b> incertitude, celle qui fait le plus baisser l\'écart-type (0,0012 au départ).', ok: e => e.sim.S.id === 'titrage' && e.sim.u.VE === 0 && conformes(e.sim, ['VE']), preparer: aller('titrage') },
      { t: '<b>Dilution.</b> Avec la pipette, l\'écart-type vaut 0,00042. Remplace-la par une éprouvette graduée tous les 0,2 mL : u(V<sub>0</sub>) = 0,2 ÷ √3. Trouve le nouvel écart-type.', ok: e => e.sim.S.id === 'dilution' && proche(e.sim.u.V0, .2 / Math.sqrt(3), .02) && conformes(e.sim, ['V0']), preparer: aller('dilution') },
      { t: '<b>Célérité du son.</b> Avec les données, u(v) = 4,0 m·s<sup>−1</sup>. Descends sous 2 m·s<sup>−1</sup> <b>sans changer les deux incertitudes-types</b> : éloigne les micros (d et Δt augmentent dans la même proportion).', ok: e => e.sim.S.id === 'vitesse' && proche(e.sim.u.d, .002, .02) && proche(e.sim.u.dt, .00004, .02) && proche(e.sim.moy, 343, .03) && e.sim.s < 2, preparer: aller('vitesse') },
    ], {
      bilan: 'Tu sais utiliser une simulation de Monte-Carlo : compléter les valeurs, lire u(G), repérer la source qui pèse le plus et améliorer le protocole.',
      surReussite: L => {
        const T = { 2: 'Oui : l\'écart-type passe à 0,00064. C\'est V<sub>E</sub> qui pèse le plus.', 3: 'L\'écart-type passe à 0,00071 : l\'éprouvette dégrade nettement le résultat.', 4: 'Oui : même matériel, mais une durée plus grande, donc une incertitude relative plus petite.' };
        const i = L[L.length - 1]; if (T[i]) C_.message(`<b>Défi ${i + 1} réussi.</b> ${T[i]}`, 'ok');
      },
    });
    $('choix').onchange = () => charger($('choix').value);
    $('lancer').onclick = lancer;
    charger('cm');
    if (window.ResizeObserver) new ResizeObserver(dessin).observe(C_.fig); else addEventListener('resize', dessin);
  }
  INC.simMonteCarlo = simMonteCarlo;
})();
