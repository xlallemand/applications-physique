/* ============================================================
   Maquettes « flèches courbes » (Cinétique chimique, étape 1) : page commune
   Espace de noms MQ (maquettes seulement). À charger après meca.js.

   MQ.page(zone, cfg)      page d'une maquette :
                           - écran unique (atelier) : dessin à gauche, panneau à onglets à droite
                             (Flèches, Options, Exemples) ; téléphone : dessin en haut, onglets dessous ;
                           - adresse #cours : « vue cours », deux exemplaires l'un sous l'autre (Afficher tout le cours)
                           cfg = { titre, monter(o) } ; monter(o) avec o = { fig, ctrl, acte, hauteur, cours }
                           renvoie l'instance { outil, charger(acte) }
   MQ.resultat(res, titreOk)       HTML du résultat d'une validation (diagnostics ciblés)
   MQ.listeSites(A)        départs et arrivées possibles (noms lisibles, C de gauche / de droite…)
   MQ.tap(el, rappel)      appui court (souris ou doigt) sur le dessin → rappel(pt)
   MQ.valider(inst, zone)  valide les flèches (et les sites d / a s'ils sont posés ou demandés), écrit le résultat
   MQ.reponse(inst, zone)  dessine les flèches attendues (et les sites si demandés)
   ============================================================ */
