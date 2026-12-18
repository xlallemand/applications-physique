/* ============================================================
   Cadre des pages sur un écran de l'application « Électrolyse » (animation « recharger
   une pile », atelier « schéma d'un électrolyseur »), repris de equilibre-piles/modules/sim.js
   (lui-même repris de thermodynamique/modules/sim.js)
   (modèle : atome-ions/, cadreSim et defis).
   ELY.cadre(zone, cfg) → { $, zone, onglet, message, fig, tel(), courant() }
     cfg = { badge, titre, cls (classe ajoutée), bande (HTML au-dessus de la figure), bas (HTML sous la figure),
             onglets: [{ id, nom, sections: [ids], sectionsOrdi, tel (onglet du téléphone seulement),
                         ordi (onglet de l'ordinateur seulement) }],
             sections: [{ id, html }], surOnglet(id) }
     Ordinateur : figure à gauche, panneau à onglets à droite (≈ 330 px).
     Téléphone (< 900 px) : figure en haut, panneau à onglets dessous, dans l'écran.
   ELY.defis(zone, liste, opts) → { verifier(etat), faits, tousFaits() }
     liste = [{ t (texte), ok(etat), preparer() }] ; cochés tout seuls, dans n'importe quel ordre ;
     opts.surReussite([i]), opts.bilan (HTML affiché quand tout est réussi),
     opts.apres(i, zoneTexte) : appelé après l'affichage du texte du défi i (champ de réponse…).
   ELY.reglage(o) → HTML d'un curseur : o = { id, nom, min, max, pas, val, aff(v) }
   ELY.lierReglages(zone, defs, rappel) → { lire(), mettre(id, val) } : defs = { id: { aff(v) } },
     rappel(valeurs) à chaque mouvement d'un curseur
   ELY.el2(tag, attrs, parent)   élément SVG (attrs.text : texte)
   ELY.glisser(cont, choisir)    glisser au doigt ou à la souris sur la figure : choisir(pt) → null ou
     { move(pt), fin(pt, type) } ; pt en px dans le conteneur (qui garde la capture du pointeur)
   ELY.repeter(bouton, action)   appui maintenu : l'action se répète (flèches)
   ELY.reduit()                  vrai si l'utilisateur demande moins d'animations
   ELY.couleur(nom)              valeur d'une variable de assets/theme.css (pour un canvas)
   ============================================================ */
