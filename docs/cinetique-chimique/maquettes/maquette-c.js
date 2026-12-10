/* ============================================================
   Maquette C : « guidée par le raisonnement »
   Étapes (selon la consigne inst.reglages) :
     Liaisons formées (toucher dans les produits) ; Liaisons rompues (dans les réactifs, ou « Pas de liaison rompue ») ;
     Charges : celles qui changent (charges données) ou celles des produits à placer ;
     δ+ et δ− à placer (si la consigne le demande et si l'acte en a) ;
     Flèches : pour chaque liaison formée « d'où vient son doublet ? », pour chaque liaison rompue
     « vers quel atome part son doublet ? » : l'outil dessine la flèche ;
     Sites « d » puis « a » (si la consigne les demande).
   Les étapes restent accessibles à tout moment.
   MAQ_C.monter(o) : o = { fig, ctrl, acte, hauteur, cours, reglages } → instance
   ============================================================ */
(function () {
  'use strict';
  const NB = MECA.NB;

  function monter(o) {
    const out = MECA.outil(o.fig, { acte: o.acte, hauteur: o.hauteur });
    const inst = { outil: out, reglages: Object.assign({}, MQ.REGLAGES_DEFAUT, o.reglages || {}), charger };
    let etapes = [], etape = 0, faites = {}, choisis = new Set(), questions = [], qi = 0, sousSite = 'd', erreurs = 0;
    let D = null;   // données de l'acte : liaisons formées, rompues, charges qui changent

    o.ctrl.innerHTML = `
      <div class="mca-etapes" role="list" aria-label="Étapes" data-a="etapes"></div>
      <div class="mca-question" data-a="q" aria-live="polite"></div>
      <div class="mca-actions" data-a="act"></div>
      <p class="mca-aide" data-a="aide" aria-live="polite" hidden></p>
      <div data-a="res" aria-live="polite"></div>`;
    const $ = a => o.ctrl.querySelector(`[data-a="${a}"]`);
    const res = $('res');
    const id = () => etapes[etape] && etapes[etape].id;

    // étapes selon la consigne et l'acte
    function construireEtapes() {
      const r = inst.reglages, A = out.A;
      etapes = [{ id: 'formees', nom: 'Liaisons formées' }, { id: 'rompues', nom: 'Liaisons rompues' },
        { id: 'charges', nom: r.charges === 'placer' ? 'Charges des produits' : 'Charges' }];
      if (r.deltas === 'placer' && A.r.ids.some(x => A.r.at[x].delta)) etapes.push({ id: 'delta', nom: 'δ+ et δ−' });
      etapes.push({ id: 'fleches', nom: 'Flèches' });
      if (r.sites) etapes.push({ id: 'sites', nom: 'Sites d et a' });
      $('etapes').innerHTML = etapes.map((e, i) => `<button type="button" class="mca-etape" data-e="${i}"><i>${i + 1}</i>${e.nom}</button>`).join('');
      o.ctrl.querySelectorAll('[data-e]').forEach(b => { b.onclick = () => aller(Number(b.dataset.e)); });
    }

    function preparer() {
      const A = out.A, R = A.r.st, P = A.p.st;
      const ord = (st, k) => st.l[k] || 0;
      const cles = new Set(Object.keys(R.l).concat(Object.keys(P.l)));
      const formees = [], rompues = [];
      cles.forEach(k => { if (ord(P, k) > ord(R, k)) formees.push(k); if (ord(R, k) > ord(P, k)) rompues.push(k); });
      // liaison formée vers un atome non dessiné (H fondu dans « CH3 ») : on touche l'atome dessiné
      const repr = k => { const [a, b] = k.split('|'); const ca = A.p.at[a].cache, cb = A.p.at[b].cache; return ca ? 'P:at:' + b : cb ? 'P:at:' + a : 'P:li:' + k; };
      const charges = A.r.ids.filter(x => MECA.charge(A, 'r', null, x) !== MECA.charge(A, 'p', null, x));
      D = { formees, rompues, charges, repr };
      questions = A.acte.fleches.filter(e => !MECA.estRupture(e)).map(e => ({ t: 'forme', e }))
        .concat(A.acte.fleches.filter(e => MECA.estRupture(e)).map(e => ({ t: 'rompt', e })));
    }

    function aller(i) {
      etape = i; choisis = new Set(); erreurs = 0; res.innerHTML = ''; aide('');
      out.choix = []; out.marques = []; out.sel = null; out.chargesStatut = null; out.deltasStatut = null;
      if (id() === 'fleches') { out.fleches = []; out.resultat = null; out.opt.montrerNouvelles = false; qi = 0; }
      if (id() === 'sites') { sousSite = 'd'; out.sites = []; out.sitesStatut = null; }
      o.ctrl.querySelectorAll('[data-e]').forEach(b => {
        const k = Number(b.dataset.e);
        if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        b.classList.toggle('fait', !!faites[etapes[k].id]);
      });
      afficher();
    }

    function boutons(liste) {
      $('act').innerHTML = liste.map(([b, t, cl]) => b === 'classif' ? MQ.boutonClassif(t) : `<button type="button" class="${cl || 'btn-primary'}" data-b="${b}">${t}</button>`).join('');
      $('act').querySelectorAll('[data-b]').forEach(b => { b.onclick = () => action(b.dataset.b); });
      MQ.brancherClassif($('act'), inst);
    }
    function aide(h) { $('aide').innerHTML = h; $('aide').hidden = !h; }

    function afficher() {
      const A = out.A, q = $('q'), e = id();
      if (e === 'formees') {
        q.innerHTML = `Compare réactifs et produits. Touche, <b>dans les produits</b>, chaque liaison qui <b>n'existait pas</b> dans les réactifs.<small>Touche-la encore pour l'enlever. Un H fondu dans un groupe (CH<sub>3</sub>)${NB}: touche le groupe.</small>`;
        boutons([['valider', 'Valider'], ['reponse', 'Afficher la réponse', 'btn-small']]);
      } else if (e === 'rompues') {
        q.innerHTML = `Touche, <b>dans les réactifs</b>, chaque liaison qui est <b>rompue</b> (ou une double liaison qui devient simple).`;
        boutons([['valider', 'Valider'], ['aucuneRompue', 'Pas de liaison rompue', 'btn-secondary'], ['reponse', 'Afficher la réponse', 'btn-small']]);
      } else if (e === 'charges' && inst.reglages.charges === 'placer') {
        q.innerHTML = `Place les charges <b>dans les produits</b>${NB}: touche un atome pour y mettre ⊕, puis ⊖, puis rien.<small>Pour chaque atome${NB}: électrons «${NB}à lui${NB}» (2 par doublet non liant, 1 par liaison), comparés à ses électrons de valence.</small>`;
        boutons([['valider', 'Valider'], ['classif', 've'], ['reponse', 'Afficher la réponse', 'btn-small']]);
      } else if (e === 'charges') {
        q.innerHTML = `Touche les atomes dont la <b>charge change</b> entre réactifs et produits (d'un côté ou de l'autre).`;
        boutons([['valider', 'Valider'], ['aucune', 'Aucune charge ne change', 'btn-secondary'], ['classif', 've'], ['reponse', 'Afficher la réponse', 'btn-small']]);
      } else if (e === 'delta') {
        q.innerHTML = `Place δ+ et δ− <b>sur les réactifs</b>, aux deux bouts des liaisons polarisées qui réagissent${NB}: touche un atome pour y mettre δ+, puis δ−, puis rien.<small><b>${MQ.chiActe(A)}</b><br>Une liaison est polarisée si l'écart d'électronégativité dépasse 0,4.</small>`;
        boutons([['valider', 'Valider'], ['classif', 'en'], ['reponse', 'Afficher la réponse', 'btn-small']]);
      } else if (e === 'fleches') {
        if (qi >= questions.length) {
          q.innerHTML = `Toutes les flèches sont dessinées${NB}: chacune part d'un doublet.`;
          const suite = etapes[etape + 1];
          boutons([['suite', suite ? 'Placer les sites d et a →' : 'Voir le mécanisme →']]);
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
      } else if (e === 'sites') {
        q.innerHTML = sousSite === 'd'
          ? `Touche chaque <b>site donneur</b> (le doublet d'où part une flèche)${NB}: «${NB}d${NB}» s'y pose.`
          : `Touche maintenant chaque <b>site accepteur</b> (l'atome qui a un défaut d'électrons et reçoit une flèche)${NB}: «${NB}a${NB}» s'y pose.`;
        boutons([['valider', 'Valider'], ['reponse', 'Afficher la réponse', 'btn-small']]);
      } else {
        q.innerHTML = `<b>Mécanisme complet.</b> Chaque nouvelle liaison a la couleur de la flèche qui la forme.`;
        boutons([['recommencer', '↺ Recommencer', 'btn-secondary']]);
      }
      out.choix = e === 'fleches' ? out.choix : Array.from(choisis);
      out.rendre();
    }

    const nomLiP = (A, k) => MECA.nomLi(A, k, 'p');
    const veDe = (A, x) => MECA.VE[A.r.at[x].el || A.r.at[x].t];
    const texteQ = q => (q === 0 ? 'pas de charge' : 'charge ' + (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−'));
    function bref(A, x) {
      const ve = veDe(A, x), q1 = MECA.charge(A, 'r', null, x), q2 = MECA.charge(A, 'p', null, x);
      return `${MECA.nomAt(A, x, 'r')}${NB}: ${ve - q1} puis ${ve - q2}${NB}électrons «${NB}à lui${NB}» (${ve} de valence)${NB}: ${texteQ(q1)}, puis ${texteQ(q2)}.`;
    }
    function brefProduit(A, x) {
      const ve = veDe(A, x), q = MECA.charge(A, 'p', null, x);
      return `${MECA.nomAt(A, x, 'p')}${NB}: ${ve - q}${NB}électrons «${NB}à lui${NB}», ${ve} de valence${NB}: ${texteQ(q)}.`;
    }
    const chargesP = A => A.p.ids.filter(x => !A.p.at[x].cache && MECA.charge(A, 'p', null, x));
    function texteDeltas(A) {
      return A.r.ids.filter(x => A.r.at[x].delta).map(x => `${MECA.nomAt(A, x)} (χ${NB}=${NB}${MECA.virgule(MECA.EN[A.r.at[x].el || A.r.at[x].t])})${NB}: δ${A.r.at[x].delta === '+' ? '+' : '−'}`).join('<br>');
    }
    function reussi(texte) {
      faites[id()] = true;
      const suivante = etape + 1;
      res.innerHTML = MQ.resultat(texte, true, erreurs) + `<div class="mca-actions" style="margin-top:6px"><button type="button" class="btn-primary" data-suite>${suivante < etapes.length ? 'Étape suivante →' : 'Voir le mécanisme →'}</button></div>`;
      res.querySelector('[data-suite]').onclick = () => { if (suivante < etapes.length) aller(suivante); else fin(); };
      o.ctrl.querySelectorAll('[data-e]').forEach(b => b.classList.toggle('fait', !!faites[etapes[Number(b.dataset.e)].id]));
      res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function rate(diags) {
      erreurs++;
      res.innerHTML = MQ.resultat(diags.map(h => ({ html: h })), false);
      res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function fin() {
      etape = etapes.length;
      const A = out.A;
      if (inst.reglages.charges === 'placer') out.chargesPosees = MQ.chargesJustes(A);
      if (inst.reglages.deltas === 'placer') out.deltasPoses = MQ.deltasJustes(A);
      out.resultat = MECA.evaluer(A, out.fleches); out.opt.montrerNouvelles = true; out.marques = []; out.choix = [];
      out.chargesStatut = null; out.deltasStatut = null;
      o.ctrl.querySelectorAll('[data-e]').forEach(b => b.removeAttribute('aria-current'));
      res.innerHTML = ''; aide('');
      afficher();
    }

    function action(b) {
      const A = out.A, e = id();
      if (b === 'recommencer') { faites = {}; out.chargesPosees = {}; out.deltasPoses = {}; aller(0); return; }
      if (b === 'suite') { faites.fleches = true; if (etapes[etape + 1]) aller(etape + 1); else fin(); return; }
      if (b === 'reponse') {
        erreurs++;
        if (e === 'formees') { choisis = new Set(D.formees.map(D.repr)); afficher(); reussi(`Réponse${NB}: ${D.formees.map(k => nomLiP(A, k)).join(', ')}.`); return; }
        if (e === 'rompues') { choisis = new Set(D.rompues.map(k => 'li:' + k)); afficher(); reussi(D.rompues.length ? `Réponse${NB}: ${D.rompues.map(k => MECA.nomLi(A, k)).join(', ')}.` : 'Réponse${NB}: aucune liaison n\'est rompue.'.replace('${NB}', NB)); return; }
        if (e === 'charges' && inst.reglages.charges === 'placer') { out.chargesPosees = MQ.chargesJustes(A); action('valider'); return; }
        if (e === 'charges') { choisis = new Set(D.charges.flatMap(x => ['at:' + x, 'P:at:' + x])); afficher(); reussi(D.charges.length ? D.charges.map(x => bref(A, x)).join('<br>') : 'Aucune charge ne change.'); return; }
        if (e === 'delta') { out.deltasPoses = MQ.deltasJustes(A); action('valider'); return; }
        if (e === 'fleches') { dessiner(questions[qi].e); return; }
        if (e === 'sites') {
          out.sites = out.sites.concat(MQ.sitesJustes(A).filter(s => s.k === sousSite))
            .filter((s, i, t) => t.findIndex(x => x.k === s.k && x.cle === s.cle) === i);
          action('valider');
          return;
        }
      }
      if (b === 'aucune' || b === 'aucuneRompue') { choisis = new Set(); action('valider'); return; }
      if (b !== 'valider') return;
      if (e === 'formees') {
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
      } else if (e === 'rompues') {
        const E = new Set(D.rompues.map(k => 'li:' + k)), diags = [];
        choisis.forEach(k => { if (!E.has(k)) diags.push(`${MECA.nomLi(A, k.slice(3)).replace(/^l/, 'L')} existe encore dans les produits.`); });
        const manque = Array.from(E).filter(k => !choisis.has(k)).length;
        if (manque) diags.push(`${manque > 1 ? manque + NB + 'liaisons sont rompues' : 'Une liaison est rompue'}${NB}: une liaison des réactifs a disparu (ou une double liaison est devenue simple).`);
        if (diags.length) rate(diags);
        else reussi(E.size ? `Liaison${E.size > 1 ? 's' : ''} rompue${E.size > 1 ? 's' : ''}${NB}: ${D.rompues.map(k => MECA.nomLi(A, k)).join(', ')}.` : 'Aucune liaison n\'est rompue${NB}: toutes les liaisons des réactifs se retrouvent dans les produits.'.replace('${NB}', NB));
      } else if (e === 'charges' && inst.reglages.charges === 'placer') {
        const r = MECA.evaluerCharges(A, out.chargesPosees);
        out.chargesStatut = r.statut; out.marques = r.ok ? [] : (r.diags[0] ? r.diags[0].marques : []);
        out.rendre();
        if (!r.ok) { rate(r.diags.map(d => d.html)); return; }
        out.chargesStatut = null; out.rendre();
        const L = chargesP(A);
        reussi(L.length ? L.map(x => brefProduit(A, x)).join('<br>') : 'Aucun atome n\'est chargé dans les produits.');
      } else if (e === 'charges') {
        const ids = new Set(Array.from(choisis).map(k => k.replace(/^P:/, '').slice(3))), E = new Set(D.charges), diags = [];
        ids.forEach(x => { if (!E.has(x)) diags.push(`${MECA.nomAt(A, x)} a la même charge dans les réactifs et dans les produits.`); });
        const manque = D.charges.filter(x => !ids.has(x)).length;
        if (manque) diags.push(`Il manque ${manque > 1 ? manque + NB + 'atomes' : 'un atome'}${NB}: compare les charges ⊕ et ⊖ des deux côtés.`);
        if (diags.length) rate(diags); else reussi(D.charges.length ? D.charges.map(x => bref(A, x)).join('<br>') : 'Aucune charge ne change.');
      } else if (e === 'delta') {
        const r = MECA.evaluerDeltas(A, out.deltasPoses);
        out.deltasStatut = r.statut; out.marques = r.ok ? [] : (r.diags[0] ? r.diags[0].marques : []);
        out.rendre();
        if (!r.ok) { rate(r.diags.map(d => d.html)); return; }
        out.deltasStatut = null; out.rendre();
        reussi(texteDeltas(A));
      } else if (e === 'sites') {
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
      if (qi >= questions.length) faites.fleches = true;
      afficher();
    }

    const estGroupe = (A, k, x) => { const a = A.cote(k).at[x]; return !a || (a.el || (MECA.VE[a.t] !== undefined ? a.t : 'R')) === 'R'; };
    MQ.tap(out.fig, pt => {
      const A = out.A, e = id();
      if (e === 'formees') {
        const s = out.toucher(pt, { types: ['li', 'at'], cotes: ['p'] });
        if (!s) return;
        if (s.type === 'at' && !D.formees.map(D.repr).includes(s.cle) && !choisis.has(s.cle)) { rate(['Touche une <b>liaison</b> des produits (le trait entre deux atomes).']); return; }
        if (s.cote !== 'p') return;
        if (choisis.has(s.cle)) choisis.delete(s.cle); else choisis.add(s.cle);
        res.innerHTML = ''; afficher();
      } else if (e === 'rompues') {
        const s = out.toucher(pt, { types: ['li'], cotes: ['r'] });
        if (!s) return;
        if (choisis.has(s.cle)) choisis.delete(s.cle); else choisis.add(s.cle);
        res.innerHTML = ''; afficher();
      } else if (e === 'charges' && inst.reglages.charges === 'placer') {
        const s = out.toucher(pt, { types: ['at', 'q'], cotes: ['p'] });
        if (!s) return;
        const x = MECA.site(s.cle.replace(/^P:/, '')).a;
        if (estGroupe(A, 'p', x)) return;
        const q = out.chargesPosees[x] || 0, suiv = q === 0 ? 1 : q > 0 ? -1 : 0;
        if (suiv) out.chargesPosees[x] = suiv; else delete out.chargesPosees[x];
        out.chargesStatut = null; out.marques = []; res.innerHTML = '';
        out.choix = ['P:at:' + x];
        aide(MECA.decompte(A, 'p', x, true));
        out.rendre();
      } else if (e === 'charges') {
        const s = out.toucher(pt, { types: ['at', 'q'], cotes: ['r', 'p'] });
        if (!s) return;
        const k = 'at:' + MECA.site(s.cle.replace(/^P:/, '')).a;
        if (choisis.has(k)) { choisis.delete(k); choisis.delete('P:' + k); } else { choisis.add(k); choisis.add('P:' + k); }
        res.innerHTML = ''; afficher();
      } else if (e === 'delta') {
        const s = out.toucher(pt, { types: ['at', 'q', 'dl'], cotes: ['r'] });
        if (!s) return;
        const x = MECA.site(s.cle).a;
        if (estGroupe(A, 'r', x)) return;
        const d = out.deltasPoses[x], suiv = !d ? '+' : d === '+' ? '−' : null;
        if (suiv) out.deltasPoses[x] = suiv; else delete out.deltasPoses[x];
        out.deltasStatut = null; out.marques = []; res.innerHTML = ''; out.rendre();
      } else if (e === 'fleches' && qi < questions.length) {
        const s = out.toucher(pt, { types: ['dl', 'li', 'at', 'q'] });
        if (!s) return;
        const x = questions[qi], f = x.e, si = MECA.site(s.cle);
        if (x.t === 'forme') {
          if (s.cle === f.de) { dessiner(f); return; }
          out.marques = [s.cle]; out.rendre();
          if (si.t === 'at' || si.t === 'q') { rate([`Une flèche part toujours d'un <b>doublet d'électrons</b> (doublet non liant ou liaison), jamais d'un atome ni d'une charge. Touche le doublet lui-même.`]); return; }
          if (MECA.atomesDe(s.cle).indexOf(f.vers) >= 0 && MECA.atomesDe(f.de).indexOf(f.vers) < 0) { rate([`${MECA.nomAt(A, f.vers)} est le <b>site accepteur</b>${NB}: il reçoit le doublet. Le doublet vient de l'autre atome de la nouvelle liaison.`]); return; }
          rate([`Ce n'est pas ce doublet${NB}: regarde lequel a disparu ou s'est déplacé dans les produits.`]);
        } else {
          const at = si.a, [a, b] = [MECA.site(f.de).a, MECA.site(f.de).b];
          if (si.t !== 'li' && at === f.vers) { dessiner(f); return; }
          out.marques = [s.cle]; out.rendre();
          if (si.t !== 'li' && (at === a || at === b)) { rate([`Le doublet part vers l'atome le plus électronégatif (δ−), qui gagne un doublet non liant${NB}: regarde les doublets des produits.`]); return; }
          rate([`Le doublet de la liaison reste sur l'un de ses deux atomes${NB}: touche l'un d'eux.`]);
        }
      } else if (e === 'sites') {
        const s = out.toucher(pt, { types: ['dl', 'li', 'at', 'q'] });
        if (!s) return;
        const i = out.sites.findIndex(x => x.cle === s.cle && x.k === sousSite);
        if (i >= 0) out.sites.splice(i, 1); else out.sites.push({ k: sousSite, cle: s.cle });
        out.sitesStatut = null; out.marques = []; res.innerHTML = ''; out.rendre();
      }
    });

    function charger(acte) {
      MQ.appliquerReglages(inst);
      out.charger(acte); faites = {}; preparer(); construireEtapes(); aller(0);
    }
    charger(o.acte);
    return inst;
  }

  window.MAQ_C = { monter };
})();
