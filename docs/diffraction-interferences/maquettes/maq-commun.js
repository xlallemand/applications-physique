/* ============================================================
   Maquettes « établir i = λD/a » : outils communs (espace de noms DIM,
   seulement pour les maquettes de l'étape 1 ; ce qui sera retenu passera
   dans diffraction-interferences/modules/di.js).

   MODÈLE PHYSIQUE (trous ou fentes d'Young, petits angles)
     DIM.delta(p, x)        différence de marche δ = a x / D (en m ; p = { lam, a, D } en m, x en m)
     DIM.interfrange(p)     i = λ D / a (en m)
     DIM.intensite(p, x)    éclairement relatif sur l'écran : cos²(π δ / λ) × enveloppe de diffraction
                            d'une fente de largeur p.b (p.b absent : pas d'enveloppe)
     DIM.etat(p, x)         { r: δ/λ, k, nature: 'constructive' | 'destructive' | 'intermediaire', texte }
     DIM.rgbLambda(nm)      couleur [r, g, b] d'une lumière monochromatique (pour l'écran seulement)

   ÉCRITURE
     DIM.NB                 espace insécable ; DIM.fmt(x, dec) nombre à la française (virgule, −)
     DIM.fr(num, den)       fraction HTML (trait de la longueur du plus long terme)
     DIM.demo(lignes)       démonstration, une étape par ligne (« ⟺ », « = » décalés ; « > » commentaire)
     DIM.rLambda(r)         écriture de δ/λ : « 2λ », « 0,5λ », « −1,5λ », « 1,27λ »

   PAGE
     DIM.bandeau(titre)     bandeau du haut : « ← Maquettes », titre, bouton plein écran (PLEIN)
     DIM.cadre(zone, cfg)   écran unique : figure à gauche, panneau à onglets à droite
                            (téléphone : figure en haut, onglets dessous) ;
                            cfg = { bande, onglets: [{ id, nom, sections, tel, sectionsOrdi }], sections: [{ id, html }] }
                            → { $, fig, bande, onglet(id), message(html, type), tel() }
     DIM.defis(zone, liste, opts)   défis « À essayer » (pastilles, « Essayer », cochés tout seuls)
                            liste = [{ t, ok(etat), preparer() }] → { verifier(etat), faits } ;
                            opts.apres(i, zoneTexte) : appelé après l'affichage du défi i (questions…)
     DIM.reglage(o)         curseur : o = { id, nom, min, max, pas, val }
     DIM.lierReglages(zone, defs, rappel)   lit les curseurs, affiche leur valeur, rappel() à chaque changement
     DIM.svg(tag, attrs, parent)   élément SVG
     DIM.zone(cont, choisir) glisser au doigt ou à la souris sur la figure (pointer events sur le
                            conteneur, qui ne change pas quand le SVG est redessiné) ;
                            choisir(pt) → null ou { move(pt), fin(pt) } ; pt = { x, y } en px de la figure
                            (le SVG a pour viewBox la taille de la figure)
     DIM.reduit()           vrai si l'utilisateur demande moins d'animations
   ============================================================ */
