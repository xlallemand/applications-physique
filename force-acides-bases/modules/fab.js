/* ============================================================
   Moteur de l'application « Force des acides et des bases » (Terminale spécialité)

   Dépend du moteur de l'application « Transformations acide-base »
   (transformations-acide-base/modules/tab.js et tab.css, chargés AVANT ce fichier) :
   on y reprend les nombres (TAB.fmt, TAB.sci, TAB.lire…), les questions en
   plusieurs parties (TAB.question), les séries notées sur 20 (TAB.serie),
   les démonstrations ligne par ligne (TAB.demo), les espaces insécables
   autour de = et /, et, quand la page charge aussi proton.js, la banque
   d'espèces et la manipulation du proton H⁺ (TAB.F, TAB.partieGeste).
   tab.js déclare son propre plan : ce fichier rappelle SOM.init avec le plan
   de cette application (comme lois-newton/ avec bilan-forces/modules/bf.js).
   Les cours utilisent le moteur commun assets/cours.js (COURS), les équations
   l'éditeur commun assets/equations.js (EQ).

   ÉCRITURES
     FAB.H3O, FAB.HO, FAB.KA, FAB.PKA, FAB.KE, FAB.UNITE, FAB.c(f) ([f]), FAB.ceq(f) ([f]ₑq)
     FAB.G                       libellés des grandeurs pour EQ (Ka, pKa, pH, h, c, Ke…)
     FAB.CALC                    icône calculatrice (charte §7) ; FAB.rac(x) racine carrée dessinée
     FAB.diagKa(v, Ka, pKa), FAB.diagPKa(v, pKa, Ka)   erreurs fréquentes (Ka et pKa confondus, signe, ln)

   TABLEAU D'AVANCEMENT D'UN ÉQUILIBRE (présentation de avancement-reaction/modules/av.css)
     FAB.tableau(o) → HTML ; o = { r: [espèces], p: [espèces], fleche ('⇄' ou '→'), unite ('mol'),
        lignes: [{ etat, x, cases: [HTML] }] }  (l'eau : « excès »)
     FAB.partieTableau(o) → partie 'perso' (cours et séries) : cases à remplir avec des étiquettes
        (toucher une étiquette puis une case, ou l'inverse) ; o = tableau dont certaines cases valent
        { bonne: id } ; o.etiquettes [{ id, label }], o.q, o.solution, o.diag(faux) → diagnostic

   DIAGRAMMES
     FAB.predo(o) → HTML : diagramme de prédominance ; o = { pKa: [..], esp: [HTML], pH, min, max, marques,
        aligne (largeur du diagramme de distribution placé dessous, lui-même avec aligne: true) }
     FAB.partiePredo(o) → partie 'perso' : placer les espèces dans leurs domaines (o.pKa, o.esp, o.q, o.solution)
     FAB.distrib(o) → HTML (SVG) : diagramme de distribution ; o = { pKa: [..], noms: [HTML], k (pente, 1),
        xmin, xmax, conc (concentration totale, en unité de l'axe : courbes en concentration au lieu de %),
        uniteY, numeros (①②…), pH (droite verticale), lectures [{ x, y }] (pointillés),
        aligne (marges communes avec un diagramme de prédominance placé au-dessus) }
     FAB.fractions(pH, pKa, k) → proportions des formes (de la plus acide à la plus basique)
     FAB.alanine(n) → HTML (SVG) de l'alanine : n = 2 cation, 1 zwitterion, 0 anion
     FAB.INDICATEURS, FAB.couleurInd(id, pH), FAB.teinte(id, pH), FAB.tube(couleur, o)   indicateurs colorés

   PAGE SUR UN ÉCRAN (simulateur ; repris de energie-travail/modules/sim.js, modèle atome-ions/)
     FAB.cadre(zone, cfg), FAB.defis(zone, liste, opts), FAB.reglage(o)

   NAVIGATION : FAB.PLAN, FAB.menu(cle), FAB.accueil(zone) (assets/sommaire.js)
   ============================================================ */
