/* ============================================================
   Atelier « dessiner les flèches courbes » (module 4), sur un écran.
   Outil A de assets/orga-meca.js (« départ puis arrivée », choix du professeur) sur la banque
   d'actes CCH.ACTES (mecanismes.js) : exemples du cours puis mécanismes des exercices.
   Zone de gauche : menu déroulant des actes (exemples du cours, mécanismes des exercices, ✓ une fois réussi),
   au-dessus de l'acte dessiné. Onglet « Flèches » : outil, puis consigne réglable : sites « d » / « a » demandés, charges des produits à placer, δ à placer
   (seulement pour les actes dont une liaison polarisée est marquée).
   Défis, dans n'importe quel ordre : un acte à une flèche, un acte à deux flèches, un acte avec les
   sites, un acte en plaçant les charges, un acte en plaçant les δ, toutes les étapes d'un même mécanisme.
   CCH.atelierMeca(zone)
   ============================================================ */
(function () {
  'use strict';
  const CCH = window.CCH, MECA = window.MECA;
  const NB = ' ';
  // mécanismes en plusieurs étapes (défi 6)
  const MECANISMES = [
    { nom: 'Addition de HBr (ex. 3)', ids: ['ex3a', 'ex3b'] }, { nom: 'SN1 (ex. 28)', ids: ['sn1a', 'sn1b'] },
    { nom: 'Addition de HCl', ids: ['hcl1', 'hcl2'] }, { nom: 'Époxyde (ex. 22)', ids: ['ex22a', 'ex22b'] },
    { nom: 'Ion phosphonium (ex. 25)', ids: ['ex25a', 'ex25b'] }, { nom: 'Diméthyléther (ex. 26)', ids: ['alcool', 'ex26b', 'ex26c'] },
  ];
  const COURS_IDS = ['ex1', 'ex2', 'ex2b', 'ex3a', 'ex3b', 'ex4'];
  const aDeltas = a => a.r.atomes.some(x => x.delta);

  function atelierMeca(zone) {
    // menu déroulant des actes, en deux groupes ; « ✓ » ajouté au libellé d'un acte réussi
    const libelle = (a, ok) => `${a.nom} · ${a.titreTexte}${ok ? ' ✓' : ''}`;
    const option = a => `<option value="${a.id}">${libelle(a)}</option>`;
    const menuActes = `<label class="cch-mc-sel"><span>Mécanisme</span><select data-a="choix" aria-label="Choisir un mécanisme">
        <optgroup label="Exemples du cours">${CCH.ACTES.filter(a => COURS_IDS.indexOf(a.id) >= 0).map(option).join('')}</optgroup>
        <optgroup label="Mécanismes des exercices">${CCH.ACTES.filter(a => COURS_IDS.indexOf(a.id) < 0).map(option).join('')}</optgroup>
      </select></label>`;
    const consigne = `<label class="cch-cocher"><input type="checkbox" data-r="sites"> Sites donneurs «${NB}d${NB}» et accepteurs «${NB}a${NB}» demandés</label>
      <label class="cch-cocher"><input type="checkbox" data-r="charges"> Charges des produits à placer</label>
      <label class="cch-cocher"><input type="checkbox" data-r="deltas"> δ+ et δ− à placer <small>(liaison polarisée)</small></label>`;
    const bilanHTML = `<div class="cch-bilan">
      <div class="cle"><p>Une flèche courbe représente le <b>mouvement d'un doublet</b>${NB}: elle part d'un doublet non liant ou d'une liaison et arrive sur un atome.</p></div>
      <div class="cle"><p><b>Formation</b> d'une liaison${NB}: du site donneur (d) vers le site accepteur (a, charge + ou δ+). <b>Rupture</b>${NB}: de la liaison vers l'atome le plus électronégatif, qui garde le doublet.</p></div>
      <div class="cle"><p>Charges des produits${NB}: décompte des électrons de valence «${NB}à lui${NB}» de chaque atome.</p></div></div>`;
    const C_ = CCH.cadre(zone, {
      badge: 'MODULE 4 · ATELIER', titre: 'Dessiner les flèches courbes', cls: 'cch-mc',
      bande: `${menuActes}<div class="cch-bande" data-a="titre"></div>`,
      onglets: [
        { id: 'outil', nom: 'Flèches', sections: ['outil', 'consigne'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'outil', html: '<div class="cch-mc-ctrl" data-a="ctrl"></div>' },
        { id: 'consigne', html: `<p class="cch-p cch-petit"><b>Consigne</b></p>${consigne}` },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: bilanHTML },
      ],
    });
    const $ = C_.$;
    const ctrl = $('ctrl');
    C_.fig.classList.add('cch-mc-fig');

    /* ---------- état ---------- */
    const st = { acte: CCH.ACTES[0], reglages: { charges: 'donnees', deltas: 'donnes', sites: false }, reussis: {} };
    // réussites : { id: { une: true, sites, charges, deltas } }
    const inst = MECA.outilA({ fig: C_.fig, ctrl, acte: st.acte, hauteur: 'fixe', reglages: st.reglages });

    function lireReglages() {
      const v = k => zone.querySelector(`[data-r="${k}"]`).checked;
      const dPossible = aDeltas(st.acte);
      const cd = zone.querySelector('[data-r="deltas"]');
      cd.disabled = !dPossible; cd.closest('label').style.opacity = dPossible ? '' : '.5';
      st.reglages = { sites: v('sites'), charges: v('charges') ? 'placer' : 'donnees', deltas: v('deltas') && dPossible ? 'placer' : 'donnes' };
    }
    function charger(id) {
      st.acte = CCH.acte(id) || CCH.ACTES[0];
      lireReglages();
      inst.reglages = Object.assign({}, st.reglages);
      inst.charger(st.acte);
      $('choix').value = st.acte.id;
      $('titre').innerHTML = `<span><b>${st.acte.nom}</b> · ${st.acte.titre}</span><span>${consigneTexte()}</span>`;
      C_.message('');
    }
    function consigneTexte() {
      const r = st.reglages, l = ['les flèches courbes'];
      if (r.deltas === 'placer') l.unshift('δ+ et δ−');
      if (r.charges === 'placer') l.push('les charges des produits');
      if (r.sites) l.push('les sites d et a');
      return `À placer${NB}: ${l.join(', ').replace(/, ([^,]*)$/, ' et $1')}.`;
    }
    $('choix').onchange = () => { charger($('choix').value); C_.onglet('outil'); };
    zone.querySelectorAll('[data-r]').forEach(i => { i.onchange = () => charger(st.acte.id); });

    // après chaque validation de l'outil : réussite enregistrée si le résultat est juste
    ctrl.querySelector('[data-a="valider"]').addEventListener('click', () => {
      if (!ctrl.querySelector('[data-a="res"] .callout-success')) return;
      const r = st.reussis[st.acte.id] = st.reussis[st.acte.id] || {};
      r.une = true;
      if (st.reglages.sites) r.sites = true;
      if (st.reglages.charges === 'placer') r.charges = true;
      if (st.reglages.deltas === 'placer') r.deltas = true;
      const opt = $('choix').querySelector(`option[value="${st.acte.id}"]`);
      if (opt) opt.textContent = libelle(st.acte, true);
      D.verifier({});
    });

    /* ---------- défis ---------- */
    const reussi = (filtre) => Object.keys(st.reussis).some(id => filtre(CCH.acte(id), st.reussis[id]));
    const choisirEt = (id, reg) => () => {
      Object.keys(reg || {}).forEach(k => { zone.querySelector(`[data-r="${k}"]`).checked = reg[k]; });
      charger(id); C_.onglet('outil');
    };
    const D = CCH.defis($('zoneDefis'), [
      { t: 'Réussis un acte élémentaire à <b>une seule flèche</b> (par exemple l\'ex.' + NB + '1 du cours).', ok: () => reussi(a => a.fleches.length === 1), preparer: choisirEt('ex1') },
      { t: 'Réussis un acte élémentaire à <b>deux flèches</b> (une liaison se forme, une autre se rompt).', ok: () => reussi(a => a.fleches.length === 2), preparer: choisirEt('ex2b') },
      { t: 'Réussis un acte en indiquant aussi les <b>sites donneurs et accepteurs</b> (consigne «' + NB + 'Sites' + NB + '» cochée).', ok: () => reussi((a, r) => r.sites), preparer: choisirEt('ex3b', { sites: true }) },
      { t: 'Réussis un acte en plaçant toi-même les <b>charges des produits</b> (outil ⊕' + NB + '⊖, aide${NB}: «' + NB + 'Décompte e<sup>−</sup>' + NB + '»).'.replace('${NB}', NB), ok: () => reussi((a, r) => r.charges), preparer: choisirEt('sn1b', { charges: true }) },
      { t: 'Réussis un acte en plaçant <b>δ+ et δ−</b> sur la liaison polarisée des réactifs.', ok: () => reussi((a, r) => r.deltas), preparer: choisirEt('sn1a', { deltas: true }) },
      { t: `Réussis <b>toutes les étapes d'un même mécanisme</b>${NB}: ${MECANISMES.map(m => m.nom).join(', ')}.`, ok: () => MECANISMES.some(m => m.ids.every(id => st.reussis[id])), preparer: choisirEt('sn1a') },
    ], { bilan: 'Tous les défis sont réussis. Tu sais modéliser un mécanisme par des flèches courbes.' });

    charger(st.acte.id);
    return { st, inst, D };
  }

  CCH.atelierMeca = atelierMeca;
})();
