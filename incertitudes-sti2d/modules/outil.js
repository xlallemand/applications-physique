/* ============================================================
   Outil numérique : incertitude-type composée d'une grandeur calculée (STI2D).
   L'élève glisse les valeurs et les incertitudes-types dans l'outil (incertitudes/modules/glisser.js), puis lance la simulation.
   C'est une vraie simulation de Monte-Carlo, en JavaScript dans le navigateur (INC.monteCarlo, situations.js) :
   100 000 tirages de chaque grandeur, calcul du résultat à chaque fois, moyenne et écart-type.
   INC.donneesCalcul(S)      données de la situation, en HTML
   INC.partiesOutil(S, o)    [compléter l'outil et lancer, écrire le résultat] ; o.q : texte de la première question
   INC.partiePoids(S, o)     enlever une incertitude à la fois, puis désigner la grandeur qui pèse le plus
   INC.partieAmeliorer(S)    choisir la proposition qui améliore le plus le protocole
   INC.partieMontage(M)      montage de INC.MONTAGES (montages.js) à modifier pour réduire l'incertitude (sim.js)
   INC.pageOutil(zone)       page « Simulateur : incertitude composée »
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { el, fmt, cs, lire, fr, demo, o, melanger, laCase, partieGlisser, ecrireU, ecrireX, monteCarlo, COUL } = INC;
  const N = 100000, uni = (t, U) => (U ? `${t} ${U}` : t);

  const donneesCalcul = S => `<p>${S.desc}</p>${S.gr.map(g => `<p>${g.nom} = ${g.xt} ${g.unite} (${g.src})${g.dt ? ` ; précision Δ = ${g.dt} ${g.unite}` : ''} ; <span class="inc-nobr">u(${g.nom}) = ${g.ut} ${g.unite}</span></p>`).join('')}${S.note ? `<p class="er-petit">${S.note}</p>` : ''}`;

  // simulation avec les incertitudes de la situation ; sans : id d'une grandeur dont on enlève l'incertitude
  function simuler(S, sans) {
    const v = {}, u = {};
    S.gr.forEach(g => { v[g.id] = g.x; u[g.id] = g.id === sans ? 0 : g.u; });
    const m = monteCarlo(S, v, u, N);
    // les valeurs affichées sont celles que l'élève recopie : la correction part d'elles
    return { moy: lire(cs(m.moy, 6)), u: lire(cs(m.s, 4)) };
  }
  const attendre = f => (matchMedia('(prefers-reduced-motion: reduce)').matches ? f() : setTimeout(f, 700));

  function partiesOutil(S, opt) {
    opt = opt || {};
    let r = null; const res = () => (r = r || simuler(S));
    const html = `<div class="sti-outil"><p class="sti-outil-t">Outil numérique <span>${S.formule}</span></p>
      <table class="sti-outil-tab"><thead><tr><th>Grandeur</th><th>Valeur</th><th>Incertitude-type</th></tr></thead><tbody>${S.gr.map(g => `<tr><th scope="row">${g.nom}</th><td>${laCase(g.id + '.x', 'valeur de ' + g.nom.replace(/<[^>]+>/g, ''))}</td><td>${laCase(g.id + '.u', 'incertitude-type de ' + g.nom.replace(/<[^>]+>/g, ''))}</td></tr>`).join('')}</tbody></table></div>`;
    const chips = [].concat(...S.gr.map(g => [{ id: g.id + '.x', h: `${g.xt} ${g.unite}` }, { id: g.id + '.u', h: `${g.ut} ${g.unite}` }].concat(g.dt ? [{ id: g.id + '.d', h: `${g.dt} ${g.unite}` }] : [])));
    const bonnes = {}; S.gr.forEach(g => { bonnes[g.id + '.x'] = g.id + '.x'; bonnes[g.id + '.u'] = g.id + '.u'; });
    const p1 = partieGlisser({ q: opt.q || 'Glisse les valeurs dans l\'outil, puis lance la simulation.', html, chips, bonnes, bouton: 'Lancer la simulation',
      solution: `<p>Sur chaque ligne : la valeur, puis l'incertitude-type u.${S.gr.some(g => g.d) ? ' La précision Δ ne va pas dans l\'outil.' : ''}</p>`,
      verif(v) {
        const f = {};
        Object.keys(bonnes).forEach(k => {
          if (v[k] === bonnes[k]) return;
          const [g, quoi] = k.split('.'), [g2, q2] = v[k].split('.'), n = S.gr.find(x => x.id === g).nom, n2 = S.gr.find(x => x.id === g2).nom;
          f[k] = g2 !== g ? `Une donnée de ${n2} est sur la ligne de ${n} : regarde les unités.` : q2 === 'd' ? `Pour ${n}, tu as placé la précision Δ. L'outil demande l'<b>incertitude-type</b> u(${n}) = Δ ÷ √3, déjà calculée.`
            : quoi === 'u' ? `C'est la valeur de ${n}, pas son incertitude-type.` : `C'est l'incertitude-type de ${n}, pas sa valeur.`;
        });
        return f;
      },
      apres(z, fini) {
        z.innerHTML = '<p class="sti-calcul">Simulation de 100 000 expériences…</p>';
        attendre(() => { const x = res(); z.innerHTML = `<div class="sti-res"><p class="er-petit">100 000 expériences simulées</p><p>moyenne : <b>${uni(fmt(x.moy), S.unite)}</b></p><p>écart-type : <b>${uni(cs(x.u, 4), S.unite)}</b></p></div>`; fini(); });
      } });
    const p2 = { type: 'resultat', q: `Écris le résultat donné par l'outil.`, nom: S.G, unite: S.unite,
      get x() { return res().moy; }, get u() { return res().u; },
      diag: () => `La moyenne donne ${S.G}, l'écart-type donne directement u(${S.G}).`,
      get solution() { const x = res(); return `<p>Écart-type → u(${S.G}). Moyenne → ${S.G}.</p><p class="inc-res">${INC.resultat(S.G, x.moy, x.u, S.unite).replace(/ (?=avec|$)/, ' ')}</p>`; } };
    return [p1, p2];
  }

  /* Poids des sources : un bouton par grandeur relance la simulation sans son incertitude */
  function partiePoids(S, opt) {
    const F = S.gr.find(g => g.id === S.faible);
    return Object.assign({ type: 'perso', poids: true, q: `Enlève une incertitude à la fois : laquelle fait le plus baisser u(${S.G}) ?`,
      get solution() { return demo(S.gr.map(g => `${fr(`u(${g.nom})`, g.nom)} = ${fr(g.ut, g.xt)} = ${cs(g.u / g.x * 100, 2)} %`)) + `<p>La grandeur qui pèse le plus a la plus grande incertitude relative : ${F.nom}.</p>`; },
      monter(zone, api) {
        const r0 = simuler(S).u, box = el('div', 'sti-poids'), lignes = [{ t: 'Toutes les incertitudes', u: r0, vu: true }].concat(S.gr.map(g => ({ g, t: `Sans l'incertitude de ${g.nom}`, u: simuler(S, g.id).u })));
        box.innerHTML = lignes.map((l, i) => `<div class="sti-poids-l">${l.g ? `<button type="button" class="btn-secondary" data-i="${i}">${l.t}</button>` : `<p><b>${l.t}</b></p>`}<div data-b="${i}"></div></div>`).join('');
        zone.appendChild(box);
        const montrer = i => { const l = lignes[i]; box.querySelector(`[data-b="${i}"]`).innerHTML = `<span class="sti-barre"><i style="width:${Math.max(1.5, l.u / r0 * 100).toFixed(1)}%"></i></span><span>u(${S.G}) = <b>${uni(cs(l.u, 2), S.unite)}</b></span>`; };
        montrer(0);
        box.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { montrer(+b.dataset.i); b.disabled = true; api.effacer(); }; });
        const z2 = el('div', 'sti-poids-q', '<p class="ph-partie-q">La grandeur qui pèse le plus :</p>'); zone.appendChild(z2);
        const c = INC.PARTIES.choix(z2, { type: 'choix', melanger: false, options: S.gr.map(g => o(g.id, g.nom)), bonne: S.faible, indice: `Essaie tous les boutons. Celle qui pèse le plus est celle qui fait le plus <b>baisser</b> u(${S.G}) quand on l'enlève.` }, api);
        return { montrer() { lignes.forEach((l, i) => montrer(i)); c.montrer(); } };
      } }, opt);
  }
  const partieAmeliorer = S => ({ type: 'choix', q: 'Quelle proposition améliore le plus la mesure ?', options: [o('b', S.bon), o('f1', S.faux[0]), o('f2', S.faux[1])], bonne: 'b', colonne: true, indice: 'Agis sur la grandeur qui pèse le plus.', solution: `<p>${S.pourquoi}</p>` });

  /* Montage à modifier : schéma, réglages, incertitudes relatives en barres et u(G) simulée */
  function partieMontage(M) {
    const F = M.gr.find(g => g.id === M.faible);
    return { type: 'perso', montage: M.id, q: M.consigne, aide: true, solution: `<p>${M.succes}</p>`, monter(zone, api) {
      const r = Object.fromEntries(M.reg.map(x => [x.id, x.val])), r0 = Object.assign({}, r), max = Math.max(...M.gr.map(g => g.u(r0) / g.v(r0)));
      const box = el('div', 'sti-montage', `<div class="sti-schema" data-s></div><div class="sti-reg">${M.reg.map(x => (x.type === 'curseur' ? INC.reglage(x) : `<div class="inc-mc-ch"><p>${x.nom}</p><div class="inc-seg" role="group" aria-label="${x.nom.replace(/<[^>]+>/g, '')}">${x.options.map(q => `<button type="button" data-k="${x.id}" data-val="${q.v}">${q.nom}</button>`).join('')}</div></div>`)).join('')}</div><div class="inc-mc-src" data-src></div><p class="sti-but" data-but aria-live="polite"></p>`);
      zone.appendChild(box);
      const sch = box.querySelector('[data-s]'), H = 200;
      const dessin = () => { const W = Math.max(260, sch.clientWidth); sch.innerHTML = `<svg class="inc-sim-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Schéma du montage">${M.schema(W, H, r)}</svg>`; };
      function calculer() {
        const v = Object.assign({}, M.constantes ? M.constantes(r) : {}), u = {}; M.gr.forEach(g => { v[g.id] = g.v(r); u[g.id] = g.u(r); });
        return monteCarlo(M, v, u, 20000).s;
      }
      function maj(fin) {
        dessin();
        M.reg.forEach(x => { const a = box.querySelector(`[data-v="${x.id}"]`), i = box.querySelector(`[data-r="${x.id}"]`); if (a) a.innerHTML = x.aff(r[x.id]); if (i) i.value = r[x.id]; box.querySelectorAll(`[data-k="${x.id}"]`).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.val === r[x.id]))); });
        box.querySelector('[data-src]').innerHTML = M.gr.map((g, i) => { const v = g.v(r), u = g.u(r), t = g.aff(v, u); return `<div><p><b>${g.nom} = ${t[0]}</b> ; <span class="inc-nobr">u(${g.nom}) = ${t[1]}</span></p><div class="inc-mc-barre"><i style="width:${(u / v / max * 100).toFixed(1)}%;background:${COUL.sources[i]}"></i><span>${cs(u / v * 100, 2)} %</span></div></div>`; }).join('');
        const s = calculer(), ok = s < M.but;
        box.querySelector('[data-but]').innerHTML = `Simulation : u(${M.G}) = <b>${cs(s, 2)} ${M.unite}</b>. Objectif : moins de ${cs(M.but, 2)} ${M.unite}.`;
        if (!fin || api.fini()) return;
        if (ok) { bloquer(); api.reussi(); } else api.message(M.aide(r));
      }
      const bloquer = () => box.querySelectorAll('input, button').forEach(x => { x.disabled = true; });
      const regler = (id, val, fin) => { if (api.fini()) return; r[id] = val; maj(fin); };
      box.querySelectorAll('[data-r]').forEach(i => { i.addEventListener('input', () => regler(i.dataset.r, +i.value)); i.addEventListener('change', () => regler(i.dataset.r, +i.value, true)); });
      box.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => regler(b.dataset.k, +b.dataset.val, true); });
      // pièce mobile saisie directement sur le schéma
      if (M.glisser) {
        sch.classList.add('mobile');
        INC.glisser(sch, p => {
          const W = Math.max(260, sch.clientWidth), x0 = M.glisser(p.x, W), g = M.reg.find(x => x.id === x0.id);
          if (api.fini() || Math.abs(x0.val - r[x0.id]) > (g.max - g.min) * .16) return null;
          let der = null;
          return { move(q) { der = M.glisser(q.x, W); regler(der.id, der.val); }, fin() { if (der) regler(der.id, der.val, true); } };
        });
      }
      maj();
      if (window.ResizeObserver) { let l = 0; new ResizeObserver(() => { if (sch.clientWidth !== l) { l = sch.clientWidth; dessin(); } }).observe(sch); }
      return { montrer() { const c = M.reg.find(x => x.type === 'curseur'); r[c.id] = c.max; maj(); bloquer(); } };
    }, faible: F };
  }

  /* ---------- Page « Simulateur : incertitude composée » ---------- */
  function pageOutil(zone) {
    const L = INC.CALCULS.map(S => ({ titre: S.titre, html: donneesCalcul(S), parties: () => partiesOutil(S).concat([partiePoids(S), partieAmeliorer(S)]) }))
      .concat(INC.MONTAGES.filter(M => M.id === 'son' || M.id === 'pendule').map(M => ({ titre: 'Modifier le montage : ' + M.titre.charAt(0).toLowerCase() + M.titre.slice(1), html: `<p>${M.formule}</p>`, parties: () => [
        { type: 'choix', q: `${M.gr.map(g => { const r = Object.fromEntries(M.reg.map(x => [x.id, x.val])), t = g.aff(g.v(r), g.u(r)); return `${g.nom} = ${t[0]} et u(${g.nom}) = ${t[1]}`; }).join('.<br>')}.<br>Quelle grandeur est la moins précise ?`, melanger: false, options: M.gr.map(g => o(g.id, g.nom)), bonne: M.faible, indice: 'Calcule u(x) ÷ x pour chaque grandeur, puis compare.', solution: demo(M.gr.map(g => { const r = Object.fromEntries(M.reg.map(x => [x.id, x.val])); return `${fr(`u(${g.nom})`, g.nom)} = ${cs(g.u(r) / g.v(r) * 100, 2)} %`; })) },
        partieMontage(M)] })));
    const faits = new Set(); let k = 0;
    zone.innerHTML = `<div class="er-card"><div class="sti-tete"><div><span class="er-badge">MODULE 4 · SIMULATEUR</span><h2 class="er-titre">Incertitude composée</h2></div><span data-plein></span></div>
        <p class="er-contexte">Glisse les données dans l'outil : il simule 100 000 expériences et donne la valeur de la grandeur calculée avec son incertitude-type.</p>
        <div class="inc-defis-puces" role="group" aria-label="Situations" data-p></div></div><div class="er-card ph-question" data-q></div>`;
    const puces = () => {
      zone.querySelector('[data-p]').innerHTML = L.map((s, i) => `<button type="button" class="inc-puce${faits.has(i) ? ' fait' : ''}" data-i="${i}" aria-selected="${i === k}" aria-label="Situation ${i + 1} : ${s.titre}${faits.has(i) ? ', faite' : ''}" title="${s.titre}">${i + 1}</button>`).join('');
      zone.querySelectorAll('[data-i].inc-puce').forEach(b => { b.onclick = () => aller(+b.dataset.i); });
    };
    function aller(i, defile) {
      k = i; puces();
      const s = L[i], z = zone.querySelector('[data-q]');
      z.innerHTML = `<p class="er-q-nom">Situation ${i + 1} : ${s.titre}</p><div class="ph-enonce">${s.html}</div><div data-x></div><div data-b></div>`;
      INC.question(z.querySelector('[data-x]'), { parties: s.parties() }, { fin(p) {
        if (p) faits.add(i);
        if (faits.size >= 4) window.SOM.marquer({ fait: true });
        puces();
        const n = L.findIndex((x, j) => j > i && !faits.has(j)), suiv = n >= 0 ? n : L.findIndex((x, j) => !faits.has(j)), b = z.querySelector('[data-b]');
        b.innerHTML = `<div class="${p ? 'callout-success' : 'callout'} er-retour ph-bilan"><p><b class="${p ? 'er-ok' : ''}">${p ? 'Situation terminée.' : 'Des réponses ont été affichées : tu pourras refaire cette situation.'}</b></p></div><div class="er-actions">${suiv >= 0 && suiv !== i ? `<button type="button" class="btn-primary" data-s>Situation ${suiv + 1} →</button>` : ''}<a class="btn-secondary" style="text-decoration:none" href="module_4b_cours.html">Cours : sources d'erreur</a></div>`;
        if (b.querySelector('[data-s]')) b.querySelector('[data-s]').onclick = () => aller(suiv, true);
        setTimeout(() => b.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
      } }, 'cours');
      if (defile) window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    aller(0);
  }
  Object.assign(INC, { donneesCalcul, simulerCalcul: simuler, partiesOutil, partiePoids, partieAmeliorer, partieMontage, pageOutil });
})();