(function () {
  'use strict';
  const NB = ' ';

  /* ---------- modèle physique ---------- */
  const delta = (p, x) => p.a * x / p.D;
  const interfrange = p => p.lam * p.D / p.a;
  function intensite(p, x) {
    const phi = Math.PI * delta(p, x) / p.lam;
    let env = 1;
    if (p.b) {   // enveloppe de diffraction d'une fente de largeur b : sinc²
      const u = Math.PI * p.b * x / (p.lam * p.D);
      env = Math.abs(u) < 1e-9 ? 1 : Math.pow(Math.sin(u) / u, 2);
    }
    return Math.pow(Math.cos(phi), 2) * env;
  }
  function etat(p, x, tol) {
    tol = tol === undefined ? 0.04 : tol;
    const r = delta(p, x) / p.lam;
    const k = Math.round(r), kd = Math.floor(r);
    if (Math.abs(r - k) <= tol) return { r, k, nature: 'constructive', texte: `frange brillante : interférences constructives (δ${NB}=${NB}${rLambda(k)}, k${NB}=${NB}${fmt(k, 0)})` };
    if (Math.abs(r - (kd + 0.5)) <= tol) return { r, k: kd, nature: 'destructive', texte: `frange sombre : interférences destructives (δ${NB}=${NB}(${fmt(kd, 0)}${NB}+${NB}½)λ)` };
    return { r, k: null, nature: 'intermediaire', texte: 'entre une frange brillante et une frange sombre' };
  }
  // couleur approchée d'une radiation de longueur d'onde nm (380 à 780 nm)
  function rgbLambda(nm) {
    let r = 0, g = 0, b = 0;
    if (nm < 440) { r = (440 - nm) / 60; b = 1; }
    else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
    else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm < 645) { r = 1; g = (645 - nm) / 65; }
    else r = 1;
    const f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (780 - nm) / 80 : 1;
    return [r, g, b].map(c => Math.round(255 * Math.pow(c * f, 0.8)));
  }

  /* ---------- écriture ---------- */
  function fmt(x, dec) {
    const s = Math.abs(x).toFixed(dec === undefined ? 2 : dec).replace('.', ',');
    const [e, d] = s.split(',');
    const ent = e.replace(/\B(?=(\d{3})+(?!\d))/g, NB);
    const neg = x < 0 && Number(s.replace(',', '.')) !== 0;
    return (neg ? '−' : '') + ent + (d ? ',' + d : '');
  }
  const fr = (n, d) => `<span class="dim-fr"><span>${n}</span><span>${d}</span></span>`;
  const demo = lignes => `<div class="dim-demo">${lignes.filter(Boolean).map(l => {
    const t = String(l).trim();
    if (t[0] === '>') return `<p class="dim-demo-com">${t.slice(1).trim()}</p>`;
    return /^(=|⟺|⟹|≈)/.test(t) ? `<p class="dim-demo-suite">${t}</p>` : `<p>${t}</p>`;
  }).join('')}</div>`;
  function rLambda(r) {
    const a = Math.round(r * 2) / 2;
    if (Math.abs(r - a) < 0.005) {
      if (a === 0) return '0';
      if (Number.isInteger(a)) return (a === 1 ? '' : a === -1 ? '−' : fmt(a, 0)) + 'λ';
      return fmt(a, 1) + 'λ';
    }
    return fmt(r, 2) + 'λ';
  }

  /* ---------- page ---------- */
  function bandeau(titre) {
    const b = document.createElement('header');
    b.className = 'app-topbar';
    b.innerHTML = `<a class="btn-secondary dim-retour" href="index.html">← <span class="dim-retour-long">Maquettes</span></a>
      <div class="app-topbar-title"><span class="app-name">${titre}</span></div>`;
    document.body.prepend(b);
    if (window.PLEIN) window.PLEIN.bouton();
  }

  function cadre(zone, cfg) {
    zone.innerHTML = `<div class="dim-sim">
        <div class="er-card dim-scene">
          <div class="dim-bande" data-a="bande" aria-live="polite">${cfg.bande || ''}</div>
          <div class="dim-fig" data-a="fig"></div>
          <div class="dim-msg" data-a="msg" aria-live="polite"></div>
        </div>
        <aside class="er-card dim-panneau" aria-label="Réglages et défis">
          <div class="dim-onglets" role="tablist">${cfg.onglets.map(o => `<button type="button" role="tab" data-o="${o.id}" aria-selected="false"${o.tel ? ' data-tel' : ''}${o.ordi ? ' data-ordi' : ''}>${o.nom}</button>`).join('')}</div>
          <div class="dim-blocs">${cfg.sections.map(s => `<section class="dim-bloc" data-s="${s.id}">${s.html}</section>`).join('')}</div>
        </aside>
      </div>`;
    const $ = a => zone.querySelector(`[data-a="${a}"]`);
    const mq = matchMedia('(max-width: 899px)');
    let courant = cfg.onglets[0].id;
    // un onglet montre une ou plusieurs sections ; sur ordinateur, un onglet « tel » est fondu dans le précédent
    function onglet(id) {
      const tel = mq.matches;
      let o = cfg.onglets.find(x => x.id === id) || cfg.onglets[0];
      if (!tel && o.tel) o = cfg.onglets[Math.max(0, cfg.onglets.indexOf(o) - 1)];
      if (tel && o.ordi) o = cfg.onglets[0];
      courant = o.id;
      const secs = tel ? o.sections : (o.sectionsOrdi || o.sections);
      zone.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-selected', b.dataset.o === o.id ? 'true' : 'false'));
      zone.querySelectorAll('[data-s]').forEach(s => s.classList.toggle('actif', secs.indexOf(s.dataset.s) !== -1));
      if (cfg.surOnglet) cfg.surOnglet(o.id);
    }
    zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => onglet(b.dataset.o); });
    if (mq.addEventListener) mq.addEventListener('change', () => onglet(courant)); else mq.addListener(() => onglet(courant));
    onglet(courant);
    function message(h, type) {
      const m = $('msg');
      if (!h) { m.innerHTML = ''; return; }
      const cls = type === 'ok' ? 'callout-success' : type === 'refus' ? 'callout-danger' : 'callout-accent';
      m.innerHTML = `<div class="${cls} dim-msg-in">${h}</div>`;
    }
    return { $, fig: $('fig'), bande: $('bande'), onglet, message, tel: () => mq.matches, courant: () => courant };
  }

  function defis(zone, liste, opts) {
    opts = opts || {};
    zone.innerHTML = `<div class="dim-defis-puces" role="tablist" aria-label="Défis">${liste.map((d, i) => `<button type="button" role="tab" class="dim-puce" data-p="${i}" aria-selected="false" aria-label="Défi ${i + 1}">${i + 1}</button>`).join('')}</div>
      <div class="dim-defi-t" data-a="defiTexte"></div><div class="dim-defis-bilan" data-a="bilanDefis" aria-live="polite"></div>`;
    const faits = liste.map(() => false), puces = Array.from(zone.querySelectorAll('.dim-puce'));
    function choisir(i) {
      puces.forEach((p, k) => p.setAttribute('aria-selected', k === i ? 'true' : 'false'));
      const d = liste[i];
      zone.querySelector('[data-a="defiTexte"]').innerHTML = `<p>${faits[i] ? '<b class="dim-ok">✓ Réussi' + NB + ':</b> ' : ''}${d.t}</p>${!faits[i] && d.preparer ? '<button type="button" class="btn-small" data-go>Essayer</button>' : ''}`;
      const go = zone.querySelector('[data-go]');
      if (go) go.onclick = () => d.preparer();
      if (opts.apres) opts.apres(i, zone.querySelector('[data-a="defiTexte"]'));
    }
    puces.forEach((p, i) => { p.onclick = () => choisir(i); });
    choisir(0);
    function verifier(e) {
      const nouveaux = [];
      liste.forEach((d, i) => {
        if (!faits[i] && d.ok(e)) { faits[i] = true; nouveaux.push(i); }
        puces[i].classList.toggle('fait', faits[i]);
        puces[i].setAttribute('aria-label', `Défi ${i + 1}${faits[i] ? ', réussi' : ''}`);
      });
      if (nouveaux.length) {
        const der = nouveaux[nouveaux.length - 1], suivant = faits.findIndex((f, i) => !f && i > der);
        choisir(suivant >= 0 ? suivant : faits.indexOf(false) >= 0 ? faits.indexOf(false) : der);
        if (opts.surReussite) opts.surReussite(nouveaux);
      }
      if (faits.every(Boolean) && opts.bilan) zone.querySelector('[data-a="bilanDefis"]').innerHTML = `<div class="callout-success dim-msg-in">${opts.bilan}</div>`;
    }
    return { verifier, faits };
  }

  const reglage = o => `<label class="dim-reglage"><span class="dim-reglage-l"><span>${o.nom}</span><b data-v="${o.id}"></b></span>
      <input type="range" data-r="${o.id}" min="${o.min}" max="${o.max}" step="${o.pas}" value="${o.val}" aria-label="${o.aria || o.nom.replace(/<[^>]+>/g, '')}"></label>`;

  // defs = { id: { aff(v) → texte } } ; rappel(valeurs) à chaque mouvement d'un curseur
  function lierReglages(zone, defs, rappel) {
    const lire = () => {
      const v = {};
      Object.keys(defs).forEach(id => {
        const inp = zone.querySelector(`[data-r="${id}"]`);
        v[id] = Number(inp.value);
        const aff = zone.querySelector(`[data-v="${id}"]`);
        if (aff) aff.textContent = defs[id].aff(v[id]);
      });
      return v;
    };
    Object.keys(defs).forEach(id => { zone.querySelector(`[data-r="${id}"]`).addEventListener('input', () => rappel(lire())); });
    return {
      lire,
      mettre(id, val) { zone.querySelector(`[data-r="${id}"]`).value = val; return lire(); }
    };
  }

  const SVGNS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs, parent) {
    const e = document.createElementNS(SVGNS, tag);
    if (attrs) Object.keys(attrs).forEach(k => { if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }

  // glisser sur la figure : le conteneur garde la capture du pointeur même si le SVG est redessiné
  function zone(cont, choisir) {
    cont.style.touchAction = 'none';
    const pt = ev => { const r = cont.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
    cont.addEventListener('pointerdown', ev => {
      const h = choisir(pt(ev));
      if (!h) return;
      ev.preventDefault();
      try { cont.setPointerCapture(ev.pointerId); } catch (e) { /* rien */ }
      if (h.move) h.move(pt(ev));
      const bouger = e2 => { if (h.move) h.move(pt(e2)); };
      const finir = e2 => {
        cont.removeEventListener('pointermove', bouger);
        cont.removeEventListener('pointerup', finir);
        cont.removeEventListener('pointercancel', finir);
        if (h.fin) h.fin(pt(e2), e2.type);
      };
      cont.addEventListener('pointermove', bouger);
      cont.addEventListener('pointerup', finir);
      cont.addEventListener('pointercancel', finir);
    });
  }

  const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // appui maintenu sur un bouton : répète l'action (flèches)
  function repeter(bouton, action) {
    let t1 = null, t2 = null;
    const stop = () => { clearTimeout(t1); clearInterval(t2); t1 = t2 = null; };
    bouton.addEventListener('pointerdown', ev => {
      ev.preventDefault();
      action();
      t1 = setTimeout(() => { t2 = setInterval(action, 70); }, 380);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => bouton.addEventListener(t, stop));
    bouton.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); action(); } });
  }

  window.DIM = { NB, delta, interfrange, intensite, etat, rgbLambda, fmt, fr, demo, rLambda, bandeau, cadre, defis, reglage, lierReglages, svg, zone, reduit, repeter };
})();
