/* ============================================================
   Maquette C : « guidée par le raisonnement »
   1. Liaisons formées (toucher dans les produits) ; 2. liaisons rompues (dans les réactifs) ;
   3. charges qui changent ; 4. pour chaque liaison formée « d'où vient son doublet ? »,
   pour chaque liaison rompue « vers quel atome part son doublet ? » : l'outil dessine la flèche ;
   5. sites donneurs « d » puis accepteurs « a ». Les étapes restent accessibles à tout moment.
   MAQ_C.monter(o) : o = { fig, ctrl, acte, hauteur, cours } → instance
   ============================================================ */
(function () {
  'use strict';
  const NB = MECA.NB;
  const ETAPES = ['Liaisons formées', 'Liaisons rompues', 'Charges', 'Flèches', 'Sites d et a'];

  function monter(o) {
    const out = MECA.outil(o.fig, { acte: o.acte, hauteur: o.hauteur });
    const inst = { outil: out, charger };
    let etape = 0, faites = [], choisis = new Set(), questions = [], qi = 0, sousSite = 'd', erreurs = 0;
    let D = null;   // données de l'acte : liaisons formées, rompues, charges qui changent

    o.ctrl.innerHTML = `
      <div class="mca-etapes" role="list" aria-label="Étapes">${ETAPES.map((t, i) => `<button type="button" class="mca-etape" data-e="${i}"><i>${i + 1}</i>${t}</button>`).join('')}</div>
      <p class="mca-question" data-a="q" aria-live="polite"></p>
      <div class="mca-actions" data-a="act"></div>
      <div data-a="res" aria-live="polite"></div>`;
    const $ = a => o.ctrl.querySelector(`[data-a="${a}"]`);
    const res = $('res');

    function preparer() {
      const A = out.A, R = A.r.st, P = A.p.st;
      const ord = (st, k) => st.l[k] || 0;
      const cles = new Set(Object.keys(R.l).concat(Object.keys(P.l)));
      const formees = [], rompues = [];
      cles.forEach(k => { if (ord(P, k) > ord(R, k)) formees.push(k); if (ord(R, k) > ord(P, k)) rompues.push(k); });
      // liaison formée vers un atome non dessiné (H fondu dans « CH3 ») : on touche l'atome dessiné
      const repr = k => { const [a, b] = k.split('|'); const ca = A.p.at[a].cache, cb = A.p.at[b].cache; return ca ? 'P:at:' + b : cb ? 'P:at:' + a : 'P:li:' + k; };
      const charges = A.r.ids.filter(id => MECA.charge(A, 'r', null, id) !== MECA.charge(A, 'p', null, id));
      D = { formees, rompues, charges, repr };
      questions = A.acte.fleches.filter(e => !MECA.estRupture(e)).map(e => ({ t: 'forme', e }))
        .concat(A.acte.fleches.filter(e => MECA.estRupture(e)).map(e => ({ t: 'rompt', e })));
    }

    function aller(i) {
      etape = i; choisis = new Set(); erreurs = 0; res.innerHTML = '';
      out.choix = []; out.marques = []; out.sel = null;
      if (i === 3) { out.fleches = []; out.resultat = null; out.opt.montrerNouvelles = false; qi = 0; }
      if (i === 4) { sousSite = 'd'; out.sites = []; out.sitesStatut = null; }
      o.ctrl.querySelectorAll('[data-e]').forEach(b => {
        const k = Number(b.dataset.e);
        if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        b.classList.toggle('fait', !!faites[k]);
      });
      afficher();
    }
    o.ctrl.querySelectorAll('[data-e]').forEach(b => { b.onclick = () => aller(Number(b.dataset.e)); });

    function boutons(liste) {
      $('act').innerHTML = liste.map(([id, t, cl]) => `<button type="button" class="${cl || 'btn-primary'}" data-b="${id}">${t}</button>`).join('');
      $('act').querySelectorAll('[data-b]').forEach(b => { b.onclick = () => action(b.dataset.b); });
    }

    function afficher() {
      const A = out.A;
      const q = $('q');
      if (etape === 0) {
        q.innerHTML = `Compare réactifs et produits. Touche, <b>dans les produits</b>, chaque liaison qui <b>n'existait pas</b> dans les réactifs.<small>Touche-la encore pour l'enlever. Un H fondu dans un groupe (CH<sub>3</sub>)${NB}: touche le groupe.</small>`;
        boutons([['valider', 'Valider'], ['reponse', 'Afficher la réponse', 'btn-small']]);
      } else if (etape === 1) {
        q.innerHTML = `Touche, <b>dans les réactifs</b>, chaque liaison qui est <b>rompue</b> (ou une double liaison qui devient simple).`;
        boutons([['valider', 'Valider'], ['reponse', 'Afficher la réponse', 'btn-small']]);
      } else if (etape === 2) {
        q.innerHTML = `Touche les atomes dont la <b>charge change</b> entre réactifs et produits (d'un côté ou de l'autre).`;
        boutons([['valider', 'Valider'], ['aucune', 'Aucune charge ne change', 'btn-secondary'], ['reponse', 'Afficher la réponse', 'btn-small']]);
      } else if (etape === 3) {
        if (qi >= questions.length) {
          q.innerHTML = `Toutes les flèches sont dessinées${NB}: chacune part d'un doublet.`;
          boutons([['suite', 'Placer les sites d et a →']]);
        } else {
          const x = questions[qi];
          const st = { lp: Object.assign({}, A.r.st.lp), l: Object.assign({}, A.r.st.l) };
          const r = MECA.appliquer(A, st, x.e);
          if (x.t === 'forme') {
            const y = x.e.vers, z = r.forme.split('|').filter(w => w !== y)[0];
            out.choix = ['at:' + z, 'at:' + y];
            q.innerHTML = `La liaison entre ${MECA.nomAt(A, z)} et ${MECA.nomAt(A, y)} se forme. <b>D'où vient son doublet${NB}?</b> Touche-le dans les réactifs.<small>Question ${qi + 1} / ${questions.length}</small>`;
          } else {
            out.choix = [x.e.de];
            q.innerHTML = `${MECA.nomSite(A, x.e.de).replace(/^l/, 'L')} est rompue. <b>Vers quel atome part son doublet${NB}?</b> Touche l'atome.<small>Question ${qi + 1} / ${questions.length}</small>`;
          }
          boutons([['reponse', 'Afficher la réponse', 'btn-small']]);
        }
      } else if (etape === 4) {
        q.innerHTML = sousSite === 'd'
          ? `Touche chaque <b>site donneur</b> (le doublet d'où part une flèche)${NB}: «${NB}d${NB}» s'y pose.`
          : `Touche maintenant chaque <b>site accepteur</b> (l'atome qui a un défaut d'électrons et reçoit une flèche)${NB}: «${NB}a${NB}» s'y pose.`;
        boutons([['valider', 'Valider'], ['reponse', 'Afficher la réponse', 'btn-small']]);
      } else {
        q.innerHTML = `<b>Mécanisme complet.</b> Chaque nouvelle liaison a la couleur de la flèche qui la forme.`;
        boutons([['recommencer', '↺ Recommencer', 'btn-secondary']]);
      }
      out.choix = etape === 3 ? out.choix : Array.from(choisis);
      out.rendre();
    }

    const nomLiP = (A, k) => MECA.nomLi(A, k, 'p');
    function bref(A, id) {
      const ve = MECA.VE[A.r.at[id].el || A.r.at[id].t];
      const q1 = MECA.charge(A, 'r', null, id), q2 = MECA.charge(A, 'p', null, id);
      const t = q => (q === 0 ? 'pas de charge' : 'charge ' + (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−'));
      return `${MECA.nomAt(A, id, 'r')}${NB}: ${ve - q1} puis ${ve - q2}${NB}électrons «${NB}à lui${NB}» (${ve} de valence)${NB}: ${t(q1)}, puis ${t(q2)}.`;
    }
    function reussi(texte) {
      faites[etape] = true;
      const suivante = etape + 1;
      res.innerHTML = MQ.resultat(texte, true, erreurs) + `<div class="mca-actions" style="margin-top:6px"><button type="button" class="btn-primary" data-suite>${suivante < 5 ? 'Étape suivante →' : 'Voir le mécanisme →'}</button></div>`;
      res.querySelector('[data-suite]').onclick = () => { if (suivante < 5) aller(suivante); else fin(); };
      o.ctrl.querySelectorAll('[data-e]').forEach(b => b.classList.toggle('fait', !!faites[Number(b.dataset.e)]));
      res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function rate(diags) {
      erreurs++;
      res.innerHTML = MQ.resultat(diags.map(h => ({ html: h })), false);
      res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function fin() {
      etape = 5;
      out.resultat = MECA.evaluer(out.A, out.fleches); out.opt.montrerNouvelles = true; out.marques = []; out.choix = [];
      o.ctrl.querySelectorAll('[data-e]').forEach(b => b.removeAttribute('aria-current'));
      res.innerHTML = '';
      afficher();
    }

    function action(b) {
      const A = out.A;
      if (b === 'recommencer') { faites = []; aller(0); return; }
      if (b === 'suite') { faites[3] = true; aller(4); return; }
      if (b === 'reponse') {
        erreurs++;
        if (etape === 0) { choisis = new Set(D.formees.map(D.repr)); afficher(); reussi(`Réponse${NB}: ${D.formees.map(k => nomLiP(A, k)).join(', ')}.`); return; }
        if (etape === 1) { choisis = new Set(D.rompues.map(k => 'li:' + k)); afficher(); reussi(`Réponse${NB}: ${D.rompues.map(k => MECA.nomLi(A, k)).join(', ')}.`); return; }
        if (etape === 2) { choisis = new Set(D.charges.flatMap(id => ['at:' + id, 'P:at:' + id])); afficher(); reussi(D.charges.length ? D.charges.map(id => bref(A, id)).join('<br>') : 'Aucune charge ne change.'); return; }
        if (etape === 3) { const x = questions[qi]; dessiner(x.e); return; }
        if (etape === 4) {
          const vus = new Set();
          A.acte.fleches.forEach(e => {
            if (sousSite === 'd' && !vus.has(e.de)) { vus.add(e.de); out.sites.push({ k: 'd', cle: e.de }); }
            if (sousSite === 'a' && !MECA.estRupture(e) && !vus.has(e.vers)) { vus.add(e.vers); out.sites.push({ k: 'a', cle: 'at:' + e.vers }); }
          });
          out.sites = out.sites.filter((s, i, t) => t.findIndex(x => x.k === s.k && x.cle === s.cle) === i);
          action('valider');
          return;
        }
      }
      if (b === 'aucune') { choisis = new Set(); action('valider'); return; }
      if (b !== 'valider') return;
      if (etape === 0) {
        const E = new Set(D.formees.map(D.repr)), diags = [];
        choisis.forEach(k => {
          if (E.has(k)) return;
          const kk = k.replace(/^P:li:/, '');
          const avant = A.r.st.l[kk] || 0;
          diags.push(avant > 1 ? `${nomLiP(A, kk).replace(/^l/, 'L')} existait déjà dans les réactifs (elle était double)${NB}: elle n'est pas nouvelle.` : `${nomLiP(A, kk).replace(/^l/, 'L')} existait déjà dans les réactifs.`);
        });
        const manque = Array.from(E).filter(k => !choisis.has(k)).length;
        if (manque) diags.push(`Il manque ${manque > 1 ? manque + NB + 'liaisons' : 'une liaison'}${NB}: compare chaque atome qui change de voisin.`);
        if (diags.length) rate(diags); else reussi(`Nouvelle${E.size > 1 ? 's' : ''} liaison${E.size > 1 ? 's' : ''}${NB}: ${D.formees.map(k => nomLiP(A, k)).join(', ')}.`);
      } else if (etape === 1) {
        const E = new Set(D.rompues.map(k => 'li:' + k)), diags = [];
        choisis.forEach(k => { if (!E.has(k)) diags.push(`${MECA.nomLi(A, k.slice(3)).replace(/^l/, 'L')} existe encore dans les produits.`); });
        const manque = Array.from(E).filter(k => !choisis.has(k)).length;
        if (manque) diags.push(`Il manque ${manque > 1 ? manque + NB + 'liaisons' : 'une liaison'}${NB}: une liaison des réactifs a disparu (ou une double liaison est devenue simple).`);
        if (diags.length) rate(diags); else reussi(`Liaison${E.size > 1 ? 's' : ''} rompue${E.size > 1 ? 's' : ''}${NB}: ${D.rompues.map(k => MECA.nomLi(A, k)).join(', ')}.`);
      } else if (etape === 2) {
        const ids = new Set(Array.from(choisis).map(k => k.replace(/^P:/, '').slice(3))), E = new Set(D.charges), diags = [];
        ids.forEach(id => { if (!E.has(id)) diags.push(`${MECA.nomAt(A, id)} a la même charge dans les réactifs et dans les produits.`); });
        const manque = D.charges.filter(id => !ids.has(id)).length;
        if (manque) diags.push(`Il manque ${manque > 1 ? manque + NB + 'atomes' : 'un atome'}${NB}: compare les charges ⊕ et ⊖ des deux côtés.`);
        if (diags.length) rate(diags); else reussi(D.charges.length ? D.charges.map(id => bref(A, id)).join('<br>') : 'Aucune charge ne change.');
      } else if (etape === 4) {
        const r = MECA.evaluerSites(A, out.sites, sousSite);
        out.sitesStatut = r.statut; out.marques = r.ok ? [] : (r.diags[0] ? r.diags[0].marques : []);
        out.rendre();
        if (!r.ok) { rate(r.diags.map(d => d.html)); return; }
        if (sousSite === 'd') { sousSite = 'a'; erreurs = 0; res.innerHTML = MQ.resultat('Sites donneurs justes.', true, 0); afficher(); return; }
        reussi('Sites donneurs et accepteurs justes.');
      }
    }

    // l'outil dessine la flèche attendue
    function dessiner(e) {
      out.fleches.push({ de: e.de, vers: e.vers, c: out.fleches.length % 4 });
      qi++; erreurs = 0;
      out.marques = []; out.sel = null; res.innerHTML = '';
      if (qi >= questions.length) faites[3] = true;
      afficher();
    }

    MQ.tap(out.fig, pt => {
      const A = out.A;
      if (etape === 0) {
        const s = out.toucher(pt, { types: ['li', 'at'], cotes: ['p'] });
        if (!s) return;
        if (s.type === 'at' && !D.formees.map(D.repr).includes(s.cle) && !choisis.has(s.cle)) { rate(['Touche une <b>liaison</b> des produits (le trait entre deux atomes).']); return; }
        if (s.cote !== 'p') return;
        if (choisis.has(s.cle)) choisis.delete(s.cle); else choisis.add(s.cle);
        res.innerHTML = ''; afficher();
      } else if (etape === 1) {
        const s = out.toucher(pt, { types: ['li'], cotes: ['r'] });
        if (!s) return;
        if (choisis.has(s.cle)) choisis.delete(s.cle); else choisis.add(s.cle);
        res.innerHTML = ''; afficher();
      } else if (etape === 2) {
        const s = out.toucher(pt, { types: ['at', 'q'], cotes: ['r', 'p'] });
        if (!s) return;
        const id = MECA.site(s.cle.replace(/^P:/, '')).a;
        const k = 'at:' + id;
        if (choisis.has(k)) { choisis.delete(k); choisis.delete('P:' + k); } else { choisis.add(k); choisis.add('P:' + k); }
        res.innerHTML = ''; afficher();
      } else if (etape === 3 && qi < questions.length) {
        const s = out.toucher(pt, { types: ['dl', 'li', 'at', 'q'] });
        if (!s) return;
        const x = questions[qi], e = x.e, si = MECA.site(s.cle);
        if (x.t === 'forme') {
          if (s.cle === e.de) { dessiner(e); return; }
          out.marques = [s.cle]; out.rendre();
          if (si.t === 'at' || si.t === 'q') { rate([`Une flèche part toujours d'un <b>doublet d'électrons</b> (doublet non liant ou liaison), jamais d'un atome ni d'une charge. Touche le doublet lui-même.`]); return; }
          if (MECA.atomesDe(s.cle).indexOf(e.vers) >= 0 && MECA.atomesDe(e.de).indexOf(e.vers) < 0) { rate([`${MECA.nomAt(A, e.vers)} est le <b>site accepteur</b>${NB}: il reçoit le doublet. Le doublet vient de l'autre atome de la nouvelle liaison.`]); return; }
          rate([`Ce n'est pas ce doublet${NB}: regarde lequel a disparu ou s'est déplacé dans les produits.`]);
        } else {
          const id = si.a, [a, b] = [MECA.site(e.de).a, MECA.site(e.de).b];
          if (si.t !== 'li' && id === e.vers) { dessiner(e); return; }
          out.marques = [s.cle]; out.rendre();
          if (si.t !== 'li' && (id === a || id === b)) { rate([`Le doublet part vers l'atome le plus électronégatif (δ−), qui gagne un doublet non liant${NB}: regarde les doublets des produits.`]); return; }
          rate([`Le doublet de la liaison reste sur l'un de ses deux atomes${NB}: touche l'un d'eux.`]);
        }
      } else if (etape === 4) {
        const s = out.toucher(pt, { types: ['dl', 'li', 'at', 'q'] });
        if (!s) return;
        const i = out.sites.findIndex(x => x.cle === s.cle && x.k === sousSite);
        if (i >= 0) out.sites.splice(i, 1); else out.sites.push({ k: sousSite, cle: s.cle });
        out.sitesStatut = null; out.marques = []; res.innerHTML = ''; out.rendre();
      }
    });

    function charger(acte) { out.charger(acte); faites = []; preparer(); aller(0); }
    preparer(); aller(0);
    return inst;
  }

  window.MAQ_C = { monter };
})();
