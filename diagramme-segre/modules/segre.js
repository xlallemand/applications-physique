/* ============================================================
   Atelier « diagramme de Segré » (application d'un seul écran) : TN.atelierSegre(zone)
   Moteur, données et figures : ../transformations-nucleaires/modules/ (tn.js, noyaux.js, figures.js).

   Figure (à gauche) : le diagramme (N, Z) des données simplifiées (noyaux.js), vu de près
   (une case par noyau : ᴬX, couleur du type), avec une vue d'ensemble en haut à gauche (cadre de
   la zone vue ; un appui y amène la vue). Glisser la figure (doigt ou souris) ou les flèches
   ◀ ▲ ▼ ▶ la déplacent ; « − » et « + » changent le zoom.
   Toucher une case : fiche du noyau (Z, N, A, stable ou radioactif, type). « Désintégrer » : le
   noyau se déplace vers son fils (α : Z − 2, N − 2 ; β⁻ : Z + 1, N − 1 ; β⁺ : Z − 1, N + 1),
   la flèche reste tracée (chemin) et l'équation s'écrit. Types « montrés » ou « à trouver »
   (cases grises : l'élève choisit le type de la désintégration, avec diagnostic).
   Panneau à onglets : Noyau, Défis, Réglages, Bilan. Huit défis « À essayer », cochés tout
   seuls dans n'importe quel ordre (TN.defis de modules/sim.js).
   Bandeau : lien vers la vidéo sur l'origine des éléments et le diagramme de Segré.
   Clé de stockage : diagramme-segre-progression (ouverture, enregistrée par SOM.menu).
   ============================================================ */
