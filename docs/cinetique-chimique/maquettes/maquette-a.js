/* ============================================================
   Maquette A : « départ puis arrivée » (flèches courbes en deux appuis)
   Toucher le départ (doublet non liant ou liaison) : il s'allume ;
   toucher l'atome d'arrivée : la flèche se dessine (courbure automatique, placée pour
   recouvrir le moins possible le texte). Toucher une flèche la choisit : « Supprimer ».
   Outils selon la consigne (inst.reglages) : charges des produits à placer, δ à placer,
   sites « d » et « a » ; outil « Décompte » (électrons de valence) toujours présent.
   MAQ_A.monter(o) : o = { fig, ctrl, acte, hauteur, cours, reglages } → instance
   ============================================================ */
(function () {
  'use strict';
  const NB = MECA.NB;

  function monter(o) {
    const out = MECA.outil(o.fig, { acte: o.acte, hauteur: o.hauteur });
    const inst = { outil: out, erreurs: 0, sitesDemandes: false, reglages: Object.assign({}, MQ.REGLAGES_DEFAUT, o.reglages || {}), charger };
    let mode = 'fleche', depart = null;

    // outils proposés selon la consigne
    function outils() {
      const r = inst.reglages, L = [['fleche', '↷ Flèche']];
      if (r.charges === 'placer') L.push(['charges', '⊕ ⊖ <small>charges</small>']);
      if (r.deltas === 'placer') L.push(['delta', 'δ+ δ−']);
      if (r.sites) L.push(['d', 'd <small>donneur</small>'], ['a', 'a <small>accepteur</small>']);
      L.push(['compte', 'Décompte e<sup>−</sup>']);
      return L;
    }

    o.ctrl.innerHTML = `
      <div class="mca-seg" role="group" aria-label="Outil" data-a="modes"></div>
      <div class="mca-consigne" data-a="consigne" aria-live="polite"></div>
      <div class="mca-outils-fl" data-a="outilsFl" hidden><span>Flèche choisie</span>
        <button type="button" class="btn-small" data-f="suppr">✕ Supprimer la flèche</button></div>
      <div class="mca-actions">
        <button type="button" class="btn-primary" data-a="valider">Valider</button>
        <button type="button" class="btn-secondary" data-a="effacer">Tout effacer</button>
        <button type="button" class="btn-small" data-a="reponse" hidden>Afficher la réponse</button>
      </div>
      <div data-a="res" aria-live="polite"></div>`;
    const $ = a => o.ctrl.querySelector(`[data-a="${a}"]`);
    const res = $('res');

    function construireModes() {
      $('modes').innerHTML = outils().map(([m, t]) => `<button type="button" data-m="${m}" aria-pressed="${m === mode}">${t}</button>`).join('');
      o.ctrl.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => changerMode(b.dataset.m); });
    }

    const CONSIGNES = {
      fleche: [`Touche le <b>départ</b> de la flèche (un doublet non liant ou une liaison), puis l'<b>atome d'arrivée</b>.`],
      charges: [`Touche un atome <b>des produits</b> pour y placer sa charge${NB}: ⊕, puis ⊖, puis rien. L'outil «${NB}Décompte${NB}» compte ses électrons.`, 've'],
      delta: [`Touche un atome <b>des réactifs</b> engagé dans une liaison polarisée${NB}: δ+, puis δ−, puis rien. Compare les électronégativités.`, 'en'],
      d: [`Touche chaque <b>site donneur</b> pour y poser «${NB}d${NB}» (touche-le encore pour l'enlever).`],
      a: [`Touche chaque <b>site accepteur</b> pour y poser «${NB}a${NB}» (touche-le encore pour l'enlever).`],
      compte: [`Touche un atome (réactifs ou produits)${NB}: son décompte d'électrons justifie sa charge.`, 've'],
    };
    function consigne(h, classif) {
      const c = CONSIGNES[mode];
      const m = h ? classif : c[1];
      const chi = !h && mode === 'delta' ? `<br><b>${MQ.chiActe(out.A)}</b>` : '';
      $('consigne').innerHTML = `<p class="mca-p">${h || c[0]}${chi}</p>` + (m ? MQ.boutonClassif(m) : '');
      MQ.brancherClassif($('consigne'), inst);
    }
    function outilsFleche() { $('outilsFl').hidden = out.choisie === null; }
    function effacerResultat() {
      out.resultat = null; out.sitesStatut = null; out.chargesStatut = null; out.deltasStatut = null;
      out.marques = []; out.opt.montrerNouvelles = false; res.innerHTML = '';
    }

    function changerMode(m) {
      mode = m; depart = null; out.sel = null; out.choisie = null; out.choix = [];
      o.ctrl.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m ? 'true' : 'false'));
      consigne(); outilsFleche(); out.rendre();
    }

    // atome visé (id), sans les groupes d'atomes qui ne changent pas
    const atomeDe = s => MECA.site(s.cle.replace(/^P:/, '')).a;
    const estGroupe = (A, k, id) => { const a = A.cote(k).at[id]; return !a || (a.el || (MECA.VE[a.t] !== undefined ? a.t : 'R')) === 'R'; };

    // appui sur le dessin
    MQ.tap(out.fig, pt => {
      const A = out.A;
      if (mode === 'compte') {
        const s = out.toucher(pt, { types: ['at', 'q', 'dl'], cotes: ['r', 'p'] });
        if (!s) return;
        const p = s.cle.indexOf('P:') === 0, id = atomeDe(s);
        out.choix = [(p ? 'P:' : '') + 'at:' + id];
        consigne(MECA.decompte(A, p ? 'p' : 'r', id, p && inst.reglages.charges === 'placer'), 've');
        out.rendre();
        return;
      }
      if (mode === 'charges') {
        const s = out.toucher(pt, { types: ['at', 'q'], cotes: ['p'] });
        if (!s) return;
        const id = atomeDe(s);
        if (estGroupe(A, 'p', id)) { consigne(`${MECA.sous(A.p.at[id].t)} est un groupe d'atomes qui ne change pas${NB}: touche un atome.`, 've'); return; }
        const q = out.chargesPosees[id] || 0;
        const suiv = q === 0 ? 1 : q > 0 ? -1 : 0;
        if (suiv) out.chargesPosees[id] = suiv; else delete out.chargesPosees[id];
        effacerResultat(); consigne(); out.rendre();
        return;
      }
      if (mode === 'delta') {
        const s = out.toucher(pt, { types: ['at', 'q', 'dl'], cotes: ['r'] });
        if (!s) return;
        const id = atomeDe(s);
        if (estGroupe(A, 'r', id)) { consigne(`${MECA.sous(A.r.at[id].t)} est un groupe d'atomes qui ne change pas${NB}: touche un atome.`, 'en'); return; }
        const d = out.deltasPoses[id];
        const suiv = !d ? '+' : d === '+' ? '−' : null;
        if (suiv) out.deltasPoses[id] = suiv; else delete out.deltasPoses[id];
        effacerResultat(); consigne(); out.rendre();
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
      depart = null; out.sel = null; out.choisie = null;
      effacerResultat(); consigne(); outilsFleche(); out.rendre();
    });

    // suppression de la flèche choisie
    o.ctrl.querySelector('[data-f="suppr"]').onclick = () => {
      if (out.choisie === null) return;
      out.fleches.splice(out.choisie, 1); out.choisie = null; effacerResultat();
      outilsFleche(); out.rendre();
    };

    $('valider').onclick = () => {
      depart = null; out.sel = null; out.choisie = null; outilsFleche();
      const ok = MQ.valider(inst, res);
      if (ok === false) $('reponse').hidden = false;
    };
    $('effacer').onclick = () => {
      out.fleches = []; out.sites = []; out.chargesPosees = {}; out.deltasPoses = {};
      depart = null; out.sel = null; out.choisie = null; effacerResultat(); outilsFleche(); consigne(); out.rendre();
    };
    $('reponse').onclick = () => { MQ.reponse(inst, res); outilsFleche(); };

    function charger(acte) {
      MQ.appliquerReglages(inst);
      out.charger(acte); inst.erreurs = 0; depart = null; res.innerHTML = ''; $('reponse').hidden = true;
      mode = 'fleche'; construireModes(); changerMode('fleche');
    }
    charger(o.acte);
    return inst;
  }

  window.MAQ_A = { monter };
})();
