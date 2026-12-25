/* ============================================================
   Cadre des pages sur un écran de l'application « Mouvement des satellites et
   des planètes » (simulateur du module 1, animation du module 2), repris de
   diffraction-interferences/modules/sim.js (modèle : atome-ions/, cadreSim et defis).
   SPL.cadre(zone, cfg) → { $, zone, onglet, message, fig, tel(), courant() }
     cfg = { badge, titre, cls (classe ajoutée), bande (HTML au-dessus de la figure), bas (HTML sous la figure),
             onglets: [{ id, nom, sections: [ids], sectionsOrdi, tel (onglet du téléphone seulement),
                         ordi (onglet de l'ordinateur seulement) }],
             sections: [{ id, html }], surOnglet(id) }
     Ordinateur : figure à gauche, panneau à onglets à droite (≈ 330 px).
     Téléphone (< 900 px) : figure en haut, panneau à onglets dessous, dans l'écran.
   SPL.defis(zone, liste, opts) → { verifier(etat), faits, tousFaits() }
     liste = [{ t (texte), ok(etat), preparer() }] ; cochés tout seuls, dans n'importe quel ordre ;
     un défi peut avoir une question à poser une fois la situation obtenue : question = { q, choix, bonne, indice } ;
     opts.cle : clé du navigateur où sont gardés les défis réussis (page cochée quand ils le sont tous) ;
     opts.surChangement(réussis, ouverts), opts.bilan (HTML affiché quand tout est réussi),
     opts.apres(i, zoneTexte, fait) : appelé après l'affichage du texte du défi i (champ de réponse…).
   SPL.reglage(o) → HTML d'un curseur : o = { id, nom, min, max, pas, val, aff(v) }
   SPL.lierReglages(zone, defs, rappel) → { lire(), mettre(id, val) } : defs = { id: { aff(v) } },
     rappel(valeurs) à chaque mouvement d'un curseur
   SPL.el2(tag, attrs, parent)   élément SVG (attrs.text : texte)
   SPL.glisser(cont, choisir)    glisser au doigt ou à la souris sur la figure : choisir(pt) → null ou
     { move(pt), fin(pt, type) } ; pt en px dans le conteneur (qui garde la capture du pointeur)
   SPL.repeter(bouton, action)   appui maintenu : l'action se répète (flèches)
   SPL.reduit()                  vrai si l'utilisateur demande moins d'animations
   SPL.couleur(nom)              valeur d'une variable de assets/theme.css (pour un canvas)
   ============================================================ */
