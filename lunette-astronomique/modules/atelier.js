/* ============================================================
   Atelier « foyers et infini » (module 2), sur un écran.
   Entraînement sans fin aux quatre cas (faisceau parallèle à l'axe, point au foyer objet,
   faisceau parallèle incliné, point du plan focal objet) et à l'enchaînement de deux
   lentilles (lunette) : une figure tirée au hasard (distance focale, position de la
   lentille, inclinaison du faisceau, hauteur du point), construite étape par étape
   (modules/construction.js : rayon par O, image à toucher, faisceau à orienter, diagnostics).
   Compteur de réussites par cas (sans « Afficher la réponse »), gardé dans
   localStorage (lunette-astronomique-atelier) ; défis : 3 réussites par cas, puis deux lentilles ;
   la page est faite quand tous les défis sont réussis.
   LA.atelier(zone)   construit la page (cadre LA.cadre, défis LA.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const LA = window.LA, CAS = LA.CAS;
  const TYPES = ['axe', 'foyer', 'incline', 'plan'];
  const BUT = { axe: 3, foyer: 3, incline: 3, plan: 3, lunette: 1 };
  const CLE = 'lunette-astronomique-atelier';
  const lireCpt = () => { try { return Object.assign({ axe: 0, foyer: 0, incline: 0, plan: 0, lunette: 0 }, JSON.parse(localStorage.getItem(CLE) || '{}')); } catch (e) { return { axe: 0, foyer: 0, incline: 0, plan: 0, lunette: 0 }; } };
  const ecrireCpt = c => { try { localStorage.setItem(CLE, JSON.stringify(c)); } catch (e) { /* stockage indisponible */ } };
  const CONSIGNES = {
    axe: 'Un faisceau parallèle à l\'axe optique arrive sur la lentille : construis son image.',
    foyer: 'Des rayons issus du point A, au foyer objet, arrivent sur la lentille : construis le faisceau qui sort.',
    incline: 'Un faisceau parallèle incliné (point B à l\'infini) arrive sur la lentille : construis son image B′.',
    plan: 'Des rayons issus du point B, dans le plan focal objet, arrivent sur la lentille : construis le faisceau qui sort.',
    lunette: 'Deux lentilles : un faisceau parallèle incliné arrive sur l\'objectif d\'une lunette afocale. Construis son trajet jusqu\'à la sortie de l\'oculaire.',
  };

  function atelier(zone) {
    const cpt = lireCpt();
    let type = null, nFig = 0;
    const puces = () => TYPES.concat('lunette').map(t => `<button type="button" class="la-cas-b" data-t="${t}" aria-pressed="false">${CAS[t].court}<b data-n="${t}"></b></button>`).join('');
    const C = LA.cadre(zone, {
      badge: 'MODULE 2 · ATELIER', titre: 'Foyers et infini', cls: 'la-atelier',
      bande: 'Objet à l\'infini → image dans le <b>plan focal image</b> ; objet dans le <b>plan focal objet</b> → image à l\'infini. Le rayon qui passe par O n\'est pas dévié. Une nouvelle figure à chaque fois.',
      // téléphone : les cas ont leur onglet, pour laisser la place à la construction
      onglets: [{ id: 'cons', nom: 'Construire', sections: ['cons'], sectionsOrdi: ['cas', 'cons'] }, { id: 'cas', nom: 'Cas', sections: ['cas'], tel: true },
        { id: 'defis', nom: 'À essayer', sections: ['defis'] }, { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }],
      sections: [
        { id: 'cas', html: `<div class="la-ligne"><span class="la-lab">Cas (réussites)</span><button type="button" class="btn-small" data-a="nouvelle">Nouvelle figure</button></div><div class="la-cas-puces">${puces()}</div>` },
        { id: 'cons', html: '<p class="la-consigne" data-a="consigne"></p><div data-a="question"></div>' },
        { id: 'defis', html: '<div data-a="defis"></div>' },
        { id: 'bilan', html: `<div class="la-bilan">${TYPES.concat('lunette').map(t => `<div class="cle"><p><b>${CAS[t].nom}.</b> ${CAS[t].regle}</p></div>`).join('')}</div>` },
      ],
    });

    // compteurs affichés sur les boutons des cas
    function majCompteurs() {
      zone.querySelectorAll('[data-n]').forEach(b => { const t = b.dataset.n; b.textContent = ` ${Math.min(cpt[t], BUT[t])}/${BUT[t]}`; });
      zone.querySelectorAll('.la-cas-b').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.t === type));
        b.classList.toggle('fait', cpt[b.dataset.t] >= BUT[b.dataset.t]);
      });
    }

    // nouvelle figure : du type demandé, sinon au hasard parmi les cas pas encore réussis 3 fois
    function nouvelle(t) {
      if (!t) {
        const restants = TYPES.filter(x => cpt[x] < BUT[x]);
        const choix = (restants.length ? restants : TYPES).filter(x => x !== type || restants.length === 1);
        t = LA.hasard(choix.length ? choix : TYPES);
      }
      type = t;
      nFig++;
      const sit = LA.situation(t);
      // cadre agrandi en hauteur pour occuper la zone de la figure (proportions de l'écran)
      const r = C.fig.clientHeight / Math.max(1, C.fig.clientWidth), k = sit.cadre;
      if (r > 0) k.ymax = Math.min(8, Math.max(k.ymax, Math.floor((k.xmax - k.xmin) * r / 2 * 2) / 2));
      const c = LA.construction(sit, { aria: CONSIGNES[t] });
      C.fig.innerHTML = '';
      c.monter(C.fig);
      C.$('consigne').innerHTML = CONSIGNES[t];
      const qz = C.$('question');
      qz.innerHTML = '';
      C.message('');
      const n = nFig;
      LA.question(qz, { parties: c.parties }, {
        fin(p) {
          if (n !== nFig) return;
          if (p > 0) {
            cpt[t]++;
            ecrireCpt(cpt);
            C.message(`<b>${p === 2 ? 'Bravo, du premier coup !' : 'C\'est juste.'}</b> ${CAS[t].regle}`, 'ok');
          } else C.message(`Réponse affichée : cette figure ne compte pas. ${CAS[t].regle}`);
          majCompteurs();
          D.verifier({ cpt });
          // bouton pour enchaîner, sans remonter dans le panneau
          const s = LA.el('div', 'er-actions', '<button type="button" class="btn-primary">Nouvelle figure →</button>');
          qz.appendChild(s);
          s.querySelector('button').onclick = () => nouvelle();
          setTimeout(() => s.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
        },
      }, 'cours');
      majCompteurs();
      if (C.courant() !== 'cons') C.onglet('cons');
    }

    const D = LA.defis(C.$('defis'), TYPES.map(t => ({
      t: `Réussis ${BUT[t]} fois le cas « ${CAS[t].nom.toLowerCase()} », sans afficher la réponse.`,
      ok: e => e.cpt[t] >= BUT[t], preparer: () => nouvelle(t),
    })).concat([{
      t: 'Enchaîne deux lentilles : construis le trajet d\'un faisceau parallèle à travers une lunette afocale. L\'image donnée par l\'objectif devient l\'objet de l\'oculaire.',
      ok: e => e.cpt.lunette >= 1, preparer: () => nouvelle('lunette'),
    }]), { bilan: '<b>Tous les défis sont réussis.</b> Infini et plan focal image sont conjugués ; plan focal objet et infini aussi. Dans une lunette, l\'image intermédiaire est dans le plan focal image de l\'objectif et dans le plan focal objet de l\'oculaire.' });

    zone.querySelectorAll('.la-cas-b').forEach(b => { b.onclick = () => nouvelle(b.dataset.t); });
    zone.querySelector('[data-a="nouvelle"]').onclick = () => nouvelle();
    D.verifier({ cpt });
    nouvelle();
  }

  LA.atelier = atelier;
})();
