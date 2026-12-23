/* ============================================================
   Simulateur de Monte-Carlo (module 3), sur un écran. Vraie simulation, en JavaScript dans le navigateur :
   INC.monteCarlo (situations.js) tire au hasard chaque grandeur mesurée selon une loi normale et calcule
   le résultat, 100 000 fois. Le programme Python affiché fait la même chose ; il n'est pas exécuté ici.
   Le défi en cours reste écrit au-dessus de la figure pendant tous les réglages.
   Onglets : Défis (réglages du défi) ; Libre (situation au choix, INC.COMPOSEES) ; Bilan.
   Défis 1 à 4 : valeurs et incertitudes à compléter, puis « Lancer la simulation ».
   Défis 5 à 8 : montage à modifier (montages.js), la simulation se relance à chaque réglage.
   Mouvement réduit : l'histogramme s'affiche d'un coup.
   INC.simMonteCarlo(zone)   construit la page (cadre INC.cadre, sim.js)
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { COMPOSEES, MONTAGES, fmt, cs, fr, rac, COUL, ENCRE, ENCRE2, f1, txt, svgTxt, fl, decimales, lire, proche } = INC;
  const N = 100000, NVIF = 20000, NTXT = '100 000';
  // données fournies pour chaque situation (texte affiché au-dessus des champs)
  const DONNEES = {
    cm: ['m = 2,25 g ; u(m) = 0,0029 g', 'V = 0,1000 L ; tolérance de la fiole : 0,0001 L'],
    dilution: ['c<sub>0</sub> = 0,500 mol·L<sup>−1</sup> ; u(c<sub>0</sub>) = 0,004 mol·L<sup>−1</sup>', 'V<sub>0</sub> = 10 mL ; tolérance de la pipette : 0,04 mL', 'V<sub>1</sub> = 100 mL ; tolérance de la fiole : 0,2 mL'],
    titrage: ['c<sub>B</sub> = 0,100 mol·L<sup>−1</sup> ; u(c<sub>B</sub>) = 0,0005 mol·L<sup>−1</sup>', 'V<sub>E</sub> = 12,4 mL ; u(V<sub>E</sub>) = 0,1 mL', 'V<sub>A</sub> = 10 mL ; tolérance de la pipette : 0,02 mL'],
    vitesse: ['d = 1,20 m ; u(d) = 0,002 m', 'Δt = 0,00350 s ; u(Δt) = 0,00004 s'],
    rho: ['m = 39,45 g ; u(m) = 0,003 g', 'V = 50 mL ; tolérance de l\'éprouvette : 1 mL'],
  };
  const situation = id => COMPOSEES.find(s => s.id === id);

  // première donnée mal recopiée (message), ou '' ; sauf : id de la grandeur que le défi demande de changer.
  // Une incertitude-type arrondie à 2 chiffres significatifs est acceptée (0,12 pour 0,1155)
  function ecartDonnees(s, sauf) {
    for (const g of s.S.gr) {
      if (!proche(s.v[g.id], g.x, .005)) return `Relis la valeur de ${g.nom} dans les données.`;
      if (g.id === sauf || proche(s.u[g.id], INC.uDe(g), .06)) continue;
      if (g.tol && proche(s.u[g.id], g.tol, .02)) return `Pour ${g.nom}, la donnée est une <b>tolérance</b> : choisis « tolérance ».`;
      if (g.u && proche(s.u[g.id], g.u / Math.sqrt(3), .02)) return `Pour ${g.nom}, la donnée est déjà une <b>incertitude-type</b> : choisis « incertitude-type ».`;
      return `Relis l'incertitude de ${g.nom} dans les données.`;
    }
    return '';
  }

  /* ---------- Défis ----------
     S : situation à compléter (rempli : champs déjà complétés ; ecrire : résultat à écrire ; juge(sim) → '' si réussi, sinon un conseil)
     M : montage à modifier */
  const DEFIS = [
    { S: 'cm', titre: 'Concentration en masse', t: 'Recopie les données, lance la simulation, puis écris le résultat.', ecrire: true, juge: s => ecartDonnees(s), succes: '' },
    { S: 'titrage', titre: 'Titrage', t: 'Même travail. Attention : une des données est une tolérance.', ecrire: true, juge: s => ecartDonnees(s), succes: '' },
    { S: 'titrage', titre: 'La source principale', t: 'Au départ, l\'écart-type vaut 0,0012. Mets à 0 <b>une seule</b> incertitude : celle qui le fait le plus baisser.', rempli: true,
      juge(s) {
        const z = s.S.gr.filter(g => !s.u[g.id]);
        if (!z.length) return 'Mets une incertitude à 0, puis relance.';
        if (z.length > 1) return 'Une seule à la fois : remets l\'autre incertitude à sa valeur.';
        return ecartDonnees(s, z[0].id) || (z[0].id === 'VE' ? '' : `Sans l'incertitude de ${z[0].nom}, l'écart-type vaut encore ${cs(s.s, 2)}. Remets sa valeur et essaie une autre grandeur.`);
      }, succes: 'L\'écart-type passe à 0,00064 : c\'est V<sub>E</sub> qui pèse le plus.' },
    { S: 'dilution', titre: 'Pipette ou éprouvette', t: 'Remplace la pipette de V<sub>0</sub> par une éprouvette graduée tous les 0,2 mL. Change u(V<sub>0</sub>), puis lance la simulation.', rempli: true,
      juge(s) {
        const u = s.u.V0, juste = .2 / Math.sqrt(3), e = ecartDonnees(s, 'V0');
        if (e) return e;
        if (proche(u, juste, .06)) return '';
        if (proche(u, .04 / Math.sqrt(3), .06)) return 'C\'est encore la pipette : change l\'incertitude de V<sub>0</sub>.';
        if (proche(u, .2, .02)) return `0,2 mL est la graduation : u(V<sub>0</sub>) = ${fr('graduation', rac('3'))}.`;
        if (proche(u, juste / Math.sqrt(3), .06)) return 'Tu as déjà divisé par √3 : choisis « incertitude-type ».';
        return `u(V<sub>0</sub>) = ${fr('graduation', rac('3'))}, avec une graduation de 0,2 mL.`;
      }, succes: 'L\'écart-type passe de 0,00042 à 0,00071 : l\'éprouvette dégrade nettement le résultat.' },
  ].concat(MONTAGES.map(M => ({ M, titre: M.titre, t: M.consigne, succes: M.succes })));

  function simMonteCarlo(zone) {
    const bilan = `<div class="inc-bilan">
      <div class="cle"><p>Le programme tire au hasard chaque grandeur mesurée autour de sa valeur, calcule le résultat, et recommence un très grand nombre de fois.</p></div>
      <div class="cle"><p>Je fournis la valeur et l'incertitude-type, ou la tolérance : u = ${fr('tolérance', rac('3'))}.</p></div>
      <div class="cle"><p>Moyenne des résultats → G. Écart-type des résultats → u(G).</p></div>
      <div class="cle"><p>Pour diminuer u(G), j'agis sur la grandeur qui a la plus grande incertitude relative. Souvent, il suffit de la rendre plus grande.</p></div></div>`;
    let ctx = null, part = 1, anim = 0, trame = 0, pret = false;
    const C_ = INC.cadre(zone, {
      badge: 'MODULE 3 · SIMULATEUR', titre: 'Monte-Carlo', cls: 'inc-sim-mc',
      bande: '<div data-a="bande"></div>',
      bas: `<div class="inc-mc-res" data-a="res" aria-live="polite"></div>
        <div class="inc-mc-ctrl"><button type="button" class="btn-primary" data-a="lancer">Lancer la simulation</button><button type="button" class="btn-primary" data-a="suivant" hidden>Défi suivant →</button>
        <button type="button" class="btn-secondary inc-volet-ouvrir" data-a="calc" data-calculatrice="mode">Ma calculatrice</button></div>`,
      onglets: [{ id: 'defis', nom: 'Défis', sections: ['defis'] }, { id: 'libre', nom: 'Libre', sections: ['libre'] }, { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }],
      sections: [{ id: 'defis', html: '<div class="inc-mc-pan" data-a="panDefis"></div>' },
        { id: 'libre', html: `<select class="inc-mc-select" data-a="choix" aria-label="Situation">${COMPOSEES.map(S => `<option value="${S.id}">${S.titre}</option>`).join('')}</select><div class="inc-mc-pan" data-a="panLibre"></div>` }, { id: 'bilan', html: bilan }],
      surOnglet: id => { if (pret && id !== 'bilan') activer(id === 'libre' ? libre($('choix').value) : contextes[choisi]); },
    });
    const $ = C_.$;

    /* ---------- Contextes : un par défi, un par situation libre ; chacun garde ses réglages et sa simulation ---------- */
    const champsDe = (S, rempli) => { const q = {}; S.gr.forEach(g => { q[g.id] = rempli ? { x: fmt(g.x), q: fmt(g.tol != null ? g.tol : g.u), mode: g.tol != null ? 't' : 'u' } : { x: '', q: '', mode: 'u' }; }); return q; };
    const contextes = DEFIS.map((d, i) => (d.M ? { i, d, M: d.M, S: d.M, r: Object.fromEntries(d.M.reg.map(x => [x.id, x.val])), trouve: false, fait: false, sim: null }
      : { i, d, S: situation(d.S), q: champsDe(situation(d.S), d.rempli), fait: false, sim: null }));
    const libres = {};
    const libre = id => (libres[id] = libres[id] || { S: situation(id), q: champsDe(situation(id)), sim: null });
    let choisi = 0, marque = false;

    function activer(c, force) {
      if (ctx === c && !force) return;
      cancelAnimationFrame(anim); cancelAnimationFrame(trame); part = 1;
      ctx = c;
      C_.message(c.msg ? c.msg[0] : '', c.msg && c.msg[1]);
      bande();
      zone.querySelector('.inc-sim').classList.toggle('inc-mc-montage', !!c.M);
      if (c.M) { if (!c.sim) simulerMontage(N); panneauMontage(); } else panneauChamps();
      resultats(); boutons(); dessin();
      const blocs = zone.querySelector('.inc-sim-blocs'); if (blocs) blocs.scrollTop = 0;
    }
    // message du contexte affiché, retrouvé en y revenant
    const dire = (h, type) => { ctx.msg = h ? [h, type] : null; C_.message(h, type); };

    function bande() {
      const b = $('bande');
      if (!ctx.d) { b.innerHTML = `<p><b>${ctx.S.titre}.</b> ${ctx.S.desc}</p>`; return; }
      b.innerHTML = `<div class="inc-defis-puces" role="group" aria-label="Défis">${contextes.map((c, i) => `<button type="button" class="inc-puce${c.fait ? ' fait' : ''}" data-p="${i}" aria-pressed="${i === choisi}" aria-label="Défi ${i + 1}${c.fait ? ', réussi' : ''}">${i + 1}</button>`).join('')}</div>
        <p class="inc-mc-defi">${ctx.fait ? '<b class="inc-ok">✓</b> ' : ''}<b>Défi ${ctx.i + 1}. ${ctx.d.titre}.</b> ${ctx.d.t}</p>`;
      b.querySelectorAll('[data-p]').forEach(p => { p.onclick = () => aller(+p.dataset.p); });
    }
    function aller(i) { choisi = i; if (C_.courant() !== 'defis') { C_.onglet('defis'); } activer(contextes[i]); bande(); }
    function boutons() {
      const suite = !!(ctx.d && ctx.fait) && contextes.some(c => !c.fait);
      $('lancer').hidden = !!ctx.M; $('suivant').hidden = !suite; $('calc').hidden = !!ctx.M || suite;
      $('lancer').className = suite ? 'btn-secondary' : 'btn-primary';
    }
    $('suivant').onclick = () => { const n = contextes.findIndex((c, i) => i > choisi && !c.fait); aller(n >= 0 ? n : contextes.findIndex(c => !c.fait)); };
    function reussir(texte) {
      const neuf = !ctx.fait;
      ctx.fait = true;
      const tous = contextes.every(c => c.fait);
      dire(`<b>Défi ${ctx.i + 1} réussi.</b> ${texte}${tous && neuf ? ' Tous les défis sont faits.' : ''}`, 'ok');
      bande(); boutons();
      if (tous && !marque) { marque = true; window.SOM.marquer({ fait: true }); }
    }

    /* ---------- Panneau : valeurs à compléter (défis 1 à 4, onglet Libre) ---------- */
    const uSaisi = q => { const v = lire(q.q); return isFinite(v) && q.q.trim() ? (q.mode === 't' ? v / Math.sqrt(3) : v) : NaN; };
    function panneauChamps() {
      const c = ctx, S = c.S, z = $(c.d ? 'panDefis' : 'panLibre');
      z.innerHTML = `<div data-ecr></div><p class="inc-mc-f">${S.formule}</p><div class="inc-mc-don">${DONNEES[S.id].map(t => `<p>${t}</p>`).join('')}</div>
        ${S.gr.map(g => { const q = c.q[g.id], n = g.nom.replace(/<[^>]+>/g, ''); return `<div class="inc-mc-gr" data-g="${g.id}">
          <div class="inc-mc-l"><span class="inc-mc-nom">${g.nom} =</span><span class="ph-champ-box petit"><input type="text" class="ph-champ" inputmode="decimal" autocomplete="off" data-c="x" value="${q.x}" aria-label="Valeur de ${n}"></span><span>${g.unite}</span></div>
          <div class="inc-seg" role="group" aria-label="Incertitude donnée pour ${n}"><button type="button" data-m="u">incertitude-type</button><button type="button" data-m="t">tolérance</button></div>
          <div class="inc-mc-l"><span class="inc-mc-nom" data-lab></span><span class="ph-champ-box petit"><input type="text" class="ph-champ" inputmode="decimal" autocomplete="off" data-c="q" value="${q.q}" aria-label="Incertitude ou tolérance de ${n}"></span><span>${g.unite}</span></div>
          <p class="inc-mc-u" data-u></p></div>`; }).join('')}
        <button type="button" class="btn-small" data-py>Voir le programme Python</button><div data-code></div>`;
      z.querySelectorAll('[data-g]').forEach(b => {
        const g = S.gr.find(x => x.id === b.dataset.g), q = c.q[g.id];
        const maj = () => {
          b.querySelector('[data-lab]').innerHTML = q.mode === 't' ? 't =' : `u(${g.nom}) =`;
          b.querySelectorAll('[data-m]').forEach(m => m.setAttribute('aria-pressed', String(m.dataset.m === q.mode)));
          const u = uSaisi(q);
          b.querySelector('[data-u]').innerHTML = q.mode === 't' && isFinite(u) ? `u(${g.nom}) = t ÷ √3 = <b>${u ? cs(u, 2) : '0'} ${g.unite}</b>` : '';
        };
        b.querySelectorAll('[data-c]').forEach(i => { i.addEventListener('input', () => { q[i.dataset.c] = i.value; i.classList.remove('ko'); maj(); }); i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); lancer(); } }); });
        b.querySelectorAll('[data-m]').forEach(m => { m.onclick = () => { q.mode = m.dataset.m; maj(); }; });
        maj();
      });
      z.querySelector('[data-py]').onclick = () => {
        const v = {}, s = {};
        S.gr.forEach(g => { const q = c.q[g.id], x = lire(q.x), k = lire(q.q); v[g.id] = q.x.trim() && isFinite(x) ? x : g.x; s[g.id] = !q.q.trim() || !isFinite(k) ? g : q.mode === 't' ? { tol: k } : { u: k }; });
        z.querySelector('[data-code]').innerHTML = INC.codeHtml(INC.programme(S, v, s));
        z.querySelector('[data-code]').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      ecriture();
    }

    function lancer() {
      if (ctx.M) return;
      if (C_.courant() === 'bilan') C_.onglet(ctx.d ? 'defis' : 'libre');
      const c = ctx, S = c.S, z = $(c.d ? 'panDefis' : 'panLibre'), v = {}, u = {}; let vide = false, faux = null, gros = null;
      S.gr.forEach(g => {
        const q = c.q[g.id], x = lire(q.x), k = uSaisi(q), box = z.querySelector(`[data-g="${g.id}"]`);
        const okx = q.x.trim() !== '' && isFinite(x) && x > 0, oku = isFinite(k) && k >= 0;
        if (!q.x.trim() || !q.q.trim()) vide = true;
        box.querySelector('[data-c="x"]').classList.toggle('ko', !okx); box.querySelector('[data-c="q"]').classList.toggle('ko', !oku);
        v[g.id] = x; u[g.id] = k;
        if (!okx || !oku) faux = faux || g; else if (k > x / 4) gros = gros || g;
      });
      if (faux || gros) {
        dire(vide ? 'Complète toutes les valeurs, puis lance la simulation.' : faux ? `Vérifie les valeurs de ${faux.nom} : il faut un nombre positif.` : `L'incertitude de ${gros.nom} est énorme par rapport à sa valeur : vérifie que tu n'as pas inversé les deux champs.`, 'refus');
        return;
      }
      const m = INC.monteCarlo(S, v, u, N);
      c.sim = { S, v, u, L: m.L, moy: m.moy, s: m.s }; c.ecrSim = null;
      dire('');
      cancelAnimationFrame(anim);
      if (INC.reduit()) { part = 1; dessin(); fini(); return; }
      const t0 = performance.now(); part = .01;
      const pas = t => { part = Math.min(1, Math.pow(Math.max(0, t - t0) / 900, 2) + .01); dessin(); if (part < 1) anim = requestAnimationFrame(pas); else fini(); };
      anim = requestAnimationFrame(pas);
    }
    function fini() {
      resultats();
      if (!ctx.d) { ecriture(true); return; }
      const conseil = ctx.d.juge(ctx.sim);
      ctx.bon = !conseil;
      if (conseil) { ecriture(); dire(conseil, 'refus'); } else if (ctx.d.ecrire) ecriture(true); else reussir(ctx.d.succes);
    }

    /* écrire le résultat de la dernière simulation : en haut du panneau, dès qu'elle est terminée */
    function ecriture(montrer) {
      const c = ctx, z = $(c.d ? 'panDefis' : 'panLibre').querySelector('[data-ecr]'), s = c.sim;
      if (!z) return;
      if (!s || !s.s || (c.d && !(c.d.ecrire && c.bon))) { z.innerHTML = ''; return; }
      z.innerHTML = '<div class="inc-mc-ecr"><p class="inc-p"><b>Écris le résultat donné par la simulation.</b></p><div data-r></div></div>';
      let ok = false;
      INC.PARTIES.resultat(z.querySelector('[data-r]'), { type: 'resultat', nom: c.S.G, x: s.moy, u: s.s, unite: c.S.unite }, {
        fini: () => ok, effacer() { dire(''); }, message(h) { dire(h); }, compterErreur() {},
        erreur(h) { dire(`<b>Ce n'est pas ça.</b> ${h || ''}`, 'refus'); },
        reussi() { ok = true; const t = INC.resultat(c.S.G, s.moy, s.s, c.S.unite); if (c.d) reussir(t); else dire(`<b>C'est juste.</b> ${t}`, 'ok'); },
      });
      if (montrer) zone.querySelector('.inc-sim-blocs').scrollTop = 0;
    }

    /* ---------- Panneau : montage à modifier (défis 5 à 8) ---------- */
    const etatMontage = c => { const v = Object.assign({}, c.M.constantes ? c.M.constantes(c.r) : {}), u = {}; c.M.gr.forEach(g => { v[g.id] = g.v(c.r); u[g.id] = g.u(c.r); }); return { v, u }; };
    function simulerMontage(n) {
      const c = ctx, bloc = c.M.bloque && c.M.bloque(c.r);
      if (bloc) { c.sim = null; return; }
      const { v, u } = etatMontage(c), m = INC.monteCarlo(c.M, v, u, n);
      c.sim = { S: c.M, v, u, L: m.L, moy: m.moy, s: m.s };
      if (!c.depart) c.depart = { moy: c.M.calc(v), s: m.s };   // axe fixe et courbe du montage de départ
    }
    function panneauMontage() {
      const c = ctx, M = c.M, z = $('panDefis');
      z.innerHTML = `<p class="inc-mc-f">${M.formule}</p><div class="inc-mc-src" data-src></div><div data-reg></div>`;
      sources();
      const y = z.querySelector('[data-reg]');
      if (!c.trouve) {
        y.innerHTML = `<p class="inc-p"><b>Quelle grandeur est la moins précise ?</b></p><p class="inc-mc-u">Compare ${fr('u(x)', 'x')} pour chacune. <span class="calc-icone" role="img" aria-label="À calculer à la calculatrice"></span></p><div class="inc-seg" role="group" aria-label="Grandeur la moins précise">${M.gr.map(g => `<button type="button" data-g="${g.id}">${g.nom}</button>`).join('')}</div>`;
        y.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => {
          const g = M.gr.find(x => x.id === b.dataset.g);
          if (g.id !== M.faible) { b.disabled = true; dire(`<b>Non.</b> ${fr(`u(${g.nom})`, g.nom)} = ${pc(g)} %. Une autre grandeur a une incertitude relative plus grande.`, 'refus'); return; }
          c.trouve = true; dire(`<b>Oui, ${g.nom}</b> : ${pc(g)} %. Modifie maintenant le montage${M.glisser ? ', avec les réglages ou sur le schéma' : ''}.`); panneauMontage(); dessin();
        }; });
        return;
      }
      y.className = 'inc-mc-regl';
      zone.querySelector('.inc-sim-blocs').scrollTop = 0;
      y.innerHTML = M.reg.map(x => (x.type === 'curseur' ? INC.reglage({ id: x.id, nom: x.nom, min: x.min, max: x.max, pas: x.pas, val: c.r[x.id] })
        : `<div class="inc-mc-ch"><p>${x.nom}</p><div class="inc-seg" role="group" aria-label="${x.nom.replace(/<[^>]+>/g, '')}">${x.options.map(q => `<button type="button" data-k="${x.id}" data-val="${q.v}">${q.nom}</button>`).join('')}</div></div>`)).join('');
      y.querySelectorAll('[data-r]').forEach(i => { i.addEventListener('input', () => regler(i.dataset.r, +i.value)); i.addEventListener('change', () => regler(i.dataset.r, +i.value, true)); });
      y.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => regler(b.dataset.k, +b.dataset.val, true); });
      majReglages();
    }
    const pc = g => cs(Math.abs(g.u(ctx.r) / g.v(ctx.r)) * 100, 2);
    // données du montage ; une fois la grandeur la moins précise trouvée, incertitudes relatives en barres (échelle fixe)
    function sources() {
      const c = ctx, M = c.M, z = $('panDefis').querySelector('[data-src]');
      const r0 = Object.fromEntries(M.reg.map(x => [x.id, x.val])), max = Math.max(...M.gr.map(g => g.u(r0) / g.v(r0)));
      z.innerHTML = M.gr.map((g, i) => { const v = g.v(c.r), u = g.u(c.r), t = g.aff(v, u); return `<div><p><b>${g.nom} = ${t[0]}</b> ; <span class="inc-nobr">u(${g.nom}) = ${t[1]}</span></p>${c.trouve ? `<div class="inc-mc-barre"><i style="width:${(u / v / max * 100).toFixed(1)}%;background:${COUL.sources[i]}"></i><span>${pc(g)} %</span></div>` : ''}</div>`; }).join('');
    }
    function majReglages() {
      ctx.M.reg.forEach(x => {
        const a = zone.querySelector(`[data-v="${x.id}"]`), i = zone.querySelector(`[data-r="${x.id}"]`);
        if (a) a.innerHTML = x.aff(ctx.r[x.id]);
        if (i && +i.value !== ctx.r[x.id]) i.value = ctx.r[x.id];
        zone.querySelectorAll(`[data-k="${x.id}"]`).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.val === ctx.r[x.id])));
      });
    }
    // pendant le mouvement : 20 000 tirages, une fois par image ; au relâchement : 100 000 tirages et vérification du but
    function regler(id, val, fin) {
      const c = ctx, change = c.r[id] !== val;
      if (!change && !fin) return;
      c.r[id] = val;
      majReglages(); sources();
      cancelAnimationFrame(trame);
      if (!fin) { trame = requestAnimationFrame(() => { if (ctx !== c) return; simulerMontage(NVIF); resultats(); dessin(); }); return; }
      simulerMontage(N); resultats(); dessin();
      const bloc = c.M.bloque && c.M.bloque(c.r);
      if (bloc) dire(bloc, 'refus');
      else if (c.sim.s < c.M.but) reussir(c.M.succes);
      else dire(`u(${c.M.G}) = ${cs(c.sim.s, 2)} ${c.M.unite}. ${c.M.aide(c.r)}`);
    }

    function resultats() {
      const s = ctx.sim, S = ctx.S;
      $('res').innerHTML = !s ? '' : ctx.M ? `<span>moyenne : <b>${cs(s.moy, 4)}</b> ${S.unite}</span><span>écart-type : <b>${cs(s.s, 2)}</b> ${S.unite} (objectif : moins de ${cs(S.but, 2)})</span>`
        : `<span>moyenne : <b>${cs(s.moy, 6)}</b> ${S.unite}</span><span>écart-type : <b>${s.s ? cs(s.s, 4) : '0'}</b> ${S.unite}</span>`;
    }

    /* ---------- Histogramme, dans un cadre W × H ; depart { moy, s } : axe fixe et courbe du montage de départ ---------- */
    function histogramme(W, H, sim, S, depart) {
      const m = 12, bas = H < 170, base = H - (bas ? 24 : 46), haut = 26, u = sim.s || Math.abs(sim.moy) * 1e-3, ax = depart || { moy: sim.moy, s: u };
      const NB = depart ? Math.max(61, Math.min(121, 2 * Math.floor((W - 2 * m) / 7) + 1)) : 61, a = ax.moy - 4 * ax.s, l = 8 * ax.s / NB, tot = sim.L.length, n = Math.max(200, Math.floor(tot * part)), h = new Array(NB).fill(0);
      for (let i = 0; i < n; i++) { const k = Math.floor((sim.L[i] - a) / l); if (k >= 0 && k < NB) h[k]++; }
      const max = sim.s ? tot * l / (u * Math.sqrt(2 * Math.PI)) * 1.08 : tot, X = x => m + (x - a) / (8 * ax.s) * (W - 2 * m), Y = k => base - Math.min(1, k / max) * (base - haut), lb = (W - 2 * m) / NB, ec = lb > 4 ? .5 : .2;
      let c = `<rect x="${f1(X(sim.moy - u))}" y="${haut - 6}" width="${f1(X(sim.moy + u) - X(sim.moy - u))}" height="${base - haut + 6}" fill="${COUL.fond}"/>`;
      h.forEach((k, i) => { if (k) c += `<rect x="${f1(m + i * lb + ec)}" y="${f1(Y(k))}" width="${f1(lb - 2 * ec)}" height="${f1(base - Y(k))}" fill="${COUL.x}" fill-opacity=".8"/>`; });
      if (depart && Math.abs(depart.s / u - 1) > .03) {
        let d = ''; for (let z = -4; z <= 4.01; z += .1) d += `${d ? 'L' : 'M'}${f1(X(depart.moy + z * depart.s))},${f1(Y(tot * l / (depart.s * Math.sqrt(2 * Math.PI)) * Math.exp(-z * z / 2)))} `;
        c += `<path d="${d}" fill="none" stroke="${ENCRE}" stroke-width="1.8" stroke-dasharray="5 4"/>` + txt(X(depart.moy - 2.1 * depart.s), Y(tot * l / (depart.s * 2.5066) * .3) - 8, 'au départ', { t: 12, g: 700, a: 'middle' });
      }
      c += fl(m, base, W - m + 6, base, ENCRE, { ep: 1.5 });
      const d = Math.max(0, decimales(ax.s)), larg = fmt(ax.moy, d).length * 8 + 14, saut = larg > (W - 2 * m) / 8 ? 2 : 1;
      for (let k = -4 + (saut === 2 ? 2 : 1); k <= 3; k += saut) c += `<line x1="${f1(X(ax.moy + k * ax.s))}" y1="${base}" x2="${f1(X(ax.moy + k * ax.s))}" y2="${base + 6}" stroke="${ENCRE}"/>` + txt(X(ax.moy + k * ax.s), base + 20, fmt(ax.moy + k * ax.s, d), { t: 12, a: 'middle', c: k ? ENCRE2 : COUL.xTexte, g: k ? 500 : 800 });
      c += txt(W - m, bas ? 14 : base + 38, svgTxt(`${S.G} (${S.unite})`, 13), { t: 13, g: 700, a: 'end' });
      if (part >= 1) c += `<line x1="${f1(X(sim.moy))}" y1="${haut - 6}" x2="${f1(X(sim.moy))}" y2="${base}" stroke="${ENCRE}" stroke-width="2" stroke-dasharray="5 4"/>` + txt(X(sim.moy), 14, 'moyenne', { t: 13, g: 800, c: ENCRE, a: 'middle' })
        + (sim.s ? fl(X(sim.moy), haut + 8, X(sim.moy + u), haut + 8, COUL.ref, { double: true, ep: 2, lt: 8 }) + txt(X(sim.moy + u) + 6, haut + 13, 'écart-type', { t: 13, g: 800, c: COUL.ref }) : '');
      return c;
    }
    // la figure est dessinée agrandie en projection (assets/projection.js)
    const taille = () => { const k = window.PROJ ? PROJ.k() : 1; return [Math.max(260, C_.fig.clientWidth / k), Math.max(140, C_.fig.clientHeight / k)]; };
    const hSchema = H => Math.round(H < 300 ? H * .5 : Math.min(230, Math.max(150, H * .46)));
    function dessin() {
      if (!ctx) return;
      const [W, H] = taille(), s = ctx.sim, tel = W < 500;
      let c = '';
      if (ctx.M) {
        const h = hSchema(H);
        c = `<g>${ctx.M.schema(W, h, ctx.r)}</g><g transform="translate(0 ${h + 6})">${s ? histogramme(W, H - h - 6, s, ctx.S, ctx.depart) : txt(W / 2, (H - h) / 2, 'Pas de résultat : la mesure est impossible.', { t: tel ? 13 : 15, g: 700, a: 'middle' })}</g>`;
      } else if (!s) {
        c = txt(W / 2, H / 2 - 10, ctx.d && ctx.d.rempli ? 'Modifie une incertitude, puis lance la simulation.' : 'Complète les valeurs, puis lance la simulation.', { t: tel ? 13 : 16, g: 700, a: 'middle' }) + txt(W / 2, H / 2 + 14, svgTxt(`L'histogramme des ${NTXT} valeurs de ${ctx.S.G} s'affichera ici.`, tel ? 12 : 14), { t: tel ? 12 : 14, a: 'middle' });
      } else c = histogramme(W, H, s, ctx.S);
      C_.fig.innerHTML = `<svg class="inc-sim-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ctx.M ? 'Schéma du montage. ' : ''}${s ? `Histogramme : moyenne ${cs(s.moy, 5)}, écart-type ${cs(s.s || 0, 3)}` : 'Histogramme vide'}">${c}</svg>`;
    }
    // réglage au doigt ou à la souris, directement sur le schéma
    INC.glisser(C_.fig, p => {
      const c = ctx;
      if (!c.M || !c.M.glisser || !c.trouve || p.y > hSchema(taille()[1])) return null;
      const W = taille()[0], val = q => c.M.glisser(q.x, W);
      // on ne saisit que près de la pièce mobile
      const x0 = c.M.glisser(p.x, W), g = c.M.reg.find(x => x.id === x0.id);
      if (Math.abs(x0.val - c.r[x0.id]) > (g.max - g.min) * .16) return null;
      let der = null;
      return { move(q) { der = val(q); regler(der.id, der.val); }, fin() { if (der) regler(der.id, der.val, true); } };
    });

    $('choix').onchange = () => activer(libre($('choix').value));
    $('lancer').onclick = lancer;
    pret = true;
    activer(contextes[0]);
    if (window.ResizeObserver) new ResizeObserver(dessin).observe(C_.fig); else addEventListener('resize', dessin);
  }
  INC.simMonteCarlo = simMonteCarlo;
})();