(function () {
  'use strict';
  const SPL = window.SPL;

  /* ---------- Cadre ---------- */
  function cadre(zone, cfg) {
    zone.innerHTML = `<div class="sp-sim${cfg.cls ? " " + cfg.cls : ""}">
      <div class="er-card sp-sim-tete">
        <div class="sp-sim-titre"><span class="er-badge">${cfg.badge}</span><h2 class="er-titre">${cfg.titre}</h2></div>
        <span data-plein></span>
      </div>
      <div class="sp-sim-corps">
        <div class="er-card sp-sim-scene">
          ${cfg.bande ? `<div class="sp-sim-bande">${cfg.bande}</div>` : ''}
          <div class="sp-sim-fig" data-a="fig"></div>
          ${cfg.bas ? `<div class="sp-sim-bas">${cfg.bas}</div>` : ''}
          <div class="sp-sim-msg" data-a="msg" aria-live="polite"></div>
        </div>
        <aside class="er-card sp-sim-panneau" aria-label="Réglages">
          <div class="sp-sim-onglets" role="tablist">${cfg.onglets.map(o => `<button type="button" role="tab" data-o="${o.id}" aria-selected="false"${o.tel ? ' data-tel' : ''}${o.ordi ? ' data-ordi' : ''}>${o.nom}</button>`).join('')}</div>
          <div class="sp-sim-blocs">${cfg.sections.map(s => `<section class="sp-sim-bloc" data-s="${s.id}">${s.html}</section>`).join('')}</div>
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
      if (pe) (mq.matches ? zone.querySelector('.sp-sim-onglets') : zone.querySelector('.sp-sim-tete')).appendChild(pe);
    };
    setTimeout(placer, 0);
    if (mq.addEventListener) mq.addEventListener('change', placer); else mq.addListener(placer);
    onglet(courant);
    function message(h, type) {
      const m = $('msg');
      if (!h) { m.innerHTML = ''; return; }
      const cls = type === 'refus' ? 'callout-danger' : type === 'ok' ? 'callout-success' : 'callout-accent';
      m.innerHTML = `<div class="${cls} sp-sim-msg-in">${h}</div>`;
    }
    return { $, zone, onglet, message, fig: $('fig'), tel: () => mq.matches, courant: () => courant };
  }

  /* ---------- Défis « À essayer » ---------- */
  function defis(zone, liste, opts) {
    opts = opts || {};
    zone.innerHTML = `<div class="sp-defis-puces" role="tablist" aria-label="Défis">${liste.map((d, i) => `<button type="button" role="tab" class="sp-puce" data-p="${i}" aria-selected="false" aria-label="Défi ${i + 1}">${i + 1}</button>`).join('')}</div>
      <div class="sp-defi-t" data-a="defiTexte"></div><div class="sp-defis-bilan" data-a="bilanDefis" aria-live="polite"></div>`;
    // défis déjà réussis, gardés dans le navigateur
    let garde = {};
    try { garde = (opts.cle && JSON.parse(localStorage.getItem(opts.cle))) || {}; } catch (e) { /* stockage indisponible */ }
    const sauver = () => {
      if (!opts.cle) return;
      try { localStorage.setItem(opts.cle, JSON.stringify(faits.reduce((r, x, i) => (x ? Object.assign(r, { [i + 1]: true }) : r), {}))); } catch (e) { /* rien */ }
    };
    const faits = liste.map((d, i) => garde[i + 1] === true), obtenus = liste.map(() => false), puces = Array.from(zone.querySelectorAll('.sp-puce'));
    let choisi = 0, marque = false;
    function choisir(i) {
      choisi = i;
      puces.forEach((p, k) => p.setAttribute('aria-selected', k === i ? 'true' : 'false'));
      const d = liste[i];
      zone.querySelector('[data-a="defiTexte"]').innerHTML = `<p>${faits[i] ? '<b class="sp-ok">✓ Réussi :</b> ' : ''}${d.t}</p>${faits[i] ? '' : obtenus[i] ? questionHTML(d.question) : d.preparer ? '<button type="button" class="btn-small sp-essayer" data-go>Essayer</button>' : ''}`;
      const go = zone.querySelector('[data-go]');
      if (go) go.onclick = () => d.preparer();
      if (opts.apres) opts.apres(i, zone.querySelector('[data-a="defiTexte"]'), faits[i]);
      zone.querySelectorAll('.sp-defi-q [data-rep]').forEach(b => { b.onclick = () => repondre(i, b.dataset.rep); });
    }
    const questionHTML = q => `<div class="sp-defi-q"><p><b class="sp-ok">Situation obtenue.</b> ${q.q}</p>
      <div class="sp-defi-choix">${q.choix.map(c => `<button type="button" class="btn-secondary" data-rep="${c.id}">${c.t}</button>`).join('')}</div>
      <p class="sp-defi-ind" data-a="indice" aria-live="polite"></p></div>`;
    function repondre(i, id) {
      const q = liste[i].question;
      if (id !== q.bonne) { zone.querySelector('[data-a="indice"]').innerHTML = `<b class="er-ko">Ce n'est pas ça.</b> ${q.indice}`; return; }
      faits[i] = true;
      apres([i], []);
    }
    // état des pastilles et bilan
    function marquer() {
      puces.forEach((p, i) => {
        p.classList.toggle('fait', faits[i]);
        p.setAttribute('aria-label', `Défi ${i + 1}${faits[i] ? ', réussi' : ''}`);
      });
      if (faits.every(Boolean)) {
        zone.querySelector('[data-a="bilanDefis"]').innerHTML = opts.bilan ? `<div class="callout-success sp-sim-msg-in">${opts.bilan}</div>` : '';
        if (!marque) { marque = true; window.SOM.marquer({ fait: true }); }
      }
    }
    // des défis réussis, ou une question ouverte : on montre la question à poser, sinon le défi suivant pas encore fait
    function apres(reussis, ouverts) {
      if (reussis.length) sauver();
      const der = reussis.length ? reussis[reussis.length - 1] : choisi, suivant = faits.findIndex((f, i) => !f && i > der);
      const aRepondre = obtenus[choisi] && !faits[choisi] ? choisi : obtenus.findIndex((o, i) => o && !faits[i]);
      choisir(aRepondre >= 0 ? aRepondre : suivant >= 0 ? suivant : faits.indexOf(false) >= 0 ? faits.indexOf(false) : der);
      marquer();
      if (opts.surChangement) opts.surChangement(reussis, ouverts);
    }
    puces.forEach((p, i) => { p.onclick = () => choisir(i); });
    choisir(Math.max(0, faits.indexOf(false)));
    marquer();
    function verifier(etat) {
      const reussis = [], ouverts = [];
      liste.forEach((d, i) => {
        if (faits[i] || obtenus[i] || !d.ok(etat)) return;
        if (d.question) { obtenus[i] = true; ouverts.push(i); } else { faits[i] = true; reussis.push(i); }
      });
      if (reussis.length || ouverts.length) apres(reussis, ouverts);
    }
    return { verifier, faits, choisi: () => choisi, tousFaits: () => faits.every(Boolean) };
  }

  /* ---------- Curseur de réglage (étiquette, valeur affichée, input range) ---------- */
  function reglage(o) {
    return `<label class="sp-reglage"><span class="sp-reglage-l"><span>${o.nom}</span><b data-v="${o.id}"></b></span>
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
  function repeter(bouton, action) {
    let t1 = null, t2 = null;
    const stop = () => { clearTimeout(t1); clearInterval(t2); t1 = t2 = null; };
    bouton.addEventListener('pointerdown', ev => { ev.preventDefault(); stop(); action(); t1 = setTimeout(() => { t2 = setInterval(action, 90); }, 400); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => bouton.addEventListener(t, stop));
    bouton.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); action(); } });
  }
  const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const couleur = nom => getComputedStyle(document.documentElement).getPropertyValue(nom).trim() || '#16181d';

  Object.assign(SPL, { cadre, defis, reglage, lierReglages, el2, glisser, repeter, reduit, couleur });
})();
