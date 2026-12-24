/* ============================================================
   Atelier « Schéma d'un électrolyseur » (module 2), sur un écran.
   Cinq situations (ELY.SITUATIONS, schema.js) : chromage, argenture, électrolyse de l'eau,
   électrolyse d'une solution de chlorure de sodium, affinage du cuivre.
   Le schéma remplit la figure ; l'élève y touche les cases (polarité du générateur, sens des
   électrons, nom des électrodes) et choisit les demi-équations dans le panneau (onglet « Schéma »),
   puis répond à la question sur la réaction forcée (onglet « Équation »).
   Défis (dans n'importe quel ordre) : une situation réussie = schéma juste et bonne équation ;
   « Essayer » charge la situation. « Voir la solution » montre tout (situation non comptée).
   ELY.atelier(zone)   construit la page (cadre ELY.cadre, défis ELY.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const ELY = window.ELY;
  const { SITUATIONS, PARTIES, o, el } = ELY;

  function atelier(zone) {
    const bilan = `<div class="ely-bilan">
      <div class="cle"><p>Anode : oxydation, reliée à la borne + du générateur. Cathode : réduction, reliée à la borne −.</p></div>
      <div class="cle"><p>Les électrons partent de l'anode, entrent dans le générateur par la borne +, en ressortent par la borne − et arrivent à la cathode. Les signes + et − s'écrivent sur le générateur.</p></div>
      <div class="cle"><p>Un métal qui se dépose, du dihydrogène qui se forme : réduction (cathode). Du dioxygène, du dichlore qui se forment, une électrode qui se ronge : oxydation (anode).</p></div>
      <div class="cle"><p>Réaction forcée : demi-équations dans le sens où elles se font, même nombre d'électrons, somme, simplification.</p></div></div>`;
    const C_ = ELY.cadre(zone, {
      badge: 'MODULE 2 · ATELIER', titre: 'Schéma d\'un électrolyseur', cls: 'ely-sim-atelier',
      bande: '<div class="ely-bande" data-a="bande" aria-live="polite"></div>',
      onglets: [
        { id: 'sit', nom: 'Défis', sections: ['sit'] },
        // ordinateur : les deux électrodes dans « Schéma » ; téléphone : une électrode par onglet
        { id: 'sch', nom: 'Schéma', sections: ['sch'], ordi: true },
        { id: 'g', nom: 'Gauche', sections: ['sch'], tel: true },
        { id: 'd', nom: 'Droite', sections: ['sch'], tel: true },
        { id: 'eq', nom: 'Équation', sections: ['eq'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'sit', html: '<div data-a="zoneDefis"></div>' },
        { id: 'sch', html: '<div data-a="ctrl"></div>' },
        { id: 'eq', html: '<div data-a="eq"></div>' },
        { id: 'bilan', html: bilan },
      ],
      surOnglet: id => {
        if (id === 'bilan') window.SOM.marquer({ fait: true });
        // téléphone : seule l'électrode de l'onglet est proposée
        const c = zone.querySelector('[data-a="ctrl"]');
        if (c) { c.classList.toggle('seul-g', id === 'g'); c.classList.toggle('seul-d', id === 'd'); }
      },
    });
    const $ = C_.$;
    // état : situation en cours, réussites (schéma, équation) par situation, solution vue
    const st = { i: 0, outil: null, schemaOk: {}, eqOk: {}, vue: {} };
    const sit = () => SITUATIONS[st.i];

    // api attendue par l'outil du schéma (schema.js) et par la partie « choix » (ely.js)
    const apiSchema = {
      fini: () => false,
      effacer() { C_.message(''); },
      message(h) { C_.message(h); },
      erreur(h) { C_.message(`<b>Ce n'est pas ça.</b> ${h}`, 'refus'); },
      compterErreur() {},
      reussi() {
        st.schemaOk[sit().id] = true;
        C_.message(st.eqOk[sit().id] ? '<b>C\'est juste.</b> Situation réussie !' : '<b>Le schéma est juste.</b> Réponds maintenant à la question de l\'onglet « Équation ».', 'ok');
        maj();
        if (!st.eqOk[sit().id] && C_.tel()) C_.onglet('eq');
      },
    };

    function charger(i) {
      st.i = i;
      const S = sit();
      C_.fig.innerHTML = ''; $('ctrl').innerHTML = '';
      st.outil = ELY.schema(C_.fig, S, apiSchema, { ctrl: $('ctrl') });
      // « Voir la solution » à côté de « Valider »
      const act = $('ctrl').querySelector('.ph-actions-partie');
      if (act) { act.insertAdjacentHTML('beforeend', '<button type="button" class="btn-secondary" data-a="sol">Voir la solution</button>'); act.querySelector('[data-a="sol"]').onclick = solution; }
      if (st.schemaOk[S.id] || st.vue[S.id]) st.outil.montrer();
      else C_.message(`Touche les cases en pointillés du schéma (chaque appui change ce qui y est écrit), puis choisis les demi-équations (onglet${C_.tel() ? 's « Gauche » et « Droite »' : ' « Schéma »'}).`);
      $('bande').innerHTML = `<span class="ely-etat">${S.nom}</span><span>Gauche : ${S.forme.g}.</span><span>Droite : ${S.forme.d}.</span>`;
      // question sur la réaction forcée
      const zq = $('eq');
      zq.innerHTML = `<p class="ely-p"><b>${S.bilan.q}</b></p>`;
      const B = S.bilan;
      const ctx = PARTIES.choix(zq, { type: 'choix', q: B.q, colonne: true, options: B.options.map(x => o(x[0], x[1])), bonne: B.bonne, indices: B.indices }, {
        fini: () => !!st.eqOk[S.id],
        effacer() {}, message(h) { C_.message(h); }, compterErreur() {},
        erreur(h) { C_.message(`<b>Ce n'est pas ça.</b> ${h || ''}`, 'refus'); },
        reussi() {
          st.eqOk[S.id] = true;
          zq.appendChild(el('div', 'callout-success ely-sim-msg-in', B.solution));
          C_.message(st.schemaOk[S.id] ? '<b>C\'est juste.</b> Situation réussie !' : '<b>C\'est juste.</b> Complète aussi le schéma (onglet « Schéma »).', 'ok');
          maj();
        },
      });
      if (st.eqOk[S.id] || st.vue[S.id]) { ctx.montrer(); if (!zq.querySelector('.callout-success')) zq.appendChild(el('div', 'callout ely-sim-msg-in', B.solution)); }
      maj();
    }
    function solution() {
      const S = sit();
      st.vue[S.id] = true;
      charger(st.i);
      C_.message('Voici la solution. Choisis une autre situation pour t\'entraîner.');
    }

    function maj() {
      if (D) D.verifier({ ok: SITUATIONS.map(x => !!(st.schemaOk[x.id] && st.eqOk[x.id])) });
    }

    // « Essayer » charge la situation dans le schéma (à refaire si la solution avait été affichée)
    const DEFIS = SITUATIONS.map((S, i) => ({ t: `<b>${S.nom}</b>${S.enonce}`, ok: e => e.ok[i], preparer: () => { st.vue[S.id] = false; charger(i); if (C_.tel()) C_.onglet('sch'); } }));
    let D = null;
    D = ELY.defis($('zoneDefis'), DEFIS, {
      bilan: 'Les cinq électrolyseurs sont schématisés : anode (oxydation) reliée à la borne +, cathode (réduction) reliée à la borne −.',
    });
    charger(0);
  }

  ELY.atelier = atelier;
})();
