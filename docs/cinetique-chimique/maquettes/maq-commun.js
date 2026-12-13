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
   MQ.valider(inst, zone)  valide les flèches, et selon la consigne les charges des produits, les δ et les sites d / a
   MQ.reponse(inst, zone)  dessine les flèches attendues (et charges, δ, sites selon la consigne)
   MQ.classification(mode, A)  fenêtre volante : classification périodique (mode 've' : électrons de valence,
                           'en' : électronégativités), éléments de l'acte en évidence ; se déplace en la glissant

   Consigne d'un exemplaire (inst.reglages) : { charges: 'donnees' | 'placer', deltas: 'donnes' | 'placer',
   sites: false | true } (décisions du professeur : charges et δ donnés au début du cours, puis à placer ;
   sites « d » et « a » seulement quand la consigne les demande).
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

  /* consigne de l'exercice (onglet Options) ; cfg.reglagesPossibles : réglages proposés par la maquette */
  const REGLAGES = {
    charges: { nom: 'Charges des produits', choix: [['donnees', 'données'], ['placer', 'à placer']] },
    deltas: { nom: 'δ+ et δ− des réactifs', choix: [['donnes', 'donnés'], ['placer', 'à placer (électronégativités données)']] },
    sites: { nom: `Sites «${NB}d${NB}» et «${NB}a${NB}»`, choix: [['non', 'non demandés'], ['oui', 'demandés']] },
  };
  const valeurReglage = (r, k) => (k === 'sites' ? (r.sites ? 'oui' : 'non') : r[k]);
  function options(sec, inst, possibles) {
    const out = inst.outil;
    sec.innerHTML = `<p class="mca-lab">Consigne de l'exercice</p>
      ${possibles.map(k => `<div class="mca-ligne"><span class="mca-p">${REGLAGES[k].nom}${NB}:</span>
        <div class="mca-seg" role="group" aria-label="${REGLAGES[k].nom}">${REGLAGES[k].choix.map(([v, t]) => `<button type="button" data-rg="${k}" data-v="${v}" aria-pressed="${valeurReglage(inst.reglages, k) === v}">${t}</button>`).join('')}</div></div>`).join('')}
      <p class="mca-lab">Dessin</p>
      <label class="mca-case"><input type="checkbox" data-op="fragments"> Entourer les fragments qui se retrouvent dans les produits</label>
      <p class="mca-p mca-discret">Changer la consigne recommence l'exemple.</p>`;
    sec.querySelectorAll('[data-rg]').forEach(b => {
      b.onclick = () => {
        const k = b.dataset.rg, v = b.dataset.v;
        sec.querySelectorAll(`[data-rg="${k}"]`).forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        inst.reglages[k] = k === 'sites' ? v === 'oui' : v;
        inst.charger(out.A.acte);
      };
    });
    sec.querySelectorAll('[data-op]').forEach(c => { c.onchange = () => { out.opt[c.dataset.op] = c.checked; out.rendre(); }; });
  }

  // applique la consigne au dessin
  function appliquerReglages(inst) {
    const r = inst.reglages, out = inst.outil;
    out.opt.charges = r.charges; out.opt.deltas = r.deltas;
    inst.sitesDemandes = !!r.sites;
  }
  const REGLAGES_DEFAUT = { charges: 'donnees', deltas: 'donnes', sites: false };

  /* ---------- fenêtre volante : classification périodique ---------- */
  // colonnes 1, 2, 13 à 18 ; périodes 1 à 5 (électrons de valence : 1, 2, puis 3 à 8 ; He : 2)
  const CLASSIF = [
    ['H', '', '', '', '', '', '', 'He'],
    ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'],
    ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'],
    ['K', 'Ca', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr'],
    ['Rb', 'Sr', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe'],
  ];
  const CHI = { H: 2.20, Li: 0.98, Be: 1.57, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98, Na: 0.93, Mg: 1.31, Al: 1.61, Si: 1.90, P: 2.19, S: 2.58, Cl: 3.16,
    K: 0.82, Ca: 1.00, Ga: 1.81, Ge: 2.01, As: 2.18, Se: 2.55, Br: 2.96, Rb: 0.82, Sr: 0.95, In: 1.78, Sn: 1.96, Sb: 2.05, Te: 2.10, I: 2.66 };
  let fen = null;
  function classification(mode, A) {
    if (!fen) {
      fen = document.createElement('div');
      fen.className = 'mca-fen';
      fen.setAttribute('role', 'dialog');
      fen.setAttribute('aria-label', 'Classification périodique');
      fen.innerHTML = `<div class="mca-fen-tete"><b>Classification périodique</b><button type="button" class="mca-fen-x" aria-label="Fermer">✕</button></div>
        <div class="mca-seg mca-fen-seg" role="group" aria-label="Valeurs affichées"><button type="button" data-fm="ve">électrons de valence</button><button type="button" data-fm="en">électronégativité χ</button></div>
        <div class="mca-fen-tab"></div><p class="mca-fen-leg"></p>`;
      document.body.appendChild(fen);
      fen.querySelector('.mca-fen-x').onclick = () => { fen.hidden = true; };
      fen.querySelectorAll('[data-fm]').forEach(b => { b.onclick = () => remplir(b.dataset.fm); });
      // déplacement : glisser la barre de titre (souris ou doigt)
      const tete = fen.querySelector('.mca-fen-tete');
      tete.addEventListener('pointerdown', ev => {
        if (ev.target.closest('button')) return;
        ev.preventDefault();
        const r = fen.getBoundingClientRect(), dx = ev.clientX - r.left, dy = ev.clientY - r.top;
        try { tete.setPointerCapture(ev.pointerId); } catch (e) { /* rien */ }
        const bouger = e2 => {
          const x = Math.max(0, Math.min(window.innerWidth - r.width, e2.clientX - dx));
          const y = Math.max(0, Math.min(window.innerHeight - 40, e2.clientY - dy));
          fen.style.left = x + 'px'; fen.style.top = y + 'px'; fen.style.bottom = 'auto';
        };
        const finir = () => { tete.removeEventListener('pointermove', bouger); tete.removeEventListener('pointerup', finir); tete.removeEventListener('pointercancel', finir); };
        tete.addEventListener('pointermove', bouger); tete.addEventListener('pointerup', finir); tete.addEventListener('pointercancel', finir);
      });
    }
    fen.dataset.el = A ? Array.from(new Set(A.r.ids.map(id => A.r.at[id].el || A.r.at[id].t).filter(e => MECA.VE[e] !== undefined))).join(' ') : '';
    remplir(mode || 've');
    fen.hidden = false;
  }
  function remplir(mode) {
    const presents = (fen.dataset.el || '').split(' ');
    fen.querySelectorAll('[data-fm]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fm === mode ? 'true' : 'false'));
    const tete = ['1', '2', '13', '14', '15', '16', '17', '18'];
    fen.querySelector('.mca-fen-tab').innerHTML = tete.map(c => `<span class="mca-fen-col">${c}</span>`).join('') + CLASSIF.map(l => l.map((e, j) => {
      if (!e) return '<span></span>';
      const v = mode === 've' ? (e === 'He' ? 2 : j + 1) : (CHI[e] !== undefined ? MECA.virgule(CHI[e]) : '—');
      return `<span class="mca-fen-el${presents.indexOf(e) >= 0 ? ' mca-fen-ici' : ''}"><b>${e}</b><i>${v}</i></span>`;
    }).join('')).join('');
    fen.querySelector('.mca-fen-leg').innerHTML = mode === 've'
      ? `Nombre d'électrons de valence (sous le symbole)${NB}: 1 et 2 dans les colonnes 1 et 2, puis 3 à 8 dans les colonnes 13 à 18 (He${NB}: 2). En couleur${NB}: les éléments de l'exemple.`
      : `Électronégativité χ (échelle de Pauling). Une liaison est polarisée si l'écart d'électronégativité dépasse 0,4${NB}: l'atome le plus électronégatif porte δ−, l'autre δ+.`;
  }
  // électronégativités des éléments de l'acte, pour les consignes (« χ : O 3,44 ; C 2,55 ; H 2,20 »)
  function chiActe(A) {
    const els = Array.from(new Set(A.r.ids.map(id => A.r.at[id].el || A.r.at[id].t).filter(e => CHI[e] !== undefined))).sort((x, y) => CHI[y] - CHI[x]);
    return `χ${NB}: ` + els.map(e => `${e}${NB}${MECA.virgule(CHI[e])}`).join(`${NB}; `);
  }
  // bouton qui ouvre la classification
  const boutonClassif = (mode) => `<button type="button" class="btn-small mca-classif" data-classif="${mode}">⊞ Classification périodique</button>`;
  function brancherClassif(zone, inst) {
    zone.querySelectorAll('[data-classif]').forEach(b => { b.onclick = () => classification(b.dataset.classif, inst.outil.A); });
  }

  function exemples(sec, rappel) {
    sec.innerHTML = `<p class="mca-lab">Exemples du cours (pages 9 et 10)</p>
      <div class="mca-exemples">${MECA.ACTES.map((a, i) => `<button type="button" class="mca-ex" data-ex="${i}" aria-pressed="${i ? 'false' : 'true'}"><b>${a.nom}</b><span>${a.titre}</span></button>`).join('')}</div>
      <p class="mca-p mca-discret">Vue «${NB}cours${NB}» (plusieurs exemplaires dans une page, comme avec «${NB}Afficher tout le cours${NB}»)${NB}: <a href="#cours" data-cours>ouvrir</a>.</p>`;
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
    const inst = cfg.monter({ fig: C.fig, ctrl: C.section('fl'), acte: MECA.ACTES[0], hauteur: 'fixe', allerA: id => C.onglet(id), reglages: Object.assign({}, REGLAGES_DEFAUT) });
    bande(MECA.ACTES[0]);
    window.MQ.instance = inst;   // pour les essais automatiques
    options(C.section('op'), inst, cfg.reglagesPossibles || ['charges', 'deltas', 'sites']);
    exemples(C.section('ex'), acte => { inst.charger(acte); bande(acte); C.onglet('fl'); });
  }

  // vue « cours » : plusieurs exemplaires indépendants dans une page qui défile, chacun avec sa consigne
  // (décisions du professeur : charges et δ donnés au début, sites d / a dans un paragraphe à part, puis charges et δ à placer)
  const COURS = [
    { titre: 'Exemple 1 · charges et δ donnés', acte: 0, reglages: {} },
    { titre: 'Exemple 3, étape 2 · sites donneurs et accepteurs demandés (paragraphe suivant du cours)', acte: 4, reglages: { sites: true } },
    { titre: 'Exemple 2 bis · charges des produits et δ à placer', acte: 2, reglages: { charges: 'placer', deltas: 'placer' } },
  ];
  function pageCours(zone, cfg) {
    zone.classList.remove('mca-page');
    zone.classList.add('mca-cours');
    const liste = cfg.cours || COURS;
    zone.innerHTML = `<div class="er-card"><span class="er-badge">VUE COURS · PLUSIEURS EXEMPLAIRES</span>
        <h2 class="er-titre">Plusieurs outils dans une même page</h2>
        <p class="er-contexte">Comme avec «${NB}Afficher tout le cours${NB}»${NB}: chaque «${NB}À toi${NB}» a son propre outil, indépendant des autres, avec sa consigne. <a href="${location.pathname.split('/').pop()}" data-ecran>Revenir à l'écran unique</a>.</p></div>
      ${liste.map((c, i) => `<div class="er-card"><h3 class="maq-h">${c.titre}</h3><div class="mca-fig-cours" data-f="${i}"></div><div class="mca-ctrl-cours" data-c="${i}"></div></div>`).join('')}`;
    zone.querySelector('[data-ecran]').onclick = ev => { ev.preventDefault(); location.hash = ''; location.reload(); };
    liste.forEach((c, i) => {
      cfg.monter({ fig: zone.querySelector(`[data-f="${i}"]`), ctrl: zone.querySelector(`[data-c="${i}"]`), acte: MECA.ACTES[c.acte], hauteur: 'auto', cours: true,
        reglages: Object.assign({}, REGLAGES_DEFAUT, c.reglages) });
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

  // validation commune aux maquettes A et B ; inst = { outil, erreurs, sitesDemandes, reglages }
  function valider(inst, zone) {
    const out = inst.outil, A = out.A, r = inst.reglages || REGLAGES_DEFAUT;
    if (!out.fleches.length && !out.sites.length) { zone.innerHTML = `<div class="callout mca-res">Dessine d'abord les flèches courbes.</div>`; return null; }
    const res = MECA.evaluer(A, out.fleches);
    out.resultat = res;
    let diags = res.diags.slice(), ok = res.ok;
    const fait = [];
    if (r.charges === 'placer') {
      const rc = MECA.evaluerCharges(A, out.chargesPosees);
      out.chargesStatut = rc.statut; ok = ok && rc.ok; diags = diags.concat(rc.diags); fait.push('les charges des produits');
    } else out.chargesStatut = null;
    if (r.deltas === 'placer') {
      const rd = MECA.evaluerDeltas(A, out.deltasPoses);
      out.deltasStatut = rd.statut; ok = ok && rd.ok; diags = diags.concat(rd.diags); fait.push('les δ');
    } else out.deltasStatut = null;
    if (inst.sitesDemandes) {
      const rs = MECA.evaluerSites(A, out.sites);
      out.sitesStatut = rs.statut; ok = ok && rs.ok; diags = diags.concat(rs.diags); fait.push('les sites donneurs et accepteurs');
    } else out.sitesStatut = null;
    out.marques = ok ? [] : (diags[0] ? diags[0].marques : []);
    if (ok) out.opt.montrerNouvelles = true;
    const n = A.acte.fleches.length;
    const et = fait.length ? `${NB}; ${fait.join(', ').replace(/, ([^,]*)$/, ' et $1')} sont justes aussi` : '';
    zone.innerHTML = ok ? resultat(`${n > 1 ? `Les ${n}${NB}flèches décrivent` : 'La flèche décrit'} le mouvement des doublets${et}.`, true, inst.erreurs)
      : resultat(diags, false);
    if (!ok) inst.erreurs++;
    out.rendre();
    zone.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return ok;
  }
  // réponses attendues : charges des produits, δ, sites
  function chargesJustes(A) { const q = {}; A.p.ids.forEach(id => { const v = MECA.charge(A, 'p', null, id); if (v && !A.p.at[id].cache) q[id] = v; }); return q; }
  function deltasJustes(A) { const d = {}; A.r.ids.forEach(id => { if (A.r.at[id].delta) d[id] = A.r.at[id].delta === '+' ? '+' : '−'; }); return d; }
  function sitesJustes(A) {
    const vus = new Set(), sites = [];
    A.acte.fleches.forEach(e => { if (!vus.has(e.de)) { vus.add(e.de); sites.push({ k: 'd', cle: e.de }); } });
    A.acte.fleches.forEach(e => { if (!MECA.estRupture(e) && !vus.has('at:' + e.vers)) { vus.add('at:' + e.vers); sites.push({ k: 'a', cle: 'at:' + e.vers }); } });
    return sites;
  }
  function reponse(inst, zone) {
    const out = inst.outil, A = out.A, r = inst.reglages || REGLAGES_DEFAUT;
    out.fleches = A.acte.fleches.map((e, i) => ({ de: e.de, vers: e.vers, c: i }));
    if (inst.sitesDemandes) out.sites = sitesJustes(A);
    if (r.charges === 'placer') out.chargesPosees = chargesJustes(A);
    if (r.deltas === 'placer') out.deltasPoses = deltasJustes(A);
    out.resultat = MECA.evaluer(A, out.fleches); out.sitesStatut = null; out.chargesStatut = null; out.deltasStatut = null;
    out.marques = []; out.sel = null; out.choisie = null;
    out.opt.montrerNouvelles = true;
    zone.innerHTML = `<div class="callout mca-res"><b>Réponse.</b> ${A.acte.fleches.map(e => MECA.estRupture(e)
      ? `${MECA.nomSite(A, e.de).replace(/^l/, 'L')} se rompt${NB}: son doublet va sur ${MECA.nomAt(A, e.vers)}.`
      : `${MECA.nomSite(A, e.de).replace(/^l/, 'L')} va vers ${MECA.nomAt(A, e.vers)} et forme une liaison.`).join('<br>')}</div>`;
    out.rendre();
  }

  window.MQ = { page, resultat, listeSites, tap, bandeau, valider, reponse, classification, boutonClassif, brancherClassif, appliquerReglages,
    chargesJustes, deltasJustes, sitesJustes, REGLAGES_DEFAUT, chiActe };
})();
