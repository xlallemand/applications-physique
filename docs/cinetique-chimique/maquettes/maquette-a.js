/* ============================================================
   Maquette A : « départ puis arrivée » (flèches courbes en deux appuis)
   Toucher le départ (doublet non liant ou liaison) : il s'allume ;
   toucher l'atome d'arrivée : la flèche se dessine en arc (courbure automatique,
   côté et bombé réglables). Toucher une flèche la choisit (autre côté, bombée, supprimer).
   Outils « d », « a » (sites donneurs et accepteurs) et « Décompte » (électrons de valence).
   MAQ_A.monter(o) : o = { fig, ctrl, acte, hauteur, cours } → instance
   ============================================================ */
(function () {
  'use strict';
  const NB = MECA.NB;

  function monter(o) {
    const out = MECA.outil(o.fig, { acte: o.acte, hauteur: o.hauteur });
    const inst = { outil: out, erreurs: 0, sitesDemandes: false, charger };
    let mode = 'fleche', depart = null;

    o.ctrl.innerHTML = `
      <div class="mca-seg" role="group" aria-label="Outil">
        <button type="button" data-m="fleche" aria-pressed="true">↷ Flèche</button>
        <button type="button" data-m="d" aria-pressed="false">d <small>donneur</small></button>
        <button type="button" data-m="a" aria-pressed="false">a <small>accepteur</small></button>
        <button type="button" data-m="compte" aria-pressed="false">Décompte e<sup>−</sup></button>
      </div>
      <p class="mca-consigne" data-a="consigne" aria-live="polite"></p>
      <div class="mca-outils-fl" data-a="outilsFl" hidden><span>Flèche choisie</span>
        <button type="button" class="btn-small" data-f="cote">⤺ Autre côté</button>
        <button type="button" class="btn-small" data-f="plus">Plus bombée</button>
        <button type="button" class="btn-small" data-f="moins">Moins bombée</button>
        <button type="button" class="btn-small" data-f="suppr">✕ Supprimer</button></div>
      <div class="mca-actions">
        <button type="button" class="btn-primary" data-a="valider">Valider</button>
        <button type="button" class="btn-secondary" data-a="effacer">Tout effacer</button>
        <button type="button" class="btn-small" data-a="reponse" hidden>Afficher la réponse</button>
      </div>
      <div data-a="res" aria-live="polite"></div>`;
    const $ = a => o.ctrl.querySelector(`[data-a="${a}"]`);
    const res = $('res');

    const CONSIGNES = {
      fleche: `Touche le <b>départ</b> de la flèche (un doublet non liant ou une liaison), puis l'<b>atome d'arrivée</b>.`,
      d: `Touche chaque <b>site donneur</b> pour y poser «${NB}d${NB}» (touche-le encore pour l'enlever).`,
      a: `Touche chaque <b>site accepteur</b> pour y poser «${NB}a${NB}» (touche-le encore pour l'enlever).`,
      compte: `Touche un atome (réactifs ou produits)${NB}: son décompte d'électrons justifie sa charge.`,
    };
    function consigne(h) { $('consigne').innerHTML = h || CONSIGNES[mode]; }
    function outilsFleche() { $('outilsFl').hidden = out.choisie === null; }
    function effacerResultat() {
      out.resultat = null; out.sitesStatut = null; out.marques = []; out.opt.montrerNouvelles = false; res.innerHTML = '';
    }

    function changerMode(m) {
      mode = m; depart = null; out.sel = null; out.choisie = null; out.choix = [];
      o.ctrl.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m ? 'true' : 'false'));
      consigne(); outilsFleche(); out.rendre();
    }
    o.ctrl.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => changerMode(b.dataset.m); });

    // appui sur le dessin
    MQ.tap(out.fig, pt => {
      const A = out.A;
      if (mode === 'compte') {
        const s = out.toucher(pt, { types: ['at', 'q', 'dl'], cotes: ['r', 'p'] });
        if (!s) return;
        const p = s.cle.indexOf('P:') === 0, x = MECA.site(p ? s.cle.slice(2) : s.cle);
        out.choix = [(p ? 'P:' : '') + 'at:' + x.a];
        consigne(MECA.decompte(A, p ? 'p' : 'r', x.a));
        out.rendre();
        return;
      }
      if (mode === 'd' || mode === 'a') {
        const s = out.toucher(pt, { types: ['dl', 'li', 'at', 'q'] });
        if (!s) return;
        const i = out.sites.findIndex(x => x.cle === s.cle && x.k === mode);
        if (i >= 0) out.sites.splice(i, 1); else out.sites.push({ k: mode, cle: s.cle });
        effacerResultat(); out.rendre();
        return;
      }
      // mode flèche
      if (!depart) {
        const s = out.toucher(pt, { types: ['dl', 'li', 'at', 'q'] });
        const f = out.flecheEn(pt, 13);
        if (f !== null && (!s || s.d > 8)) {
          out.choisie = out.choisie === f ? null : f; out.sel = null;
          outilsFleche(); out.rendre();
          return;
        }
        out.choisie = null; outilsFleche();
        if (!s) { out.sel = null; consigne(); out.rendre(); return; }
        depart = s.cle; out.sel = depart;
        consigne(`Départ${NB}: ${MECA.nomSite(A, depart)}. Touche maintenant l'<b>atome d'arrivée</b> (ou le départ encore une fois pour annuler).`);
        out.rendre();
        return;
      }
      const s = out.toucher(pt, { types: ['at', 'dl', 'q', 'li'] });
      if (!s) { consigne(`Touche un atome des réactifs (ou le départ pour annuler).`); return; }
      if (s.cle === depart) { depart = null; out.sel = null; consigne(); out.rendre(); return; }
      const x = MECA.site(s.cle);
      if (x.t === 'li') { consigne(`Une flèche arrive sur un <b>atome</b>${NB}: celui qui reçoit le doublet. Touche l'atome d'arrivée.`); return; }
      if (MECA.atomesDe(depart).length === 1 && MECA.atomesDe(depart)[0] === x.a) { consigne(`La flèche part de cet atome${NB}: touche l'atome où elle arrive.`); return; }
      out.fleches.push({ de: depart, vers: x.a, c: out.nouvelleCouleur() });
      depart = null; out.sel = null; out.choisie = out.fleches.length - 1;
      effacerResultat(); consigne(); outilsFleche(); out.rendre();
    });

    // réglages de la flèche choisie
    o.ctrl.querySelectorAll('[data-f]').forEach(b => {
      b.onclick = () => {
        const f = out.fleches[out.choisie];
        if (!f) return;
        if (b.dataset.f === 'suppr') { out.fleches.splice(out.choisie, 1); out.choisie = null; effacerResultat(); }
        else if (b.dataset.f === 'cote') f.cote = -(f.cote || f._cote || 1);
        else f.h = Math.max(.5, Math.min(2.2, (f.h || 1) * (b.dataset.f === 'plus' ? 1.25 : .8)));
        outilsFleche(); out.rendre();
      };
    });

    $('valider').onclick = () => {
      depart = null; out.sel = null; out.choisie = null; outilsFleche();
      const ok = MQ.valider(inst, res);
      if (ok === false) $('reponse').hidden = false;
    };
    $('effacer').onclick = () => { out.fleches = []; out.sites = []; depart = null; out.sel = null; out.choisie = null; effacerResultat(); outilsFleche(); consigne(); out.rendre(); };
    $('reponse').onclick = () => { MQ.reponse(inst, res); outilsFleche(); };

    function charger(acte) {
      out.charger(acte); inst.erreurs = 0; depart = null; res.innerHTML = ''; $('reponse').hidden = true; changerMode('fleche');
    }
    consigne();
    return inst;
  }

  window.MAQ_A = { monter };
})();