(function () {
  'use strict';
  const NB = MECA.NB;

  function bandeau(titre) {
    const b = document.createElement('header');
    b.className = 'app-topbar';
    b.innerHTML = `<a class="btn-secondary mca-retour" href="index.html">← <span class="mca-retour-long">Maquettes</span></a>
      <div class="app-topbar-title"><span class="app-name">${titre}</span></div>`;
    document.body.prepend(b);
    if (window.PLEIN) window.PLEIN.bouton();
  }

  /* écran unique : figure à gauche, panneau à onglets à droite (repris des maquettes de diffraction) */
  function cadre(zone, cfg) {
    zone.innerHTML = `<div class="mca-sim">
        <div class="er-card mca-scene">
          <div class="mca-bande" data-a="bande" aria-live="polite"></div>
          <div class="mca-figz" data-a="fig"></div>
        </div>
        <aside class="er-card mca-panneau" aria-label="Outils, options et exemples">
          <div class="mca-onglets" role="tablist">${cfg.onglets.map(o => `<button type="button" role="tab" data-o="${o.id}" aria-selected="false">${o.nom}</button>`).join('')}</div>
          <div class="mca-blocs">${cfg.onglets.map(o => `<section class="mca-bloc" data-s="${o.id}"></section>`).join('')}</div>
        </aside>
      </div>`;
    const $ = a => zone.querySelector(`[data-a="${a}"]`);
    function onglet(id) {
      zone.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-selected', b.dataset.o === id ? 'true' : 'false'));
      zone.querySelectorAll('[data-s]').forEach(s => s.classList.toggle('actif', s.dataset.s === id));
    }
    zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => onglet(b.dataset.o); });
    onglet(cfg.onglets[0].id);
    return { $, fig: $('fig'), bande: $('bande'), section: id => zone.querySelector(`[data-s="${id}"]`), onglet };
  }

  /* options du dessin (communes aux trois maquettes) */
  function options(sec, inst) {
    const out = inst.outil;
    sec.innerHTML = `<p class="mca-lab">Dessin</p>
      <label class="mca-case"><input type="checkbox" data-op="delta" checked> δ+ et δ− écrits sur les réactifs</label>
      <div class="mca-ligne"><span class="mca-p">Doublets non liants${NB}:</span>
        <div class="mca-seg" role="group" aria-label="Doublets non liants"><button type="button" data-db="tous" aria-pressed="true">tous</button><button type="button" data-db="utiles" aria-pressed="false">seulement ceux qui servent</button></div></div>
      <label class="mca-case"><input type="checkbox" data-op="fragments"> Entourer les fragments qui se retrouvent dans les produits</label>
      <label class="mca-case"><input type="checkbox" data-op="couleurNouvelles" checked> Après validation, colorer la nouvelle liaison (ou le nouveau doublet) de la couleur de sa flèche</label>
      <p class="mca-lab">Validation</p>
      <label class="mca-case"><input type="checkbox" data-op="sitesDemandes"> Sites «${NB}d${NB}» et «${NB}a${NB}» demandés (sinon vérifiés seulement s'ils sont posés)</label>
      <p class="mca-p mca-discret">Ces réglages sont ceux des questions posées au professeur (page des maquettes).</p>`;
    sec.querySelectorAll('[data-op]').forEach(c => {
      c.onchange = () => {
        if (c.dataset.op === 'sitesDemandes') inst.sitesDemandes = c.checked;
        else out.opt[c.dataset.op] = c.checked;
        out.rendre();
      };
    });
    sec.querySelectorAll('[data-db]').forEach(b => {
      b.onclick = () => {
        sec.querySelectorAll('[data-db]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        out.opt.doublets = b.dataset.db;
        out.rendre();
      };
    });
  }

  function exemples(sec, rappel) {
    sec.innerHTML = `<p class="mca-lab">Exemples du cours (pages 9 et 10)</p>
      <div class="mca-exemples">${MECA.ACTES.map((a, i) => `<button type="button" class="mca-ex" data-ex="${i}" aria-pressed="${i ? 'false' : 'true'}"><b>${a.nom}</b><span>${a.titre}</span></button>`).join('')}</div>
      <p class="mca-p mca-discret">Vue «${NB}cours${NB}» (deux exemplaires dans une page, comme avec «${NB}Afficher tout le cours${NB}»)${NB}: <a href="#cours" data-cours>ouvrir</a>.</p>`;
    sec.querySelectorAll('[data-ex]').forEach(b => {
      b.onclick = () => {
        sec.querySelectorAll('[data-ex]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        rappel(MECA.ACTES[Number(b.dataset.ex)]);
      };
    });
    sec.querySelector('[data-cours]').onclick = ev => { ev.preventDefault(); location.hash = 'cours'; location.reload(); };
  }

  function page(zone, cfg) {
    bandeau(cfg.titre);
    if (location.hash === '#cours') { pageCours(zone, cfg); return; }
    const C = cadre(zone, { onglets: [{ id: 'fl', nom: 'Flèches' }, { id: 'op', nom: 'Options' }, { id: 'ex', nom: 'Exemples' }] });
    const bande = acte => { C.bande.innerHTML = `<b>${acte.nom}</b>${NB}: ${acte.titre}`; };
    const inst = cfg.monter({ fig: C.fig, ctrl: C.section('fl'), acte: MECA.ACTES[0], hauteur: 'fixe', allerA: id => C.onglet(id) });
    bande(MECA.ACTES[0]);
    window.MQ.instance = inst;   // pour les essais automatiques
    options(C.section('op'), inst);
    exemples(C.section('ex'), acte => { inst.charger(acte); bande(acte); C.onglet('fl'); });
  }

  // vue « cours » : deux exemplaires indépendants dans une page qui défile
  function pageCours(zone, cfg) {
    zone.classList.remove('mca-page');
    zone.classList.add('mca-cours');
    zone.innerHTML = `<div class="er-card"><span class="er-badge">VUE COURS · DEUX EXEMPLAIRES</span>
        <h2 class="er-titre">Plusieurs outils dans une même page</h2>
        <p class="er-contexte">Comme avec «${NB}Afficher tout le cours${NB}»${NB}: chaque «${NB}À toi${NB}» a son propre outil, indépendant des autres. <a href="${location.pathname.split('/').pop()}" data-ecran>Revenir à l'écran unique</a>.</p></div>
      <div class="er-card"><h3 class="maq-h">Exemple 1</h3><div class="mca-fig-cours" data-f="0"></div><div class="mca-ctrl-cours" data-c="0"></div></div>
      <div class="er-card"><h3 class="maq-h">Exemple 2 bis</h3><div class="mca-fig-cours" data-f="1"></div><div class="mca-ctrl-cours" data-c="1"></div></div>`;
    zone.querySelector('[data-ecran]').onclick = ev => { ev.preventDefault(); location.hash = ''; location.reload(); };
    [MECA.ACTES[0], MECA.ACTES[2]].forEach((a, i) => {
      cfg.monter({ fig: zone.querySelector(`[data-f="${i}"]`), ctrl: zone.querySelector(`[data-c="${i}"]`), acte: a, hauteur: 'auto', cours: true });
    });
  }

  // résultat d'une validation
  function resultat(res, ok, n) {
    if (ok) return `<div class="callout-success mca-res"><b>${n ? 'C\'est juste.' : 'Juste${NB}!'.replace('${NB}', NB)}</b> ${res}</div>`;
    const lst = res.slice(0, 3).map(d => `<li>${d.html}</li>`).join('');
    return `<div class="callout-danger mca-res"><b>Ce n'est pas ça.</b><ul>${lst}</ul></div>`;
  }

  // départs et arrivées possibles, avec des noms qui distinguent les atomes de même symbole
  function listeSites(A) {
    const at = A.r.at, ids = A.r.ids, nom = {};
    const groupe = id => MECA.charge(A, 'r', null, id) === 0 && !(at[id].d || []).length && (at[id].el === 'R' || (!at[id].el && MECA.VE[at[id].t] === undefined));
    ids.forEach(id => {
      const memes = ids.filter(j => at[j].t === at[id].t && !groupe(j)).sort((a, b) => at[a].x - at[b].x || at[b].y - at[a].y);
      let n = MECA.nomAt(A, id).replace(/<\/?b>/g, '');
      if (memes.length > 1) {
        const k = memes.indexOf(id);
        const xs = memes.map(j => at[j].x), ys = memes.map(j => at[j].y);
        const ecX = Math.max(...xs) - Math.min(...xs), ecY = Math.max(...ys) - Math.min(...ys);
        if (memes.length === 2) n += ecX >= ecY ? (k === 0 ? ' de gauche' : ' de droite') : (at[id].y > Math.min(...ys) ? ' du haut' : ' du bas');
        else n += ' n°' + (k + 1);
      }
      nom[id] = n;
    });
    const departs = [], arrivees = [];
    ids.forEach(id => { if ((at[id].d || []).length) departs.push({ cle: 'dl:' + id, t: 'doublet non liant de ' + nom[id] }); });
    A.r.c.liaisons.forEach(([a, b, o]) => {
      if (groupe(a) && groupe(b)) return;
      if (groupe(a) || groupe(b)) return;
      departs.push({ cle: 'li:' + MECA.cle(a, b), t: (o === 2 ? 'double liaison ' : 'liaison ') + nom[a] + (o === 2 ? '=' : '–') + nom[b] });
    });
    ids.forEach(id => { if (MECA.charge(A, 'r', null, id)) departs.push({ cle: 'q:' + id, t: 'charge de ' + nom[id] }); });
    ids.forEach(id => { if (!groupe(id)) arrivees.push({ id, t: nom[id] }); });
    return { departs, arrivees, nom };
  }

  // appui court sur le dessin (sans glisser) → rappel(pt, ev)
  function tap(el, rappel) {
    let d = null;
    el.addEventListener('pointerdown', ev => { d = { x: ev.clientX, y: ev.clientY }; });
    el.addEventListener('pointerup', ev => {
      if (!d) return;
      const bouge = Math.hypot(ev.clientX - d.x, ev.clientY - d.y);
      d = null;
      if (bouge < 12) { const r = el.getBoundingClientRect(); rappel({ x: ev.clientX - r.left, y: ev.clientY - r.top }, ev); }
    });
    el.addEventListener('pointercancel', () => { d = null; });
  }

  // validation commune aux maquettes A et B ; inst = { outil, erreurs, sitesDemandes }
  function valider(inst, zone) {
    const out = inst.outil, A = out.A;
    if (!out.fleches.length && !out.sites.length) { zone.innerHTML = `<div class="callout mca-res">Dessine d'abord les flèches courbes.</div>`; return null; }
    const res = MECA.evaluer(A, out.fleches);
    out.resultat = res;
    let diags = res.diags.slice(), okSites = true, sitesVus = false;
    if (out.sites.length || inst.sitesDemandes) {
      const rs = MECA.evaluerSites(A, out.sites);
      out.sitesStatut = rs.statut; okSites = rs.ok; diags = diags.concat(rs.diags); sitesVus = true;
    } else out.sitesStatut = null;
    const ok = res.ok && okSites;
    out.marques = ok ? [] : (diags[0] ? diags[0].marques : []);
    if (ok) out.opt.montrerNouvelles = true;
    const n = A.acte.fleches.length;
    zone.innerHTML = ok ? resultat(`${n > 1 ? `Les ${n}${NB}flèches décrivent` : 'La flèche décrit'} le mouvement des doublets${sitesVus ? ', et les sites donneurs et accepteurs sont justes' : ''}.`, true, inst.erreurs)
      : resultat(diags, false);
    if (!ok) inst.erreurs++;
    out.rendre();
    zone.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return ok;
  }
  function reponse(inst, zone) {
    const out = inst.outil, A = out.A;
    out.fleches = A.acte.fleches.map((e, i) => ({ de: e.de, vers: e.vers, c: i }));
    if (inst.sitesDemandes || out.sites.length) {
      const vus = new Set();
      out.sites = [];
      A.acte.fleches.forEach(e => { if (!vus.has(e.de)) { vus.add(e.de); out.sites.push({ k: 'd', cle: e.de }); } });
      A.acte.fleches.forEach(e => { if (!MECA.estRupture(e) && !vus.has('at:' + e.vers)) { vus.add('at:' + e.vers); out.sites.push({ k: 'a', cle: 'at:' + e.vers }); } });
    }
    out.resultat = MECA.evaluer(A, out.fleches); out.sitesStatut = null; out.marques = []; out.sel = null; out.choisie = null;
    out.opt.montrerNouvelles = true;
    zone.innerHTML = `<div class="callout mca-res"><b>Réponse.</b> ${A.acte.fleches.map(e => MECA.estRupture(e)
      ? `${MECA.nomSite(A, e.de).replace(/^l/, 'L')} se rompt${NB}: son doublet va sur ${MECA.nomAt(A, e.vers)}.`
      : `${MECA.nomSite(A, e.de).replace(/^l/, 'L')} va vers ${MECA.nomAt(A, e.vers)} et forme une liaison.`).join('<br>')}</div>`;
    out.rendre();
  }

  window.MQ = { page, resultat, listeSites, tap, bandeau, valider, reponse };
})();