(function () {
  'use strict';
  const TN = window.TN;
  const { nuc, equation, desintegration, droiteDe, noyauNZ, isotopes, fils, CASE, COUL, POLICE, ENCRE, ENCRE2, f1, nomDe, symboleDe, cap, n: noy } = TN;
  const NB = ' ';
  const NOM_TYPE = { stable: 'stable', alpha: 'radioactif α', moins: 'radioactif β<sup>−</sup>', plus: 'radioactif β<sup>+</sup>' };
  const TYPE_TXT = { alpha: 'α', moins: 'β<sup>−</sup>', plus: 'β<sup>+</sup>' };
  const cle = (Z, N) => `${Z}-${N}`;

  // lien vers la vidéo : bandeau de l'atelier sur ordinateur, au-dessus de la figure sur téléphone
  const VIDEO = `<a class="segre-video" href="https://youtu.be/VZHpAwSGYZE" target="_blank" rel="noopener">▶ Vidéo : l'origine des éléments dans l'univers et le diagramme de Segré</a>`;

  function atelierSegre(zone) {
    const reglages = `
      <div class="tn-ligne"><span class="tn-lab">Types de radioactivité</span>
        <span class="tn-seg" data-a="types"><button type="button" data-v="1" aria-pressed="true">Montrés</button><button type="button" data-v="0" aria-pressed="false">À trouver</button></span></div>
      <label class="tn-ligne"><span class="tn-lab">Aller à l'élément</span>
        <select class="tn-select" data-a="aller" aria-label="Aller à l'élément"><option value="">…</option>${Array.from({ length: 92 }, (_, i) => i + 1).map(Z => `<option value="${Z}">${Z} · ${symboleDe(Z)} · ${nomDe(Z)}</option>`).join('')}</select></label>
      <div class="tn-ligne"><span class="tn-lab">Zoom</span><span class="tn-pm"><button type="button" class="btn-secondary" data-a="zm" aria-label="Zoom arrière">−</button><b data-a="zv"></b><button type="button" class="btn-secondary" data-a="zp" aria-label="Zoom avant">+</button></span></div>
      <p class="tn-p tn-note">Données simplifiées : quelques noyaux radioactifs de part et d'autre de la vallée, avec leur type principal. Quelques noyaux en orange (fer 55, vanadium 49, iode 125…) n'émettent pas de positon : ils se transforment par capture électronique, hors programme.</p>`;
    const bilan = `<div class="tn-bilan">
      <div class="cle"><p>Les noyaux stables (en noir) forment la <b>vallée de la stabilité</b> : près de N = Z pour les noyaux légers, au-dessous pour les lourds (plus de neutrons que de protons).</p></div>
      <div class="cle"><p>Trop de neutrons (à droite de la vallée) : <b>β<sup>−</sup></b>, le noyau va en Z + 1, N − 1.</p><p>Trop de protons (à gauche) : <b>β<sup>+</sup></b>, en Z − 1, N + 1.</p><p>Noyaux lourds : <b>α</b>, en Z − 2, N − 2.</p></div>
      <div class="cle"><p>Les isotopes d'un élément sont sur une même ligne ; ses isotopes radioactifs sont les cases qui ne sont pas noires.</p></div>
      <div class="cle"><p>De désintégration en désintégration, un noyau rejoint la vallée : l'uranium 238 devient du plomb 206 stable après 8 désintégrations α et 6 désintégrations β<sup>−</sup>.</p></div></div>`;
    const C = TN.cadre(zone, {
      badge: 'ATELIER', titre: 'Diagramme de Segré', cls: 'tn-segre', lien: VIDEO,
      bande: VIDEO + '<span data-a="bande"></span>',
      bas: `<div class="segre-legende" data-a="legende"></div><div class="tn-segre-nav"><span class="tn-segre-fl"><button type="button" class="btn-secondary" data-d="g" aria-label="Vers la gauche (moins de neutrons)">◀</button><button type="button" class="btn-secondary" data-d="h" aria-label="Vers le haut (plus de protons)">▲</button><button type="button" class="btn-secondary" data-d="b" aria-label="Vers le bas (moins de protons)">▼</button><button type="button" class="btn-secondary" data-d="d" aria-label="Vers la droite (plus de neutrons)">▶</button></span>
        <span class="tn-segre-act" data-a="act"></span>
        <span class="tn-p tn-segre-aide">Glisse le diagramme ou utilise les flèches ; touche une case.</span></div>`,
      onglets: [{ id: 'noyau', nom: 'Noyau', sections: ['noyau'] }, { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'reglages', nom: 'Réglages', sections: ['reglages'] }, { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }],
      sections: [{ id: 'noyau', html: '<div data-a="fiche"></div><div data-a="chemin"></div>' }, { id: 'defis', html: '<div data-a="defis"></div>' },
        { id: 'reglages', html: reglages }, { id: 'bilan', html: bilan }],
      surOnglet: id => { if (id === 'bilan') window.SOM.marquer({ fait: true }, 'index'); },
    });

    /* ---------- état ---------- */
    const ZOOMS = [24, 32, 42, 54];
    const st = { zoom: 2, n0: 2, z0: 1, sel: null, chemin: [], touches: new Set(), types: true, ligne: null, choixType: null, reps: {}, anim: null };
    const fig = C.fig;
    fig.innerHTML = '<svg class="tn-segre-svg" role="img" aria-label="Diagramme (N, Z) : touche une case pour voir le noyau"></svg><div class="tn-segre-carte" aria-label="Vue d\'ensemble : touche-la pour t\'y déplacer"></div>';
    const svg = fig.querySelector('svg'), carte = fig.querySelector('.tn-segre-carte');
    let G = null;                                             // géométrie de la vue
    const c = () => ZOOMS[st.zoom];

    function geom() {
      // projection (assets/projection.js) : repère réduit de k, cases et textes agrandis de k
      const k = window.PROJ ? PROJ.k() : 1;
      const W = Math.max(200, fig.clientWidth / k), H = Math.max(150, fig.clientHeight / k);
      const mg = 30, mb = 22;
      return { W, H, mg, mb, nc: (W - mg) / c(), nr: (H - mb) / c() };
    }
    const X = N => G.mg + (N - st.n0) * c();
    const Y = Z => G.H - G.mb - (Z - st.z0 + 1) * c();          // haut de la case de la ligne Z
    function borner() {
      st.n0 = Math.max(-1, Math.min(TN.NZ_MAX.N + 2 - G.nc, st.n0));
      st.z0 = Math.max(0, Math.min(TN.NZ_MAX.Z + 2 - G.nr, st.z0));
    }
    // centre la vue sur (Z, N)
    function centrer(Z, N) { G = geom(); st.n0 = N - G.nc / 2 + .5; st.z0 = Z - G.nr / 2 + .5; borner(); dessiner(); }

    /* ---------- dessin ---------- */
    function dessiner() {
      G = geom(); borner();
      const { W, H, mg, mb } = G, k = c();
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      let g = `<defs><clipPath id="tn-segre-clip"><rect x="${mg}" y="0" width="${W - mg}" height="${H - mb}"/></clipPath></defs><g clip-path="url(#tn-segre-clip)">`;
      const nA = Math.floor(st.n0) - 1, nB = Math.ceil(st.n0 + G.nc) + 1, zA = Math.floor(st.z0) - 1, zB = Math.ceil(st.z0 + G.nr) + 1;
      // ligne de l'élément choisi
      if (st.ligne != null) g += `<rect x="${mg}" y="${f1(Y(st.ligne))}" width="${W - mg}" height="${k}" fill="#ebe7f8"/>`;
      // droite N = Z (repère)
      g += `<line x1="${f1(X(zA))}" y1="${f1(Y(zA) + k)}" x2="${f1(X(zB + 1))}" y2="${f1(Y(zB + 1) + k)}" stroke="#8d8f94" stroke-width="1.2" stroke-dasharray="5 4"/>`;
      const t = k >= 30 ? Math.min(14, k * .3) : 0;
      for (let Z = Math.max(0, zA); Z <= zB; Z++) {
        for (let N = Math.max(0, nA); N <= nB; N++) {
          const x = noyauNZ(Z, N);
          if (!x) continue;
          const col = !st.types && x.type !== 'stable' ? CASE.inconnu : CASE[x.type];
          g += `<rect x="${f1(X(N) + 1)}" y="${f1(Y(Z) + 1)}" width="${k - 2}" height="${k - 2}" rx="3" fill="${col.f}"/>`;
          if (t) g += `<text x="${f1(X(N) + k / 2)}" y="${f1(Y(Z) + k / 2 + t * .38)}" font-size="${f1(t)}" font-weight="700" fill="${col.t}" text-anchor="middle" font-family="${POLICE}"><tspan font-size="${f1(t * .7)}" dy="${f1(-t * .3)}">${x.A}</tspan><tspan dy="${f1(t * .3)}">${x.s}</tspan></text>`;
        }
      }
      // chemin des désintégrations (flèches de centre à centre, pointe alignée sur le trait)
      st.chemin.forEach(d => {
        const x1 = X(d.de.N) + k / 2, y1 = Y(d.de.Z) + k / 2, x2 = X(d.a.N) + k / 2, y2 = Y(d.a.Z) + k / 2, L = Math.hypot(x2 - x1, y2 - y1);
        g += TN.fl(x1 + (x2 - x1) / L * k * .2, y1 + (y2 - y1) / L * k * .2, x2 - (x2 - x1) / L * k * .3, y2 - (y2 - y1) / L * k * .3, COUL[d.type], { ep: Math.max(2.2, k / 14), lt: Math.max(8, k / 4) });
      });
      // noyau choisi : cadre épais
      if (st.sel) g += `<rect x="${f1(X(st.sel.N) - 1)}" y="${f1(Y(st.sel.Z) - 1)}" width="${k + 2}" height="${k + 2}" rx="5" fill="none" stroke="#5a3fc4" stroke-width="3.5"/>`;
      // pastille animée (désintégration en cours)
      if (st.anim) g += `<circle cx="${f1(st.anim.x)}" cy="${f1(st.anim.y)}" r="${f1(k * .28)}" fill="#ffffff" stroke="${COUL[st.anim.type]}" stroke-width="3"/>`;
      g += '</g>';
      // axes gradués : Z à gauche, N en bas (une étiquette sur 1, 2 ou 5 selon le zoom)
      const pas = k >= 40 ? 1 : k >= 30 ? 2 : 5;
      g += `<line x1="${mg}" y1="0" x2="${mg}" y2="${H - mb}" stroke="${ENCRE}" stroke-width="1.2"/><line x1="${mg}" y1="${H - mb}" x2="${W}" y2="${H - mb}" stroke="${ENCRE}" stroke-width="1.2"/>`;
      for (let Z = Math.max(0, zA); Z <= zB; Z++) if (Z % pas === 0 && Y(Z) + k / 2 < H - mb && Y(Z) + k / 2 > 6) g += `<text x="${mg - 4}" y="${f1(Y(Z) + k / 2 + 4)}" font-size="11" font-weight="700" fill="${ENCRE2}" text-anchor="end" font-family="${POLICE}">${Z}</text>`;
      for (let N = Math.max(0, nA); N <= nB; N++) if (N % pas === 0 && X(N) + k / 2 > mg + 4 && X(N) + k / 2 < W - 4) g += `<text x="${f1(X(N) + k / 2)}" y="${H - mb + 15}" font-size="11" font-weight="700" fill="${ENCRE2}" text-anchor="middle" font-family="${POLICE}">${N}</text>`;
      g += `<text x="4" y="12" font-size="12" font-weight="800" fill="${ENCRE}" font-family="${POLICE}">Z</text><text x="${W - 4}" y="${H - 4}" font-size="12" font-weight="800" fill="${ENCRE}" text-anchor="end" font-family="${POLICE}">N</text>`;
      svg.innerHTML = g;
      dessinerCarte();
      C.$('legende').innerHTML = TN.legendeNZ({ inconnu: !st.types });      // toujours visible sous le diagramme
      C.$('zv').textContent = ['×1', '×2', '×3', '×4'][st.zoom];
      C.$('bande').innerHTML = st.sel ? `Noyau choisi : <b>${nomDe(st.sel.Z)} ${st.sel.A}</b> (Z${NB}=${NB}${st.sel.Z}, N${NB}=${NB}${st.sel.N})` : 'Touche une case du diagramme.';
    }
    // vue d'ensemble : tout le diagramme en petit, cadre de la zone vue
    function dessinerCarte() {
      const w = C.tel() ? 104 : 150, nM = TN.NZ_MAX.N + 2, zM = TN.NZ_MAX.Z + 2, k = w / nM, h = zM * k;
      let g = `<rect x="0" y="0" width="${w}" height="${f1(h)}" fill="#ffffff" stroke="#dfdbd2"/>`;
      TN.NOYAUX_NZ.forEach(x => { if (x.type === 'stable') g += `<rect x="${f1(x.N * k)}" y="${f1(h - (x.Z + 1) * k)}" width="${f1(k + .2)}" height="${f1(k + .2)}" fill="#16181d"/>`; });
      g += `<rect x="${f1(Math.max(0, st.n0) * k)}" y="${f1(h - (st.z0 + G.nr) * k)}" width="${f1(G.nc * k)}" height="${f1(G.nr * k)}" fill="rgba(90,63,196,.15)" stroke="#5a3fc4" stroke-width="1.5"/>`;
      carte.innerHTML = `<svg viewBox="0 0 ${w} ${f1(h)}" width="${w}" height="${f1(h)}" aria-hidden="true">${g}</svg>`;
      carte.dataset.k = k; carte.dataset.h = h;
    }
    carte.addEventListener('pointerdown', ev => {
      ev.preventDefault(); ev.stopPropagation();
      const r = carte.getBoundingClientRect(), k = +carte.dataset.k, h = +carte.dataset.h;
      centrer((h - (ev.clientY - r.top)) / k, (ev.clientX - r.left) / k);
    });

    /* ---------- glisser la vue, toucher une case ---------- */
    TN.glisser(fig, p => {
      if (st.anim) return null;
      const d0 = { x: p.x, y: p.y, n0: st.n0, z0: st.z0 };
      let bouge = false;
      return {
        move(q) {
          if (!bouge && Math.hypot(q.x - d0.x, q.y - d0.y) < 7) return;
          bouge = true;
          st.n0 = d0.n0 - (q.x - d0.x) / c(); st.z0 = d0.z0 + (q.y - d0.y) / c();
          dessiner();
        },
        fin(q) {
          if (bouge) { verifier(); return; }
          const N = Math.floor(st.n0 + (q.x - G.mg) / c()), Z = Math.floor(st.z0 + (G.H - G.mb - q.y) / c());
          const x = noyauNZ(Z, N);
          if (x) choisir(x);
        },
      };
    });
    const DEPL = { g: [0, -1], d: [0, 1], h: [1, 0], b: [-1, 0] };
    zone.querySelectorAll('[data-d]').forEach(b => TN.repeter(b, () => { const [dz, dn] = DEPL[b.dataset.d]; st.z0 += dz * 2; st.n0 += dn * 2; dessiner(); }));
    const zoomer = d => { const Zc = st.z0 + G.nr / 2, Nc = st.n0 + G.nc / 2; st.zoom = Math.max(0, Math.min(ZOOMS.length - 1, st.zoom + d)); centrer(Zc - .5, Nc - .5); };
    C.$('zm').onclick = () => zoomer(-1);
    C.$('zp').onclick = () => zoomer(1);
    zone.querySelectorAll('[data-a="types"] button').forEach(b => {
      b.onclick = () => {
        st.types = b.dataset.v === '1';
        zone.querySelectorAll('[data-a="types"] button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        dessiner(); fiche();
      };
    });
    C.$('aller').onchange = e => { const Z = +e.target.value; if (!Z) return; allerA(Z); };
    function allerA(Z) {
      st.ligne = Z;
      const l = isotopes(Z);
      centrer(Z, l.length ? (l[0].N + l[l.length - 1].N) / 2 : Z);
      C.$('aller').value = String(Z);
    }

    /* ---------- fiche du noyau, désintégration ---------- */
    function choisir(x) {
      st.sel = x; st.choixType = null;
      st.touches.add(cle(x.Z, x.N));
      C.message('');
      dessiner(); fiche(); verifier();
      if (C.tel() && C.courant() !== 'noyau' && C.courant() !== 'defis') C.onglet('noyau');
    }
    function fiche() {
      const z = C.$('fiche'), x = st.sel;
      if (!x) { z.innerHTML = '<p class="tn-p">Touche une case du diagramme : sa fiche s\'affiche ici.</p>'; C.$('act').innerHTML = ''; cheminHTML(); return; }
      const cache = !st.types && x.type !== 'stable';
      z.innerHTML = `<div class="tn-segre-fiche"><p class="tn-segre-nom"><span class="tn-lisible">${nuc(x.A, x.Z, x.s)}</span> ${cap(nomDe(x.Z))} ${x.A}</p>
        <p class="tn-p">Z${NB}=${NB}${x.Z} protons ; N${NB}=${NB}A${NB}−${NB}Z${NB}=${NB}${x.N} neutrons ; A${NB}=${NB}${x.A} nucléons.</p>
        <p class="tn-p"><b>${x.type === 'stable' ? 'Stable' : cache ? 'Radioactif (type à trouver)' : cap(NOM_TYPE[x.type])}</b></p>
        ${cache ? '<p class="tn-p">Quel type de radioactivité ? Choisis-le pour désintégrer ce noyau.</p>' : ''}${actions(x)}</div>`;
      // les mêmes commandes sous la figure (toujours visibles, quel que soit l'onglet)
      const act = C.$('act');
      act.innerHTML = actions(x);
      [z, act].forEach(r => {
        r.querySelectorAll('[data-a="des"]').forEach(b => { b.onclick = () => desintegrer(x.type); });
        r.querySelectorAll('[data-t]').forEach(bt => { bt.onclick = () => deviner(bt.dataset.t); });
      });
      cheminHTML();
    }
    // commandes du noyau choisi : « Désintégrer », ou le choix du type (mode « à trouver »)
    function actions(x) {
      if (!x || x.type === 'stable') return '';
      if (!st.types) return `<span class="tn-seg">${['alpha', 'moins', 'plus'].map(t => `<button type="button" data-t="${t}" aria-pressed="false" aria-label="Désintégration ${TYPE_TXT[t].replace(/<[^>]+>/g, '')}">${TYPE_TXT[t]}</button>`).join('')}</span>`;
      return `<button type="button" class="btn-primary tn-segre-des" data-a="des">Désintégrer ${x.s}${NB}${x.A} →</button>`;
    }
    // mode « à trouver » : le type choisi par l'élève, avec diagnostic
    function deviner(t) {
      const x = st.sel;
      if (t === x.type) { C.message(`Juste : ${nomDe(x.Z)} ${x.A} est radioactif ${TYPE_TXT[t]}.`, 'ok'); desintegrer(t); return; }
      const f = { alpha: [x.Z - 2, x.N - 2], moins: [x.Z + 1, x.N - 1], plus: [x.Z - 1, x.N + 1] }[t];
      const lourd = x.Z >= 84;
      let h = `Ce n'est pas ça. `;
      if (t === 'alpha') h += 'La désintégration α concerne surtout les noyaux lourds.';
      else if (t === 'moins') h += lourd ? 'Pour un noyau lourd, pense aussi à α.' : 'β⁻ : noyau trop riche en neutrons, à droite de la vallée. Celui-ci a-t-il trop de neutrons ?';
      else h += 'β⁺ : noyau trop riche en protons, à gauche de la vallée. Celui-ci a-t-il trop de protons ?';
      if (!noyauNZ(f[0], f[1])) h += ' (son fils serait hors du diagramme simplifié.)';
      C.message(h, 'refus');
    }
    function desintegrer(type) {
      if (st.anim) return;                                       // désintégration déjà en cours (double appui)
      const x = st.sel, f = fils({ Z: x.Z, N: x.N, type });
      const y = noyauNZ(f.Z, f.N);
      if (!y) { C.message('Le noyau fils est hors du diagramme simplifié.', 'refus'); return; }
      const fin = () => {
        st.anim = null;
        st.chemin.push({ de: x, a: y, type });
        st.sel = y; st.touches.add(cle(y.Z, y.N));
        const d = desintegration(noy(x.A, x.Z), type, false);
        C.message(`<span class="tn-lisible">${equation([d.pere], droiteDe(d))}</span>${y.type === 'stable' ? ' · noyau stable : fin du chemin.' : ''}`, 'ok');
        dessiner(); fiche(); verifier();
      };
      // le fils sort de la vue : on la recentre
      G = geom();
      if (f.N < st.n0 + 1 || f.N > st.n0 + G.nc - 2 || f.Z < st.z0 + 1 || f.Z > st.z0 + G.nr - 2) { st.n0 += f.N - x.N; st.z0 += f.Z - x.Z; dessiner(); }
      if (TN.reduit()) { fin(); return; }
      const k = c(), x1 = X(x.N) + k / 2, y1 = Y(x.Z) + k / 2, x2 = X(f.N) + k / 2, y2 = Y(f.Z) + k / 2, t0 = performance.now();
      st.anim = { x: x1, y: y1, type };
      const pas = now => {
        const u = Math.min(1, (now - t0) / 650), e = u * u * (3 - 2 * u);
        st.anim = { x: x1 + (x2 - x1) * e, y: y1 + (y2 - y1) * e, type };
        dessiner();
        if (u < 1) requestAnimationFrame(pas); else fin();
      };
      requestAnimationFrame(pas);
    }
    function cheminHTML() {
      const z = C.$('chemin');
      if (!st.chemin.length) { z.innerHTML = ''; return; }
      z.innerHTML = `<div class="tn-segre-chemin"><p class="tn-lab">Chemin (${st.chemin.length} désintégration${st.chemin.length > 1 ? 's' : ''})</p>
        <p class="tn-p tn-lisible">${[st.chemin[0].de].concat(st.chemin.map(d => d.a)).map(x => nuc(x.A, x.Z, x.s)).join(' → ')}</p>
        <button type="button" class="btn-small" data-a="eff">Effacer le chemin</button></div>`;
      z.querySelector('[data-a="eff"]').onclick = () => { st.chemin = []; dessiner(); fiche(); };
    }

    /* ---------- défis « À essayer » ---------- */
    const NA = isotopes(11).filter(x => x.type !== 'stable');
    // réponses mélangées à chaque ouverture de la page
    const choixQ = (id, q, opts, bonne, diag) => ({ id, q, opts: id === 'q1' ? opts : TN.melanger(opts), bonne, diag });
    const Q7 = choixQ('q7', 'Dans la famille de l\'uranium 238 jusqu\'au plomb 206, combien y a-t-il de désintégrations α et de désintégrations β<sup>−</sup> ?',
      [['86', '8 α et 6 β<sup>−</sup>'], ['68', '6 α et 8 β<sup>−</sup>'], ['14', '14 α']], '86', 'Compte les flèches jaunes (α) et bleues (β⁻) du chemin, ou fais le défi 6.');
    const Q8 = choixQ('q8', 'Les noyaux radioactifs β<sup>−</sup> (en bleu) ont, par rapport aux noyaux stables du même élément :',
      [['n', 'trop de neutrons'], ['p', 'trop de protons'], ['l', 'trop de nucléons pour être stables, comme les α']], 'n', 'Regarde une ligne : les cases bleues sont à droite des noires, avec plus de neutrons.');
    // questions posées après le geste (défis 1 et 3)
    const Q1 = choixQ('q1', '', [['oui', 'Oui, il est stable'], ['non', 'Non, il est radioactif']], 'non',
      'Regarde sa couleur : les noyaux stables sont en noir, pas le carbone 14.');
    Q1.juste = 'Le carbone 14 n\'est pas stable : il est radioactif β<sup>−</sup>.';
    const Q3 = choixQ('q3', '', [['hg', 'Une ligne plus haut, une colonne à gauche'], ['bd', 'Une ligne plus bas, une colonne à droite'], ['h', 'Une ligne plus haut, même colonne']], 'hg',
      'Suis la flèche bleue : un neutron devient un proton, donc Z augmente de 1 et N diminue de 1.');
    Q3.juste = 'Le noyau fils est une ligne plus haut et une colonne à gauche : Z + 1 et N − 1.';
    const moins = e => e.chemin.some(d => d.type === 'moins');
    // geste : ce qu'il faut faire avant que la question soit posée (q) ; sans geste, la question est posée tout de suite
    const LISTE = [
      { t: 'Touche le <b>carbone 14</b>. Est-il stable ?', q: Q1, geste: e => e.touches.has(cle(6, 8)), ok: e => e.reps.q1, preparer: () => allerA(6) },
      { t: `Touche un à un les <b>isotopes radioactifs du sodium</b> (Z${NB}=${NB}11) : <b data-a="nNa"></b>`, ok: e => NA.every(x => e.touches.has(cle(x.Z, x.N))), preparer: () => allerA(11) },
      { t: 'Fais une <b>désintégration β<sup>−</sup></b> (essaie le carbone 14). Où va le noyau fils ?', q: Q3, geste: moins, ok: e => e.reps.q3, preparer: () => { allerA(6); choisir(noyauNZ(6, 8)); } },
      { t: 'Fais une <b>désintégration β<sup>+</sup></b> (essaie l\'oxygène 15).', ok: e => e.chemin.some(d => d.type === 'plus'), preparer: () => { allerA(8); choisir(noyauNZ(8, 7)); } },
      { t: 'Fais une <b>désintégration α</b> (essaie le radium 226).', ok: e => e.chemin.some(d => d.type === 'alpha'), preparer: () => { allerA(88); choisir(noyauNZ(88, 138)); } },
      { t: 'Suis la <b>famille de l\'uranium 238</b> : désintègre-le, puis chaque fils, jusqu\'à un noyau stable.', ok: e => famille(e.chemin), preparer: () => { st.chemin = []; st.zoom = Math.min(st.zoom, 1); allerA(92); choisir(noyauNZ(92, 146)); } },
      { t: Q7.q, q: Q7, ok: e => e.reps.q7 },
      { t: Q8.q, q: Q8, ok: e => e.reps.q8 },
    ];
    // vrai si le chemin contient la famille complète de l'uranium 238 jusqu'au plomb 206
    function famille(ch) {
      const i = ch.findIndex(d => d.de.Z === 92 && d.de.A === 238);
      if (i < 0) return false;
      for (let j = i; j < ch.length; j++) if (ch[j].a.Z === 82 && ch[j].a.A === 206) return true;
      return false;
    }
    const D = TN.defis(C.$('defis'), LISTE, {
      bilan: 'Tous les défis sont réussis : ouvre le « Bilan ».',
      apres: (i, zt) => {
        const nb = zt.querySelector('[data-a="nNa"]');
        if (nb) nb.textContent = `${NA.filter(x => st.touches.has(cle(x.Z, x.N))).length}${NB}/${NB}${NA.length}`;
        poserQ(i, zt);
      },
    });
    // boutons de réponse sous le texte du défi i, une seule fois, quand le geste demandé est fait
    function poserQ(i, zt) {
      const { q, geste } = LISTE[i];
      if (!q || st.reps[q.id] || (geste && !geste(st)) || zt.querySelector('.tn-segre-q')) return;
      // le geste est fait : le bouton « Essayer » laisse la place aux réponses
      const go = zt.querySelector('[data-go]');
      if (go && geste) go.remove();
      const box = document.createElement('div');
      box.className = 'tn-seg tn-segre-q';
      box.innerHTML = q.opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="false">${l}</button>`).join('');
      zt.appendChild(box);
      box.querySelectorAll('button').forEach(b => {
        b.onclick = () => {
          if (b.dataset.v === q.bonne) { st.reps[q.id] = true; C.message(`Juste ! ${q.juste || q.opts.find(x => x[0] === q.bonne)[1] + '.'}`, 'ok'); verifier(); }
          else { b.disabled = true; C.message(`Ce n'est pas ça. ${q.diag}`, 'refus'); }
        };
      });
    }
    function verifier() {
      D.verifier(st);
      poserQ(D.choisi(), C.$('defiTexte'));
      const nb = zone.querySelector('[data-a="nNa"]');
      if (nb) nb.textContent = `${NA.filter(x => st.touches.has(cle(x.Z, x.N))).length}${NB}/${NB}${NA.length}`;
    }

    // départ : la région des noyaux légers
    const debut = () => { G = geom(); centrer(7, 8); fiche(); };
    if (window.ResizeObserver) new ResizeObserver(() => { if (!st.anim) dessiner(); }).observe(fig); else addEventListener('resize', dessiner);
    setTimeout(debut, 0);
    debut();
    return { st, choisir, desintegrer, allerA, centrer };
  }

  Object.assign(TN, { atelierSegre });
})();