(function () {
  'use strict';
  const ELY = window.ELY;

  /* ---------- Cadre ---------- */
  function cadre(zone, cfg) {
    zone.innerHTML = `<div class="ely-sim${cfg.cls ? " " + cfg.cls : ""}">
      <div class="er-card ely-sim-tete">
        <div class="ely-sim-titre"><span class="er-badge">${cfg.badge}</span><h2 class="er-titre">${cfg.titre}</h2></div>
        <span data-plein></span>
      </div>
      <div class="ely-sim-corps">
        <div class="er-card ely-sim-scene">
          ${cfg.bande ? `<div class="ely-sim-bande">${cfg.bande}</div>` : ''}
          <div class="ely-sim-fig" data-a="fig"></div>
          ${cfg.bas ? `<div class="ely-sim-bas">${cfg.bas}</div>` : ''}
          <div class="ely-sim-msg" data-a="msg" aria-live="polite"></div>
        </div>
        <aside class="er-card ely-sim-panneau" aria-label="Réglages">
          <div class="ely-sim-onglets" role="tablist">${cfg.onglets.map(o => `<button type="button" role="tab" data-o="${o.id}" aria-selected="false"${o.tel ? ' data-tel' : ''}${o.ordi ? ' data-ordi' : ''}>${o.nom}</button>`).join('')}</div>
          <div class="ely-sim-blocs">${cfg.sections.map(s => `<section class="ely-sim-bloc" data-s="${s.id}">${s.html}</section>`).join('')}</div>
        </aside>
      </div></div>`;
    const $ = a => zone.querySelector(`[data-a="${a}"]`);
    const mq = matchMedia('(max-width: 899px)');
    let courant = cfg.onglets[0].id;
    // un onglet montre une ou plusieurs sections ; sur ordinateur, un onglet « tel » est fondu dans le précédent
    function onglet(id) {
      const tel = mq.matches;
      let o = cfg.onglets.find(x => x.id === id) || cfg.onglets[0];
      if (!tel && o.tel) o = cfg.onglets[Math.max(0, cfg.onglets.indexOf(o) - 1)];
      if (tel && o.ordi) o = cfg.onglets.find(x => x.tel) || o;
      courant = o.id;
      const secs = tel ? o.sections : (o.sectionsOrdi || o.sections);
      zone.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-selected', b.dataset.o === o.id ? 'true' : 'false'));
      zone.querySelectorAll('[data-s]').forEach(s => s.classList.toggle('actif', secs.indexOf(s.dataset.s) !== -1));
      if (cfg.surOnglet) cfg.surOnglet(o.id);
    }
    zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => onglet(b.dataset.o); });
    const placer = () => {
      onglet(courant);
      // bouton plein écran : dans l'en-tête sur ordinateur, au bout des onglets sur téléphone (l'en-tête y est caché)
      const pe = zone.querySelector('.pe-bouton');
      if (pe) (mq.matches ? zone.querySelector('.ely-sim-onglets') : zone.querySelector('.ely-sim-tete')).appendChild(pe);
    };
    setTimeout(placer, 0);
    if (mq.addEventListener) mq.addEventListener('change', placer); else mq.addListener(placer);
    onglet(courant);
    function message(h, type) {
      const m = $('msg');
      if (!h) { m.innerHTML = ''; return; }
      const cls = type === 'refus' ? 'callout-danger' : type === 'ok' ? 'callout-success' : 'callout-accent';
      m.innerHTML = `<div class="${cls} ely-sim-msg-in">${h}</div>`;
    }
    return { $, zone, onglet, message, fig: $('fig'), tel: () => mq.matches, courant: () => courant };
  }

  /* ---------- Défis « À essayer » ---------- */
  function defis(zone, liste, opts) {
    opts = opts || {};
    zone.innerHTML = `<div class="ely-defis-puces" role="tablist" aria-label="Défis">${liste.map((d, i) => `<button type="button" role="tab" class="ely-puce" data-p="${i}" aria-selected="false" aria-label="Défi ${i + 1}">${i + 1}</button>`).join('')}</div>
      <div class="ely-defi-t" data-a="defiTexte"></div><div class="ely-defis-bilan" data-a="bilanDefis" aria-live="polite"></div>`;
    const faits = liste.map(() => false), puces = Array.from(zone.querySelectorAll('.ely-puce'));
    let choisi = 0, marque = false;
    function choisir(i) {
      choisi = i;
      puces.forEach((p, k) => p.setAttribute('aria-selected', k === i ? 'true' : 'false'));
      const d = liste[i];
      zone.querySelector('[data-a="defiTexte"]').innerHTML = `<p>${faits[i] ? '<b class="ely-ok">✓ Réussi :</b> ' : ''}${d.t}</p>${!faits[i] && d.preparer ? '<button type="button" class="btn-small ely-essayer" data-go>Essayer</button>' : ''}`;
      const go = zone.querySelector('[data-go]');
      if (go) go.onclick = () => d.preparer();
      if (opts.apres) opts.apres(i, zone.querySelector('[data-a="defiTexte"]'));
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
      // des défis réussis (parfois plusieurs à la fois) : le suivant pas encore fait est montré
      if (nouveaux.length) {
        const der = nouveaux[nouveaux.length - 1], suivant = faits.findIndex((f, i) => !f && i > der);
        choisir(suivant >= 0 ? suivant : faits.indexOf(false) >= 0 ? faits.indexOf(false) : der);
        if (opts.surReussite) opts.surReussite(nouveaux);
      }
      // sinon rien n'est reconstruit : la vérification tourne en continu et recréer les boutons
      // (Essayer, réponses du défi 4) entre l'appui et le relâchement ferait perdre le clic
      if (faits.every(Boolean)) {
        zone.querySelector('[data-a="bilanDefis"]').innerHTML = opts.bilan ? `<div class="callout-success ely-sim-msg-in">${opts.bilan}</div>` : '';
        if (!marque) { marque = true; window.SOM.marquer({ fait: true }); }
      }
    }
    return { verifier, faits, tousFaits: () => faits.every(Boolean), choisi: () => choisi };
  }

  /* ---------- Curseur de réglage (étiquette, valeur affichée, input range) ---------- */
  function reglage(o) {
    return `<label class="ely-reglage"><span class="ely-reglage-l"><span>${o.nom}</span><b data-v="${o.id}"></b></span>
      <input type="range" data-r="${o.id}" min="${o.min}" max="${o.max}" step="${o.pas}" value="${o.val}" aria-label="${o.aria || o.nom.replace(/<[^>]+>/g, '')}"></label>`;
  }

  function lierReglages(zone, defs, rappel) {
    const lire = () => {
      const v = {};
      Object.keys(defs).forEach(id => {
        const inp = zone.querySelector(`[data-r="${id}"]`);
        v[id] = Number(inp.value);
        const aff = zone.querySelector(`[data-v="${id}"]`);
        if (aff) aff.innerHTML = defs[id].aff(v[id]);
      });
      return v;
    };
    Object.keys(defs).forEach(id => { zone.querySelector(`[data-r="${id}"]`).addEventListener('input', () => rappel(lire())); });
    return { lire, mettre(id, val) { zone.querySelector(`[data-r="${id}"]`).value = val; return lire(); } };
  }

  /* ---------- Éléments SVG, glisser, appui maintenu ---------- */
  const SVGNS = 'http://www.w3.org/2000/svg';
  function el2(tag, attrs, parent) {
    const e = document.createElementNS(SVGNS, tag);
    if (attrs) Object.keys(attrs).forEach(k => { if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }
  function glisser(cont, choisir) {
    // coordonnées dans le repère de la figure (dessinée agrandie de k en projection, assets/projection.js)
    const pt = ev => { const r = cont.getBoundingClientRect(), k = window.PROJ ? PROJ.k() : 1; return { x: (ev.clientX - r.left) / k, y: (ev.clientY - r.top) / k }; };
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
  function repeter(bouton, action) {
    let t1 = null, t2 = null;
    const stop = () => { clearTimeout(t1); clearInterval(t2); t1 = t2 = null; };
    bouton.addEventListener('pointerdown', ev => { ev.preventDefault(); stop(); action(); t1 = setTimeout(() => { t2 = setInterval(action, 90); }, 400); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => bouton.addEventListener(t, stop));
    bouton.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); action(); } });
  }
  const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const couleur = nom => getComputedStyle(document.documentElement).getPropertyValue(nom).trim() || '#16181d';

  Object.assign(ELY, { cadre, defis, reglage, lierReglages, el2, glisser, repeter, reduit, couleur });
})();
