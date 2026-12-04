/* ============================================================
   Simulateur de titrages (module 2, un écran), application « Titrages »

   Réutilise TITRAGE (assets/titrage.js) : modèle chimique, montage, courbe,
   méthode des tangentes et courbe dérivée ; TI.TITRAGES (graphes.js) pour les
   couples ; TI.pentes (pentes.js) pour expliquer le changement de pente.
   Trois suivis : couleur (espèce colorée, empois d'amidon ou indicateur coloré),
   pH, conductivité. L'intersection des deux droites (conductimétrie) est un outil
   de cette page : l'élève touche deux mesures par droite.

   TI.simulateur(zone)
   ============================================================ */
(function () {
  'use strict';
  const T = window.TI, TT = window.TITRAGE;
  const { NB, fmt, hasard } = T;

  const SUIVIS = [
    { id: 'couleur', nom: 'Couleur', couples: ['peroxyde-permanganate', 'diiode-thiosulfate', 'ethanoique-soude', 'HCl-soude', 'HCl-ammoniaque'] },
    { id: 'ph', nom: 'pH', couples: ['HCl-soude', 'ethanoique-soude', 'soude-HCl', 'ammoniaque-HCl'] },
    { id: 'cond', nom: 'Conductivité', couples: ['ethanoique-soude-s', 'nitrique-soude-s', 'ammoniaque-HCl-s', 'chlorure-argent-s'] },
  ];
  const AB = id => T.TITRAGES[id].reaction.type === 'acide-base';
  const BLEU = { r: 30, g: 40, b: 140, a: 0.8 };                       // empois d'amidon + diiode
  // écritures du montage (« _{3} » : indice)
  const ECRIT = {
    soude: 'Na⁺ + HO⁻', 'acide chlorhydrique': 'H_{3}O⁺ + Cl⁻', 'acide éthanoïque': 'CH_{3}COOH', 'acide nitrique': 'H_{3}O⁺ + NO_{3}⁻', ammoniaque: 'NH_{3}',
    'nitrate d\'argent': 'Ag⁺ + NO_{3}⁻', 'chlorure de sodium': 'Na⁺ + Cl⁻', 'permanganate de potassium': 'K⁺ + MnO_{4}⁻', 'eau oxygénée': 'H_{2}O_{2}',
    'thiosulfate de sodium': '2 Na⁺ + S_{2}O_{3}²⁻', diiode: 'I_{2}',
  };

  function simulateur(zone) {
    const S = { suivi: 'couleur', id: 'peroxyde-permanganate', indic: null, V: 0, veq: 10, mesures: [], outil: null };
    const E = { couleurOK: false, indicOK: false, tangentes: false, derivee: false, droites: false, pentes: false };
    let modele = null, M = null, Cb = null;

    const K = T.cadre(zone, {
      badge: 'MODULE 2 · SIMULATEUR', titre: 'Simulateur : titrages',
      bande: `<div class="ti-ts-bande"><div class="ti-ts-ps" data-a="suivis" role="group" aria-label="Suivi du titrage">${SUIVIS.map(s => `<button type="button" class="ti-ts-p" data-suivi="${s.id}">${s.nom}</button>`).join('')}</div>
        <label class="ti-ts-sel"><select data-a="couple" aria-label="Titrage"></select></label></div>`,
      onglets: [{ id: 'verser', nom: 'Verser', sections: ['verser'] }, { id: 'reperer', nom: 'Repérer', sections: ['reperer'] }, { id: 'defis', nom: 'Défis', sections: ['defis'] }],
      sections: [
        { id: 'verser', html: `<div data-a="indics"></div>
          <p class="ti-ts-v">V versé${NB}: <b data-a="v">0,0 mL</b><span data-a="lect"></span></p>
          <div class="ti-ts-cmd"><button type="button" class="btn-primary" data-d="10">+ 1 mL</button><button type="button" class="btn-secondary" data-d="2">+ 0,2 mL</button><button type="button" class="btn-secondary" data-d="1">+ 1 goutte (0,1 mL)</button></div>
          <div class="ti-ts-cmd"><button type="button" class="btn-small" data-a="eq" hidden>C'est l'équivalence${NB}!</button><button type="button" class="btn-small" data-a="raz">Recommencer (nouvelle prise d'essai)</button></div>
          <p class="ti-petit" data-a="aide"></p>` },
        { id: 'reperer', html: '<div data-a="outils"></div><div data-a="panneau"></div>' },
        { id: 'defis', html: '<div data-a="defis"></div>' },
      ],
    });
    const $ = K.$, Z = sel => zone.querySelector(sel);

    /* ---------- défis ---------- */
    const D = T.defis($('defis'), [
      { t: 'Couleur${NB}: titre l\'eau oxygénée par le permanganate et appuie sur «${NB}C\'est l\'équivalence${NB}!${NB}» quand la teinte rose persiste.'.replace(/\$\{NB\}/g, NB), ok: e => e.couleurOK, preparer: () => choisir('couleur', 'peroxyde-permanganate') },
      { t: 'Couleur${NB}: choisis l\'indicateur coloré adapté à un titrage acide-base, puis repère l\'équivalence au changement de couleur.'.replace(/\$\{NB\}/g, NB), ok: e => e.indicOK, preparer: () => choisir('couleur', 'ethanoique-soude') },
      { t: 'pH${NB}: verse au-delà de l\'équivalence, puis trouve V<sub>éq</sub> par la méthode des tangentes (onglet «${NB}Repérer${NB}»).'.replace(/\$\{NB\}/g, NB), ok: e => e.tangentes, preparer: () => choisir('ph', 'HCl-soude') },
      { t: 'pH${NB}: trouve V<sub>éq</sub> avec la courbe dérivée (onglet «${NB}Repérer${NB}»).'.replace(/\$\{NB\}/g, NB), ok: e => e.derivee, preparer: () => choisir('ph', 'ammoniaque-HCl') },
      { t: 'Conductivité${NB}: trouve V<sub>éq</sub> à l\'intersection des deux droites (onglet «${NB}Repérer${NB}»).'.replace(/\$\{NB\}/g, NB), ok: e => e.droites, preparer: () => choisir('cond', 'nitrique-soude-s') },
      { t: 'Conductivité${NB}: explique le changement de pente du titrage choisi.'.replace(/\$\{NB\}/g, NB), ok: e => e.pentes },
    ], { bilan: 'Tous les défis sont réussis${NB}: tu sais repérer l\'équivalence par la couleur, le pH et la conductivité.'.replace('${NB}', NB), apres: (i, z) => { if (i === 5) questionPentes(z); } });
    function questionPentes(z) {
      const div = document.createElement('div');
      z.appendChild(div);
      const t = T.TITRAGES[S.id];
      if (S.suivi !== 'cond' || !t.tc || !T.pentes) { div.innerHTML = `<p class="ti-petit">Choisis d'abord le suivi «${NB}Conductivité${NB}».</p><button type="button" class="btn-small" data-go2>Essayer</button>`; div.querySelector('[data-go2]').onclick = () => choisir('cond', 'ethanoique-soude-s'); return; }
      const tc = T.pentes.titrage(t.tc);
      T.question(div, { parties: [T.pentes.conclusion(tc)] }, { fin: () => { E.pentes = true; D.verifier(E); } }, 'exercice');
    }

    /* ---------- construction pour le suivi et le titrage choisis ---------- */
    function choisir(suivi, id) {
      S.suivi = suivi; S.id = id || SUIVIS.find(s => s.id === suivi).couples[0];
      if (S.suivi === 'couleur' && !AB(S.id)) S.indic = null;
      if (S.suivi === 'cond') S.indic = null;
      recommencer();
      K.onglet('verser');
    }
    function recommencer() {
      const t = T.TITRAGES[S.id];
      S.veq = Math.round((t.veq + (Math.random() * 4 - 2)) * 10) / 10;
      S.V = 0; S.mesures = []; S.outil = null;
      modele = T.modele(S.id, { veq: S.veq, indicateur: S.indic || null });
      // bande : pastilles et liste des titrages
      zone.querySelectorAll('[data-suivi]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.suivi === S.suivi)));
      const sel = $('couple'), su = SUIVIS.find(s => s.id === S.suivi);
      sel.innerHTML = su.couples.map(c => `<option value="${c}"${c === S.id ? ' selected' : ''}>${T.TITRAGES[c].nom.charAt(0).toUpperCase() + T.TITRAGES[c].nom.slice(1)}</option>`).join('');
      // indicateurs (titrages acide-base suivis par la couleur ou le pH)
      const zi = $('indics');
      if (AB(S.id) && S.suivi !== 'cond') {
        zi.innerHTML = `<p class="ti-ts-l">Indicateur coloré${NB}:</p><div class="ti-ts-ps">${[['', 'aucun']].concat(Object.values(T.INDIC).map(i => [i.id, `${i.court} <span class="ti-petit">(${i.zone})</span>`])).map(([k, n]) => `<button type="button" class="ti-ts-p" data-i="${k}" aria-pressed="${String((S.indic || '') === k)}">${n}</button>`).join('')}</div>`;
        zi.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { S.indic = b.dataset.i || null; recommencer(); }; });
      } else zi.innerHTML = '';
      // figure : montage (et courbe si on mesure quelque chose)
      const avecCourbe = S.suivi !== 'couleur';
      K.fig.innerHTML = `<div class="ti-ts${avecCourbe ? '' : ' seul'}"><div class="ti-ts-m"></div>${avecCourbe ? '<div class="ti-ts-c"></div>' : ''}</div>`;
      M = TT.montage(K.fig.querySelector('.ti-ts-m'), { style: 'realiste', appareil: S.suivi === 'ph' ? 'ph' : S.suivi === 'cond' ? 'conductimetre' : null,
        volumeBecher: Math.min(40, t.titre.V + (t.eauAjoutee || 0)), textes: { burette: [ECRIT[t.bur] || t.bur, t.bur], becher: [ECRIT[t.bec] || t.bec, t.bec] } });
      Cb = null;
      if (avecCourbe) {
        const y = S.suivi === 'ph' ? { nom: 'pH', min: 0, max: 14, pas: 1 } : { nom: 'σ (mS·m⁻¹)', court: 'σ', min: 0, max: Math.ceil(Math.max(modele.sigma(0), modele.sigma(20)) * 1.15 / 50) * 50, pas: 50 };
        Cb = TT.courbe(K.fig.querySelector('.ti-ts-c'), { xMax: 20, y, derivee: S.suivi === 'ph' ? 'droite' : null });
        mesurer();
      }
      $('eq').hidden = S.suivi !== 'couleur';
      $('aide').innerHTML = S.suivi === 'couleur' ? `Verse et observe la couleur du bécher${NB}: appuie sur «${NB}C'est l'équivalence${NB}!${NB}» dès que la couleur change (et persiste).` : `Verse jusqu'à 20 mL (pas de 0,2 mL près du saut), puis va dans l'onglet «${NB}Repérer${NB}».`;
      outils();
      maj();
      K.message('');
    }
    // lecture de l'appareil
    const lecture = V => (S.suivi === 'ph' ? Math.round(modele.pH(V) * 100) / 100 : Math.round(modele.sigma(V) * 10) / 10);
    function couleur(V) {
      const t = T.TITRAGES[S.id];
      if (t.amidon) { const n = modele.composition(V).n.I2 || 0; return n > 1e-9 ? BLEU : null; }
      return modele.couleur(V);
    }
    function mesurer() {
      if (!Cb) return;
      const k = Math.round(S.V * 10);
      if (!S.mesures.some(m => m[0] === k)) S.mesures.push([k, lecture(S.V)]);
      S.mesures.sort((a, b) => a[0] - b[0]);
      Cb.maj(S.mesures);
    }
    function maj(goutte) {
      M.maj({ V: S.V, couleur: couleur(S.V) || undefined, affichage: S.suivi === 'ph' ? fmt(lecture(S.V), 2) : S.suivi === 'cond' ? fmt(lecture(S.V), 1) : '', goutte });
      $('v').textContent = `${fmt(S.V, 1)} mL`;
      $('lect').innerHTML = S.suivi === 'ph' ? ` · pH = ${fmt(lecture(S.V), 2)}` : S.suivi === 'cond' ? ` · σ = ${fmt(lecture(S.V), 1)} mS·m<sup>−1</sup>` : '';
      zone.querySelectorAll('[data-d]').forEach(b => { b.disabled = S.V >= 20 - 1e-9; });
    }
    zone.querySelectorAll('[data-d]').forEach(b => {
      b.onclick = () => {
        if (S.V >= 20 - 1e-9) return;
        S.V = Math.min(20, Math.round(S.V * 10 + +b.dataset.d) / 10);
        mesurer(); maj(true); outils();
      };
    });
    $('raz').onclick = recommencer;
    zone.querySelectorAll('[data-suivi]').forEach(b => { b.onclick = () => choisir(b.dataset.suivi); });
    $('couple').onchange = e => { S.id = e.target.value; if (!AB(S.id)) S.indic = null; recommencer(); };

    // bouton « C'est l'équivalence ! » (suivi par la couleur)
    $('eq').onclick = () => {
      const t = T.TITRAGES[S.id], ec = S.V - S.veq;
      if (AB(S.id) && !S.indic) { K.message('Sans indicateur coloré, la solution reste incolore${NB}: choisis un indicateur.'.replace('${NB}', NB), 'refus'); return; }
      if (AB(S.id)) {
        const I = T.INDIC[S.indic], bon = T.indicateurAdapte(S.id);
        if (ec >= -0.15 && ec <= 0.35 && bon && bon.id === S.indic) { E.indicOK = true; K.message(`Juste${NB}: l'indicateur (${I.court}) vire à l'équivalence (V<sub>éq</sub> = ${fmt(S.veq, 1)} mL), car sa zone de virage (${I.zone}) est dans le saut de pH.`, 'ok'); }
        else if (bon && bon.id !== S.indic) K.message(`Le changement de couleur ne se fait pas à l'équivalence${NB}: la zone de virage de l'indicateur (${I.court}) (${I.zone}) n'est pas la bonne pour ce titrage. Choisis un indicateur dont la zone est dans le saut de pH.`, 'refus');
        else K.message(ec < 0 ? 'Pas encore${NB}: la couleur n\'a pas encore changé de façon durable.'.replace('${NB}', NB) : `Trop tard${NB}: le changement de couleur a eu lieu vers ${fmt(S.veq, 1)} mL. Recommence en versant goutte à goutte près de l'équivalence.`, 'refus');
      } else if (ec >= 0 && ec <= 0.35) {
        if (S.id === 'peroxyde-permanganate') E.couleurOK = true;
        K.message(`Juste${NB}: V<sub>éq</sub> = ${fmt(S.veq, 1)} mL. ${t.amidon ? 'Il n\'y a plus de diiode${NB}: le bleu a disparu.'.replace('${NB}', NB) : 'Il n\'y a plus d\'eau oxygénée${NB}: le permanganate versé n\'est plus consommé.'.replace('${NB}', NB)}`, 'ok');
      } else K.message(ec < 0 ? `Pas encore${NB}: ${t.amidon ? 'la solution est encore bleue' : 'le permanganate versé est encore consommé (la solution redevient incolore)'}.` : `Trop tard${NB}: l'équivalence était à ${fmt(S.veq, 1)} mL. Près de l'équivalence, verse goutte à goutte.`, 'refus');
      D.verifier(E);
    };

    /* ---------- onglet « Repérer » ---------- */
    function outils() {
      const zo = $('outils'), zp = $('panneau');
      if (S.outil) return;            // un outil est en cours : on ne le détruit pas
      zp.innerHTML = '';
      if (S.suivi === 'couleur') { zo.innerHTML = '<p class="ti-petit">Avec la couleur, on repère l\'équivalence directement (onglet «${NB}Verser${NB}»).</p>'.replace(/\$\{NB\}/g, NB); return; }
      const assez = S.V >= Math.min(20, S.veq + 4);
      if (!assez) { zo.innerHTML = `<p class="ti-petit">Verse au-delà de l'équivalence (jusqu'à V<sub>éq</sub> + 4 mL au moins), avec des ajouts de 0,2 mL près du saut, puis reviens ici.</p>`; return; }
      zo.innerHTML = S.suivi === 'ph' ? `<div class="ti-ts-cmd"><button type="button" class="btn-primary" data-o="tangentes">Méthode des tangentes</button><button type="button" class="btn-secondary" data-o="derivee">Courbe dérivée</button></div>`
        : `<div class="ti-ts-cmd"><button type="button" class="btn-primary" data-o="droites">Intersection des droites</button></div>`;
      zo.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => lancer(b.dataset.o); });
    }
    function lancer(o) {
      S.outil = o;
      zone.querySelectorAll('[data-d]').forEach(b => { b.disabled = true; });
      $('outils').innerHTML = '<button type="button" class="btn-small" data-a="fin">← Autre méthode</button>';
      $('fin').onclick = () => { S.outil = null; const m = S.mesures; recommencerCourbe(m); };
      const zp = $('panneau');
      const fini = () => { E[o] = true; D.verifier(E); };
      if (o === 'tangentes') TT.tangentes(Cb, { panneau: zp, deplacement: 'direct', aimant: true, etapes: 'consigne', fini });
      else if (o === 'derivee') TT.deriveeOutil(Cb, { panneau: zp, pointer: 'reticule', fini });
      else droites(zp, fini);
    }
    // redessine la courbe sans outil (mêmes mesures)
    function recommencerCourbe(m) {
      const c = K.fig.querySelector('.ti-ts-c');
      c.innerHTML = '';
      const y = Cb.y;
      Cb = TT.courbe(c, { xMax: 20, y, derivee: S.suivi === 'ph' ? 'droite' : null });
      Cb.maj(m);
      zone.querySelectorAll('[data-d]').forEach(b => { b.disabled = S.V >= 20 - 1e-9; });
      outils();
    }
    // intersection de deux droites : deux mesures par droite, puis lecture de V_éq
    function droites(zp, fini) {
      zp.innerHTML = `<p class="ttr-consigne" data-r="c"><b>1.</b> Touche deux mesures bien alignées <b>avant</b> la cassure.</p><div data-r="v"></div><div data-r="r"></div>`;
      const R = n => zp.querySelector(`[data-r="${n}"]`);
      let choix = [], L = [], X = null;
      function rendu() {
        const c = Cb.couche('outils'); if (!c) return;
        c.innerHTML = '';
        const g = Cb.geo(), d = Cb.donnees();
        L.forEach(l => Cb.mk('line', { class: 'ttr-droite', x1: g.X(0), y1: g.Y(l.b), x2: g.X(g.xmax), y2: g.Y(l.a * g.xmax + l.b) }, c));
        choix.forEach(i => Cb.mk('circle', { class: 'ttr-E', cx: g.X(d.V[i]), cy: g.Y(d.P[i]), r: 6 }, c));
        if (X) { Cb.mk('line', { class: 'ttr-lecture', x1: g.X(X.x), x2: g.X(X.x), y1: g.Y(X.y), y2: g.haut[0].y0 }, c); Cb.mk('circle', { class: 'ttr-E', cx: g.X(X.x), cy: g.Y(X.y), r: 5 }, c); }
      }
      Cb.surRedessin(rendu);
      Cb.svg.addEventListener('click', ev => {
        if (L.length === 2 || S.outil !== 'droites') return;
        const p = Cb.point(ev), g = Cb.geo(), d = Cb.donnees();
        let k = -1, best = 26;
        d.V.forEach((v, i) => { const dist = Math.hypot(g.X(v) - p.x, g.Y(d.P[i]) - p.y); if (dist < best) { best = dist; k = i; } });
        if (k < 0) return;
        const voulu = L.length ? 'apres' : 'avant', cote = d.V[k] < S.veq ? 'avant' : 'apres';
        if (cote !== voulu || Math.abs(d.V[k] - S.veq) < 1) { T.ui ? 0 : 0; R('r').innerHTML = `<div class="callout-danger ttr-retour"><b>Ce n'est pas ça.</b> ${Math.abs(d.V[k] - S.veq) < 1 ? 'Ce point est trop près de la cassure (zone arrondie)${NB}: choisis-en un plus loin.'.replace('${NB}', NB) : voulu === 'avant' ? 'La première droite passe par des mesures <b>avant</b> la cassure.' : 'La deuxième droite passe par des mesures <b>après</b> la cassure.'}</div>`; return; }
        R('r').innerHTML = '';
        if (choix.indexOf(k) >= 0) return;
        choix.push(k);
        if (choix.length === 2) {
          const [i, j] = choix, a = (d.P[j] - d.P[i]) / (d.V[j] - d.V[i]);
          L.push({ a, b: d.P[i] - a * d.V[i] }); choix = [];
          if (L.length === 1) R('c').innerHTML = '<b>2.</b> Touche deux mesures bien alignées <b>après</b> la cassure.';
          else {
            const x = (L[1].b - L[0].b) / (L[0].a - L[1].a); X = { x, y: L[0].a * x + L[0].b };
            R('c').innerHTML = '<b>3.</b> Lis l\'abscisse du point d\'intersection et écris V<sub>eq</sub>.';
            R('v').innerHTML = `<div class="ttr-valeur"><span class="ttr-lab">V<sub>eq</sub> =</span><input type="text" inputmode="decimal" class="ti-inter-in" aria-label="V éq en mL"><span class="ttr-unite">mL</span> <button type="button" class="btn-primary ttr-btn">Valider</button></div>`;
            R('v').querySelector('button').onclick = () => {
              const v = T.lire(R('v').querySelector('input').value);
              if (Math.abs(v - X.x) <= 0.25) { R('r').innerHTML = `<div class="callout-success ttr-retour"><b>Juste${NB}!</b> V<sub>eq</sub> ≈ ${fmt(+X.x.toFixed(1), 1)} mL (équivalence du modèle${NB}: ${fmt(S.veq, 1)} mL).</div>`; R('v').querySelector('button').disabled = true; fini(); }
              else R('r').innerHTML = `<div class="callout-danger ttr-retour"><b>Ce n'est pas ça.</b> Lis l'abscisse du point d'intersection sur l'axe des V.</div>`;
            };
          }
        }
        rendu();
      });
      rendu();
    }

    T.simEtat = () => S;            // état du simulateur (utile pour vérifier l'application)
    choisir('couleur', 'peroxyde-permanganate');
    return { etat: () => S, defis: E };
  }

  T.simulateur = simulateur;
})();
