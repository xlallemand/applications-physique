/* ============================================================
   Module 5 : ions et lacune, 1re et Tle spé (manipulation guidée sur un seul écran)
   LW.pageIons(zone)
   Six édifices (dans n'importe quel ordre) : H3O+, HO−, NH4+, ion méthanoate (carboxylate), BF3, AlCl3.
   1. Charges : toucher un atome, donner ses électrons de valence quand il est seul, ses électrons dans
      l'édifice (1 par liaison, 2 par doublet non liant) et sa charge (différence des deux). Les atomes
      qui ont le même entourage sont comptés ensemble ; l'atome H (une liaison) n'est compté qu'une fois
      dans la page.
   2. Lacune : toucher l'atome qui a moins de 8 électrons autour de lui, ou « Aucune lacune ».
   La charge s'écrit sur le schéma (signe entouré), la lacune aussi (petit rectangle vide).
   ============================================================ */
(function () {
  'use strict';
  const LW = window.LW;
  const pl = LW.pl;
  // d (doublets non liants) toujours écrit : l'élément n'a pas son nombre habituel de liaisons
  Object.assign(LW.MOL, {
    h3o: { f: 'H<sub>3</sub>O', nom: 'ion oxonium', a: [['H', 0, 0], ['O', 1, 0, 1], ['H', 2, 0], ['H', 1, 1]], l: [[0, 1], [1, 2], [1, 3]] },
    ho: { f: 'HO', nom: 'ion hydroxyde', a: [['H', 0, 0], ['O', 1, 0, 3]], l: [[0, 1]] },
    nh4: { f: 'NH<sub>4</sub>', nom: 'ion ammonium', a: [['N', 1, 1, 0], ['H', 1, 0], ['H', 0, 1], ['H', 2, 1], ['H', 1, 2]], l: [[0, 1], [0, 2], [0, 3], [0, 4]] },
    hcoo: { f: 'HCO<sub>2</sub>', nom: 'ion méthanoate', a: [['H', 0, 1], ['C', 1, 1, 0], ['O', 1, 0, 2], ['O', 2, 1, 3]], l: [[0, 1], [1, 2, 2], [1, 3]] },
    bf3: { f: 'BF<sub>3</sub>', nom: 'trifluorure de bore', a: [['F', 0, 0], ['B', 1, 0, 0], ['F', 2, 0], ['F', 1, 1]], l: [[0, 1], [1, 2], [1, 3]] },
    alcl3: { f: 'AlCl<sub>3</sub>', nom: 'chlorure d\'aluminium', a: [['Cl', 0, 0], ['Al', 1, 0, 0], ['Cl', 2, 0], ['Cl', 1, 1]], l: [[0, 1], [1, 2], [1, 3]] },
  });
  const SITUATIONS = [
    { id: 'h3o', bilan: 'O a partagé un de ses doublets non liants avec un ion H<sup>+</sup> : il lui revient un électron de moins, il porte la charge +.' },
    { id: 'ho', bilan: 'O a gagné un électron : il porte la charge −. Avec ses 3 doublets non liants, c\'est un <b>site donneur</b> de doublet d\'électrons.' },
    { id: 'nh4', bilan: 'N a partagé son doublet non liant avec un ion H<sup>+</sup> : il lui revient un électron de moins, il porte la charge +.' },
    { id: 'hcoo', bilan: 'La charge − est portée par l\'atome O qui n\'a qu\'une liaison : tous les <b>ions carboxylate</b> R–CO<sub>2</sub><sup>−</sup> sont ainsi.' },
    { id: 'bf3', bilan: 'B n\'est entouré que de 6 électrons : sa lacune en fait un <b>site accepteur</b> de doublet d\'électrons (acide de Lewis).' },
    { id: 'alcl3', bilan: 'Al, dans la même colonne que B, n\'est entouré que de 6 électrons : sa lacune en fait un <b>site accepteur</b> de doublet d\'électrons (acide de Lewis).' },
  ];
  const COMPTEURS = [{ id: 'v', t: 'Atome seul', aria: 'électrons de valence de l\'atome seul' }, { id: 'n', t: 'Dans l\'édifice', aria: 'électrons de l\'atome dans l\'édifice' }, { id: 'q', t: 'Charge', aria: 'charge de l\'atome' }];
  const signe = q => (q > 0 ? '+' : q < 0 ? '−' : '') + Math.abs(q);
  const chargeHTML = q => (q ? `<sup>${Math.abs(q) > 1 ? Math.abs(q) : ''}${q > 0 ? '+' : '−'}</sup>` : '');

  // comptage de chaque atome : v (atome seul), n (dans l'édifice), q (charge), e (électrons autour)
  function compter(mol) {
    return mol.atomes.map((a, i) => {
      const s = LW.info(a.el), l = LW.somme(mol, i);
      return { el: a.el, Z: s.Z, l, d: a.d, v: s.valence, n: l + 2 * a.d, q: s.valence - l - 2 * a.d, e: 2 * (l + a.d), regle: s.regle };
    });
  }
  function diag(a, x) {
    if (x.v !== a.v) return `Configuration électronique de ${a.el} (Z = ${a.Z}) : ${ATOME.configHTML(a.Z)}. Compte les électrons de la dernière couche.`;
    if (x.n !== a.n) {
      if (x.n === a.e && a.l) return `Une liaison est partagée : un seul de ses 2 électrons revient à ${a.el}.`;
      if (x.n === a.l + a.d && a.d) return `Les 2 électrons d'un doublet non liant appartiennent tous les deux à ${a.el}.`;
      return `Dans l'édifice, ${a.el} a 1 électron par liaison et 2 électrons par doublet non liant.`;
    }
    if (x.q === -a.q) return 'Un électron est négatif : un atome qui a perdu un électron est chargé +, un atome qui en a gagné un est chargé −.';
    return `Charge = électrons de l'atome seul − électrons dans l'édifice, soit ${a.v} − ${a.n}.`;
  }

  function pageIons(zone) {
    let mol = null, an = null, vue = null, choisi = null, compte = [], x = null, err = { c: 0, k: 0 }, finie = false, hVu = false;
    const c = LW.cadre(zone, {
      badge: 'MODULE 5 · MANIPULATION',
      titre: 'Ions et lacune (1re et Tle)',
      contexte: BULLE.info('Dans l\'édifice, chaque atome garde <b>1 électron par liaison</b> et <b>2 électrons par doublet non liant</b>. Sa charge est la différence avec ses électrons de valence quand il est seul. Un atome entouré de <b>moins de 8 électrons</b> (2 pour H) a une <b>lacune électronique</b>, dessinée par un petit rectangle vide.', 'Trouver une charge et une lacune'),
      aria: 'Charges et lacune',
      bande: '<p class="lw-bande-t" data-a="titre"></p>',
      entete: '<div class="lw-sit-tete"><div class="lw-defis-puces lw-sit-puces" data-a="puces" role="tablist" aria-label="Édifices"></div></div>',
      onglets: [
        { id: 'charge', nom: 'Charges', html: '<div class="lw-cpt-zone" data-a="cpt"></div>' },
        { id: 'lacune', nom: 'Lacune', html: '<div class="lw-cpt-zone" data-a="lac"></div>' },
      ],
    });
    zone.querySelector('.lw-sim').classList.add('lw-m2');
    const $ = c.$, msg = (h, type) => c.message(h, type);
    const S = LW.situations($('puces'), SITUATIONS.map((s, i) => ({ label: String(i + 1), aria: 'Édifice ' + (i + 1) })), {
      aller: situation,
      suite: { href: '../index.html', label: 'Accueil de l\'application' },
    });
    const cle = i => `${an[i].el} ${an[i].l} ${an[i].d}`;      // atomes de même entourage
    const restants = () => [...new Set(an.map((a, i) => i).filter(i => !compte[i]).map(cle))];
    const total = () => an.reduce((s, a) => s + a.q, 0);
    const lacunaire = i => an[i].e < an[i].regle;

    function situation(i) {
      mol = LW.molecule(SITUATIONS[i].id);
      an = compter(mol);
      compte = an.map(a => hVu && a.el === 'H');
      choisi = null; finie = false; err = { c: 0, k: 0 };
      if (vue) vue.detruire();
      $('titre').innerHTML = `${i + 1}. ${mol.f}<sup>?</sup> : quelle charge ?`;
      msg(`Touche un atome du schéma pour trouver sa charge.${hVu && an.some(a => a.el === 'H') ? ' Les H, avec une liaison, ont une charge nulle : ils sont déjà comptés.' : ''}`, 'info');
      vue = LW.vue(c.travail, mol, { surAtome: toucher });
      majCompteur(); majLacune();
      c.onglet('charge');
    }
    function rendre() {
      vue.rendre({ choisi, charges: an.map((a, i) => (compte[i] ? a.q : 0)), lacunes: an.map((a, i) => finie && lacunaire(i)) });
    }
    function toucher(i) {
      if (finie) return;
      if (!restants().length) return repondre(i);
      choisi = i; x = { v: 0, n: 0, q: 0 };
      rendre();
      if (!compte[i]) msg('');
      c.onglet('charge');
      majCompteur();
    }

    /* ----- Charges ----- */
    function majCompteur() {
      const z = $('cpt'), n = restants().length;
      const reste = `<p class="lw-compte">${n ? `Atomes à compter : ${n}` : `Toutes les charges sont trouvées : ${mol.f}${chargeHTML(total())}.`}</p>`;
      if (choisi == null || compte[choisi]) {
        const a = choisi == null ? null : an[choisi];
        z.innerHTML = `<p class="lw-cpt-t">${a ? `<b>${a.el}</b> : ${a.v} − ${a.n} = <b>${signe(a.q)}</b>.` : 'Touche un atome du schéma : compte ses électrons de valence quand il est <b>seul</b>, puis ceux qu\'il a <b>dans l\'édifice</b> (1 par liaison, 2 par doublet non liant).'}</p>${reste}`;
        return;
      }
      const a = an[choisi];
      z.innerHTML = `<p class="lw-cpt-t">Électrons de <b>${a.el}</b> (Z = ${a.Z}) et charge :</p>
        <div class="lw-cpts">${COMPTEURS.map(k => `<div class="lw-cpt${x.ko && x.ko.indexOf(k.id) >= 0 ? ' ko' : ''}"><span class="lw-cpt-l">${k.t}</span>
          <span class="lw-cpt-c"><button type="button" class="btn-secondary" data-m="${k.id}" aria-label="Moins : ${k.aria}">−</button><output class="lw-cpt-v" aria-label="${k.aria}">${k.id === 'q' ? signe(x.q) : x[k.id]}</output><button type="button" class="btn-secondary" data-p="${k.id}" aria-label="Plus : ${k.aria}">+</button></span></div>`).join('')}</div>
        <div class="er-actions lw-cpt-a"><button type="button" class="btn-primary" data-a="valCpt">Valider pour ${a.el}</button><button type="button" class="btn-small" data-a="repCpt"${err.c >= 2 ? '' : ' hidden'}>Afficher la réponse</button></div>`;
      const pas = (k, s) => { x[k] = Math.max(k === 'q' ? -4 : 0, Math.min(k === 'q' ? 4 : 12, x[k] + s)); majCompteur(); };
      z.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => pas(b.dataset.m, -1); });
      z.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => pas(b.dataset.p, 1); });
      $('valCpt').onclick = () => valider(false);
      $('repCpt').onclick = () => valider(true);
    }
    function valider(vu) {
      const a = an[choisi];
      if (!vu) {
        const ko = COMPTEURS.map(k => k.id).filter(id => x[id] !== a[id]);
        if (ko.length) {
          err.c++; x.ko = ko;
          msg(`<b class="er-ko">Ce n'est pas ça.</b> ${diag(a, x)}${err.c >= 2 ? '<br><span class="er-petit">Corrige ta réponse, ou affiche la réponse.</span>' : ''}`, 'ko');
          majCompteur();
          return;
        }
      }
      err.c = 0;
      const k = cle(choisi), pareils = an.filter((b, i) => cle(i) === k).length > 1;
      an.forEach((b, i) => { if (cle(i) === k) compte[i] = true; });
      if (a.el === 'H') hVu = true;
      const n = restants().length;
      msg(`<b class="${vu ? '' : 'er-ok'}">${vu ? 'Réponse.' : 'Juste !'}</b> ${a.el} seul : ${pl(a.v, 'électron')} de valence.<br>Dans l'édifice : ${a.l} × 1${a.d ? ` + ${a.d} × 2` : ''} = ${pl(a.n, 'électron')}.<br>Charge : ${a.v} − ${a.n} = <b>${signe(a.q)}</b>.${pareils ? ` Les autres ${a.el} de même entourage sont pareils.` : ''}${n ? '' : '<br>Cherche maintenant une lacune.'}`, vu ? 'info' : 'ok');
      choisi = null;
      rendre(); majCompteur(); majLacune();
      if (!n) {
        $('titre').innerHTML = `${S.n() + 1}. ${mol.f}${chargeHTML(total())} : ${mol.nom}`;
        c.onglet('lacune');
      }
    }

    /* ----- Lacune ----- */
    function majLacune() {
      const z = $('lac'), n = restants().length;
      if (n) { z.innerHTML = `<p class="lw-cpt-t">Trouve d'abord la charge de chaque atome (onglet Charges) : encore ${pl(n, 'atome')} à compter.</p>`; return; }
      z.innerHTML = `<p class="lw-cpt-t">Somme des charges : l'édifice est <b>${mol.f}${chargeHTML(total())}</b>${total() ? '' : ', neutre'}.</p>
        <p class="lw-cpt-t">Compte les électrons <b>autour</b> de chaque atome (2 par doublet, liant ou non). Un atome a-t-il une <b>lacune électronique</b> ? Touche-le sur le schéma.</p>
        <div class="er-actions lw-cpt-a" data-a="lacA"><button type="button" class="btn-secondary" data-a="aucune">Aucune lacune</button><button type="button" class="btn-small" data-a="repLac" hidden>Afficher la réponse</button></div>`;
      $('aucune').onclick = () => repondre(-1);
      $('repLac').onclick = () => terminer(true);
    }
    function repondre(i) {
      const bon = an.findIndex((a, k) => lacunaire(k));
      if (i < 0 ? bon < 0 : lacunaire(i)) return terminer(false);
      err.k++;
      const a = i < 0 ? null : an[i];
      msg(`<b class="er-ko">Ce n'est pas ça.</b> ${a ? `${a.el} a ${pl(a.l + a.d, 'doublet')} autour de lui, soit ${a.e} électrons : ${a.regle === 2 ? 'règle du duet' : 'règle de l\'octet'} respectée, pas de lacune.` : 'Un des atomes est entouré de moins de 8 électrons : compte 2 électrons par doublet autour de chacun.'}`, 'ko');
      if (err.k >= 2) $('repLac').hidden = false;
      c.onglet('lacune');
    }
    function terminer(vu) {
      finie = true; choisi = null;
      rendre();
      const i = an.findIndex((a, k) => lacunaire(k));
      msg(`<b class="${vu ? '' : 'er-ok'}">${vu ? 'Réponse.' : 'Juste !'}</b> ${i < 0 ? 'Aucune lacune : tous les atomes respectent la règle de l\'octet (H : règle du duet).' : `${an[i].el} a une lacune : ${pl(an[i].l, 'liaison')}, soit ${an[i].e} électrons autour de lui au lieu de 8.`}<br>${SITUATIONS[S.n()].bilan}`, vu ? 'info' : 'ok');
      S.faite(S.n());
      $('lacA').innerHTML = ''; $('lacA').appendChild(S.suivante(true));
    }

    S.aller(0);
    // état de la page (utile pour vérifier l'application)
    LW.etatPage = () => ({ mol, an, compte, restants: restants(), total: total() });
    return { S };
  }

  LW.pageIons = pageIons;
})();
