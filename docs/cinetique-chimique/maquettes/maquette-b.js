/* ============================================================
   Maquette B : « glisser la flèche »
   On glisse du doublet (ou de la liaison) vers l'atome d'arrivée : la flèche suit
   le doigt et se colle à l'atome le plus proche (aimantation). Au doigt fin :
   listes des départs et des arrivées à toucher. Gomme : toucher une flèche l'efface.
   Sites : jetons « d » et « a » à glisser sur le dessin (ou toucher le jeton puis le site).
   Maquette non retenue (choix du professeur : C dans le cours, A ailleurs) : seule la consigne
   « sites d et a demandés » y est prise en compte (charges et δ toujours donnés).
   MAQ_B.monter(o) : o = { fig, ctrl, acte, hauteur, cours, reglages } → instance
   ============================================================ */
(function () {
  'use strict';
  const NB = MECA.NB;

  function monter(o) {
    const out = MECA.outil(o.fig, { acte: o.acte, hauteur: o.hauteur });
    const r0 = o.reglages || {};
    const inst = { outil: out, erreurs: 0, sitesDemandes: false, reglages: Object.assign({}, MQ.REGLAGES_DEFAUT, { sites: !!r0.sites }), charger };
    let gomme = false, departListe = null, jeton = null, compte = false;
    out.fig.style.touchAction = 'none';

    o.ctrl.innerHTML = `
      <p class="mca-consigne" data-a="consigne" aria-live="polite"></p>
      <div class="mca-seg" role="group" aria-label="Outil">
        <button type="button" data-g="gomme" aria-pressed="false">⌫ Gomme</button>
        <button type="button" data-g="compte" aria-pressed="false">Décompte e<sup>−</sup></button>
      </div>
      <div class="mca-jetons" data-a="jetons"><span class="mca-p">Sites${NB}:</span>
        <button type="button" class="mca-jeton" data-j="d" aria-pressed="false" aria-label="Jeton d : site donneur, à glisser sur le dessin">d</button>
        <button type="button" class="mca-jeton" data-j="a" aria-pressed="false" aria-label="Jeton a : site accepteur, à glisser sur le dessin">a</button>
        <span class="mca-p mca-discret">à glisser sur le site</span></div>
      <div class="mca-actions">
        <button type="button" class="btn-primary" data-a="valider">Valider</button>
        <button type="button" class="btn-secondary" data-a="effacer">Tout effacer</button>
        <button type="button" class="btn-small" data-a="reponse" hidden>Afficher la réponse</button>
      </div>
      <div data-a="res" aria-live="polite"></div>
      <details class="mca-details" data-a="details"${o.cours ? '' : ' open'}><summary class="mca-lab">Au doigt fin${NB}: départs et arrivées à toucher</summary>
        <div class="mca-listes"><div class="mca-liste" data-a="departs"></div><div class="mca-liste" data-a="arrivees"></div></div></details>`;
    const $ = a => o.ctrl.querySelector(`[data-a="${a}"]`);
    const res = $('res');
    const CONSIGNE = `<b>Glisse</b> du départ (doublet non liant ou liaison) jusqu'à l'<b>atome d'arrivée</b>${NB}: la flèche se colle à l'atome le plus proche.`;
    const consigne = h => { $('consigne').innerHTML = h || (gomme ? 'Gomme${NB}: touche une flèche ou un «${NB}d${NB}» / «${NB}a${NB}» pour l\'effacer.'.replace(/\$\{NB\}/g, NB) : compte ? `Touche un atome (réactifs ou produits)${NB}: son décompte d'électrons justifie sa charge.` : CONSIGNE); };
    function effacerResultat() { out.resultat = null; out.sitesStatut = null; out.marques = []; out.opt.montrerNouvelles = false; res.innerHTML = ''; }

    // listes des départs et des arrivées
    function listes() {
      const L = MQ.listeSites(out.A);
      $('departs').innerHTML = '<p class="mca-lab">Départ</p>' + L.departs.map(d => `<button type="button" class="mca-item" data-dep="${d.cle}" aria-pressed="false">${d.t}</button>`).join('');
      $('arrivees').innerHTML = '<p class="mca-lab">Arrivée</p>' + L.arrivees.map(a => `<button type="button" class="mca-item" data-arr="${a.id}" disabled>${a.t}</button>`).join('');
      o.ctrl.querySelectorAll('[data-dep]').forEach(b => {
        b.onclick = () => {
          departListe = departListe === b.dataset.dep ? null : b.dataset.dep;
          o.ctrl.querySelectorAll('[data-dep]').forEach(x => x.setAttribute('aria-pressed', x.dataset.dep === departListe ? 'true' : 'false'));
          o.ctrl.querySelectorAll('[data-arr]').forEach(x => { x.disabled = !departListe; });
          out.sel = departListe; out.rendre();
          consigne(departListe ? `Départ${NB}: ${MECA.nomSite(out.A, departListe)}. Touche l'arrivée dans la liste.` : null);
        };
      });
      o.ctrl.querySelectorAll('[data-arr]').forEach(b => {
        b.onclick = () => {
          if (!departListe) return;
          ajouter(departListe, b.dataset.arr);
          departListe = null; out.sel = null;
          o.ctrl.querySelectorAll('[data-dep]').forEach(x => x.setAttribute('aria-pressed', 'false'));
          o.ctrl.querySelectorAll('[data-arr]').forEach(x => { x.disabled = true; });
          consigne(); out.rendre();
        };
      });
    }
    function ajouter(de, vers) {
      if (MECA.atomesDe(de).length === 1 && MECA.atomesDe(de)[0] === vers) { consigne(`La flèche doit arriver sur un autre atome.`); return; }
      out.fleches.push({ de, vers, c: out.nouvelleCouleur() });
      effacerResultat();
    }

    // glisser sur le dessin
    out.fig.addEventListener('pointerdown', ev => {
      const pt = out.pointe(ev);
      if (compte) {
        const s = out.toucher(pt, { types: ['at', 'q', 'dl'], cotes: ['r', 'p'] });
        if (!s) return;
        const p = s.cle.indexOf('P:') === 0, x = MECA.site(p ? s.cle.slice(2) : s.cle);
        out.choix = [(p ? 'P:' : '') + 'at:' + x.a];
        consigne(MECA.decompte(out.A, p ? 'p' : 'r', x.a)); out.rendre();
        return;
      }
      if (jeton) { poserJeton(pt); return; }
      if (gomme) {
        const f = out.flecheEn(pt, 16);
        if (f !== null) { out.fleches.splice(f, 1); effacerResultat(); out.rendre(); return; }
        const s = out.toucher(pt);
        if (s) { const i = out.sites.findIndex(x => x.cle === s.cle); if (i >= 0) { out.sites.splice(i, 1); effacerResultat(); out.rendre(); } }
        return;
      }
      const s = out.toucher(pt, { types: ['dl', 'li', 'at', 'q'] });
      if (!s) return;
      ev.preventDefault();
      try { out.fig.setPointerCapture(ev.pointerId); } catch (e) { /* rien */ }
      const sauf = MECA.atomesDe(s.cle).length === 1 && MECA.site(s.cle).t !== 'li' ? MECA.atomesDe(s.cle) : [];
      out.apercu = { de: s.cle, pt, cible: null, c: out.nouvelleCouleur() };
      out.sel = s.cle; out.rendre();
      const d0 = pt;
      const bouger = e2 => {
        const q = out.pointe(e2);
        out.apercu.pt = q;
        out.apercu.cible = Math.hypot(q.x - d0.x, q.y - d0.y) > 14 ? out.cibleProche(q, 40, sauf) : null;
        out.rendre();
      };
      const finir = e2 => {
        out.fig.removeEventListener('pointermove', bouger);
        out.fig.removeEventListener('pointerup', finir);
        out.fig.removeEventListener('pointercancel', finir);
        const ap = out.apercu, q = out.pointe(e2);
        out.apercu = null; out.sel = null;
        if (ap.cible && e2.type === 'pointerup') { ajouter(ap.de, ap.cible); consigne(); }
        else if (Math.hypot(q.x - d0.x, q.y - d0.y) < 14) consigne(`Garde le doigt appuyé et <b>glisse</b> depuis ${MECA.nomSite(out.A, ap.de)} jusqu'à l'atome d'arrivée (ou utilise les listes en bas).`);
        out.rendre();
      };
      out.fig.addEventListener('pointermove', bouger);
      out.fig.addEventListener('pointerup', finir);
      out.fig.addEventListener('pointercancel', finir);
    });

    // jetons d et a : glisser sur le dessin, ou toucher le jeton puis le site
    function poserJeton(pt) {
      const s = out.toucher(pt, { types: ['dl', 'li', 'at', 'q'] });
      if (s) {
        const i = out.sites.findIndex(x => x.cle === s.cle && x.k === jeton);
        if (i < 0) out.sites.push({ k: jeton, cle: s.cle });
        effacerResultat();
      }
      jeton = null;
      o.ctrl.querySelectorAll('[data-j]').forEach(x => x.setAttribute('aria-pressed', 'false'));
      consigne(); out.rendre();
    }
    o.ctrl.querySelectorAll('[data-j]').forEach(b => {
      b.addEventListener('pointerdown', ev => {
        ev.preventDefault();
        const k = b.dataset.j;
        const fant = document.createElement('div');
        fant.className = 'mca-fantome'; fant.textContent = k;
        const placer = e => { fant.style.left = e.clientX + 'px'; fant.style.top = e.clientY + 'px'; };
        let bouge = false;
        const d0 = { x: ev.clientX, y: ev.clientY };
        const mv = e => { if (!bouge && Math.hypot(e.clientX - d0.x, e.clientY - d0.y) > 8) { bouge = true; document.body.appendChild(fant); } if (bouge) placer(e); };
        const up = e => {
          document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
          fant.remove();
          if (!bouge) {   // simple toucher : le jeton attend le site
            jeton = jeton === k ? null : k;
            o.ctrl.querySelectorAll('[data-j]').forEach(x => x.setAttribute('aria-pressed', x.dataset.j === jeton ? 'true' : 'false'));
            consigne(jeton ? `Touche le site où poser «${NB}${k}${NB}».` : null);
            return;
          }
          const r = out.fig.getBoundingClientRect();
          if (e.type === 'pointerup' && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) { jeton = k; poserJeton({ x: e.clientX - r.left, y: e.clientY - r.top }); }
        };
        document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
      });
    });

    o.ctrl.querySelectorAll('[data-g]').forEach(b => {
      b.onclick = () => {
        const on = b.getAttribute('aria-pressed') !== 'true';
        o.ctrl.querySelectorAll('[data-g]').forEach(x => x.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        gomme = b.dataset.g === 'gomme' && on; compte = b.dataset.g === 'compte' && on;
        out.choix = []; consigne(); out.rendre();
      };
    });
    $('valider').onclick = () => { const ok = MQ.valider(inst, res); if (ok === false) $('reponse').hidden = false; };
    $('effacer').onclick = () => { out.fleches = []; out.sites = []; effacerResultat(); consigne(); out.rendre(); };
    $('reponse').onclick = () => MQ.reponse(inst, res);

    function charger(acte) {
      MQ.appliquerReglages(inst); $('jetons').hidden = !inst.sitesDemandes;
      out.charger(acte); inst.erreurs = 0; departListe = null; jeton = null; res.innerHTML = ''; $('reponse').hidden = true;
      out.choix = []; listes(); consigne(); out.rendre();
    }
    MQ.appliquerReglages(inst); $('jetons').hidden = !inst.sitesDemandes;
    listes(); consigne();
    return inst;
  }

  window.MAQ_B = { monter };
})();