(function () {
  'use strict';
  const TAB = window.TAB;
  const M = '−', NB = ' ';
  const { fmt, el } = TAB;

  /* ============================================================
     ÉCRITURES
     ============================================================ */
  const H3O = '[H<sub>3</sub>O<sup>+</sup>]';
  const HO = '[HO<sup>−</sup>]';
  const KA = 'K<sub>a</sub>', PKA = 'pK<sub>a</sub>', KE = 'K<sub>e</sub>';
  const UNITE = 'mol·L<sup>−1</sup>';
  const c = f => `[${f}]`;
  const ceq = f => `[${f}]<sub>éq</sub>`;
  const CALC = TAB.CALC;
  // grandeurs des équations (EQ) : espèces entre crochets en caractères droits
  const droit = h => `<span class="eq-droit">${h}</span>`;
  const G = {
    Ka: KA, pKa: PKA, Ke: KE, pH: 'pH', pOH: 'pOH', c: 'c',
    h: droit(H3O), ho: droit(HO), a: droit('[AH]'), b: droit('[A<sup>−</sup>]'),
    c0: droit('c°'),
  };

  // erreurs fréquentes : Ka calculé à partir d'un pKa (valeur proposée v)
  function diagKa(v, Ka, pKa) {
    if (pKa != null && TAB.proche(v, Math.pow(10, pKa), .03)) return `L'exposant doit être négatif : ${KA} = 10<sup>${M}${PKA}</sup>.`;
    if (pKa != null && Math.abs(v - pKa) < .01) return `Tu as recopié le ${PKA} : ${KA} = 10<sup>${M}${PKA}</sup>, avec la touche 10<sup>x</sup>.`;
    if (pKa != null && TAB.proche(v, Math.exp(-pKa), .03)) return `Tu as utilisé e<sup>x</sup> : il faut la touche <b>10<sup>x</sup></b>.`;
    return null;
  }
  // pKa calculé à partir d'un Ka
  function diagPKa(v, pKa, Ka) {
    if (Math.abs(v + pKa) < .06) return `Attention au signe : ${PKA} = ${M}log ${KA}. Le log d'un nombre plus petit que 1 est négatif, le signe ${M} rend le ${PKA} positif.`;
    if (Ka && Math.abs(v + Math.log(Ka)) < .06) return 'Tu as utilisé la touche <b>ln</b> : il faut <b>log</b>, le logarithme décimal.';
    return null;
  }

  /* ============================================================
     TABLEAU D'AVANCEMENT D'UN ÉQUILIBRE
     Même présentation que les tableaux de « Avancement d'une réaction »
     (classes av-tab de avancement-reaction/modules/av.css) ; lignes
     « initial », « final (équilibre) », « final si la réaction était totale ».
     ============================================================ */
  function entete(o) {
    const esp = o.r.concat(o.p), nR = o.r.length;
    return esp.map((f, j) => {
      const op = j === 0 ? '' : j === nR ? `av-op ${o.fleche === '→' ? 'av-op-fleche' : 'fab-op-eq'}` : 'av-op av-op-plus';
      return `<th class="av-esp ${op}"><span class="av-esp-f">${f}</span></th>`;
    }).join('');
  }
  function tableau(o, cellule) {
    cellule = cellule || (x => x);
    const tete = `<tr><th>État</th><th><span class="av-long">Avancement</span><span class="av-court">Av.</span></th>${entete(o)}</tr>`;
    const corps = o.lignes.map((l, i) => `<tr${i === o.lignes.length - 1 && o.lignes.length > 2 ? ' class="final"' : ''}><td class="etat">${l.etat}</td><td class="x">${l.x}</td>${l.cases.map((x, j) => `<td>${cellule(x, i, j)}</td>`).join('')}</tr>`).join('');
    return `<div class="av-tab-wrap fab-tab"><table class="av-tab"><thead>${tete}</thead><tbody>${corps}</tbody></table>` +
      `<p class="av-tab-unite">en ${o.unite || 'mol'}</p></div>`;
  }
  // étiquettes à placer : toucher une étiquette puis une case (ou la case puis l'étiquette)
  function partieTableau(o) {
    return {
      type: 'perso', q: o.q, solution: o.solution,
      monter(zone, api) {
        const trous = [];
        const html = tableau(o, (x, i, j) => {
          if (!x || typeof x !== 'object') return x;
          trous.push({ i, j, bonne: x.bonne, choix: null });
          return `<button type="button" class="fab-trou" data-t="${trous.length - 1}" aria-label="Case à compléter">…</button>`;
        });
        const box = el('div', 'fab-tab-exo');
        box.innerHTML = html + `<p class="er-petit">Touche une étiquette, puis la case où elle va (ou la case, puis l'étiquette).</p>
          <div class="fab-etiquettes">${o.etiquettes.map(e => `<button type="button" class="fab-etiq" data-e="${e.id}">${e.label}</button>`).join('')}</div>
          <div class="er-actions ph-actions-partie"><button type="button" class="btn-primary" data-a="val">Valider</button></div>`;
        zone.appendChild(box);
        const lab = id => o.etiquettes.find(e => e.id === id).label;
        const bTrous = Array.from(box.querySelectorAll('.fab-trou')), bEt = Array.from(box.querySelectorAll('.fab-etiq'));
        let etiq = null, trou = null, fini = false;
        function marquer() {
          bEt.forEach(b => b.setAttribute('aria-pressed', b.dataset.e === etiq ? 'true' : 'false'));
          bTrous.forEach((b, k) => b.classList.toggle('choisi', k === trou));
        }
        function poser(k, id) {
          trous[k].choix = id;
          bTrous[k].innerHTML = lab(id);
          bTrous[k].classList.add('rempli');
          bTrous[k].classList.remove('ok', 'ko');
          etiq = null; trou = null; marquer(); api.effacer();
        }
        bEt.forEach(b => { b.onclick = () => { if (fini) return; if (trou != null) poser(trou, b.dataset.e); else { etiq = etiq === b.dataset.e ? null : b.dataset.e; marquer(); } }; });
        bTrous.forEach((b, k) => { b.onclick = () => { if (fini) return; if (etiq) poser(k, etiq); else { trou = trou === k ? null : k; marquer(); } }; });
        const bVal = box.querySelector('[data-a="val"]');
        bVal.onclick = () => {
          if (fini || api.fini()) return;
          if (trous.some(t => !t.choix)) { TAB.secouer(box); api.message('Complète toutes les cases du tableau.'); return; }
          const faux = trous.filter(t => t.choix !== t.bonne);
          trous.forEach((t, k) => { bTrous[k].classList.toggle('ok', t.choix === t.bonne); bTrous[k].classList.toggle('ko', t.choix !== t.bonne); });
          if (!faux.length) { fini = true; bTrous.concat(bEt).forEach(b => { b.disabled = true; }); bVal.parentNode.remove(); api.reussi(); return; }
          const d = o.diag ? o.diag(faux, trous) : null;
          api.erreur(`${faux.length > 1 ? 'Les cases en rouge sont fausses.' : 'La case en rouge est fausse.'}${d ? ' ' + d : ''}`);
          TAB.secouer(box);
        };
        return {
          montrer() {
            trous.forEach((t, k) => { bTrous[k].innerHTML = lab(t.bonne); bTrous[k].classList.remove('ko'); bTrous[k].classList.add('ok', 'rempli'); });
            fini = true; bTrous.concat(bEt).forEach(b => { b.disabled = true; });
            if (bVal.parentNode) bVal.parentNode.remove();
          },
        };
      },
    };
  }
  // étiquettes usuelles d'un tableau d'acide faible (AH + H₂O ⇄ A⁻ + H₃O⁺)
  const ETIQ = {
    cV: { id: 'cV', label: 'c × V' }, n0: { id: 'n0', label: 'n<sub>0</sub>' },
    zero: { id: 'zero', label: '0' }, exces: { id: 'exces', label: 'excès' },
    xf: { id: 'xf', label: 'x<sub>f</sub>' }, xmax: { id: 'xmax', label: 'x<sub>max</sub>' },
    cVxf: { id: 'cVxf', label: `c × V ${M} x<sub>f</sub>` }, cVxmax: { id: 'cVxmax', label: `c × V ${M} x<sub>max</sub>` },
    n0xf: { id: 'n0xf', label: `n<sub>0</sub> ${M} x<sub>f</sub>` }, n0xmax: { id: 'n0xmax', label: `n<sub>0</sub> ${M} x<sub>max</sub>` },
  };
  // diagnostic des cases fausses d'un tableau d'acide faible
  function diagTableau(faux) {
    const ids = faux.map(t => t.choix);
    if (ids.indexOf('xmax') >= 0 || ids.indexOf('cVxmax') >= 0 || ids.indexOf('n0xmax') >= 0) return 'La réaction n\'est pas totale : à l\'état final (équilibre), l\'avancement est x<sub>f</sub>. x<sub>max</sub> ne sert que pour la ligne « si la réaction était totale ».';
    if (ids.indexOf('exces') >= 0) return 'Seule l\'eau, le solvant, est en excès.';
    if (ids.indexOf('zero') >= 0) return 'À l\'état final, les produits ont été formés : leur quantité est l\'avancement.';
    if (ids.indexOf('xf') >= 0) return 'Un réactif est consommé : sa quantité diminue de l\'avancement (n<sub>0</sub> − x).';
    return 'Ligne par ligne : au départ, pas de produit ; à l\'état final, réactif n<sub>0</sub> − x, produits x.';
  }

  /* ============================================================
     DIAGRAMME DE PRÉDOMINANCE (HTML : formules avec indices et exposants)
     ============================================================ */
  // marges horizontales (px du repère du diagramme de distribution) partagées par les deux
  // diagrammes quand l'un est au-dessus de l'autre : l'axe des pH occupe la même largeur
  const MARGES = { g: 46, d: 36 };
  // position (en %) d'un pH sur l'axe
  const posPH = (pH, o) => (pH - o.min) / (o.max - o.min) * 100;
  function predo(o) {
    o = Object.assign({ min: 0, max: 14 }, o);
    // o.aligne = largeur (px) du diagramme de distribution placé dessous : marges en % de cette largeur
    const style = o.aligne ? ` style="margin-left:${MARGES.g / o.aligne * 100}%;margin-right:${MARGES.d / o.aligne * 100}%;min-width:0"` : '';
    const bornes = [o.min].concat(o.pKa, [o.max]);
    const doms = o.esp.map((f, i) => {
      const g = posPH(bornes[i], o), d = posPH(bornes[i + 1], o);
      return `<div class="fab-predo-dom${o.vide ? ' fab-predo-vide' : ''}" data-dom="${i}" style="left:${g}%;width:${d - g}%">${o.vide ? '' : `<span>${f}</span>`}</div>`;
    }).join('');
    const ticks = o.pKa.map((p, i) => `<span class="fab-predo-tick" style="left:${posPH(p, o)}%"><span>${o.noms && o.noms[i] ? o.noms[i] : fmt(p)}</span></span>`).join('');
    const marques = (o.marques || []).map(p => `<span class="fab-predo-tick fab-predo-marque" style="left:${posPH(p, o)}%"><span>${fmt(p)}</span></span>`).join('');
    const ph = o.pH != null ? `<span class="fab-predo-ph" style="left:${posPH(o.pH, o)}%"><span>pH${NB}=${NB}${fmt(o.pH, 1)}</span></span>` : '';
    const plus = o.plusH ? o.pKa.map(p => `<span class="fab-predo-h" style="left:${posPH(p, o)}%">↶ + H<sup>+</sup></span>`).join('') : '';
    return `<div class="fab-predo-box${o.aligne ? ' fab-aligne' : ''}"><div class="fab-predo"${style} role="img" aria-label="Diagramme de prédominance">
      <div class="fab-predo-doms">${doms}</div>
      <div class="fab-predo-axe"><span class="fab-predo-trait"></span><svg class="fab-predo-fl" viewBox="0 0 12 12" aria-hidden="true"><path d="M0,1 L11,6 L0,11 Z"/></svg><span class="fab-predo-nom">pH</span>${ticks}${marques}${ph}${plus}</div>
    </div></div>`;
  }
  // diagramme à compléter : les espèces se placent dans leurs domaines
  function partiePredo(o) {
    return {
      type: 'perso', q: o.q, solution: o.solution,
      monter(zone, api) {
        const box = el('div', 'fab-predo-exo');
        const ordre = TAB.melanger(o.esp.map((f, i) => i));
        box.innerHTML = predo(Object.assign({}, o, { vide: true, pH: o.pH })) +
          `<p class="er-petit">Touche une espèce, puis le domaine où elle prédomine.</p>
          <div class="fab-etiquettes">${ordre.map(i => `<button type="button" class="fab-etiq" data-e="${i}">${o.esp[i]}</button>`).join('')}</div>
          <div class="er-actions ph-actions-partie"><button type="button" class="btn-primary" data-a="val">Valider</button></div>`;
        zone.appendChild(box);
        const doms = Array.from(box.querySelectorAll('.fab-predo-dom')), bEt = Array.from(box.querySelectorAll('.fab-etiq'));
        const choix = doms.map(() => null);
        let etiq = null, fini = false;
        doms.forEach(d => { d.setAttribute('role', 'button'); d.tabIndex = 0; d.setAttribute('aria-label', 'Domaine ' + (+d.dataset.dom + 1)); });
        const marquer = () => bEt.forEach(b => b.setAttribute('aria-pressed', b.dataset.e === etiq ? 'true' : 'false'));
        bEt.forEach(b => { b.onclick = () => { if (fini) return; etiq = etiq === b.dataset.e ? null : b.dataset.e; marquer(); }; });
        function poser(k) {
          if (fini || etiq == null) { if (!fini) api.message('Touche d\'abord une espèce.'); return; }
          // une espèce n'est que dans un domaine
          choix.forEach((x, i) => { if (x === etiq) { choix[i] = null; doms[i].innerHTML = ''; } });
          choix[k] = etiq; doms[k].innerHTML = `<span>${o.esp[+etiq]}</span>`; doms[k].classList.remove('ok', 'ko');
          etiq = null; marquer(); api.effacer();
        }
        doms.forEach((d, k) => { d.onclick = () => poser(k); d.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poser(k); } }; });
        const bVal = box.querySelector('[data-a="val"]');
        bVal.onclick = () => {
          if (fini || api.fini()) return;
          if (choix.some(x => x == null)) { TAB.secouer(box); api.message('Place une espèce dans chaque domaine.'); return; }
          const faux = choix.filter((x, k) => +x !== k).length;
          doms.forEach((d, k) => { d.classList.toggle('ok', +choix[k] === k); d.classList.toggle('ko', +choix[k] !== k); });
          if (!faux) { fini = true; bEt.forEach(b => { b.disabled = true; }); bVal.parentNode.remove(); api.reussi(); return; }
          const inverse = o.esp.length === 2 && faux === 2;
          api.erreur(inverse ? `Domaines inversés : la forme <b>acide</b> (la plus riche en H) prédomine aux pH <b>inférieurs</b> au ${PKA}, à gauche ; la forme basique à droite.`
            : `La forme la plus riche en H (la plus acide) est à gauche, aux petits pH ; chaque ${PKA} sépare un acide (à gauche) de sa base conjuguée (à droite).`);
          TAB.secouer(box);
        };
        return { montrer() { doms.forEach((d, k) => { d.innerHTML = `<span>${o.esp[k]}</span>`; d.classList.remove('ko'); d.classList.add('ok'); }); fini = true; bEt.forEach(b => { b.disabled = true; }); if (bVal.parentNode) bVal.parentNode.remove(); } };
      },
    };
  }

  /* ============================================================
     DIAGRAMME DE DISTRIBUTION (SVG)
     ============================================================ */
  // proportions des formes, de la plus acide à la plus basique ; k : raideur des courbes (1 : loi exacte)
  function fractions(pH, pKa, k) {
    k = k || 1;
    const t = [1];
    pKa.forEach((p, i) => t.push(t[i] * Math.pow(10, k * (pH - p))));
    const s = t.reduce((a, b) => a + b, 0);
    return t.map(x => x / s);
  }
  // styles des courbes (pas de couleur réservée au juste / faux) ; le nom de chaque courbe est écrit
  const STYLES = [
    'stroke:var(--accent);stroke-width:3',
    'stroke:var(--ink);stroke-width:3;stroke-dasharray:9 5',
    'stroke:var(--accent-ink);stroke-width:3;stroke-dasharray:2 4;stroke-linecap:round',
    'stroke:var(--ink-2);stroke-width:3;stroke-dasharray:12 4 3 4',
  ];
  const NUM = ['①', '②', '③', '④'];
  function distrib(o) {
    // téléphone : le graphique est dessiné à la largeur de l'écran (textes à leur vraie taille, marges resserrées)
    const petit = !o.w && window.innerWidth < 640, large = Math.max(260, window.innerWidth - 84);
    o = Object.assign({ xmin: 0, xmax: 14, k: 1, w: petit ? large : 640, h: petit ? 290 : 300 }, o);
    const conc = o.conc != null, ymax = o.ymax || (conc ? o.conc * 1.1 : 100);
    // o.aligne : marge droite élargie pour la flèche et le nom « pH » du diagramme de prédominance du dessus
    const m = { g: petit ? 32 : MARGES.g, d: o.aligne ? MARGES.d : petit ? 10 : 16, h: 18, b: petit ? 26 : 34 }, L = o.w - m.g - m.d, H = o.h - m.h - m.b;
    const px = x => m.g + (x - o.xmin) / (o.xmax - o.xmin) * L, py = y => m.h + (ymax - y) / ymax * H;
    let g = '';
    // quadrillage et graduations
    const pasX = o.pasX || 1, pasY = o.pasY || (conc ? o.conc / 5 : 10);
    for (let x = Math.ceil(o.xmin / pasX) * pasX; x <= o.xmax + 1e-9; x += pasX) {
      g += `<line x1="${px(x)}" y1="${py(0)}" x2="${px(x)}" y2="${py(ymax)}" class="ph-grille"/>`;
      // graduations trop serrées : un nombre sur deux, le quadrillage reste complet
      if (L * pasX / (o.xmax - o.xmin) < 23 && Math.round(x / pasX) % 2) continue;
      g += `<text x="${px(x)}" y="${py(0) + 17}" class="ph-graduation" text-anchor="middle">${fmt(+x.toFixed(4))}</text>`;
    }
    for (let y = 0; y <= ymax + 1e-12; y += pasY) {
      g += `<line x1="${px(o.xmin)}" y1="${py(y)}" x2="${px(o.xmax)}" y2="${py(y)}" class="ph-grille"/>`;
      g += `<text x="${px(o.xmin) - 6}" y="${py(y) + 4}" class="ph-graduation" text-anchor="end">${fmt(+(conc && o.echelleY ? y / o.echelleY : y).toFixed(6))}</text>`;
    }
    g += `<line x1="${px(o.xmin)}" y1="${py(0)}" x2="${px(o.xmax)}" y2="${py(0)}" class="ph-axe"/><line x1="${px(o.xmin)}" y1="${py(0)}" x2="${px(o.xmin)}" y2="${py(ymax)}" class="ph-axe"/>`;
    g += `<text x="${px(o.xmax)}" y="${py(0) - 8}" class="ph-axe-nom" text-anchor="end">pH</text>`;
    g += `<text x="${px(o.xmin) + 6}" y="${py(ymax) + 12}" class="ph-axe-nom">${o.uniteY || (conc ? '' : '%')}</text>`;
    // lectures en pointillés
    (o.lectures || []).forEach(l => {
      g += `<line x1="${px(l.x)}" y1="${py(0)}" x2="${px(l.x)}" y2="${py(l.y)}" class="ph-pointille"/><line x1="${px(o.xmin)}" y1="${py(l.y)}" x2="${px(l.x)}" y2="${py(l.y)}" class="ph-pointille"/>`;
    });
    // courbes
    const n = o.pKa.length + 1;
    for (let i = 0; i < n; i++) {
      let d = '';
      for (let s = 0; s <= 300; s++) {
        const x = o.xmin + (o.xmax - o.xmin) * s / 300, f = fractions(x, o.pKa, o.k)[i] * (conc ? o.conc : 100);
        d += (s ? 'L' : 'M') + px(x).toFixed(1) + ',' + py(f).toFixed(1);
      }
      g += `<path d="${d}" fill="none" style="${STYLES[i % STYLES.length]}"/>`;
      if (o.numeros) {
        // numéro posé sur la courbe, là où la forme est majoritaire (ou au bord)
        const bornes = [o.xmin].concat(o.pKa, [o.xmax]);
        let xn = (bornes[i] + bornes[i + 1]) / 2;
        if (i === 0) xn = Math.max(o.xmin + .4, bornes[1] - 1.2);
        if (i === n - 1) xn = Math.min(o.xmax - .4, bornes[n - 1] + 1.2);
        const yn = fractions(xn, o.pKa, o.k)[i] * (conc ? o.conc : 100);
        // au-dessus de la courbe, ou dessous quand elle est près du haut du graphique
        const dy = yn > (conc ? o.conc : 100) * .8 ? 18 : -14;
        g += `<g class="fab-num"><circle cx="${px(xn)}" cy="${py(yn) + dy}" r="11"/><text x="${px(xn)}" y="${py(yn) + dy + 4}" text-anchor="middle">${i + 1}</text></g>`;
      }
    }
    if (o.pH != null) g += `<line x1="${px(o.pH)}" y1="${py(0)}" x2="${px(o.pH)}" y2="${py(ymax)}" class="fab-ligne-ph"/>`;
    const legende = o.noms ? `<div class="fab-legende">${o.noms.map((nm, i) => `<span><svg viewBox="0 0 34 10" aria-hidden="true"><line x1="1" y1="5" x2="33" y2="5" style="${STYLES[i % STYLES.length]}"/></svg><span>${o.numeros ? NUM[i] + ' ' : ''}${nm}</span></span>`).join('')}</div>` : '';
    return `<div class="fab-distrib"><svg viewBox="0 0 ${o.w} ${o.h}" class="ph-graphe" role="img" aria-label="${o.aria || 'Diagramme de distribution'}">${g}</svg>${legende}</div>`;
  }

  /* ============================================================
     ALANINE (exercice 13, acides α-aminés) : formule semi-développée,
     comme dans l'énoncé ; n = 2 : cation, 1 : zwitterion, 0 : anion
     ============================================================ */
  function alanine(n, opts) {
    opts = opts || {};
    const coul = opts.surligner ? ' class="fab-al-change"' : '';
    const amine = n >= 1 ? '<tspan>H</tspan><tspan font-size="11" dy="4">3</tspan><tspan dy="-4">N</tspan><tspan font-size="12" dy="-8">⊕</tspan>' : '<tspan>H</tspan><tspan font-size="11" dy="4">2</tspan><tspan dy="-4">N</tspan>';
    const acide = n === 2 ? 'OH' : 'O<tspan font-size="12" dy="-8">⊖</tspan>';
    return `<svg viewBox="0 0 176 124" class="fab-alanine" role="img" aria-label="${['anion', 'zwitterion', 'cation'][n]} de l'alanine">
      <g class="fab-al" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
        <line x1="42" y1="60" x2="66" y2="73"/><line x1="98" y1="73" x2="118" y2="61"/>
        <line x1="80" y1="88" x2="72" y2="102"/><line x1="121" y1="48" x2="121" y2="26"/><line x1="127" y1="48" x2="127" y2="26"/>
        <line x1="132" y1="61" x2="148" y2="72"/></g>
      <g class="fab-al-t" font-size="17" text-anchor="middle">
        <text x="26" y="62">H<tspan font-size="11" dy="4">3</tspan><tspan dy="-4">C</tspan></text>
        <text x="82" y="84">CH</text><text x="124" y="62">C</text><text x="124" y="20">O</text>
        <text x="62" y="118"${n >= 1 ? coul : ''}>${amine}</text>
        <text x="${n === 2 ? 160 : 156}" y="86"${n !== 1 ? coul : ''}>${acide}</text>
      </g></svg>`;
  }

  // racine carrée écrite avec sa barre (charte §7, repris de energie-cinetique, EC.rac) :
  // le signe (SVG étiré) prend la hauteur du contenu et rejoint la barre posée sur le contenu
  const rac = x => '<span class="racine"><span class="racine-signe"><span class="racine-lu">√</span>' +
    '<svg viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0,62 L2.6,55 L5.6,99 L10,0" vector-effect="non-scaling-stroke"/></svg></span>' +
    `<span class="racine-sous">${x}</span></span>`;

  /* ============================================================
     INDICATEURS COLORÉS : couleur de la solution selon le pH, tube dessiné
     (couleurs réelles des indicateurs, comme les constantes SVG de VEC.C :
     le nom de la couleur est toujours écrit à côté)
     ============================================================ */
  const INDICATEURS = {
    bbt: { nom: 'bleu de bromothymol (BBT)', pKa: 7.1, zone: [6.0, 7.6], acide: [232, 196, 28], base: [40, 92, 196], cA: 'jaune', cB: 'bleu', cZ: 'vert' },
    helianthine: { nom: 'hélianthine', pKa: 3.4, zone: [3.0, 4.0], acide: [214, 52, 40], base: [236, 178, 30], cA: 'rouge', cB: 'jaune', cZ: 'orange' },
    phenol: { nom: 'phénolphtaléine', pKa: 9.4, zone: [8.2, 10.0], acide: [246, 244, 240], base: [204, 40, 140], cA: 'incolore', cB: 'rose', cZ: 'rose pâle' },
  };
  // couleur (rgb) d'une solution contenant l'indicateur, au pH donné
  function couleurInd(id, pH) {
    const I = INDICATEURS[id], f = fractions(pH, [I.pKa])[1];
    return 'rgb(' + I.acide.map((v, k) => Math.round(v + (I.base[k] - v) * f)).join(',') + ')';
  }
  // nom de la teinte : couleur de la forme acide, de la forme basique, ou teinte sensible (zone de virage)
  function teinte(id, pH) {
    const I = INDICATEURS[id];
    return pH < I.zone[0] ? I.cA : pH > I.zone[1] ? I.cB : I.cZ;
  }
  // tube à essais dessiné, rempli de la couleur donnée
  function tube(coul, opts) {
    opts = opts || {};
    const h = opts.h || 90;
    return `<svg viewBox="0 0 34 ${h}" width="${opts.w || 30}" class="fab-tube" role="img" aria-label="${opts.aria || 'tube à essais'}">
      <path d="M7,${h * .3} L7,${h - 14} A10,10 0 0 0 27,${h - 14} L27,${h * .3} Z" fill="${coul}"/>
      <path d="M5,3 L7,6 L7,${h - 14} A10,10 0 0 0 27,${h - 14} L27,6 L29,3" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
  }

  // indicateurs en bandes colorées : « jaune | 6,0 – 7,6 | bleu »
  const rgb = c => `rgb(${c.join(',')})`;
  const bandes = ids => `<div class="fab-bandes"><div class="fab-bandes-l"><span>Forme acide<br>(pH bas)</span><span>Zone de<br>virage</span><span>Forme basique<br>(pH haut)</span></div>${ids.map(id => {
    const I = INDICATEURS[id];
    return `<div><div class="fab-bande-n">${I.nom[0].toUpperCase() + I.nom.slice(1)} : ${PKA} = ${fmt(I.pKa)}</div><div class="fab-bande"><div><i style="background:${rgb(I.acide)}"></i><span>${I.cA}</span></div><div><i style="background:linear-gradient(90deg,${rgb(I.acide)},${rgb(I.base)})"></i><span><b>${I.zone.map(z => fmt(z, 1)).join(' – ')}</b></span></div><div><i style="background:${rgb(I.base)}"></i><span>${I.cB}</span></div></div></div>`;
  }).join('')}</div>`;
  // fraction écrite à deux étages
  const fr = (n, d) => `<span class="som-fr"><span>${n}</span><span>${d}</span></span>`;

  /* ============================================================
     PAGE SUR UN ÉCRAN : cadre, défis, curseurs
     (repris de energie-travail/modules/sim.js ; classes fab-sim… de fab.css)
     ============================================================ */
  function cadre(zone, cfg) {
    zone.innerHTML = `<div class="fab-sim">
      <div class="er-card fab-sim-tete">
        <div class="fab-sim-titre"><span class="er-badge">${cfg.badge}</span><h2 class="er-titre">${cfg.titre}</h2></div>
        <span data-plein></span>
      </div>
      <div class="fab-sim-corps">
        <div class="er-card fab-sim-scene">
          ${cfg.bande ? `<div class="fab-sim-bande">${cfg.bande}</div>` : ''}
          <div class="fab-sim-fig" data-a="fig"></div>
          <div class="fab-sim-msg" data-a="msg" aria-live="polite"></div>
        </div>
        <aside class="er-card fab-sim-panneau" aria-label="Réglages">
          <div class="fab-sim-onglets" role="tablist">${cfg.onglets.map(o => `<button type="button" role="tab" data-o="${o.id}" aria-selected="false">${o.nom}</button>`).join('')}</div>
          <div class="fab-sim-blocs">${cfg.sections.map(s => `<section class="fab-sim-bloc" data-s="${s.id}">${s.html}</section>`).join('')}</div>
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
    // bouton plein écran : dans l'en-tête sur ordinateur, au bout des onglets sur téléphone (l'en-tête y est caché)
    const placer = () => {
      const pe = zone.querySelector('.pe-bouton');
      if (pe) (mq.matches ? zone.querySelector('.fab-sim-onglets') : zone.querySelector('.fab-sim-tete')).appendChild(pe);
    };
    setTimeout(placer, 0);
    if (mq.addEventListener) mq.addEventListener('change', placer); else mq.addListener(placer);
    onglet(courant);
    function message(h, type) {
      const m = $('msg');
      if (!h) { m.innerHTML = ''; return; }
      const cls = type === 'refus' ? 'callout-danger' : type === 'ok' ? 'callout-success' : 'callout-accent';
      m.innerHTML = `<div class="${cls} fab-sim-msg-in">${h}</div>`;
    }
    return { $, zone, onglet, message, fig: $('fig'), tel: () => mq.matches, courant: () => courant };
  }
  // défis « À essayer » : cochés tout seuls dès que l'état les réalise, dans n'importe quel ordre
  function defis(zone, liste, opts) {
    opts = opts || {};
    zone.innerHTML = `<div class="fab-defis-puces" role="tablist" aria-label="Défis">${liste.map((d, i) => `<button type="button" role="tab" class="fab-puce" data-p="${i}" aria-selected="false" aria-label="Défi ${i + 1}">${i + 1}</button>`).join('')}</div>
      <div class="fab-defi-t" data-a="defiTexte"></div><div class="fab-defis-bilan" data-a="bilanDefis" aria-live="polite"></div>`;
    const faits = liste.map(() => false), puces = Array.from(zone.querySelectorAll('.fab-puce'));
    let choisi = 0, marque = false;
    function choisir(i) {
      choisi = i;
      puces.forEach((p, k) => p.setAttribute('aria-selected', k === i ? 'true' : 'false'));
      const d = liste[i];
      zone.querySelector('[data-a="defiTexte"]').innerHTML = `<p>${faits[i] ? '<b class="fab-ok">✓ Réussi :</b> ' : ''}${d.t}</p>${!faits[i] && d.preparer ? '<button type="button" class="btn-small" data-go>Essayer</button>' : ''}`;
      const go = zone.querySelector('[data-go]');
      if (go) go.onclick = () => d.preparer();
      if (opts.apres) opts.apres(i, zone.querySelector('[data-a="defiTexte"]'), faits[i]);
    }
    puces.forEach((p, i) => { p.onclick = () => choisir(i); });
    choisir(0);
    function verifier(etat) {
      const nouveaux = [];
      liste.forEach((d, i) => {
        if (!faits[i] && d.ok(etat)) { faits[i] = true; nouveaux.push(i); }
        puces[i].classList.toggle('fait', faits[i]);
        puces[i].setAttribute('aria-label', `Défi ${i + 1}${faits[i] ? ', réussi' : ''}`);
      });
      if (nouveaux.length) {
        const der = nouveaux[nouveaux.length - 1], suivant = faits.findIndex((f, i) => !f && i > der);
        choisir(suivant >= 0 ? suivant : faits.indexOf(false) >= 0 ? faits.indexOf(false) : der);
        if (opts.surReussite) opts.surReussite(nouveaux);
      }
      if (faits.every(Boolean)) {
        zone.querySelector('[data-a="bilanDefis"]').innerHTML = opts.bilan ? `<div class="callout-success fab-sim-msg-in">${opts.bilan}</div>` : '';
        if (!marque) { marque = true; window.SOM.marquer({ fait: true }); }
      }
    }
    return { verifier, faits, tousFaits: () => faits.every(Boolean), choisi: () => choisi, choisir };
  }
  function reglage(o) {
    return `<label class="fab-reglage"><span class="fab-reglage-l"><span>${o.nom}</span><b data-v="${o.id}"></b></span>
      <input type="range" data-r="${o.id}" min="${o.min}" max="${o.max}" step="${o.pas}" value="${o.val}" aria-label="${o.aria || o.nom.replace(/<[^>]+>/g, '')}"></label>`;
  }

  /* ============================================================
     PLAN DE L'APPLICATION ET NAVIGATION (voir assets/sommaire.js)
     ============================================================ */
  const PLAN = [
    { n: 1, titre: 'Acides forts, bases fortes, équilibre chimique', desc: 'Acide fort dans l\'eau = H₃O⁺, base forte = HO⁻ ; transformation non totale, taux d\'avancement τ', fiche: 'fiche_1', sousModules: true,
      parties: [
        { nom: 'Acides forts et bases fortes', slug: 'forts', cours: 'module_1a_cours', noms: { cours: 'Cours : acides forts et bases fortes' } },
        { nom: 'Équilibre chimique et taux d\'avancement', slug: 'equilibre', cours: 'module_1b_cours', noms: { cours: 'Cours : équilibre chimique et taux d\'avancement' } },
        { nom: 'Acides forts, équilibre chimique', questions: 'module_1_questions' }] },
    { n: 2, titre: 'Ka, pKa, Ke', desc: 'Constante d\'acidité, pKa = −log Ka, comparer la force des acides et des bases, produit ionique de l\'eau', fiche: 'fiche_2', sousModules: true,
      parties: [
        { nom: 'Constante d\'acidité Ka et pKa', slug: 'ka', cours: 'module_2a_cours', noms: { cours: 'Cours : constante d\'acidité Ka et pKa' } },
        { nom: 'Produit ionique de l\'eau Ke', slug: 'ke', cours: 'module_2b_cours', noms: { cours: 'Cours : produit ionique de l\'eau Ke' } },
        { nom: 'Ka, pKa, Ke', questions: 'module_2_questions' }] },
    { n: 3, titre: 'Diagrammes de prédominance et de distribution', desc: 'pH = pKa + log([A⁻]/[AH]), espèce prédominante, diagramme de distribution, indicateurs colorés, solutions tampons, acides α-aminés', fiche: 'fiche_3', sousModules: true,
      parties: [
        { nom: 'pH et pKa', slug: 'relation', cours: 'module_3a_cours', noms: { cours: 'Cours : relation entre pH et pKa' } },
        { nom: 'Diagramme de prédominance', slug: 'predominance', cours: 'module_3b_cours', noms: { cours: 'Cours : diagramme de prédominance' } },
        { nom: 'Diagramme de distribution', slug: 'distribution', cours: 'module_3c_cours', noms: { cours: 'Cours : diagramme de distribution' } },
        { nom: 'Couples particuliers', slug: 'particuliers', cours: 'module_3d_cours', noms: { cours: 'Cours : indicateurs colorés, tampons, acides α-aminés' } },
        { nom: 'Prédominance et distribution', simulation: 'module_3_simulation', questions: 'module_3_questions', noms: { simulation: 'Simulateur : prédominance et distribution' } }] },
    { n: 4, titre: 'Calculer un pH', desc: 'Acide fort, base forte, acide faible : tableau d\'avancement, Ka et équation du second degré', fiche: 'fiche_4', sousModules: true,
      parties: [
        { nom: 'Acide fort et base forte', slug: 'forts', cours: 'module_4a_cours', noms: { cours: 'Cours : pH d\'un acide fort ou d\'une base forte' } },
        { nom: 'Acide faible', slug: 'faible', cours: 'module_4b_cours', noms: { cours: 'Cours : pH d\'un acide faible' } },
        { nom: 'Calculer un pH', questions: 'module_4_questions' }] },
    { n: 5, titre: 'Exercices', desc: 'Exercices 1 à 18 de la feuille, correction détaillée', exercices: 'module_5', exNom: 'Exercices 1 à 18', nbEx: 18 },
  ];
  window.SOM.init({ nom: 'Force des acides et des bases', id: 'force-acides-bases', cleEx: 'force-acides-bases-exercices', plan: PLAN });
  const menu = cle => window.SOM.menu(cle);
  const accueil = zone => window.SOM.accueil(zone);

  window.FAB = {
    H3O, HO, KA, PKA, KE, UNITE, c, ceq, CALC, G, droit, diagKa, diagPKa,
    tableau, partieTableau, ETIQ, diagTableau,
    predo, partiePredo, distrib, fractions, STYLES, alanine, INDICATEURS, couleurInd, teinte, tube, bandes, fr,
    cadre, defis, reglage, rac,
    PLAN, menu, accueil,
  };
})();
