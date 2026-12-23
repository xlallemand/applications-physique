/* ============================================================
   Atelier : exploiter un spectre IR (page module_1_simulation, un écran).
   À charger après ap.js, ir.js, sim.js, assets/orga.js et assets/orga-dessin.js.

   AP.atelierIR(zone)
     Figure : le spectre de la situation choisie (au-dessus : les situations).
     L'élève touche une bande (ou ◀ ▶) : un repère vertical la montre ; son nombre
     d'onde (option « affiché / à lire »), sa largeur et son intensité s'écrivent sous le spectre.
     Panneau : Défis · Table IR (toucher une ligne attribue la bande) · Molécule
     (toucher les atomes pour entourer la liaison ; candidates des inconnues) · Bilan.
     Une bande attribuée et sa ligne de la table prennent la même couleur.
     Diagnostics : axe lu dans le mauvais sens, empreinte attribuée à un groupe,
     O–H d'alcool / d'acide confondus, C–H pris pour O–H, O–H libre / lié, hors intervalle.
     Défis « À essayer » cochés tout seuls, dans n'importe quel ordre.
   ============================================================ */
(function () {
  'use strict';
  const AP = window.AP, O = window.ORGA;
  const { fmt, MOLS, svgIR, geomIR, TABLE_IR, ligneIR, intervalle, tableIRHTML, decrire, diagLecture, hasard, lire, COUL } = AP;
  const CM1 = 'cm<sup>−1</sup>';
  // couleurs des attributions (bande et ligne de la table) : jamais le vert ni le rouge du juste / faux
  const TEINTES = ['#c2570c', '#0e7490', '#5a3fc4', '#b0177f', '#8a6a00', '#2952c8'];
  const NOM_LIEN = { CO: 'C=O', OH: 'O–H', CH: 'C–H', CHO: 'C–H de l\'aldéhyde (C(=O)–H)', NH: 'N–H', CC: 'C=C' };

  /* ---------- bulle d'une ligne de la table IR (la table compacte n'affiche pas les remarques) ---------- */
  let bulle = null;
  const fermerBulle = () => { if (bulle) { bulle.remove(); bulle = null; } };
  // un appui n'importe où la ferme, y compris sur la bulle elle-même
  document.addEventListener('pointerdown', fermerBulle, true);
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') fermerBulle(); });
  function bulleLigne(tr, r) {
    fermerBulle();
    if (!r.remarque) return;
    const el = document.createElement('div');
    el.className = 'bul-bulle';
    el.setAttribute('role', 'note');
    el.innerHTML = `<b>${r.liaison.replace(/<br>.*$/, '')}</b> : ${AP.intervalle(r)} cm<sup>−1</sup><br>${r.remarque}`;
    document.body.appendChild(el);
    const b = tr.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    // sous la ligne, ou au-dessus si la place manque en bas de l'écran, sans jamais recouvrir les onglets
    const ong = document.querySelector('.ap-sim-onglets'), haut = ong ? ong.getBoundingClientRect().bottom + 6 : 8;
    let y = b.bottom + 6;
    if (y + h > innerHeight - 8) y = b.top - h - 6 >= haut ? b.top - h - 6 : Math.max(haut, innerHeight - h - 8);
    el.style.left = (Math.max(8, Math.min(document.documentElement.clientWidth - w - 8, b.left + b.width / 2 - w / 2)) + scrollX) + 'px';
    el.style.top = (y + scrollY) + 'px';
    bulle = el;
  }
  const AIDE_LIEN = { CO: 'Touche l\'atome C et l\'atome O reliés par la double liaison.', OH: 'Touche le groupe OH.', CH: 'Touche un groupe CH<sub>3</sub> ou CH<sub>2</sub>.', CHO: 'Touche l\'atome C du groupe CHO (celui qui porte le H et la double liaison C=O).', NH: 'Touche le groupe NH<sub>2</sub>.', CC: 'Touche les deux atomes C reliés par la double liaison.' };

  /* ---------- Situations ---------- */
  function situations() {
    return [
      { id: 'propanone', court: 'Propanone', nom: 'Propanone (gaz)', mol: 'propanone-g' },
      { id: 'butanol-g', court: 'Butanol gaz', nom: 'Butan-1-ol gazeux', mol: 'butanol-g', autre: 'butanol-l' },
      { id: 'butanol-l', court: 'Butanol liquide', nom: 'Butan-1-ol liquide', mol: 'butanol-l', autre: 'butanol-g' },
      { id: 'acide', court: 'Acide', nom: 'Acide propanoïque (liquide)', mol: 'acide' },
      { id: 'ald', court: 'Inconnue A', nom: 'Inconnue A : aldéhyde ou cétone ?', mol: hasard(['propanal', 'propanone-l']), candidates: ['propanal', 'propanone-l'] },
      { id: 'myst', court: 'Inconnue B', nom: 'Inconnue B : quelle molécule ?', mol: hasard(['acide', 'ester', 'hydroxycetone']), candidates: ['acide', 'ester', 'hydroxycetone'] },
      { id: 'azote', court: 'Inconnue C', nom: 'Inconnue C : amine, amide ou alcène ?', mol: hasard(['amine', 'amide', 'alcene']), candidates: ['amine', 'amide', 'alcene'] },
    ];
  }
  // diagnostics d'un mauvais choix de molécule : DIAG_CHOIX[cible][choix]
  const DIAG_CHOIX = {
    'propanal': { 'propanone-l': 'Regarde à droite des C–H : les deux bandes vers 2 720 et 2 820 cm<sup>−1</sup> sont les C–H d\'un aldéhyde (C(=O)–H). Une cétone n\'en a pas.' },
    'propanone-l': { 'propanal': 'Il n\'y a aucune bande vers 2 700 – 2 800 cm<sup>−1</sup> : pas de C–H d\'aldéhyde. Avec la C=O vers 1 715 cm<sup>−1</sup>, c\'est une cétone.' },
    'acide': { 'ester': 'La très large bande de 2 500 à 3 300 cm<sup>−1</sup> est l\'O–H d\'un groupe carboxyle : un ester n\'a pas de O–H.', 'hydroxycetone': 'La bande O–H est placée <b>plus bas</b> que celle d\'un alcool : elle s\'étend de 2 500 à 3 200 cm<sup>−1</sup> et recouvre les C–H. C\'est l\'O–H d\'un groupe <b>carboxyle</b> (acide). L\'O–H d\'un alcool donnerait une bande vers 3 200 – 3 400 cm<sup>−1</sup>, au-dessus des C–H.' },
    'ester': { 'acide': 'Aucune bande O–H (ni vers 3 300, ni de 2 500 à 3 200) : ce n\'est pas un acide. La C=O vers 1 745 cm<sup>−1</sup> est celle d\'un ester.', 'hydroxycetone': 'Aucune bande O–H vers 3 200 – 3 400 cm<sup>−1</sup> : pas de groupe hydroxyle.' },
    'hydroxycetone': { 'acide': 'Il y a bien une liaison O–H (bande large et forte vers 3 400 cm<sup>−1</sup>), mais ce n\'est pas celle d\'un groupe carboxyle : l\'O–H d\'un acide donne une bande à une valeur <b>plus faible</b>, de 2 500 à 3 200 cm<sup>−1</sup>, qui recouvre les C–H. Ici, la bande O–H reste au-dessus de 3 200 cm<sup>−1</sup> et les C–H vers 2 900 sont bien séparés : c\'est l\'O–H d\'un alcool.', 'ester': 'Il y a une bande O–H large et forte vers 3 400 cm<sup>−1</sup> : un ester n\'a pas de O–H.' },
    'amine': { 'amide': 'Il y a bien des bandes N–H, mais aucune bande C=O vers 1 650 – 1 700 cm<sup>−1</sup> : la bande vers 1 620 est encore une N–H. Pas de C=O : ce n\'est pas un amide.', 'alcene': 'Les deux bandes larges et fortes de 3 100 à 3 300 cm<sup>−1</sup> sont des N–H : un alcène n\'a pas d\'atome d\'azote.' },
    'amide': { 'amine': 'En plus des bandes N–H, il y a une bande C=O fine et forte vers 1 670 cm<sup>−1</sup> : une amine n\'a pas de C=O.', 'alcene': 'Les deux bandes larges et fortes de 3 100 à 3 300 cm<sup>−1</sup> sont des N–H : un alcène n\'a pas d\'atome d\'azote.' },
    'alcene': { 'amine': 'Aucune bande large et forte de 3 100 à 3 300 cm<sup>−1</sup> : pas de liaison N–H.', 'amide': 'Aucune bande N–H de 3 100 à 3 300 cm<sup>−1</sup>, et la bande vers 1 645 cm<sup>−1</sup> n\'est que moyenne : c\'est une C=C, pas une C=O.' },
  };
  const ARTICLE = { 'propanal': 'le ', 'propanone-l': 'la ', 'acide': 'l\'', 'ester': 'l\'', 'hydroxycetone': 'la ', 'amine': 'la ', 'amide': 'le ', 'alcene': 'l\'' };
  const NOMS = { 'propanal': 'propanal', 'propanone-l': 'propanone', 'acide': 'acide propanoïque', 'ester': 'éthanoate de méthyle', 'hydroxycetone': '1-hydroxypropan-2-one', 'amine': 'propan-1-amine', 'amide': 'propanamide', 'alcene': 'hex-1-ène' };

  /* ---------- Groupes de bandes : bandes voisines d'une même liaison (C–H multiples) ---------- */
  function groupes(bs) {
    const gs = [];
    bs.forEach((b, i) => {
      const g = b.row !== 'empreinte' && gs.find(x => x.row === b.row && x.lien === b.lien);
      if (g) g.bandes.push(i); else gs.push({ row: b.row, lien: b.lien, bandes: [i] });
    });
    gs.forEach(g => {
      const l = g.bandes.map(i => bs[i]);
      g.princ = l.reduce((m, b) => (b.a > m.a ? b : m), l[0]);
      g.s = g.princ.s; g.smin = Math.min(...l.map(b => b.s)); g.smax = Math.max(...l.map(b => b.s));
      g.w = Math.max(...l.map(b => b.w)); g.multiple = l.length > 1;
    });
    // ignorées : bandes d'empreinte trop faibles pour être touchées
    return gs.filter(g => g.row !== 'empreinte' || g.princ.a > .3).sort((a, b) => b.s - a.s);
  }

  function atelierIR(zone) {
    const SITS = situations();
    const st = { sit: SITS[0], mode: 'affiche', superposer: false, sel: null, etats: {}, lectureOk: false, empreinte: false, choisis: new Set() };
    SITS.forEach(s => { st.etats[s.id] = { attribs: {}, entoures: {}, choix: null, gs: groupes(MOLS[s.mol].bandes), teinte: 0 }; });
    const E = () => st.etats[st.sit.id];

    const C = AP.cadre(zone, {
      badge: 'MODULE 1 · ATELIER', titre: 'Exploiter un spectre IR',
      bande: `<div class="ap-seg ap-sits" role="group" aria-label="Spectre">${SITS.map(s => `<button type="button" data-sit="${s.id}" aria-pressed="false"><span class="ap-long">${s.nom}</span><span class="ap-court">${s.court}</span></button>`).join('')}</div>`,
      bas: `<div class="ap-ir-bas">
          <div class="ap-pm"><button type="button" class="btn-secondary" data-a="prec" aria-label="Bande précédente (vers 4 000 cm−1)">◀</button><button type="button" class="btn-secondary" data-a="suiv" aria-label="Bande suivante (vers 400 cm−1)">▶</button></div>
          <div class="ap-ir-lect" data-a="lect" aria-live="polite"></div>
          <div class="ap-seg" role="group" aria-label="Nombre d'onde"><button type="button" data-mode="affiche" aria-pressed="true">σ affiché</button><button type="button" data-mode="lire" aria-pressed="false">σ à lire</button></div>
          <label class="ap-cocher" data-a="sup" hidden><input type="checkbox" data-a="supc"> Superposer l'autre phase</label>
        </div>`,
      onglets: [{ id: 'defis', nom: 'Défis', sections: ['defis'] }, { id: 'table', nom: 'Table IR', sections: ['table'] }, { id: 'mol', nom: 'Molécule', sections: ['mol'] }, { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }],
      sections: [
        { id: 'defis', html: '<div data-a="defis"></div>' },
        { id: 'table', html: `<p class="ap-petit">Touche une bande sur le spectre, puis la ligne de la table qui lui correspond.</p>${tableIRHTML({ boutons: true, compact: true })}` },
        { id: 'mol', html: '<div data-a="mol"></div>' },
        { id: 'bilan', html: `<div class="ap-bilan">
            <div class="cle"><p><b>Lire un spectre IR.</b> Transmittance en fonction du nombre d'onde, axe <b>décroissant</b> de 4 000 à 400 cm<sup>−1</sup>. Pour chaque bande : position, largeur, intensité, comparées à la table IR.</p></div>
            <div class="cle"><p><b>C=O</b> : bande fine et forte vers 1 700 – 1 750 cm<sup>−1</sup> (ester le plus haut, acide le plus bas). <b>C–H</b> : bandes multiples vers 2 900 – 3 100 cm<sup>−1</sup>, et vers 2 700 – 2 800 pour un aldéhyde.</p></div>
            <div class="cle"><p><b>O–H</b> : fine vers 3 600 (gaz, libre), large et forte vers 3 300 (liquide, liaisons hydrogène), très large de 2 500 à 3 200 pour un acide carboxylique.</p></div>
            <div class="cle"><p><b>N–H</b> : large et forte de 3 100 à 3 300 (liquide ou solide). Avec une C=O vers 1 670 : amide ; sans C=O : amine. <b>C=C</b> : fine et moyenne vers 1 620 – 1 690.</p></div>
            <div class="cle"><p>Sous 1 500 cm<sup>−1</sup> : <b>empreinte</b>, on ne l'exploite pas.</p></div></div>` },
      ],
    });
    const fig = C.fig;

    /* ---------- dessin du spectre ---------- */
    let geo = null;
    function dessiner() {
      // projection (assets/projection.js) : repère réduit de k, textes et traits agrandis de k
      const k = window.PROJ ? PROJ.k() : 1;
      const W = Math.round(fig.clientWidth / k), H = Math.round(fig.clientHeight / k);
      if (!W || !H) return;
      const m = MOLS[st.sit.mol], e = E();
      const courbes = [];
      if (st.superposer && st.sit.autre) courbes.push({ bandes: MOLS[st.sit.autre].bandes, coul: '#8d8f94', tirets: true, ep: 1.4 });
      courbes.push({ bandes: m.bandes });
      const zones = [], etiq = [];
      Object.keys(e.attribs).forEach(k => {
        const g = e.gs[+k], t = e.attribs[k];
        zones.push({ de: g.smin - g.w * 1.3 - 8, a: g.smax + g.w * 1.3 + 8, coul: TEINTES[t.teinte] });
        etiq.push({ s: g.s, t: ligneIR(g.row).court, coul: TEINTES[t.teinte], c: courbes.length - 1 });
      });
      const o = { H, zones, etiq, titre: `Spectre IR : ${st.sit.nom}`, repere: st.sel != null ? e.gs[st.sel].s : null };
      fig.innerHTML = svgIR(W, courbes, o);
      const svg = fig.querySelector('svg');
      svg.style.width = '100%'; svg.style.height = '100%';
      geo = geomIR(W, H, o);
      svg.addEventListener('click', toucher);
    }
    if (window.ResizeObserver) new ResizeObserver(dessiner).observe(fig); else addEventListener('resize', dessiner);

    // toucher le spectre : la bande la plus « présente » à cet endroit
    function toucher(ev) {
      const r = fig.querySelector('svg').getBoundingClientRect();
      const s = geo.s((ev.clientX - r.left) * geo.W / r.width);
      const m = MOLS[st.sit.mol], gs = E().gs;
      let best = null, bv = .12;
      gs.forEach((g, k) => g.bandes.forEach(i => {
        const b = m.bandes[i], w = Math.max(b.w, 30), u = (s - b.s) / w, v = b.a * Math.exp(-.6931 * u * u);
        if (v > bv) { bv = v; best = k; }
      }));
      if (best == null) { C.message('Touche le bas d\'une bande d\'absorption (là où la transmittance descend).'); return; }
      choisirBande(best);
    }
    function choisirBande(k) {
      st.sel = k; st.choisis.clear();
      C.message('');
      dessiner(); lecture(); majTable(); majMol();
    }
    zone.querySelector('[data-a="prec"]').onclick = () => { const n = E().gs.length; choisirBande(st.sel == null ? 0 : (st.sel - 1 + n) % n); };
    zone.querySelector('[data-a="suiv"]').onclick = () => { const n = E().gs.length; choisirBande(st.sel == null ? 0 : (st.sel + 1) % n); };

    /* ---------- lecture de la bande choisie ---------- */
    function lecture() {
      const L = zone.querySelector('[data-a="lect"]');
      if (st.sel == null) { L.innerHTML = '<span class="ap-petit">Touche une bande du spectre (ou ◀ ▶).</span>'; return; }
      const g = E().gs[st.sel], d = decrire(g.princ);
      const larg = g.row === 'oh-acide' ? 'très large' : g.multiple ? 'bandes multiples' : d.largeur;
      const pos = g.multiple ? `vers ${fmt(Math.round(g.smin / 10) * 10)} – ${fmt(Math.round(g.smax / 10) * 10)}` : `vers ${fmt(Math.round(g.s / 10) * 10)}`;
      if (st.mode === 'affiche') { L.innerHTML = `<b>Bande ${pos} ${CM1}</b> · ${larg} · ${d.intensite}`; return; }
      L.innerHTML = `<span>${g.multiple ? 'Bandes multiples' : 'Bande ' + larg}, ${d.intensite} :</span><span class="ap-nw">σ ≈ <span class="ph-champ-box petit"><input type="text" class="ph-champ" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="Nombre d'onde lu, en cm−1"></span><span>${CM1}</span></span><button type="button" class="btn-small" data-a="lv">Vérifier</button>`;
      const inp = L.querySelector('input'), ok = () => {
        const x = lire(inp.value);
        if (isNaN(x)) { C.message('Écris un nombre (le nombre d\'onde lu sur l\'axe, en cm<sup>−1</sup>).'); return; }
        if (Math.abs(x - g.s) <= 60) { st.lectureOk = true; C.message(`Juste : σ ≈ ${fmt(Math.round(g.s / 10) * 10)} ${CM1}. Bien lu sur un axe décroissant.`, 'ok'); verifier(); }
        else C.message(`<b>Ce n'est pas ça.</b> ${diagLecture(x, g.s)}`, 'refus');
      };
      L.querySelector('[data-a="lv"]').onclick = ok;
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
    }

    /* ---------- table IR : attribuer la bande choisie ---------- */
    function majTable() {
      const e = E(), pris = {};
      Object.keys(e.attribs).forEach(k => { pris[e.gs[+k].row] = TEINTES[e.attribs[k].teinte]; });
      zone.querySelectorAll('[data-row]').forEach(tr => {
        const c = pris[tr.dataset.row];
        tr.classList.toggle('ap-attribuee', !!c);
        tr.style.boxShadow = c ? `inset 5px 0 0 ${c}` : '';
        tr.style.color = c || '';
      });
    }
    function diagAttrib(g, row) {
      const r = ligneIR(row), s = g.s;
      if (g.row === 'empreinte') return `Cette bande est vers ${fmt(Math.round(s / 10) * 10)} ${CM1}, sous 1 500 ${CM1} : c'est l'<b>empreinte</b> de la molécule. On ne l'attribue pas à une liaison (dernière ligne de la table).`;
      if (row === 'empreinte') return `Cette bande est vers ${fmt(Math.round(s / 10) * 10)} ${CM1}, au-dessus de 1 500 ${CM1} : ce n'est pas l'empreinte, elle s'exploite.`;
      if (g.row === 'oh-acide' && row === 'oh-cond') return 'Cette bande O–H descend jusqu\'à 2 500 cm<sup>−1</sup> et se superpose aux C–H : c\'est l\'O–H du groupe <b>carboxyle</b> (acide), pas celui d\'un alcool (3 200 – 3 400).';
      if (g.row === 'oh-cond' && row === 'oh-acide') return 'Cette bande O–H est large vers 3 300 cm<sup>−1</sup> mais ne descend pas jusqu\'à 2 500 : c\'est l\'O–H d\'un groupe hydroxyle (alcool) en phase condensée.';
      if (g.row === 'ch' && /^oh/.test(row)) return 'Vers 2 900 – 3 000 cm<sup>−1</sup>, des bandes fines et multiples : ce sont des <b>C–H</b>. Les O–H d\'un alcool sont au-dessus de 3 200 cm<sup>−1</sup>.';
      if (g.row === 'ch-ald' && row === 'ch') return 'Ces bandes sont <b>sous 2 900 cm<sup>−1</sup></b>, vers 2 720 et 2 820 : ce sont les C–H d\'un <b>aldéhyde</b> (ligne « C–H d\'un aldéhyde »).';
      if (g.row === 'ch' && row === 'ch-ald') return 'Ces bandes sont vers 2 900 – 3 000 cm<sup>−1</sup> : des C–H ordinaires. Les C–H d\'un aldéhyde sont plus bas, vers 2 700 – 2 850.';
      if (g.row === 'oh-cond' && row === 'oh-gaz') return 'La bande est <b>large et forte</b> vers 3 300 cm<sup>−1</sup> : O–H lié par des liaisons hydrogène, en phase condensée.';
      if (g.row === 'oh-gaz' && row === 'oh-cond') return 'La bande est <b>fine</b> vers 3 640 cm<sup>−1</sup> : O–H libre, sans liaison hydrogène (phase gazeuse).';
      if (g.row === 'nh-cond') return `Deux bandes larges et fortes côte à côte, vers 3 150 et 3 290 ${CM1} : ce sont les N–H d'un groupe NH<sub>2</sub> en phase condensée${/^oh/.test(row) ? ' (une O–H d\'alcool donne une seule bande, vers 3 300)' : ''}.`;
      if (g.row === 'nh-def') return `Vers 1 620 ${CM1}, avec des bandes N–H de 3 100 à 3 300 ${CM1} : c'est la deuxième bande de N–H (intervalle ${intervalle(ligneIR('nh-def'))}).`;
      if (g.row === 'co-amide') return `Vers 1 670 ${CM1}, fine et <b>forte</b> : c'est une C=O, plus bas que celle d'un acide, d'une cétone ou d'un ester. Cherche la ligne C=O dont l'intervalle contient 1 670.`;
      if (g.row === 'cc') return `Vers 1 645 ${CM1}, fine et seulement <b>moyenne</b> : une C=O serait forte et au-dessus de 1 650 ${CM1}, et il n'y a pas de bande N–H vers 3 200.`;
      if (/^co/.test(g.row) && /^co/.test(row)) return `La position convient presque : regarde l'intervalle exact (${intervalle(r)} ${CM1}) et les autres bandes (une O–H très large signale un acide, une C=O au-dessus de 1 735 un ester).`;
      if (s < r.de - 30 || s > r.a + 30) return `La bande est vers ${fmt(Math.round(s / 10) * 10)} ${CM1} : en dehors de l'intervalle ${intervalle(r)} ${CM1} de cette ligne. Attention, l'axe est gradué de droite à gauche.`;
      return 'Compare aussi la largeur et l\'intensité de la bande avec celles de la ligne.';
    }
    zone.querySelectorAll('[data-row]').forEach(tr => {
      const go = () => {
        bulleLigne(tr, ligneIR(tr.dataset.row));
        if (st.sel == null) { C.message('Touche d\'abord une bande sur le spectre, puis la ligne de la table.'); return; }
        const e = E(), g = e.gs[st.sel], row = tr.dataset.row;
        if (e.attribs[st.sel]) { C.message('Cette bande est déjà attribuée : choisis-en une autre.'); return; }
        if (row !== g.row) { C.message(`<b>Ce n'est pas ça.</b> ${diagAttrib(g, row)}`, 'refus'); return; }
        e.attribs[st.sel] = { teinte: e.teinte++ % TEINTES.length };
        if (row === 'empreinte') st.empreinte = true;
        const r = ligneIR(row);
        const inconnue = st.sit.candidates && e.choix !== st.sit.mol;
        C.message(`<b>Juste :</b> ${r.liaison} (${intervalle(r)} ${CM1}${r.largeur ? ', ' + r.largeur : ''}${r.intensite ? ', ' + r.intensite : ''}).${g.lien && !inconnue ? ' Entoure maintenant cette liaison dans la molécule (onglet Molécule).' : row === 'empreinte' ? ' On ne l\'exploite pas.' : ''}`, 'ok');
        dessiner(); majTable(); majMol(); verifier();
      };
      tr.onclick = go;
      tr.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } };
    });

    /* ---------- molécule : entourer la liaison, ou choisir parmi les candidates ---------- */
    const zMol = zone.querySelector('[data-a="mol"]');
    let dessin = null;
    // liaison à entourer : celle de la dernière bande attribuée, pas encore entourée
    function aEntourer() {
      const e = E(), m = MOLS[st.sit.mol];
      if (st.sit.candidates && e.choix !== st.sit.mol) return null;
      const ks = Object.keys(e.attribs).map(Number).filter(k => e.gs[k].lien && m.liens[e.gs[k].lien] && !e.entoures[e.gs[k].lien]);
      if (st.sel != null && ks.includes(st.sel)) return e.gs[st.sel].lien;
      return ks.length ? e.gs[ks[ks.length - 1]].lien : null;
    }
    // inconnue : une bande qui renseigne sur les groupes caractéristiques est-elle attribuée ?
    const utile = () => { const e = E(); return Object.keys(e.attribs).some(k => !['ch', 'empreinte'].includes(e.gs[+k].row)); };
    function majMol() {
      const e = E(), m = MOLS[st.sit.mol];
      if (st.sit.candidates && e.choix !== st.sit.mol) {
        zMol.innerHTML = `<p class="ap-petit">${st.sit.id === 'ald' ? 'Aldéhyde ou cétone ? Regarde les C–H vers 2 700 – 2 850 cm<sup>−1</sup>, puis touche la bonne molécule.' : st.sit.id === 'azote' ? 'Amine, amide ou alcène ? Cherche les bandes N–H, C=O et C=C, puis touche la bonne molécule.' : 'Compare les bandes O–H et C=O aux trois candidates, puis touche la bonne molécule.'}</p>
          <div class="ap-cands">${st.sit.candidates.map(k => `<button type="button" class="ap-cand" data-cand="${k}">${O.dessinHTML(O.lire(MOLS[k].smiles), { ecriture: 'semi', sansAide: true, label: NOMS[k] })}<span>${NOMS[k]}</span></button>`).join('')}</div>`;
        zMol.querySelectorAll('[data-cand]').forEach(b => {
          b.onclick = () => {
            if (!utile()) { C.message('Pas au hasard : attribue d\'abord une bande utile du spectre (O–H, C=O… pas les C–H ni l\'empreinte) dans la table IR, puis choisis la molécule.', 'refus'); return; }
            const k = b.dataset.cand;
            if (k === st.sit.mol) {
              e.choix = k;
              C.message(`<b>Juste :</b> c'est ${ARTICLE[k]}${NOMS[k]}. ${k === 'propanal' ? 'Les C–H vers 2 720 et 2 820 cm<sup>−1</sup> signalent l\'aldéhyde.' : k === 'propanone-l' ? 'C=O vers 1 715 cm<sup>−1</sup> sans C–H d\'aldéhyde : une cétone.' : k === 'acide' ? '<br>• O–H très large de 2 500 à 3 200 cm<sup>−1</sup>, qui recouvre les C–H : c\'est l\'O–H d\'un groupe carboxyle (celui d\'un alcool serait plus haut, vers 3 200 – 3 400).<br>• C=O vers 1 710 cm<sup>−1</sup>.<br>C\'est un acide carboxylique.' : k === 'ester' ? 'C=O vers 1 745 cm<sup>−1</sup> et aucune O–H : un ester.' : k === 'amine' ? 'Bandes N–H (deux larges de 3 100 à 3 300 cm<sup>−1</sup>, une vers 1 620) et aucune C=O : une amine.' : k === 'amide' ? 'Bandes N–H de 3 100 à 3 300 cm<sup>−1</sup> et C=O vers 1 670 cm<sup>−1</sup> : un amide.' : k === 'alcene' ? 'C=C vers 1 645 cm<sup>−1</sup> (bande moyenne), sans N–H ni C=O : un alcène.' : '<br>• Il y a une liaison O–H : bande large et forte vers 3 400 cm<sup>−1</sup>.<br>• Ce n\'est pas l\'O–H d\'un groupe carboxyle : il donnerait une bande à une valeur plus faible, de 2 500 à 3 200 cm<sup>−1</sup>, qui recouvrirait les C–H. Ici, les C–H vers 2 900 cm<sup>−1</sup> restent bien visibles : c\'est l\'O–H d\'un alcool.<br>• C=O vers 1 720 cm<sup>−1</sup> : groupe carbonyle, cétone.'}`, 'ok');
              majMol(); verifier();
            } else {
              b.disabled = true;
              C.message(`<b>Ce n'est pas ça.</b> ${(DIAG_CHOIX[st.sit.mol] || {})[k] || 'Compare les bandes du spectre à la table.'}`, 'refus');
            }
          };
        });
        dessin = null;
        return;
      }
      const lien = aEntourer();
      const faits = Object.keys(e.entoures);
      zMol.innerHTML = `<p class="ap-petit"><b>${m.nom}</b>${m.phase ? ` (${m.phase})` : ''}</p><div data-a="dm"></div><p class="ap-petit" data-a="consigne">${lien ? `Entoure la liaison <b>${NOM_LIEN[lien]}</b>. ${AIDE_LIEN[lien]}` : faits.length ? 'Liaisons entourées : ' + faits.map(k => NOM_LIEN[k]).join(', ') + '. Attribue une autre bande pour continuer.' : 'Attribue d\'abord une bande dans la table IR : la liaison correspondante s\'entoure ici.'}</p>`;
      dessin = O.dessinActif(zMol.querySelector('[data-a="dm"]'), O.lire(m.smiles), { ecriture: 'semi' });
      rendreMol();
      dessin.surToucher = c => {
        if (c.type !== 'atome') return;
        const l = aEntourer();
        if (!l) { C.message('Attribue d\'abord une bande dans la table IR, puis entoure sa liaison.'); return; }
        if (st.choisis.has(c.i)) st.choisis.delete(c.i); else st.choisis.add(c.i);
        const opts = m.liens[l], taille = Math.max(...opts.map(x => x.length));
        const ok = opts.find(x => x.length === st.choisis.size && x.every(i => st.choisis.has(i)));
        if (ok) {
          e.entoures[l] = ok.slice();
          st.choisis.clear();
          C.message(`<b>Juste :</b> la liaison ${NOM_LIEN[l]} est entourée.`, 'ok');
          majMol(); verifier(); return;
        }
        if (st.choisis.size >= taille) {
          st.choisis.clear();
          C.message(`<b>Ce n'est pas ça.</b> ${AIDE_LIEN[l]}`, 'refus');
        }
        rendreMol();
      };
    }
    function rendreMol() {
      if (!dessin) return;
      const e = E();
      dessin.rendre({ choisis: st.choisis, entourer: Object.keys(e.entoures).map(k => ({ atomes: e.entoures[k], avecH: [] })) });
    }

    /* ---------- situations, options ---------- */
    function choisirSit(id) {
      st.sit = SITS.find(s => s.id === id); st.sel = null; st.choisis.clear();
      zone.querySelectorAll('[data-sit]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sit === id)));
      zone.querySelector('[data-a="sup"]').hidden = !st.sit.autre;
      C.message('');
      dessiner(); lecture(); majTable(); majMol();
    }
    zone.querySelectorAll('[data-sit]').forEach(b => { b.onclick = () => choisirSit(b.dataset.sit); });
    zone.querySelectorAll('[data-mode]').forEach(b => {
      b.onclick = () => { st.mode = b.dataset.mode; zone.querySelectorAll('[data-mode]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); lecture(); };
    });
    zone.querySelector('[data-a="supc"]').onchange = ev => { st.superposer = ev.target.checked; dessiner(); };

    /* ---------- défis ---------- */
    const attrib = (sit, row) => { const e = st.etats[sit]; return Object.keys(e.attribs).some(k => e.gs[+k].row === row); };
    const D = AP.defis(zone.querySelector('[data-a="defis"]'), [
      { t: '<b>Propanone :</b> touche la bande de la liaison C=O, attribue-la dans la table IR, puis entoure C=O dans la molécule.', ok: () => attrib('propanone', 'co-carbonyle') && !!st.etats.propanone.entoures.CO, preparer: () => { choisirSit('propanone'); C.onglet('table'); } },
      { t: '<b>O–H libre ou lié :</b> attribue la bande O–H du butan-1-ol gazeux, puis celle du butan-1-ol liquide. Pourquoi sont-elles si différentes ?', ok: () => attrib('butanol-g', 'oh-gaz') && attrib('butanol-l', 'oh-cond'), preparer: () => { choisirSit('butanol-g'); zone.querySelector('[data-a="supc"]').checked = true; st.superposer = true; dessiner(); } },
      { t: '<b>Acide carboxylique :</b> attribue la très large bande O–H et la bande C=O de l\'acide propanoïque.', ok: () => attrib('acide', 'oh-acide') && attrib('acide', 'co-acide'), preparer: () => choisirSit('acide') },
      { t: '<b>Aldéhyde ou cétone ?</b> Dans le spectre de l\'inconnue A, cherche les C–H vers 2 700 – 2 850 cm<sup>−1</sup> (ligne « C–H d\'un aldéhyde » de la table IR, touche-la pour lire sa remarque), attribue une bande utile, puis choisis la molécule (onglet Molécule).', ok: () => st.etats.ald.choix != null, preparer: () => { choisirSit('ald'); } },
      { t: '<b>Inconnue B :</b> attribue une bande utile, puis choisis la bonne molécule parmi les trois candidates, d\'après les bandes O–H et C=O.', ok: () => st.etats.myst.choix != null, preparer: () => { choisirSit('myst'); } },
      { t: '<b>Inconnue C :</b> amine, amide ou alcène ? Attribue une bande utile (N–H, C=O ou C=C), puis choisis la molécule.', ok: () => st.etats.azote.choix != null, preparer: () => { choisirSit('azote'); } },
      { t: '<b>Empreinte :</b> touche une bande sous 1 500 cm<sup>−1</sup> et attribue-la. Peut-on s\'en servir ?', ok: () => st.empreinte, preparer: () => { C.onglet('table'); } },
      { t: '<b>Lire l\'axe :</b> choisis « σ à lire », touche une bande et lis son nombre d\'onde sur l\'axe (à 60 cm<sup>−1</sup> près).', ok: () => st.lectureOk, preparer: () => { zone.querySelector('[data-mode="lire"]').click(); } },
    ], { bilan: '<b>Tous les défis sont réussis.</b> Relis le Bilan : il résume ce qu\'il faut retenir.' });
    function verifier() { D.verifier(st); }

    choisirSit('propanone');
    AP.atelierEtat = st;          // état (utile pour vérifier l'application)
  }

  Object.assign(AP, { atelierIR });
})();
