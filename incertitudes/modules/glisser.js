/* ============================================================
   Étiquettes à glisser dans des cases (applications « Incertitudes de mesure » ; styles : inc.css).
   Souris ou doigt : on glisse l'étiquette dans la case. Ou bien : on touche l'étiquette, puis la case
   (clavier : Entrée). Toucher une étiquette déjà posée la renvoie dans la réserve.
   INC.etiquettes(zone, { html, chips: [{ id, h, nom }], change() })
     html : contenu avec des cases INC.laCase(id, nom)
     → { valeurs() : { case: id de l'étiquette }, poser(case, id), bloquer(), marquer(case, faux) }
   INC.partieGlisser(p)   partie de question : p.html, p.chips, p.bonnes { case: id }, p.bouton (texte),
     p.verif(valeurs) → { case: message } pour chaque case fausse ({} si tout est juste)
     p.apres(zone, fini)  suite de la réussite (facultatif) : affiche quelque chose, puis appelle fini()
   ============================================================ */
(function () {
  'use strict';
  const INC = window.INC;
  const { el, melanger, secouer } = INC;
  const laCase = (id, nom) => `<span class="sti-case" data-case="${id}" role="button" tabindex="0" aria-label="${nom || 'case à compléter'} : vide" data-nom="${nom || 'case à compléter'}"></span>`;

  function etiquettes(zone, o) {
    const box = el('div', 'sti-gl', `<div class="sti-gl-cadre">${o.html}</div><p class="sti-gl-aide">Glisse les étiquettes dans les cases, ou touche une étiquette puis une case.</p><div class="sti-gl-reserve" aria-label="Étiquettes"></div>`);
    zone.appendChild(box);
    const reserve = box.querySelector('.sti-gl-reserve'), cases = Array.from(box.querySelectorAll('[data-case]'));
    let choisie = null, fige = false;
    const etqs = melanger(o.chips).map(c => {
      const b = el('button', 'sti-etq', c.h);
      b.type = 'button'; b.dataset.id = c.id; b.setAttribute('aria-pressed', 'false');
      reserve.appendChild(b);
      return b;
    });
    const dedans = c => c.querySelector('.sti-etq');
    const nommer = () => cases.forEach(c => { const e = dedans(c); c.classList.toggle('pleine', !!e); c.setAttribute('aria-label', `${c.dataset.nom} : ${e ? e.textContent : 'vide'}`); });
    function choisir(b) {
      choisie = b;
      etqs.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      box.classList.toggle('attente', !!b);
    }
    function changer() { cases.forEach(c => c.classList.remove('ko')); nommer(); if (o.change) o.change(); }
    function poser(c, b) {
      const anc = dedans(c), origine = b.closest('[data-case]');
      // case déjà remplie : les deux étiquettes s'échangent, ou l'ancienne retourne dans la réserve
      if (anc && anc !== b) (origine || reserve).appendChild(anc);
      c.appendChild(b); choisir(null); changer();
    }
    const retirer = b => { reserve.appendChild(b); choisir(null); changer(); };

    // glisser : l'étiquette suit le doigt ; moins de 6 px de déplacement : simple appui
    etqs.forEach(b => {
      let sansClic = false;
      b.addEventListener('pointerdown', ev => {
        if (fige || (ev.button && ev.button !== 0)) return;
        const x0 = ev.clientX, y0 = ev.clientY; let f = null, sur = null;
        try { b.setPointerCapture(ev.pointerId); } catch (e) { /* rien */ }
        const viser = e => { const t = document.elementFromPoint(e.clientX, e.clientY), c = t && t.closest('[data-case]'); return c && box.contains(c) ? c : null; };
        const bouger = e => {
          if (!f && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return;
          if (!f) { const r = b.getBoundingClientRect(); f = b.cloneNode(true); f.className = 'sti-etq sti-fantome'; f.style.width = r.width + 'px'; f.dx = x0 - r.left; f.dy = y0 - r.top; document.body.appendChild(f); b.classList.add('partie'); }
          f.style.left = e.clientX - f.dx + 'px'; f.style.top = e.clientY - f.dy + 'px';
          const c = viser(e);
          if (c !== sur) { if (sur) sur.classList.remove('survol'); if (c) c.classList.add('survol'); sur = c; }
        };
        const finir = e => {
          b.removeEventListener('pointermove', bouger); b.removeEventListener('pointerup', finir); b.removeEventListener('pointercancel', finir);
          if (!f) return;
          f.remove(); b.classList.remove('partie'); if (sur) sur.classList.remove('survol');
          sansClic = true; setTimeout(() => { sansClic = false; }, 60);
          if (e.type === 'pointercancel') return;
          const c = viser(e);
          if (c) poser(c, b); else if (b.closest('[data-case]')) retirer(b);
        };
        b.addEventListener('pointermove', bouger); b.addEventListener('pointerup', finir); b.addEventListener('pointercancel', finir);
      });
      b.addEventListener('click', ev => {
        ev.stopPropagation();
        if (fige || sansClic) return;
        const c = b.closest('[data-case]');
        if (c) { if (choisie && choisie !== b) poser(c, choisie); else retirer(b); } else choisir(choisie === b ? null : b);
      });
    });
    cases.forEach(c => {
      const appui = () => { if (fige) return; const e = dedans(c); if (choisie) poser(c, choisie); else if (e) retirer(e); };
      c.addEventListener('click', appui);
      c.addEventListener('keydown', ev => { if (ev.target === c && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); appui(); } });
    });
    return {
      box,
      valeurs() { const v = {}; cases.forEach(c => { const e = dedans(c); v[c.dataset.case] = e ? e.dataset.id : null; }); return v; },
      poser(id, chip) { poser(cases.find(c => c.dataset.case === id), etqs.find(b => b.dataset.id === chip)); },
      marquer(id, faux) { cases.find(c => c.dataset.case === id).classList.toggle('ko', faux); },
      bloquer() { fige = true; choisir(null); box.classList.add('fige'); etqs.forEach(b => { b.disabled = true; }); cases.forEach(c => c.removeAttribute('tabindex')); },
    };
  }

  function partieGlisser(p) {
    return Object.assign(p, { type: 'perso', glisser: true, monter(zone, api) {
      const E = etiquettes(zone, { html: p.html, chips: p.chips, change: () => api.effacer() });
      const a = el('div', 'er-actions ph-actions-partie', `<button type="button" class="btn-primary">${p.bouton || 'Valider'}</button>`), suite = el('div', 'sti-apres');
      zone.appendChild(a); zone.appendChild(suite);
      const bv = a.querySelector('button');
      const finir = fini => { E.bloquer(); a.remove(); if (p.apres) p.apres(suite, fini); else fini(); };
      bv.onclick = () => {
        if (api.fini()) return;
        const v = E.valeurs(), vides = Object.keys(v).filter(k => !v[k]);
        if (vides.length) { secouer(E.box); api.message(vides.length > 1 ? `Il reste ${vides.length} cases vides.` : 'Il reste une case vide.'); return; }
        const f = p.verif ? p.verif(v) : Object.fromEntries(Object.keys(v).filter(k => v[k] !== p.bonnes[k]).map(k => [k, ''])), ids = Object.keys(f);
        Object.keys(v).forEach(k => E.marquer(k, ids.includes(k)));
        if (ids.length) { api.erreur(ids.map(k => f[k]).filter((t, i, l) => t && l.indexOf(t) === i).slice(0, 2).join('<br>') || 'Les cases en rouge sont fausses.'); secouer(E.box); return; }
        finir(() => { if (!api.fini()) api.reussi(); });
      };
      return { E, montrer() { Object.keys(p.bonnes).forEach(k => { if (E.valeurs()[k] !== p.bonnes[k]) E.poser(k, p.bonnes[k]); }); finir(() => {}); } };
    } });
  }
  Object.assign(INC, { laCase, etiquettes, partieGlisser });
})();
