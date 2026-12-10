/* ============================================================
   MECA : mécanismes réactionnels et flèches courbes
   Extension de l'outil partagé ORGA (molécules organiques), créée par l'application
   « Cinétique chimique » (docs/prompts-tspe/chapitre-15.md) à partir des maquettes
   validées par le professeur (docs/cinetique-chimique/maquettes/ : A et C retenues).
   Fichier indépendant, chargé après assets/orga.js et assets/orga-dessin.js quand ils
   sont présents (il n'en modifie rien : nomenclature/, lewis/ et nomenclature-1re/
   sont inchangées) ; il s'inscrit aussi dans ORGA.meca. Styles : assets/orga-meca.css
   (préfixe mca-). Rien de propre à une application : les actes sont donnés par l'application.

   ACTE ÉLÉMENTAIRE (données)
     { id, nom, titre, titreTexte,
       r: { atomes, liaisons, plus },        réactifs (positions en longueurs de liaison)
       p: { atomes, liaisons, plus },        produits (toujours donnés)
       fleches: [{ de, vers }] }             flèches attendues (l'ordre n'importe pas)
     atome : { id, t, x, y, el, h, d, qa, delta, da, cache }
       t      texte écrit ('N', 'H3C', 'CH2', 'C2H5' : chiffres en indice)
       x, y   position (y vers le haut) ; el : élément pour le décompte des électrons
              (défaut : t si c'est un symbole ; sinon 'R' = groupe qui ne change pas : pas de décompte)
       h      H écrits dans t (CH2 : 2) ; d : angles des doublets non liants (degrés, 0 = droite)
       qa     angle de la charge (calculée par le décompte : ⊕ / ⊖) ; delta '+' | '−', angle da
       cache  (produits) atome non dessiné
     liaison : [idA, idB, ordre] ; les atomes des produits ont les id des réactifs.
     Sites (clés) : 'dl:N' doublet non liant de N, 'li:C1|Li' liaison, 'at:N' atome, 'q:N' charge.
     Flèche : { de: clé du site de départ, vers: id de l'atome d'arrivée, c: couleur 0 à 3 }

   MODÈLE (sans DOM)
     MECA.compiler(acte)              index des atomes, états (doublets, liaisons) des deux côtés
     MECA.charge(A, cote, st, id)     charge formelle : électrons de valence − 2 × doublets − liaisons
     MECA.appliquer(A, st, f)         applique une flèche à un état (mouvement d'un doublet)
     MECA.verifier(acte)              les flèches attendues transforment-elles les réactifs en produits ? → [erreurs]
     MECA.evaluer(A, fleches)         { ok, diags: [{ html, marques }], statut, formes } (diagnostics ciblés)
     MECA.evaluerSites, MECA.evaluerCharges, MECA.evaluerDeltas   sites d / a, charges des produits, δ placés
     MECA.decompte(A, cote, id, sansConclusion)  décompte des électrons de valence d'un atome
     MECA.nomSite, MECA.nomAt, MECA.nomLi, MECA.site, MECA.atomesDe, MECA.estRupture, MECA.flecheCourbe

   DESSIN ET OUTILS (plusieurs exemplaires dans une page, souris et doigt, cibles de 44 px)
     MECA.outil(zone, o)              dessin interactif d'un acte : o = { acte, hauteur: 'fixe' | 'auto', umax }
                                      flèches et lettres d / a placées pour recouvrir le moins possible le texte
     MECA.outilA(o)                   maquette A « départ puis arrivée » : toucher le départ (doublet, liaison),
                                      puis l'atome d'arrivée ; outils ⊕ ⊖, δ+ δ−, d / a selon la consigne ; décompte
     MECA.outilC(o)                   maquette C « guidée par le raisonnement » : liaisons formées, rompues
                                      (« Pas de liaison rompue »), charges, δ, flèches (« d'où vient le doublet ? »), sites
       o = { fig, ctrl (éléments), acte, hauteur, reglages, integre }
       reglages = { charges: 'donnees' | 'placer', deltas: 'donnes' | 'placer', sites: false | true }
       integre : api d'une question (moteurs CRC / COURS : reussi, erreur, effacer) : les retours passent par elle
       → instance { outil, charger(acte), montrer(), fini }
     MECA.monter(zone, o)             dessin puis commandes l'un sous l'autre dans zone (cours, séries) ; o.type 'A' | 'C'
     MECA.partie(o)                   partie de question « perso » : { q, acte, type, reglages, solution } ;
                                      sa méthode auto(zone) pose la réponse attendue et la valide (tests, maquette A)
     MECA.classification(mode, A)     fenêtre volante : classification périodique (électrons de valence 've'
                                      ou électronégativités 'en'), éléments de l'acte en évidence ; se déplace en la glissant
   ============================================================ */
(function () {
  'use strict';
  const NB = '\u00a0';
  const VE = { H: 1, Li: 1, Na: 1, Mg: 2, B: 3, C: 4, N: 5, O: 6, F: 7, P: 5, S: 6, Cl: 7, Br: 7, I: 7 };
  // électronégativités (échelle de Pauling)
  const EN = { H: 2.20, Li: 0.98, Na: 0.93, Mg: 1.31, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98, P: 2.19, S: 2.58, Cl: 3.16, Br: 2.96, I: 2.66 };
  const SEUIL_POL = 0.4;   // écart d'électronégativité à partir duquel une liaison est dite polarisée
  const NOMS_EL = { H: 'H', B: 'B', C: 'C', N: 'N', O: 'O', Cl: 'Cl', Br: 'Br', Li: 'Li' };
  const virgule = v => String(v.toFixed(2)).replace('.', ',');
  const RAD = Math.PI / 180;
  const cle = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const r1 = v => Math.round(v * 10) / 10;

  /* ============================================================
     ÉCRITURE
     ============================================================ */
  const sous = t => String(t).replace(/(\d+)/g, '<sub>$1</sub>');
  const supCharge = q => (q > 0 ? '<sup>' + (q > 1 ? q : '') + '+</sup>' : q < 0 ? '<sup>' + (q < -1 ? -q : '') + '−</sup>' : '');

  /* ============================================================
     MODÈLE : doublets et liaisons
     ============================================================ */
  const elDe = a => a.el || (VE[a.t] !== undefined ? a.t : 'R');

  function cote(c) {
    const at = {}, ids = [];
    c.atomes.forEach(a => { at[a.id] = a; ids.push(a.id); });
    const st = { lp: {}, l: {} };
    c.atomes.forEach(a => { st.lp[a.id] = (a.d || []).length; });
    c.liaisons.forEach(([a, b, o]) => { st.l[cle(a, b)] = o; });
    return { at, ids, st, c };
  }
  function compiler(acte) {
    if (acte._A) return acte._A;
    // clés des liaisons des flèches attendues écrites dans l'ordre de cle()
    acte.fleches.forEach(f => { const s = site(f.de); if (s.t === 'li') f.de = 'li:' + cle(s.a, s.b); });
    const A = { acte, r: cote(acte.r), p: cote(acte.p) };
    A.cote = k => (k === 'p' ? A.p : A.r);
    acte._A = A;
    return A;
  }
  const copie = st => ({ lp: Object.assign({}, st.lp), l: Object.assign({}, st.l) });
  const somme = (st, id) => Object.keys(st.l).reduce((s, k) => s + (k.split('|').indexOf(id) >= 0 ? st.l[k] : 0), 0);
  function charge(A, k, st, id) {
    const C = A.cote(k), a = C.at[id] || A.r.at[id];
    const el = elDe(a);
    if (el === 'R') return 0;
    st = st || C.st;
    return VE[el] - 2 * (st.lp[id] || 0) - somme(st, id) - (a.h || 0);
  }
  const ordre = (st, k) => st.l[k] || 0;

  // bout de la liaison a–b qui se lie à l'atome x : celui que les produits lient à x, sinon le plus électronégatif
  function bout(A, st, a, b, x) {
    const P = A.p.st;
    const pa = ordre(P, cle(a, x)) > ordre(st, cle(a, x)), pb = ordre(P, cle(b, x)) > ordre(st, cle(b, x));
    if (pa && !pb) return a;
    if (pb && !pa) return b;
    const ea = EN[elDe(A.r.at[a])] || 2.5, eb = EN[elDe(A.r.at[b])] || 2.5;
    return eb > ea ? b : a;
  }

  // décompose une clé de site
  function site(k) {
    const i = k.indexOf(':'), t = k.slice(0, i), v = k.slice(i + 1);
    return t === 'li' ? { t, a: v.split('|')[0], b: v.split('|')[1], k: v } : { t, a: v };
  }
  // atomes concernés par un site
  const atomesDe = k => { const s = site(k); return s.t === 'li' ? [s.a, s.b] : [s.a]; };
  // la flèche est-elle une rupture (doublet d'une liaison vers l'un de ses deux atomes) ?
  const estRupture = f => { const s = site(f.de); return s.t === 'li' && (f.vers === s.a || f.vers === s.b); };

  // applique une flèche à l'état st (modifié) ; renvoie ce qu'elle fait
  function appliquer(A, st, f) {
    const s = site(f.de), res = { ok: true, forme: null, rompt: null, gagne: null };
    if (s.t === 'dl') {
      if (!(st.lp[s.a] > 0) || f.vers === s.a) return { ok: false };
      st.lp[s.a]--;
      res.forme = cle(s.a, f.vers);
      st.l[res.forme] = ordre(st, res.forme) + 1;
    } else if (s.t === 'li') {
      if (!(ordre(st, s.k) > 0)) return { ok: false };
      st.l[s.k]--;
      res.rompt = s.k;
      if (f.vers === s.a || f.vers === s.b) { st.lp[f.vers] = (st.lp[f.vers] || 0) + 1; res.gagne = f.vers; }
      else {
        const y = bout(A, st, s.a, s.b, f.vers);
        res.forme = cle(y, f.vers);
        st.l[res.forme] = ordre(st, res.forme) + 1;
      }
    } else return { ok: false };
    return res;
  }

  // comparaison de deux états (mêmes atomes) : liste des différences
  function differences(A, st) {
    const P = A.p.st, out = [];
    A.r.ids.forEach(id => { if ((st.lp[id] || 0) !== (P.lp[id] || 0)) out.push('doublets de ' + id + ' : ' + (st.lp[id] || 0) + ' au lieu de ' + (P.lp[id] || 0)); });
    const cles = new Set(Object.keys(st.l).concat(Object.keys(P.l)));
    cles.forEach(k => { if (ordre(st, k) !== ordre(P, k)) out.push('liaison ' + k + ' : ' + ordre(st, k) + ' au lieu de ' + ordre(P, k)); });
    return out;
  }

  // vérification d'un acte : les flèches attendues donnent-elles les produits (doublets, liaisons, charges) ?
  function verifier(acte) {
    const A = compiler(acte), err = [];
    A.r.ids.forEach(id => { if (!A.p.at[id]) err.push(acte.id + ' : ' + id + ' absent des produits'); });
    A.p.ids.forEach(id => { if (!A.r.at[id]) err.push(acte.id + ' : ' + id + ' absent des réactifs'); });
    const st = copie(A.r.st);
    acte.fleches.forEach(f => { const r = appliquer(A, st, f); if (!r.ok) err.push(acte.id + ' : flèche impossible ' + f.de + ' → ' + f.vers); });
    differences(A, st).forEach(d => err.push(acte.id + ' : ' + d));
    // charges : celles du décompte des produits = celles obtenues par les flèches
    A.r.ids.forEach(id => {
      const q1 = charge(A, 'r', st, id), q2 = charge(A, 'p', null, id);
      if (q1 !== q2) err.push(acte.id + ' : charge de ' + id + ' ' + q1 + ' au lieu de ' + q2);
    });
    // conservation de la charge totale
    const tot = k => A.cote(k).ids.reduce((s, id) => s + charge(A, k, null, id), 0);
    if (tot('r') !== tot('p')) err.push(acte.id + ' : charge totale ' + tot('r') + ' → ' + tot('p'));
    return err;
  }

  /* ---------- noms (messages) ---------- */
  function nomAt(A, id, k) {
    k = k || 'r';
    const a = A.cote(k).at[id] || A.r.at[id];
    return '<b>' + sous(a.t) + supCharge(charge(A, k, null, id)) + '</b>';
  }
  function nomLi(A, kk, k) {
    k = k || 'r';
    const C = A.cote(k), o = ordre(C.st, kk) || 1;
    const dec = C.c.liaisons.concat(A.r.c.liaisons).find(([x, y]) => cle(x, y) === kk);
    const [a, b] = dec ? dec : kk.split('|');
    const sym = o === 2 ? '=' : o === 3 ? '≡' : '–';
    return (o === 2 ? 'la double liaison ' : o === 3 ? 'la triple liaison ' : 'la liaison ') + '<b>' + sous((C.at[a] || A.r.at[a]).t) + sym + sous((C.at[b] || A.r.at[b]).t) + '</b>';
  }
  function nomSite(A, k) {
    const s = site(k);
    if (s.t === 'dl') return 'le doublet non liant de ' + nomAt(A, s.a);
    if (s.t === 'li') return nomLi(A, s.k);
    if (s.t === 'q') return 'la charge de ' + nomAt(A, s.a);
    return 'l\'atome ' + nomAt(A, s.a);
  }

  // un atome est-il un site accepteur (défaut d'électrons) ?
  function accepteur(A, id) {
    const a = A.r.at[id];
    if (charge(A, 'r', null, id) > 0 || a.delta === '+') return true;
    return A.acte.fleches.some(e => !estRupture(e) && e.vers === id);
  }

  /* ============================================================
     ÉVALUATION DES FLÈCHES DE L'ÉLÈVE
     ============================================================ */
  const memeDepart = (k1, k2) => k1 === k2;
  function evaluer(A, fleches) {
    const att = A.acte.fleches, pris = att.map(() => false);
    const diags = [], statut = fleches.map(() => 'faux'), formes = fleches.map(() => null);
    const dire = (html, marques) => diags.push({ html, marques: marques || [] });
    const signalees = new Set();
    const inverse = f => att.find(e => !estRupture(e) && atomesDe(f.de).indexOf(e.vers) >= 0 && atomesDe(e.de).indexOf(f.vers) >= 0);
    // 1. flèches justes
    fleches.forEach((f, i) => {
      const j = att.findIndex((e, n) => !pris[n] && memeDepart(e.de, f.de) && e.vers === f.vers);
      if (j >= 0) {
        pris[j] = true; statut[i] = 'ok';
        const st = copie(A.r.st), r = appliquer(A, st, f);
        formes[i] = { forme: r.forme, gagne: r.gagne };
      }
    });
    // 2. diagnostics des autres
    fleches.forEach((f, i) => {
      if (statut[i] === 'ok') return;
      const s = site(f.de), marque = [f.de, 'at:' + f.vers];
      if (s.t === 'at' || s.t === 'q') {
        const e = inverse(f);
        if (e) signalees.add(e);
        dire(`Une flèche part toujours d'un <b>doublet d'électrons</b> (doublet non liant ou liaison), jamais d'un atome ni d'une charge${NB}+. Ici, elle part de ${s.t === 'q' ? 'la charge de ' : ''}${nomAt(A, s.a)}${e ? `${NB}: c'est l'inverse, ${nomSite(A, e.de)} va vers ${nomAt(A, e.vers)}` : ''}.`, [f.de]);
        return;
      }
      if (att.some(e => e.de === f.de && e.vers === f.vers)) { dire('Deux flèches décrivent le même mouvement : un doublet ne part qu\'une fois.', marque); return; }
      const env = inverse(f);
      if (env) {
        signalees.add(env);
        dire(`Cette flèche est <b>à l'envers</b>${NB}: le doublet part du site donneur, ${nomSite(A, env.de)}, et va vers le site accepteur, ${nomAt(A, env.vers)}.`, marque);
        return;
      }
      if (estRupture(f)) {
        const e = att.find(x => x.de === f.de);
        if (e && estRupture(e)) {
          signalees.add(e);
          dire(`Quand ${nomLi(A, s.k)} se rompt, son doublet part vers l'atome le plus électronégatif (δ−), ici ${nomAt(A, e.vers)}${NB}: c'est lui qui gagne un doublet.`, marque);
          return;
        }
        const P = A.p.st;
        if (ordre(P, s.k) >= ordre(A.r.st, s.k)) { dire(`${nomLi(A, s.k).replace(/^l/, 'L')} existe encore dans les produits${NB}: elle n'est pas rompue.`, [f.de]); return; }
        dire(`${nomLi(A, s.k).replace(/^l/, 'L')} est bien rompue, mais son doublet ne part pas vers ${nomAt(A, f.vers)}${NB}: regarde les doublets et les liaisons des produits.`, marque);
        return;
      }
      const meme = att.find(e => e.de === f.de && !estRupture(e));
      if (meme && accepteur(A, f.vers)) {
        signalees.add(meme);
        dire(`${nomSite(A, f.de).replace(/^l/, 'L')} part bien, mais pas vers ${nomAt(A, f.vers)}${NB}: dans les produits, avec quel atome forme-t-il une liaison${NB}?`, marque);
        return;
      }
      if (!accepteur(A, f.vers)) {
        if (meme) signalees.add(meme);
        dire(`La flèche va du site donneur vers un <b>site accepteur</b>, un atome qui a un défaut d'électrons (charge${NB}+ ou δ+)${NB}: ${nomAt(A, f.vers)} n'en a pas.`, marque);
        return;
      }
      // le reste : on regarde ce que fait la flèche
      const st = copie(A.r.st), r = appliquer(A, st, f);
      if (!r.ok) { dire('Cette flèche ne correspond à aucun mouvement de doublet possible.', marque); return; }
      if (s.t === 'dl' && st.lp[s.a] < A.p.st.lp[s.a]) {
        dire(`${nomAt(A, s.a)} a encore tous ses doublets non liants dans les produits${NB}: ce n'est pas ce doublet qui part.`, marque);
        return;
      }
      if (s.t === 'li' && ordre(A.p.st, s.k) >= ordre(A.r.st, s.k)) {
        dire(`${nomLi(A, s.k).replace(/^l/, 'L')} existe encore dans les produits${NB}: ce n'est pas son doublet qui part.`, marque);
        return;
      }
      if (r.forme && ordre(A.p.st, r.forme) <= ordre(A.r.st, r.forme)) {
        const [x, y] = r.forme.split('|');
        dire(`Cette flèche formerait une liaison entre ${nomAt(A, x)} et ${nomAt(A, y)}${NB}: elle n'existe pas dans les produits.`, marque);
        return;
      }
      dire('Ce n\'est pas ce mouvement de doublet${NB}: compare les liaisons des réactifs et des produits.'.replace('${NB}', NB), marque);
    });
    // 3. flèches manquantes
    att.forEach((e, n) => {
      if (pris[n] || signalees.has(e)) return;   // juste, ou déjà signalée par une flèche fausse
      if (estRupture(e)) {
        const s = site(e.de);
        const reste = ordre(A.p.st, s.k);
        dire(`Il manque une flèche${NB}: ${nomLi(A, s.k)} ${reste ? 'devient simple' : 'n\'existe plus'} dans les produits. Quel doublet est parti, et vers quel atome${NB}?`, [e.de]);
      } else {
        const st = copie(A.r.st), r = appliquer(A, st, e);
        const y = e.vers, x = r.forme.split('|').filter(z => z !== y)[0];
        const s = site(e.de);
        const plus = s.t === 'li' && !att.some(z => z.de === e.de && z !== e) ? ` (et ${nomLi(A, s.k)} ${ordre(A.p.st, s.k) ? 'devient simple' : 'n\'existe plus'})` : '';
        dire(`Il manque une flèche${NB}: la liaison entre ${nomAt(A, x)} et ${nomAt(A, y)} est formée dans les produits${plus}. D'où vient son doublet${NB}?`, ['at:' + x, 'at:' + y]);
      }
    });
    const ok = statut.every(s => s === 'ok') && pris.every(Boolean);
    return { ok, diags, statut, formes };
  }

  /* ---------- sites donneurs (d) et accepteurs (a) ---------- */
  function evaluerSites(A, sites, seul) {
    const att = A.acte.fleches;
    const D = new Set(att.map(e => e.de)), Ac = new Set(att.filter(e => !estRupture(e)).map(e => 'at:' + e.vers));
    const diags = [], statut = sites.map(() => 'faux'), vus = { d: new Set(), a: new Set() };
    const dire = (html, marques) => diags.push({ html, marques: marques || [] });
    sites.forEach((s, i) => {
      if (seul && s.k !== seul) { statut[i] = 'ok'; return; }
      const x = site(s.cle);
      let k = s.cle;
      if (s.k === 'd' && (x.t === 'at' || x.t === 'q') && D.has('dl:' + x.a)) k = 'dl:' + x.a;
      if (s.k === 'a' && (x.t === 'dl' || x.t === 'q')) k = 'at:' + x.a;
      if (s.k === 'd') {
        if (D.has(k)) { statut[i] = 'ok'; vus.d.add(k); return; }
        if ((x.t === 'at' || x.t === 'q') && accepteur(A, x.a)) dire(`${nomAt(A, x.a)} n'a pas de doublet à donner${NB}: c'est un site <b>accepteur</b> (défaut d'électrons).`, [s.cle]);
        else if (x.t === 'at' || x.t === 'q') dire(`Un site donneur est un <b>doublet d'électrons</b>${NB}: pose «${NB}d${NB}» sur le doublet (non liant ou liaison) d'où part une flèche.`, [s.cle]);
        else dire(`${nomSite(A, k).replace(/^l/, 'L')} n'est le départ d'aucune flèche de cet acte${NB}: ce n'est pas un site donneur ici.`, [s.cle]);
      } else {
        if (Ac.has(k)) { statut[i] = 'ok'; vus.a.add(k); return; }
        if (x.t === 'li') dire(`Un site accepteur est un <b>atome</b> qui a un défaut d'électrons (charge${NB}+ ou δ+), pas une liaison.`, [s.cle]);
        else if (!accepteur(A, x.a)) dire(`Un site accepteur a un défaut d'électrons (charge${NB}+ ou δ+)${NB}: ${nomAt(A, x.a)} n'en a pas.`, [s.cle]);
        else dire(`${nomAt(A, x.a)} ne reçoit aucune flèche dans cet acte.`, [s.cle]);
      }
    });
    if (seul !== 'a' && vus.d.size < D.size) dire(`Il manque ${D.size - vus.d.size > 1 ? 'des sites donneurs' : 'un site donneur'}${NB}: chaque flèche part d'un site donneur (doublet non liant ou liaison).`);
    if (seul !== 'd' && vus.a.size < Ac.size) dire(`Il manque ${Ac.size - vus.a.size > 1 ? 'des sites accepteurs' : 'un site accepteur'}${NB}: chaque flèche qui forme une liaison arrive sur un site accepteur.`);
    return { ok: !diags.length, diags, statut };
  }

  /* ---------- charges des produits placées par l'élève ---------- */
  const nomNu = (A, id, k) => '<b>' + sous((A.cote(k || 'r').at[id] || A.r.at[id]).t) + '</b>';
  // posees = { id: +1 | −1 } (atomes des produits) → { ok, diags, statut: { id: 'ok' | 'faux' } }
  function evaluerCharges(A, posees) {
    const diags = [], statut = {};
    const dire = (html, marques) => diags.push({ html, marques: marques || [] });
    A.p.ids.forEach(id => {
      if (A.p.at[id].cache || elDe(A.p.at[id]) === 'R') return;
      const q = charge(A, 'p', null, id), p = posees[id] || 0, nom = nomNu(A, id, 'p');
      if (p === q) { if (p) statut[id] = 'ok'; return; }
      statut[id] = 'faux';
      if (!p) dire(`Il manque la charge de ${nom}${NB}: compte ses électrons «${NB}à lui${NB}» dans les produits (2 par doublet non liant, 1 par liaison) et compare avec ses électrons de valence.`, ['P:at:' + id]);
      else if (!q) dire(`${nom} n'est pas chargé${NB}: dans les produits, il a autant d'électrons «${NB}à lui${NB}» que d'électrons de valence.`, ['P:at:' + id]);
      else dire(`La charge de ${nom} n'est pas ${p > 0 ? '+' : '−'}${NB}: a-t-il perdu ou gagné des électrons par rapport à ses électrons de valence${NB}?`, ['P:at:' + id]);
    });
    return { ok: !diags.length, diags, statut };
  }

  /* ---------- δ+ et δ− placés par l'élève (électronégativités données) ---------- */
  // voisins d'un atome des réactifs dont l'écart d'électronégativité dépasse le seuil
  function polarisants(A, id) {
    const e = EN[elDe(A.r.at[id])];
    if (e === undefined) return [];
    return A.r.c.liaisons.filter(([a, b]) => a === id || b === id).map(([a, b]) => (a === id ? b : a))
      .filter(v => EN[elDe(A.r.at[v])] !== undefined && Math.abs(EN[elDe(A.r.at[v])] - e) >= SEUIL_POL)
      .map(v => ({ v, ev: EN[elDe(A.r.at[v])], signe: EN[elDe(A.r.at[v])] > e ? '+' : '−' }));
  }
  // δ qui convient à un atome d'après ses liaisons polarisées ('+', '−' ou null si aucune, ou si elles s'opposent)
  function polarite(A, id) {
    const s = new Set(polarisants(A, id).map(x => x.signe));
    return s.size === 1 ? Array.from(s)[0] : null;
  }
  // poses = { id: '+' | '−' } ; attendus : les δ de l'acte (a.delta) ; un δ de plus est accepté s'il est juste
  function evaluerDeltas(A, poses) {
    const diags = [], statut = {};
    const dire = (html, marques) => diags.push({ html, marques: marques || [] });
    const chi = id => `${nomNu(A, id)} (χ${NB}=${NB}${virgule(EN[elDe(A.r.at[id])])})`;
    A.r.ids.forEach(id => {
      const a = A.r.at[id], att = a.delta ? (a.delta === '+' ? '+' : '−') : null, p = poses[id] || null;
      const pol = polarisants(A, id), v = pol.length ? pol.sort((x, y) => Math.abs(y.ev - EN[elDe(a)]) - Math.abs(x.ev - EN[elDe(a)]))[0].v : null;
      if (att) {
        if (p === att) { statut[id] = 'ok'; return; }
        if (!p) { dire(`Il manque un δ sur ${nomNu(A, id)}${NB}: compare son électronégativité à celle de ${v ? nomNu(A, v) : 'son voisin'}.`, ['at:' + id]); return; }
        statut[id] = 'faux';
        dire(`${chi(id)} est ${att === '−' ? 'plus' : 'moins'} électronégatif que ${v ? chi(v) : 'son voisin'}${NB}: il porte δ${att}.`, ['at:' + id]);
        return;
      }
      if (!p) return;
      const juste = polarite(A, id);
      if (juste === p) { statut[id] = 'ok'; return; }
      statut[id] = 'faux';
      if (!juste) dire(`${nomNu(A, id)} n'est engagé dans aucune liaison polarisée (écart d'électronégativité inférieur à 0,4 avec ses voisins)${NB}: pas de δ.`, ['at:' + id]);
      else dire(`${chi(id)} est ${juste === '−' ? 'plus' : 'moins'} électronégatif que ${chi(v)}${NB}: il porte δ${juste}.`, ['at:' + id]);
    });
    return { ok: !diags.length, diags, statut };
  }

  /* ---------- décompte des électrons de valence (justifier une charge) ---------- */
  // sansConclusion : la charge n'est pas donnée (charges des produits à placer)
  function decompte(A, k, id, sansConclusion) {
    const C = A.cote(k), a = C.at[id] || A.r.at[id], el = elDe(a);
    const ou = k === 'p' ? 'dans les produits' : 'dans les réactifs';
    const nom = sansConclusion ? nomNu(A, id, k) : nomAt(A, id, k);
    if (el === 'R') return `${nom} est un groupe d'atomes qui ne change pas${NB}: pas de décompte.`;
    const lp = C.st.lp[id] || 0, li = somme(C.st, id) + (a.h || 0), tot = 2 * lp + li, ve = VE[el], q = ve - tot;
    const pl = (n, s, p) => n + NB + (n > 1 ? p : s);
    const L = [`<b>${NOMS_EL[el] || el}</b> ${ou}${NB}:`,
      `${pl(lp, 'doublet non liant', 'doublets non liants')} → ${2 * lp}${NB}électron${2 * lp > 1 ? 's' : ''}`,
      `${pl(li, 'liaison', 'liaisons')} → ${li}${NB}électron${li > 1 ? 's' : ''} (un par liaison)`,
      `soit <b>${tot}${NB}électron${tot > 1 ? 's' : ''}</b> «${NB}à lui${NB}»${sansConclusion ? '.' : `${NB}; il a ${ve}${NB}électron${ve > 1 ? 's' : ''} de valence.`}`];
    if (sansConclusion) { L.push('Combien d\'électrons de valence a-t-il${NB}? Regarde la classification périodique.'.replace('${NB}', NB)); return L.join('<br>'); }
    L.push(q === 0 ? 'Autant qu\'à l\'état d\'atome isolé${NB}: <b>pas de charge</b>.'.replace('${NB}', NB)
      : q > 0 ? `Il en a <b>perdu ${q === 1 ? 'un' : q}</b>${NB}: charge <b>${q > 1 ? q : ''}+</b>.`
        : `Il en a <b>gagné ${q === -1 ? 'un' : -q}</b>${NB}: charge <b>${q < -1 ? -q : ''}−</b>.`);
    return L.join('<br>');
  }

  /* ============================================================
     DESSIN
     ============================================================ */
  // largeur d'un texte d'atome (px) : mesurée sur un canevas, sinon estimée
  let ctx2d = null;
  function largeur(t, f) {
    const prin = String(t).replace(/\d/g, ''), ind = String(t).replace(/\D/g, '');
    try {
      if (!ctx2d) ctx2d = document.createElement('canvas').getContext('2d');
      const pol = (getComputedStyle(document.documentElement).getPropertyValue('--font-sans') || '').trim() || 'sans-serif';
      ctx2d.font = '600 ' + f + 'px ' + pol;
      let w = ctx2d.measureText(prin).width;
      ctx2d.font = '600 ' + Math.round(f * .7) + 'px ' + pol;
      return w + ctx2d.measureText(ind).width;
    } catch (e) {
      return prin.length * f * .62 + ind.length * f * .42;
    }
  }
  function texteAtome(t, x, y, f, cls) {
    const d = r1(f * .28), fi = r1(f * .7);
    const h = String(t).replace(/(\d+)/g, `<tspan dy="${d}" font-size="${fi}">$1</tspan><tspan dy="${-d}">​</tspan>`);
    return `<text class="${cls}" x="${r1(x)}" y="${r1(y + f * .36)}" text-anchor="middle">${h}</text>`;
  }

  /* Flèche courbe : pointe alignée sur la fin visible du trait (charte §7,
     repris de TAB.flecheCourbe de transformations-acide-base). pts : Bézier (2 à 4 points). */
  function bezier(pts, t) {
    let p = pts.slice();
    while (p.length > 1) p = p.slice(1).map((q, k) => ({ x: p[k].x + (q.x - p[k].x) * t, y: p[k].y + (q.y - p[k].y) * t }));
    return p[0];
  }
  function couper(pts, t) {
    const res = [pts[0]];
    let p = pts.slice();
    while (p.length > 1) { p = p.slice(1).map((q, k) => ({ x: p[k].x + (q.x - p[k].x) * t, y: p[k].y + (q.y - p[k].y) * t })); res.push(p[0]); }
    return res;
  }
  function flecheCourbe(pts, o) {
    o = o || {};
    const L = o.L || 10, w = o.w || 5, f = pts[pts.length - 1];
    let t = 1, p = f;
    while (t > 0 && Math.hypot(p.x - f.x, p.y - f.y) < L) { t -= 0.002; p = bezier(pts, Math.max(t, 0)); }
    const d = Math.hypot(f.x - p.x, f.y - p.y) || 1, ux = (f.x - p.x) / d, uy = (f.y - p.y) / d;
    const bx = f.x - ux * L, by = f.y - uy * L;
    const pointe = `M${r1(bx - uy * w)},${r1(by + ux * w)} L${r1(f.x)},${r1(f.y)} L${r1(bx + uy * w)},${r1(by - ux * w)} Z`;
    const c = couper(pts, Math.max(t + (1 - t) * 0.2, 0));
    const lettre = { 2: 'L', 3: 'Q', 4: 'C' }[c.length];
    const trait = `M${r1(c[0].x)},${r1(c[0].y)} ${lettre}` + c.slice(1).map(q => `${r1(q.x)},${r1(q.y)}`).join(' ');
    return { trait, pointe };
  }

  // encombrement d'un côté de l'équation (en longueurs de liaison)
  function bornes(c) {
    const b = { x1: Infinity, x2: -Infinity, y1: Infinity, y2: -Infinity };
    c.atomes.forEach(a => {
      if (a.cache) return;
      const lettres = String(a.t).replace(/\d/g, '').length, chiffres = String(a.t).replace(/\D/g, '').length;
      const hw = .13 * lettres + .07 * chiffres + .1, m = (a.d && a.d.length) || a.delta ? .55 : .3;
      b.x1 = Math.min(b.x1, a.x - hw - m); b.x2 = Math.max(b.x2, a.x + hw + m);
      b.y1 = Math.min(b.y1, a.y - .5 - (m > .3 ? .2 : 0)); b.y2 = Math.max(b.y2, a.y + .5 + (m > .3 ? .2 : 0));
    });
    (c.plus || []).forEach(([x, y]) => { b.x1 = Math.min(b.x1, x - .3); b.x2 = Math.max(b.x2, x + .3); });
    return b;
  }

  function outil(zone, o) {
    o = o || {};
    zone.classList.add('mca-outil');
    zone.innerHTML = '<div class="mca-fig"></div>';
    const fig = zone.firstChild;
    const api = {
      A: null, fleches: [], sites: [], sel: null, marques: [], apercu: null, choisie: null, resultat: null, sitesStatut: null,
      chargesPosees: {}, chargesStatut: null, deltasPoses: {}, deltasStatut: null,
      opt: Object.assign({ deltas: 'donnes', charges: 'donnees', doublets: 'tous', fragments: false, couleurNouvelles: true, montrerNouvelles: false, sitesVisibles: true }, o.options || {}),
      fig, G: null, surRendu: null,
    };
    let rendu = 0;

    api.charger = function (acte) {
      api.A = compiler(acte);
      api.fleches = []; api.sites = []; api.sel = null; api.marques = []; api.apercu = null; api.choisie = null;
      api.resultat = null; api.sitesStatut = null; api.opt.montrerNouvelles = false;
      api.chargesPosees = {}; api.chargesStatut = null; api.deltasPoses = {}; api.deltasStatut = null;
      api.rendre();
    };

    // doublets « utiles » : ceux des atomes dont le nombre de doublets change, ou d'où part une flèche
    function doubletVisible(id) {
      if (api.opt.doublets !== 'utiles') return true;
      const A = api.A;
      if ((A.r.st.lp[id] || 0) !== (A.p.st.lp[id] || 0)) return true;
      return A.acte.fleches.some(e => e.de === 'dl:' + id);
    }

    // mise en page : réactifs → produits sur une ligne, ou l'un sous l'autre si c'est plus lisible
    function miseEnPage() {
      const A = api.A, W = fig.clientWidth || 600, Hc = fig.clientHeight || 300;
      const br = bornes(A.acte.r), bp = bornes(A.acte.p);
      const wr = br.x2 - br.x1, hr = br.y2 - br.y1, wp = bp.x2 - bp.x1, hp = bp.y2 - bp.y1;
      const fl = 1.3, esp = .35;
      const ligne = { w: wr + esp + fl + esp + wp, h: Math.max(hr, hp) };
      const col = { w: Math.max(wr, wp), h: hr + 1.1 + hp };
      const umax = o.umax || (o.hauteur === 'auto' ? 60 : 80);
      let uL, uC, H = Hc;
      if (o.hauteur === 'auto') { uL = Math.min(umax, (W - 8) / ligne.w); uC = Math.min(umax, (W - 8) / col.w); }
      else { uL = Math.min(umax, (W - 8) / ligne.w, (H - 8) / ligne.h); uC = Math.min(umax, (W - 8) / col.w, (H - 8) / col.h); }
      const enLigne = o.hauteur === 'auto' ? (uL >= 40 || uL >= uC * .9) : uL >= uC * .85;
      const u = enLigne ? uL : uC;
      const tot = enLigne ? ligne : col;
      if (o.hauteur === 'auto') H = Math.ceil(tot.h * u + 12);
      const x0 = (W - tot.w * u) / 2, y0 = (H - tot.h * u) / 2;
      const G = { u, f: Math.max(12, Math.min(26, u * .34)), W, H, enLigne, P: { r: {}, p: {} }, plus: [], fl: null };
      // origine de chaque côté (coin haut gauche de ses bornes)
      let orR, orP;
      if (enLigne) {
        orR = { x: x0, y: y0 + (tot.h - hr) / 2 * u };
        orP = { x: x0 + (wr + esp + fl + esp) * u, y: y0 + (tot.h - hp) / 2 * u };
        const yR = orR.y + br.y2 * u;   // y écran de la ligne y = 0 des réactifs
        G.fl = { x1: x0 + (wr + esp) * u, x2: x0 + (wr + esp + fl) * u, y1: yR, y2: yR };
      } else {
        orR = { x: x0 + (tot.w - wr) / 2 * u, y: y0 };
        orP = { x: x0 + (tot.w - wp) / 2 * u, y: y0 + (hr + 1.1) * u };
        const xm = x0 + tot.w / 2 * u;
        G.fl = { x1: xm, x2: xm, y1: y0 + (hr + .2) * u, y2: y0 + (hr + .9) * u };
      }
      const placer = (c, b, or, k) => {
        c.atomes.forEach(a => { G.P[k][a.id] = { x: or.x + (a.x - b.x1) * u, y: or.y + (b.y2 - a.y) * u }; });
        (c.plus || []).forEach(([x, y]) => G.plus.push({ x: or.x + (x - b.x1) * u, y: or.y + (b.y2 - y) * u }));
      };
      placer(A.acte.r, br, orR, 'r'); placer(A.acte.p, bp, orP, 'p');
      return G;
    }

    // direction libre autour d'un atome (degrés) : loin de ses liaisons, doublets et charge
    function angleLibre(G, k, a) {
      const C = api.A.cote(k), P = G.P[k], pris = (a.d || []).slice();
      if (a.qa !== undefined) pris.push(a.qa); else pris.push(45);
      C.c.liaisons.forEach(([x, y]) => {
        const v = x === a.id ? y : y === a.id ? x : null;
        if (v && P[v]) pris.push(Math.atan2(-(P[v].y - P[a.id].y), P[v].x - P[a.id].x) / RAD);
      });
      const ecart = (u, v) => { const d = Math.abs(((u - v) % 360 + 540) % 360 - 180); return d; };
      let best = 90, bd = -1;
      [90, 135, 45, 270, 225, 315, 180, 0].forEach(ang => {
        const m = Math.min(...pris.map(p => ecart(ang, p)), 180);
        if (m > bd + 1) { bd = m; best = ang; }
      });
      return best;
    }

    // géométrie d'un côté : boîtes des atomes, liaisons, doublets, charges, δ
    function geometrie(G, k) {
      const A = api.A, C = A.cote(k), f = G.f, out = { at: {}, li: [], dl: [], q: [], dt: [] };
      C.c.atomes.forEach(a => {
        if (a.cache) return;
        const p = G.P[k][a.id], w = largeur(a.t, f);
        out.at[a.id] = { x: p.x, y: p.y, hw: w / 2 + 2, hh: f * .46, a };
      });
      // distance du centre au bord de la boîte, dans la direction (ux, uy)
      const bord = (b, ux, uy) => Math.min(Math.abs(ux) > 1e-6 ? b.hw / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-6 ? b.hh / Math.abs(uy) : 1e9);
      out.bord = bord;
      C.c.liaisons.forEach(([ia, ib, n]) => {
        const A1 = out.at[ia], B1 = out.at[ib];
        if (!A1 || !B1) return;
        const L = Math.hypot(B1.x - A1.x, B1.y - A1.y) || 1, ux = (B1.x - A1.x) / L, uy = (B1.y - A1.y) / L;
        const ta = bord(A1, ux, uy) + 2, tb = bord(B1, ux, uy) + 2;
        const p1 = { x: A1.x + ux * ta, y: A1.y + uy * ta }, p2 = { x: B1.x - ux * tb, y: B1.y - uy * tb };
        out.li.push({ cle: cle(ia, ib), n, p1, p2, nx: -uy, ny: ux });
      });
      C.c.atomes.forEach(a => {
        const b = out.at[a.id];
        if (!b) return;
        // doublets non liants : petits traits perpendiculaires à leur direction
        if (doubletVisible(a.id)) (a.d || []).forEach((ang, n) => {
          const ux = Math.cos(ang * RAD), uy = -Math.sin(ang * RAD), r = bord(b, ux, uy) + f * .2;
          const c = { x: b.x + ux * r, y: b.y + uy * r }, w = f * .3;
          out.dl.push({ id: a.id, n, c, x1: c.x - uy * w, y1: c.y + ux * w, x2: c.x + uy * w, y2: c.y - ux * w, ux, uy });
        });
        // charge : calculée (donnée), ou posée par l'élève dans les produits (charges à placer)
        const q = k === 'p' && api.opt.charges === 'placer' ? (api.chargesPosees[a.id] || 0) : charge(A, k, null, a.id);
        if (q) {
          const ang = a.qa === undefined ? 45 : a.qa, ux = Math.cos(ang * RAD), uy = -Math.sin(ang * RAD);
          const r = bord(b, ux, uy) + f * .42;
          const faux = k === 'p' && api.chargesStatut && api.chargesStatut[a.id] === 'faux';
          out.q.push({ id: a.id, q, c: { x: b.x + ux * r, y: b.y + uy * r }, R: f * .3, faux });
        }
        // δ : donnés (ceux de l'acte) ou posés par l'élève (électronégativités données)
        const dt = k !== 'r' ? null : api.opt.deltas === 'placer' ? api.deltasPoses[a.id] : api.opt.deltas === 'caches' ? null : a.delta;
        if (dt) {
          const ang = a.da !== undefined ? a.da : angleLibre(G, k, a, out);
          const ux = Math.cos(ang * RAD), uy = -Math.sin(ang * RAD);
          const r = bord(b, ux, uy) + f * .5;
          const faux = api.deltasStatut && api.deltasStatut[a.id] === 'faux';
          out.dt.push({ id: a.id, t: dt, c: { x: b.x + ux * r, y: b.y + uy * r }, faux });
        }
      });
      return out;
    }

    // points d'accroche des sites (réactifs et produits)
    function ancre(G, k, key) {
      const g = G.g[k], s = site(key);
      if (s.t === 'dl') {
        const ds = g.dl.filter(d => d.id === s.a);
        if (!ds.length) return g.at[s.a] ? { x: g.at[s.a].x, y: g.at[s.a].y } : null;
        return ds[0].c;
      }
      if (s.t === 'li') { const l = g.li.find(x => x.cle === s.k); return l ? { x: (l.p1.x + l.p2.x) / 2, y: (l.p1.y + l.p2.y) / 2 } : null; }
      if (s.t === 'q') { const q = g.q.find(x => x.id === s.a); return q ? q.c : null; }
      return g.at[s.a] ? { x: g.at[s.a].x, y: g.at[s.a].y } : null;
    }
    /* Obstacles du dessin, pour que les flèches et les étiquettes d / a recouvrent le moins
       possible le texte : boîtes (atomes, charges, δ, signes +, flèche de la réaction)
       et points (liaisons, doublets non liants). ids : atomes auxquels l'obstacle appartient. */
    function obstacles(G) {
      const f = G.f, B = [], P = [];
      ['r', 'p'].forEach(k => {
        const g = G.g[k], r = k === 'r';
        Object.keys(g.at).forEach(id => { const b = g.at[id]; B.push({ t: 'at', id: r ? id : null, x1: b.x - b.hw, x2: b.x + b.hw, y1: b.y - b.hh, y2: b.y + b.hh, p: 1 }); });
        g.q.forEach(q => B.push({ t: 'q', id: r ? q.id : null, x1: q.c.x - q.R, x2: q.c.x + q.R, y1: q.c.y - q.R, y2: q.c.y + q.R, p: 1 }));
        g.dt.forEach(d => B.push({ t: 'dt', id: r ? d.id : null, x1: d.c.x - f * .42, x2: d.c.x + f * .42, y1: d.c.y - f * .32, y2: d.c.y + f * .32, p: .9 }));
        g.li.forEach(l => { [.25, .5, .75].forEach(t => P.push({ x: l.p1.x + (l.p2.x - l.p1.x) * t, y: l.p1.y + (l.p2.y - l.p1.y) * t, p: .5, ids: r ? l.cle.split('|') : [] })); });
        g.dl.forEach(d => P.push({ x: d.c.x, y: d.c.y, p: .6, ids: r ? [d.id] : [] }));
      });
      G.plus.forEach(p => B.push({ t: 'plus', x1: p.x - f * .4, x2: p.x + f * .4, y1: p.y - f * .45, y2: p.y + f * .45, p: .8 }));
      const a = G.fl;
      B.push({ t: 'fl', x1: Math.min(a.x1, a.x2) - f * .3, x2: Math.max(a.x1, a.x2) + f * .3, y1: Math.min(a.y1, a.y2) - f * .3, y2: Math.max(a.y1, a.y2) + f * .3, p: .8 });
      return { B, P };
    }
    const distBoite = (p, b) => Math.hypot(Math.max(b.x1 - p.x, 0, p.x - b.x2), Math.max(b.y1 - p.y, 0, p.y - b.y2));

    // gêne d'une courbe : textes et traits qu'elle recouvre, autres flèches, sortie du cadre
    function gene(G, pts, dep, vers, autres) {
      const O = G.obst, m = G.f * .45;
      let c = 0;
      for (let i = 1; i < 18; i++) {
        const t = i / 18, p = bezier(pts, t), debut = t < .3, fin = t > .72;
        O.B.forEach(b => {
          if (b.id && ((fin && b.id === vers && b.t === 'at') || (debut && dep.indexOf(b.id) >= 0 && b.t === 'at'))) return;
          const d = distBoite(p, b);
          if (d < m) c += b.p * (1 - d / m) * (d === 0 ? 1.5 : 1);
        });
        O.P.forEach(q => {
          if ((debut && q.ids.some(x => dep.indexOf(x) >= 0)) || (fin && q.ids.indexOf(vers) >= 0)) return;
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < m) c += q.p * (1 - d / m);
        });
        autres.forEach(q => { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < m * 1.3) c += .7 * (1 - d / (m * 1.3)); });
        if (p.x < 3 || p.y < 3 || p.x > G.W - 3 || p.y > G.H - 3) c += 2;
      }
      return c;
    }

    /* Géométrie d'une flèche (Bézier cubique) : parmi les doublets de l'atome de départ, les deux côtés
       et plusieurs courbures, celle qui recouvre le moins le dessin. Un doublet non liant fait partir
       la flèche vers l'extérieur de l'atome. autres : points des flèches déjà placées.
       Renvoie { pts, dl } (dl : doublet de départ choisi). */
    function geomFleche(G, f, versPt, autres) {
      const g = G.g.r;
      const cibleAt = versPt ? null : g.at[f.vers];
      const T0 = versPt || (cibleAt ? { x: cibleAt.x, y: cibleAt.y } : null);
      if (!T0) return null;
      const s = site(f.de), rupture = estRupture(f), dep = atomesDe(f.de);
      const dls = s.t === 'dl' ? g.dl.filter(d => d.id === s.a) : [];
      const S0 = dls.length ? null : ancre(G, 'r', f.de);
      if (!dls.length && !S0) return null;
      const courbe = (dl, cote, hm) => {
        const S = dl ? dl.c : S0;
        const dx = T0.x - S.x, dy = T0.y - S.y, d = Math.hypot(dx, dy) || 1;
        const nx = dy / d * cote, ny = -dx / d * cote;
        const h = hm * Math.max(G.f * (rupture ? 2 : 1.4), Math.min(d * .42, G.f * 4.2));
        const C = { x: (S.x + T0.x) / 2 + nx * h, y: (S.y + T0.y) / 2 + ny * h };
        let T = T0;
        if (cibleAt) {
          const vx = C.x - T0.x, vy = C.y - T0.y, L = Math.hypot(vx, vy) || 1;
          const r = g.bord(cibleAt, vx / L, vy / L) + 4;
          T = { x: T0.x + vx / L * r, y: T0.y + vy / L * r };
        }
        let S2 = S, P1 = { x: S.x + (C.x - S.x) * 2 / 3, y: S.y + (C.y - S.y) * 2 / 3 };
        if (dl) {
          S2 = { x: S.x + dl.ux * 3, y: S.y + dl.uy * 3 };
          const k = Math.max(G.f * 1.4, d * .4) * Math.min(hm, 1.4);
          P1 = { x: S.x + dl.ux * k, y: S.y + dl.uy * k };
        }
        const P2 = { x: T.x + (C.x - T.x) * 2 / 3, y: T.y + (C.y - T.y) * 2 / 3 };
        return { pts: [S2, P1, P2, T], C, nx, ny, S };
      };
      const courbures = versPt ? [1] : [1, .75, 1.35, 1.8, .55];
      let best = null;
      (dls.length ? dls : [null]).forEach(dl => {
        [1, -1].forEach(cote => courbures.forEach(hm => {
          const e = courbe(dl, cote, hm);
          let c = versPt ? 0 : gene(G, e.pts, dep, f.vers, autres || []);
          c += .5 * Math.abs(Math.log(hm));
          if (dl) {
            // la courbe tourne du côté où pointe le doublet ; doublet le plus proche de la cible
            if (e.nx * dl.ux + e.ny * dl.uy < -.2) c += 1.5;
            c += Math.hypot(dl.c.x - T0.x, dl.c.y - T0.y) / G.f * .08;
          } else if (e.ny > 0) c += .05;   // à égalité, la courbe passe au-dessus
          if (!best || c < best.c - 1e-9) best = { c, e, dl };
        }));
      });
      return { pts: best.e.pts, dl: best.dl };
    }

    function fragments() {
      // parties des réactifs qui se retrouvent entières dans les produits :
      // composantes connexes une fois retirées les liaisons rompues
      const A = api.A, P = A.p.st, reste = {};
      A.r.ids.forEach(id => { reste[id] = []; });
      A.acte.r.liaisons.forEach(([a, b]) => { if (ordre(P, cle(a, b)) > 0) { reste[a].push(b); reste[b].push(a); } });
      const vu = {}, comps = [];
      A.r.ids.forEach(id => {
        if (vu[id]) return;
        const c = [], pile = [id];
        vu[id] = true;
        while (pile.length) { const x = pile.pop(); c.push(x); reste[x].forEach(y => { if (!vu[y]) { vu[y] = true; pile.push(y); } }); }
        comps.push(c);
      });
      return comps;
    }

    api.rendre = function () {
      if (!api.A) return;
      const n = ++rendu;
      const G = miseEnPage();
      G.g = { r: geometrie(G, 'r'), p: geometrie(G, 'p') };
      G.obst = obstacles(G);
      api.G = G;
      // flèches de l'élève : chacune évite le texte et les flèches déjà placées
      G.fl2 = []; G.ptsFl = [];
      api.fleches.forEach(fl => {
        const geo = geomFleche(G, fl, null, G.ptsFl);
        fl._dl = geo ? geo.dl : null;
        G.fl2.push(geo ? geo.pts : null);
        if (geo) for (let t = 0; t <= 1.0001; t += .04) G.ptsFl.push(Object.assign(bezier(geo.pts, t), { p: 1 }));
      });
      const A = api.A, f = G.f, out = [];
      out.push(`<svg class="mca-svg" viewBox="0 0 ${r1(G.W)} ${r1(G.H)}" width="${r1(G.W)}" height="${r1(G.H)}" role="img" aria-label="${A.acte.titreTexte || 'Acte élémentaire'}" font-size="${r1(f)}">`);
      // fragments (entourés de couleurs)
      if (api.opt.fragments) {
        const comps = fragments();
        comps.forEach((c, i) => ['r', 'p'].forEach(k => {
          const g = G.g[k], pts = [];
          c.forEach(id => {
            const b = g.at[id];
            if (!b) return;
            pts.push({ x: b.x - b.hw, y: b.y - b.hh }, { x: b.x + b.hw, y: b.y + b.hh });
            g.dl.filter(d => d.id === id).forEach(d => pts.push({ x: d.c.x, y: d.c.y }));
            g.q.filter(q => q.id === id).forEach(q => pts.push({ x: q.c.x - q.R, y: q.c.y - q.R }, { x: q.c.x + q.R, y: q.c.y + q.R }));
          });
          if (!pts.length) return;
          const xs = pts.map(p => p.x), ys = pts.map(p => p.y), m = 5;
          const x1 = Math.min(...xs) - m, x2 = Math.max(...xs) + m, y1 = Math.min(...ys) - m, y2 = Math.max(...ys) + m;
          out.push(`<rect class="mca-frag mca-frag${i % 5}" x="${r1(x1)}" y="${r1(y1)}" width="${r1(x2 - x1)}" height="${r1(y2 - y1)}" rx="${r1(Math.min(12, (y2 - y1) * .3))}"/>`);
        }));
      }
      // sélection et repères des diagnostics (sous le dessin)
      const surligner = (key, k, cls) => {
        const s = site(key), g = G.g[k];
        if (s.t === 'li') { const l = g.li.find(x => x.cle === s.k); if (l) out.push(`<line class="${cls}-l" x1="${r1(l.p1.x)}" y1="${r1(l.p1.y)}" x2="${r1(l.p2.x)}" y2="${r1(l.p2.y)}"/>`); return; }
        if (s.t === 'dl') { g.dl.filter(d => d.id === s.a).forEach(d => out.push(`<circle class="${cls}" cx="${r1(d.c.x)}" cy="${r1(d.c.y)}" r="${r1(f * .55)}"/>`)); return; }
        if (s.t === 'q') { const q = g.q.find(x => x.id === s.a); if (q) out.push(`<circle class="${cls}" cx="${r1(q.c.x)}" cy="${r1(q.c.y)}" r="${r1(q.R + 5)}"/>`); return; }
        const b = g.at[s.a];
        if (!b) return;
        // l'atome et ses doublets non liants : le cadre les entoure tous, pour que les doublets restent bien visibles
        const xs = [b.x - b.hw - 4, b.x + b.hw + 4], ys = [b.y - b.hh - 3, b.y + b.hh + 3];
        const md = Math.max(7, f * .3);       // marge autour des doublets : le cadre ne les touche jamais
        g.dl.filter(d => d.id === s.a).forEach(d => { xs.push(d.x1 - md, d.x1 + md, d.x2 - md, d.x2 + md); ys.push(d.y1 - md, d.y1 + md, d.y2 - md, d.y2 + md); });
        const x1 = Math.min(...xs), x2 = Math.max(...xs), y1 = Math.min(...ys), y2 = Math.max(...ys);
        out.push(`<rect class="${cls}" x="${r1(x1)}" y="${r1(y1)}" width="${r1(x2 - x1)}" height="${r1(y2 - y1)}" rx="${r1(Math.min(12, (y2 - y1) / 2, (x2 - x1) / 2))}"/>`);
      };
      api.marques.forEach(m => { const [k, key] = m.indexOf('P:') === 0 ? ['p', m.slice(2)] : ['r', m]; surligner(key, k, 'mca-marque'); });
      (api.choix || []).forEach(m => { const [k, key] = m.indexOf('P:') === 0 ? ['p', m.slice(2)] : ['r', m]; surligner(key, k, 'mca-choix'); });
      if (api.sel) { const [k, key] = api.sel.indexOf('P:') === 0 ? ['p', api.sel.slice(2)] : ['r', api.sel]; surligner(key, k, 'mca-sel'); }
      if (api.apercu && api.apercu.cible) surligner('at:' + api.apercu.cible, 'r', 'mca-sel');

      // nouvelles liaisons et nouveaux doublets colorés de la couleur de leur flèche (après validation)
      const couleurLi = {}, couleurDl = {};
      if (api.opt.couleurNouvelles && api.opt.montrerNouvelles && api.resultat) {
        api.resultat.formes.forEach((fo, i) => {
          if (!fo) return;
          const c = api.fleches[i].c;
          if (fo.forme) couleurLi[fo.forme] = c;
          if (fo.gagne) couleurDl[fo.gagne] = (couleurDl[fo.gagne] || []).concat([c]);
        });
      }
      // liaisons, doublets, atomes, charges, δ
      ['r', 'p'].forEach(k => {
        const g = G.g[k];
        g.li.forEach(l => {
          const c = k === 'p' && couleurLi[l.cle] !== undefined ? ` mca-nl mca-c${couleurLi[l.cle] % 4}` : '';
          const offs = l.n === 1 ? [0] : l.n === 2 ? [-f * .15, f * .15] : [-f * .26, 0, f * .26];
          offs.forEach((d, i) => {
            const cc = c && (l.n === 1 || i === offs.length - 1) ? c : '';
            out.push(`<line class="mca-l${cc}" x1="${r1(l.p1.x + l.nx * d)}" y1="${r1(l.p1.y + l.ny * d)}" x2="${r1(l.p2.x + l.nx * d)}" y2="${r1(l.p2.y + l.ny * d)}"/>`);
          });
        });
        const parAt = {};
        g.dl.forEach(d => {
          parAt[d.id] = (parAt[d.id] || 0) + 1;
          let cc = '';
          if (k === 'p' && couleurDl[d.id]) {
            const tous = g.dl.filter(x => x.id === d.id).length, nouv = couleurDl[d.id].length;
            const rang = parAt[d.id] - 1 - (tous - nouv);
            if (rang >= 0) cc = ` mca-nl mca-c${couleurDl[d.id][rang] % 4}`;
          }
          out.push(`<line class="mca-dl${cc}" x1="${r1(d.x1)}" y1="${r1(d.y1)}" x2="${r1(d.x2)}" y2="${r1(d.y2)}"/>`);
        });
        Object.keys(g.at).forEach(id => { const b = g.at[id]; out.push(texteAtome(b.a.t, b.x, b.y, f, 'mca-t')); });
        g.q.forEach(q => {
          out.push(`<circle class="mca-q${q.faux ? ' mca-faux' : ''}" cx="${r1(q.c.x)}" cy="${r1(q.c.y)}" r="${r1(q.R)}"/>`);
          const w = q.R * .55;
          out.push(`<path class="mca-qs${q.faux ? ' mca-faux' : ''}" d="M${r1(q.c.x - w)},${r1(q.c.y)} H${r1(q.c.x + w)}${q.q > 0 ? ` M${r1(q.c.x)},${r1(q.c.y - w)} V${r1(q.c.y + w)}` : ''}"/>`);
        });
        g.dt.forEach(d => out.push(`<text class="mca-delta${d.faux ? ' mca-faux' : ''}" x="${r1(d.c.x)}" y="${r1(d.c.y + f * .22)}" text-anchor="middle" font-size="${r1(f * .62)}">δ${d.t === '+' ? '+' : '−'}</text>`));
      });
      // signes + et flèche de la réaction
      G.plus.forEach(p => out.push(`<text class="mca-plus" x="${r1(p.x)}" y="${r1(p.y + f * .38)}" text-anchor="middle" font-size="${r1(f * 1.15)}">+</text>`));
      {
        const a = G.fl, L = f * .5, w = f * .26;
        const dx = a.x2 - a.x1, dy = a.y2 - a.y1, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
        out.push(`<line class="mca-fr" x1="${r1(a.x1)}" y1="${r1(a.y1)}" x2="${r1(a.x2 - ux * L * .6)}" y2="${r1(a.y2 - uy * L * .6)}"/>`);
        out.push(`<path class="mca-frp" d="M${r1(a.x2 - ux * L - uy * w)},${r1(a.y2 - uy * L + ux * w)} L${r1(a.x2)},${r1(a.y2)} L${r1(a.x2 - ux * L + uy * w)},${r1(a.y2 - uy * L - ux * w)} Z"/>`);
      }
      // flèches courbes de l'élève
      api.fleches.forEach((fl, i) => {
        const pts = G.fl2[i];
        if (!pts) return;
        const d = flecheCourbe(pts, { L: f * .55, w: f * .27 });
        const faux = api.resultat && api.resultat.statut[i] === 'faux' ? ' mca-faux' : '';
        const ch = api.choisie === i ? ' mca-choisie' : '';
        out.push(`<g class="mca-fl mca-c${fl.c % 4}${faux}${ch}"><path class="mca-fl-halo" d="${d.trait}"/><path class="mca-fl-t" d="${d.trait}"/><path class="mca-fl-p" d="${d.pointe}"/></g>`);
      });
      // aperçu pendant le glisser
      if (api.apercu) {
        const ap = api.apercu;
        const geo = geomFleche(G, { de: ap.de, vers: ap.cible, c: ap.c || 0 }, ap.cible ? null : ap.pt, G.ptsFl);
        const pts = geo && geo.pts;
        if (pts) {
          const d = flecheCourbe(pts, { L: f * .55, w: f * .27 });
          out.push(`<g class="mca-fl mca-apercu mca-c${(ap.c || 0) % 4}"><path class="mca-fl-t" d="${d.trait}"/><path class="mca-fl-p" d="${d.pointe}"/></g>`);
        }
      }
      // sites d / a posés : chaque lettre là où elle recouvre le moins le dessin et les flèches
      const etiquettes = [];
      if (api.opt.sitesVisibles) api.sites.forEach((s, i) => {
        const p = posSite(G, s.cle, etiquettes);
        if (!p) return;
        const faux = api.sitesStatut && api.sitesStatut[i] === 'faux' ? ' mca-faux' : '';
        out.push(`<text class="mca-site${faux}" x="${r1(p.x)}" y="${r1(p.y + f * .3)}" text-anchor="middle" font-size="${r1(f * .85)}">${s.k}</text>`);
      });
      out.push('</svg>');
      if (o.hauteur === 'auto') fig.style.height = G.H + 'px';
      fig.innerHTML = out.join('');
      if (api.surRendu) api.surRendu(n);
    };

    // gêne d'une étiquette (boîte B) : textes, traits, flèches, autres étiquettes, sortie du cadre
    function geneBoite(G, B, etiquettes) {
      const aire = (B.x2 - B.x1) * (B.y2 - B.y1);
      let c = 0;
      const recouvre = (o, p) => { const w = Math.min(B.x2, o.x2) - Math.max(B.x1, o.x1), h = Math.min(B.y2, o.y2) - Math.max(B.y1, o.y1); if (w > 0 && h > 0) c += p * 2 * w * h / aire; };
      G.obst.B.forEach(o => recouvre(o, o.p));
      etiquettes.forEach(o => recouvre(o, 1.5));
      G.obst.P.concat(G.ptsFl).forEach(q => { if (q.x > B.x1 - 2 && q.x < B.x2 + 2 && q.y > B.y1 - 2 && q.y < B.y2 + 2) c += q.p; });
      if (B.x1 < 1 || B.y1 < 1 || B.x2 > G.W - 1 || B.y2 > G.H - 1) c += 3;
      return c;
    }
    // position de l'étiquette d / a d'un site : près du site, à l'endroit le moins encombré
    function posSite(G, key, etiquettes) {
      const s = site(key), g = G.g.r, f = G.f, cand = [];
      const ajout = (x, y, pen) => cand.push({ x, y, pen });
      if (s.t === 'dl') {
        // le doublet d'où part la flèche dessinée, sinon le premier
        const fl = api.fleches.find(x => x.de === key && x._dl);
        const d = (fl && fl._dl) || g.dl.filter(x => x.id === s.a)[0];
        if (d) {
          const a0 = Math.atan2(d.uy, d.ux);
          [[.85, 0], [1.35, .35]].forEach(([e, pe]) => [0, 35, -35, 70, -70, 110, -110].forEach(da => { const a = a0 + da * RAD; ajout(d.c.x + Math.cos(a) * f * e, d.c.y + Math.sin(a) * f * e, pe + Math.abs(da) / 110 * .4); }));
        }
      } else if (s.t === 'li') {
        const l = g.li.find(x => x.cle === s.k);
        if (l) {
          const mx = (l.p1.x + l.p2.x) / 2, my = (l.p1.y + l.p2.y) / 2, ux = l.p2.x - l.p1.x, uy = l.p2.y - l.p1.y;
          const haut = l.ny > 0 ? -1 : 1;   // côté du dessus en premier
          [[.8, 0], [1.3, .35]].forEach(([e, pe]) => [haut, -haut].forEach((sg, n) => [0, .3, -.3].forEach(t => ajout(mx + l.nx * f * e * sg + ux * t * .5, my + l.ny * f * e * sg + uy * t * .5, pe + n * .1 + Math.abs(t) * .5))));
        }
      }
      if (!cand.length) {
        const b = g.at[s.a];
        if (!b) return null;
        [[.45, 0], [.9, .35]].forEach(([e, pe]) => [135, 45, 225, 315, 90, 270, 180, 0].forEach((ang, i) => {
          const ux = Math.cos(ang * RAD), uy = -Math.sin(ang * RAD), r = g.bord(b, ux, uy) + f * e;
          ajout(b.x + ux * r, b.y + uy * r, pe + i * .03);
        }));
      }
      const hw = f * .3, hh = f * .42;
      let best = null;
      cand.forEach(c => {
        const B = { x1: c.x - hw, x2: c.x + hw, y1: c.y - hh, y2: c.y + hh };
        const k = c.pen + geneBoite(G, B, etiquettes);
        if (!best || k < best.k) best = { k, c, B };
      });
      etiquettes.push(best.B);
      return best.c;
    }

    // point du pointeur dans le repère du dessin
    api.pointe = ev => { const r = fig.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };

    /* Site touché : le plus proche, zones sensibles élargies (un doublet est petit : 24 px autour).
       filtre = { types: ['dl', 'li', 'at', 'q'], cotes: ['r', 'p'] } */
    api.toucher = function (pt, filtre) {
      const G = api.G;
      if (!G) return null;
      filtre = filtre || {};
      const types = filtre.types || ['dl', 'li', 'at', 'q'], cotes = filtre.cotes || ['r'];
      let best = null;
      const prop = (cleS, k, type, d, R) => {
        if (d > R) return;
        const sc = d / R + (type === 'dl' ? -.05 : 0);
        if (!best || sc < best.sc) best = { cle: cleS, cote: k, type, d, sc };
      };
      cotes.forEach(k => {
        const g = G.g[k];
        if (types.indexOf('dl') >= 0) g.dl.forEach(d => prop('dl:' + d.id, k, 'dl', Math.hypot(pt.x - d.c.x, pt.y - d.c.y), 24));
        if (types.indexOf('q') >= 0) g.q.forEach(q => prop('q:' + q.id, k, 'q', Math.hypot(pt.x - q.c.x, pt.y - q.c.y), 20));
        if (types.indexOf('at') >= 0) Object.keys(g.at).forEach(id => {
          const b = g.at[id], dx = Math.max(0, Math.abs(pt.x - b.x) - b.hw), dy = Math.max(0, Math.abs(pt.y - b.y) - b.hh);
          prop('at:' + id, k, 'at', Math.hypot(dx, dy) + 2, 16);
        });
        if (types.indexOf('li') >= 0) g.li.forEach(l => {
          const dx = l.p2.x - l.p1.x, dy = l.p2.y - l.p1.y, L2 = dx * dx + dy * dy || 1;
          const t = Math.max(0, Math.min(1, ((pt.x - l.p1.x) * dx + (pt.y - l.p1.y) * dy) / L2));
          prop('li:' + l.cle, k, 'li', Math.hypot(pt.x - l.p1.x - t * dx, pt.y - l.p1.y - t * dy) + 1, 18);
        });
      });
      if (best && best.cote === 'p') best.cle = 'P:' + best.cle;
      return best;
    };
    // flèche sous le pointeur (indice) ou null
    api.flecheEn = function (pt, R) {
      const G = api.G;
      if (!G || !G.fl2) return null;
      R = R || 14;
      let best = null, bd = R;
      G.fl2.forEach((pts, i) => {
        if (!pts) return;
        for (let t = 0; t <= 1; t += .04) { const p = bezier(pts, t), d = Math.hypot(p.x - pt.x, p.y - pt.y); if (d < bd) { bd = d; best = i; } }
      });
      return best;
    };
    // atome des réactifs le plus proche (aimantation du glisser)
    api.cibleProche = function (pt, R, sauf) {
      const g = api.G && api.G.g.r;
      if (!g) return null;
      let best = null, bd = R || 40;
      Object.keys(g.at).forEach(id => {
        if (sauf && sauf.indexOf(id) >= 0) return;
        const b = g.at[id], d = Math.hypot(Math.max(0, Math.abs(pt.x - b.x) - b.hw), Math.max(0, Math.abs(pt.y - b.y) - b.hh));
        if (d < bd) { bd = d; best = id; }
      });
      return best;
    };
    api.nouvelleCouleur = () => { const pris = api.fleches.map(f => f.c % 4); for (let c = 0; c < 4; c++) if (pris.indexOf(c) < 0) return c; return api.fleches.length % 4; };

    // redessin quand la place change
    if (window.ResizeObserver) { let l = 0, h = 0; new ResizeObserver(() => { const w = fig.clientWidth, hh = fig.clientHeight; if (w !== l || (o.hauteur !== 'auto' && hh !== h)) { l = w; h = hh; api.rendre(); } }).observe(fig); }
    else window.addEventListener('resize', () => api.rendre());
    if (o.acte) api.charger(o.acte);
    return api;
  }

  // applique la consigne au dessin
  function appliquerReglages(inst) {
    const r = inst.reglages, out = inst.outil;
    out.opt.charges = r.charges; out.opt.deltas = r.deltas;
    inst.sitesDemandes = !!r.sites;
  }
  const REGLAGES_DEFAUT = { charges: 'donnees', deltas: 'donnes', sites: false };
  /* ---------- fenêtre volante : classification périodique ---------- */
  // colonnes 1, 2, 13 à 18 ; périodes 1 à 5 (électrons de valence : 1, 2, puis 3 à 8 ; He : 2)
  const CLASSIF = [
    ['H', '', '', '', '', '', '', 'He'],
    ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'],
    ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'],
    ['K', 'Ca', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr'],
    ['Rb', 'Sr', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe'],
  ];
  const CHI = { H: 2.20, Li: 0.98, Be: 1.57, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98, Na: 0.93, Mg: 1.31, Al: 1.61, Si: 1.90, P: 2.19, S: 2.58, Cl: 3.16,
    K: 0.82, Ca: 1.00, Ga: 1.81, Ge: 2.01, As: 2.18, Se: 2.55, Br: 2.96, Rb: 0.82, Sr: 0.95, In: 1.78, Sn: 1.96, Sb: 2.05, Te: 2.10, I: 2.66 };
  let fen = null;
  function classification(mode, A) {
    if (!fen) {
      fen = document.createElement('div');
      fen.className = 'mca-fen';
      fen.setAttribute('role', 'dialog');
      fen.setAttribute('aria-label', 'Classification périodique');
      fen.innerHTML = `<div class="mca-fen-tete"><b>Classification périodique</b><button type="button" class="mca-fen-x" aria-label="Fermer">✕</button></div>
        <div class="mca-seg mca-fen-seg" role="group" aria-label="Valeurs affichées"><button type="button" data-fm="ve">électrons de valence</button><button type="button" data-fm="en">électronégativité χ</button></div>
        <div class="mca-fen-tab"></div><p class="mca-fen-leg"></p>`;
      document.body.appendChild(fen);
      fen.querySelector('.mca-fen-x').onclick = () => { fen.hidden = true; };
      fen.querySelectorAll('[data-fm]').forEach(b => { b.onclick = () => remplir(b.dataset.fm); });
      // déplacement : glisser la barre de titre (souris ou doigt)
      const tete = fen.querySelector('.mca-fen-tete');
      tete.addEventListener('pointerdown', ev => {
        if (ev.target.closest('button')) return;
        ev.preventDefault();
        const r = fen.getBoundingClientRect(), dx = ev.clientX - r.left, dy = ev.clientY - r.top;
        try { tete.setPointerCapture(ev.pointerId); } catch (e) { /* rien */ }
        const bouger = e2 => {
          const x = Math.max(0, Math.min(window.innerWidth - r.width, e2.clientX - dx));
          const y = Math.max(0, Math.min(window.innerHeight - 40, e2.clientY - dy));
          fen.style.left = x + 'px'; fen.style.top = y + 'px'; fen.style.bottom = 'auto';
        };
        const finir = () => { tete.removeEventListener('pointermove', bouger); tete.removeEventListener('pointerup', finir); tete.removeEventListener('pointercancel', finir); };
        tete.addEventListener('pointermove', bouger); tete.addEventListener('pointerup', finir); tete.addEventListener('pointercancel', finir);
      });
    }
    fen.dataset.el = A ? Array.from(new Set(A.r.ids.map(id => A.r.at[id].el || A.r.at[id].t).filter(e => VE[e] !== undefined))).join(' ') : '';
    remplir(mode || 've');
    fen.hidden = false;
  }
  function remplir(mode) {
    const presents = (fen.dataset.el || '').split(' ');
    fen.querySelectorAll('[data-fm]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fm === mode ? 'true' : 'false'));
    const tete = ['1', '2', '13', '14', '15', '16', '17', '18'];
    fen.querySelector('.mca-fen-tab').innerHTML = tete.map(c => `<span class="mca-fen-col">${c}</span>`).join('') + CLASSIF.map(l => l.map((e, j) => {
      if (!e) return '<span></span>';
      const v = mode === 've' ? (e === 'He' ? 2 : j + 1) : (CHI[e] !== undefined ? virgule(CHI[e]) : '—');
      return `<span class="mca-fen-el${presents.indexOf(e) >= 0 ? ' mca-fen-ici' : ''}"><b>${e}</b><i>${v}</i></span>`;
    }).join('')).join('');
    fen.querySelector('.mca-fen-leg').innerHTML = mode === 've'
      ? `Nombre d'électrons de valence (sous le symbole)${NB}: 1 et 2 dans les colonnes 1 et 2, puis 3 à 8 dans les colonnes 13 à 18 (He${NB}: 2). En couleur${NB}: les éléments de l'exemple.`
      : `Électronégativité χ (échelle de Pauling). Une liaison est polarisée si l'écart d'électronégativité dépasse 0,4${NB}: l'atome le plus électronégatif porte δ−, l'autre δ+.`;
  }
  // électronégativités des éléments de l'acte, pour les consignes (« χ : O 3,44 ; C 2,55 ; H 2,20 »)
  function chiActe(A) {
    const els = Array.from(new Set(A.r.ids.map(id => A.r.at[id].el || A.r.at[id].t).filter(e => CHI[e] !== undefined))).sort((x, y) => CHI[y] - CHI[x]);
    return `χ${NB}: ` + els.map(e => `${e}${NB}${virgule(CHI[e])}`).join(`${NB}; `);
  }
  // bouton qui ouvre la classification
  const boutonClassif = (mode) => `<button type="button" class="btn-small mca-classif" data-classif="${mode}">⊞ Classification périodique</button>`;
  function brancherClassif(zone, inst) {
    zone.querySelectorAll('[data-classif]').forEach(b => { b.onclick = () => classification(b.dataset.classif, inst.outil.A); });
  }
  // résultat d'une validation
  function resultat(res, ok, n) {
    if (ok) return `<div class="callout-success mca-res"><b>${n ? 'C\'est juste.' : 'Juste${NB}!'.replace('${NB}', NB)}</b> ${res}</div>`;
    const lst = res.slice(0, 3).map(d => `<li>${d.html}</li>`).join('');
    return `<div class="callout-danger mca-res"><b>Ce n'est pas ça.</b><ul>${lst}</ul></div>`;
  }
  // appui court sur le dessin (sans glisser) → rappel(pt, ev)
  function tap(el, rappel) {
    let d = null;
    el.addEventListener('pointerdown', ev => { d = { x: ev.clientX, y: ev.clientY }; });
    el.addEventListener('pointerup', ev => {
      if (!d) return;
      const bouge = Math.hypot(ev.clientX - d.x, ev.clientY - d.y);
      d = null;
      if (bouge < 12) { const r = el.getBoundingClientRect(); rappel({ x: ev.clientX - r.left, y: ev.clientY - r.top }, ev); }
    });
    el.addEventListener('pointercancel', () => { d = null; });
  }
  // validation commune aux maquettes A et B ; inst = { outil, erreurs, sitesDemandes, reglages }
  function valider(inst, zone) {
    const out = inst.outil, A = out.A, r = inst.reglages || REGLAGES_DEFAUT;
    if (!out.fleches.length && !out.sites.length) { zone.innerHTML = `<div class="callout mca-res">Dessine d'abord les flèches courbes.</div>`; return null; }
    const res = evaluer(A, out.fleches);
    out.resultat = res;
    let diags = res.diags.slice(), ok = res.ok;
    const fait = [];
    if (r.charges === 'placer') {
      const rc = evaluerCharges(A, out.chargesPosees);
      out.chargesStatut = rc.statut; ok = ok && rc.ok; diags = diags.concat(rc.diags); fait.push('les charges des produits');
    } else out.chargesStatut = null;
    if (r.deltas === 'placer') {
      const rd = evaluerDeltas(A, out.deltasPoses);
      out.deltasStatut = rd.statut; ok = ok && rd.ok; diags = diags.concat(rd.diags); fait.push('les δ');
    } else out.deltasStatut = null;
    if (inst.sitesDemandes) {
      const rs = evaluerSites(A, out.sites);
      out.sitesStatut = rs.statut; ok = ok && rs.ok; diags = diags.concat(rs.diags); fait.push('les sites donneurs et accepteurs');
    } else out.sitesStatut = null;
    out.marques = ok ? [] : (diags[0] ? diags[0].marques : []);
    if (ok) out.opt.montrerNouvelles = true;
    const n = A.acte.fleches.length;
    const et = fait.length ? `${NB}; ${fait.join(', ').replace(/, ([^,]*)$/, ' et $1')} sont justes aussi` : '';
    zone.innerHTML = ok ? resultat(`${n > 1 ? `Les ${n}${NB}flèches décrivent` : 'La flèche décrit'} le mouvement des doublets${et}.`, true, inst.erreurs)
      : resultat(diags, false);
    if (!ok) inst.erreurs++;
    out.rendre();
    zone.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return ok;
  }
  // réponses attendues : charges des produits, δ, sites
  function chargesJustes(A) { const q = {}; A.p.ids.forEach(id => { const v = charge(A, 'p', null, id); if (v && !A.p.at[id].cache) q[id] = v; }); return q; }
  function deltasJustes(A) { const d = {}; A.r.ids.forEach(id => { if (A.r.at[id].delta) d[id] = A.r.at[id].delta === '+' ? '+' : '−'; }); return d; }
  function sitesJustes(A) {
    const vus = new Set(), sites = [];
    A.acte.fleches.forEach(e => { if (!vus.has(e.de)) { vus.add(e.de); sites.push({ k: 'd', cle: e.de }); } });
    A.acte.fleches.forEach(e => { if (!estRupture(e) && !vus.has('at:' + e.vers)) { vus.add('at:' + e.vers); sites.push({ k: 'a', cle: 'at:' + e.vers }); } });
    return sites;
  }
  function reponse(inst, zone) {
    const out = inst.outil, A = out.A, r = inst.reglages || REGLAGES_DEFAUT;
    out.fleches = A.acte.fleches.map((e, i) => ({ de: e.de, vers: e.vers, c: i }));
    if (inst.sitesDemandes) out.sites = sitesJustes(A);
    if (r.charges === 'placer') out.chargesPosees = chargesJustes(A);
    if (r.deltas === 'placer') out.deltasPoses = deltasJustes(A);
    out.resultat = evaluer(A, out.fleches); out.sitesStatut = null; out.chargesStatut = null; out.deltasStatut = null;
    out.marques = []; out.sel = null; out.choisie = null;
    out.opt.montrerNouvelles = true;
    zone.innerHTML = `<div class="callout mca-res"><b>Réponse.</b> ${A.acte.fleches.map(e => estRupture(e)
      ? `${nomSite(A, e.de).replace(/^l/, 'L')} se rompt${NB}: son doublet va sur ${nomAt(A, e.vers)}.`
      : `${nomSite(A, e.de).replace(/^l/, 'L')} va vers ${nomAt(A, e.vers)} et forme une liaison.`).join('<br>')}</div>`;
    out.rendre();
  }
  function outilA(o) {
    const out = outil(o.fig, { acte: o.acte, hauteur: o.hauteur });
    const inst = { outil: out, erreurs: 0, sitesDemandes: false, reglages: Object.assign({}, REGLAGES_DEFAUT, o.reglages || {}), charger };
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
    // intégré à une question (cours, série, exercice) : le moteur de questions affiche les retours
    const integ = o.integre || null;
    function verrouiller() {
      inst.fini = true; depart = null; out.sel = null; out.choisie = null; outilsFleche();
      o.ctrl.querySelectorAll('button:not([data-classif])').forEach(b => { b.disabled = true; });
      out.rendre();
    }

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
      const chi = !h && mode === 'delta' ? `<br><b>${chiActe(out.A)}</b>` : '';
      $('consigne').innerHTML = `<p class="mca-p">${h || c[0]}${chi}</p>` + (m ? boutonClassif(m) : '');
      brancherClassif($('consigne'), inst);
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
    const atomeDe = s => site(s.cle.replace(/^P:/, '')).a;
    const estGroupe = (A, k, id) => { const a = A.cote(k).at[id]; return !a || (a.el || (VE[a.t] !== undefined ? a.t : 'R')) === 'R'; };

    // appui sur le dessin
    tap(out.fig, pt => {
      const A = out.A;
      if (inst.fini) return;
      if (mode === 'compte') {
        const s = out.toucher(pt, { types: ['at', 'q', 'dl'], cotes: ['r', 'p'] });
        if (!s) return;
        const p = s.cle.indexOf('P:') === 0, id = atomeDe(s);
        out.choix = [(p ? 'P:' : '') + 'at:' + id];
        consigne(decompte(A, p ? 'p' : 'r', id, p && inst.reglages.charges === 'placer'), 've');
        out.rendre();
        return;
      }
      if (mode === 'charges') {
        const s = out.toucher(pt, { types: ['at', 'q'], cotes: ['p'] });
        if (!s) return;
        const id = atomeDe(s);
        if (estGroupe(A, 'p', id)) { consigne(`${sous(A.p.at[id].t)} est un groupe d'atomes qui ne change pas${NB}: touche un atome.`, 've'); return; }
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
        if (estGroupe(A, 'r', id)) { consigne(`${sous(A.r.at[id].t)} est un groupe d'atomes qui ne change pas${NB}: touche un atome.`, 'en'); return; }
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
        consigne(`Départ${NB}: ${nomSite(A, depart)}. Touche maintenant l'<b>atome d'arrivée</b> (ou le départ encore une fois pour annuler).`);
        out.rendre();
        return;
      }
      const s = out.toucher(pt, { types: ['at', 'dl', 'q', 'li'] });
      if (!s) { consigne(`Touche un atome des réactifs (ou le départ pour annuler).`); return; }
      if (s.cle === depart) { depart = null; out.sel = null; consigne(); out.rendre(); return; }
      const x = site(s.cle);
      if (x.t === 'li') { consigne(`Une flèche arrive sur un <b>atome</b>${NB}: celui qui reçoit le doublet. Touche l'atome d'arrivée.`); return; }
      if (atomesDe(depart).length === 1 && atomesDe(depart)[0] === x.a) { consigne(`La flèche part de cet atome${NB}: touche l'atome où elle arrive.`); return; }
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
      if (inst.fini) return;
      depart = null; out.sel = null; out.choisie = null; outilsFleche();
      const ok = valider(inst, res);
      if (integ && ok !== null) {
        const ul = res.querySelector('ul');
        res.innerHTML = '';
        if (ok) { verrouiller(); integ.reussi(); } else integ.erreur(ul ? ul.outerHTML : '');
        return;
      }
      if (ok === false) $('reponse').hidden = false;
    };
    $('effacer').onclick = () => {
      if (inst.fini) return;
      if (integ) integ.effacer();
      out.fleches = []; out.sites = []; out.chargesPosees = {}; out.deltasPoses = {};
      depart = null; out.sel = null; out.choisie = null; effacerResultat(); outilsFleche(); consigne(); out.rendre();
    };
    $('reponse').onclick = () => { reponse(inst, res); outilsFleche(); };

    function charger(acte) {
      appliquerReglages(inst);
      inst.fini = false;
      o.ctrl.querySelectorAll('button').forEach(b => { b.disabled = false; });
      out.charger(acte); inst.erreurs = 0; depart = null; res.innerHTML = ''; $('reponse').hidden = true;
      mode = 'fleche'; construireModes(); changerMode('fleche');
    }
    // réponse attendue dessinée (« Afficher la réponse » du moteur de questions)
    inst.montrer = () => { reponse(inst, res); if (integ) { res.innerHTML = ''; verrouiller(); } };
    // réponse attendue posée sans message, à valider ensuite (tests automatiques des séries)
    inst.remplir = () => {
      const A = out.A, r = inst.reglages;
      out.fleches = A.acte.fleches.map((e, i) => ({ de: e.de, vers: e.vers, c: i }));
      if (inst.sitesDemandes) out.sites = sitesJustes(A);
      if (r.charges === 'placer') out.chargesPosees = chargesJustes(A);
      if (r.deltas === 'placer') out.deltasPoses = deltasJustes(A);
      out.rendre();
    };
    charger(o.acte);
    return inst;
  }
  function outilC(o) {
    const out = outil(o.fig, { acte: o.acte, hauteur: o.hauteur });
    const inst = { outil: out, reglages: Object.assign({}, REGLAGES_DEFAUT, o.reglages || {}), charger };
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
    // intégré à une question (cours) : le mécanisme complet réussit la question
    const integ = o.integre || null;
    let montre = false;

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
      const charges = A.r.ids.filter(x => charge(A, 'r', null, x) !== charge(A, 'p', null, x));
      D = { formees, rompues, charges, repr };
      questions = A.acte.fleches.filter(e => !estRupture(e)).map(e => ({ t: 'forme', e }))
        .concat(A.acte.fleches.filter(e => estRupture(e)).map(e => ({ t: 'rompt', e })));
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
      $('act').innerHTML = liste.map(([b, t, cl]) => b === 'classif' ? boutonClassif(t) : `<button type="button" class="${cl || 'btn-primary'}" data-b="${b}">${t}</button>`).join('');
      $('act').querySelectorAll('[data-b]').forEach(b => { b.onclick = () => action(b.dataset.b); });
      brancherClassif($('act'), inst);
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
        q.innerHTML = `Place δ+ et δ− <b>sur les réactifs</b>, aux deux bouts des liaisons polarisées qui réagissent${NB}: touche un atome pour y mettre δ+, puis δ−, puis rien.<small><b>${chiActe(A)}</b><br>Une liaison est polarisée si l'écart d'électronégativité dépasse 0,4.</small>`;
        boutons([['valider', 'Valider'], ['classif', 'en'], ['reponse', 'Afficher la réponse', 'btn-small']]);
      } else if (e === 'fleches') {
        if (qi >= questions.length) {
          q.innerHTML = `Toutes les flèches sont dessinées${NB}: chacune part d'un doublet.`;
          const suite = etapes[etape + 1];
          boutons([['suite', suite ? 'Placer les sites d et a →' : 'Voir le mécanisme →']]);
        } else {
          const x = questions[qi];
          const st = { lp: Object.assign({}, A.r.st.lp), l: Object.assign({}, A.r.st.l) };
          const r = appliquer(A, st, x.e);
          if (x.t === 'forme') {
            const y = x.e.vers, z = r.forme.split('|').filter(w => w !== y)[0];
            out.choix = ['at:' + z, 'at:' + y];
            q.innerHTML = `La liaison entre ${nomAt(A, z)} et ${nomAt(A, y)} se forme. <b>D'où vient son doublet${NB}?</b> Touche-le dans les réactifs.<small>Question ${qi + 1} / ${questions.length}</small>`;
          } else {
            out.choix = [x.e.de];
            q.innerHTML = `${nomSite(A, x.e.de).replace(/^l/, 'L')} est rompue. <b>Vers quel atome part son doublet${NB}?</b> Touche l'atome.<small>Question ${qi + 1} / ${questions.length}</small>`;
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

    const nomLiP = (A, k) => nomLi(A, k, 'p');
    const veDe = (A, x) => VE[A.r.at[x].el || A.r.at[x].t];
    const texteQ = q => (q === 0 ? 'pas de charge' : 'charge ' + (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−'));
    function bref(A, x) {
      const ve = veDe(A, x), q1 = charge(A, 'r', null, x), q2 = charge(A, 'p', null, x);
      return `${nomAt(A, x, 'r')}${NB}: ${ve - q1} puis ${ve - q2}${NB}électrons «${NB}à lui${NB}» (${ve} de valence)${NB}: ${texteQ(q1)}, puis ${texteQ(q2)}.`;
    }
    function brefProduit(A, x) {
      const ve = veDe(A, x), q = charge(A, 'p', null, x);
      return `${nomAt(A, x, 'p')}${NB}: ${ve - q}${NB}électrons «${NB}à lui${NB}», ${ve} de valence${NB}: ${texteQ(q)}.`;
    }
    const chargesP = A => A.p.ids.filter(x => !A.p.at[x].cache && charge(A, 'p', null, x));
    function texteDeltas(A) {
      return A.r.ids.filter(x => A.r.at[x].delta).map(x => `${nomAt(A, x)} (χ${NB}=${NB}${virgule(EN[A.r.at[x].el || A.r.at[x].t])})${NB}: δ${A.r.at[x].delta === '+' ? '+' : '−'}`).join('<br>');
    }
    function reussi(texte) {
      faites[id()] = true;
      const suivante = etape + 1;
      res.innerHTML = resultat(texte, true, erreurs) + `<div class="mca-actions" style="margin-top:6px"><button type="button" class="btn-primary" data-suite>${suivante < etapes.length ? 'Étape suivante →' : 'Voir le mécanisme →'}</button></div>`;
      res.querySelector('[data-suite]').onclick = () => { if (suivante < etapes.length) aller(suivante); else fin(); };
      o.ctrl.querySelectorAll('[data-e]').forEach(b => b.classList.toggle('fait', !!faites[etapes[Number(b.dataset.e)].id]));
      res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function rate(diags) {
      erreurs++;
      res.innerHTML = resultat(diags.map(h => ({ html: h })), false);
      res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function fin() {
      etape = etapes.length;
      const A = out.A;
      if (inst.reglages.charges === 'placer') out.chargesPosees = chargesJustes(A);
      if (inst.reglages.deltas === 'placer') out.deltasPoses = deltasJustes(A);
      out.resultat = evaluer(A, out.fleches); out.opt.montrerNouvelles = true; out.marques = []; out.choix = [];
      out.chargesStatut = null; out.deltasStatut = null;
      o.ctrl.querySelectorAll('[data-e]').forEach(b => b.removeAttribute('aria-current'));
      res.innerHTML = ''; aide('');
      afficher();
      if (integ && !inst.fini) { inst.fini = true; if (!montre) integ.reussi(); }
    }

    function action(b) {
      const A = out.A, e = id();
      if (b === 'recommencer') { faites = {}; out.chargesPosees = {}; out.deltasPoses = {}; aller(0); return; }
      if (b === 'suite') { faites.fleches = true; if (etapes[etape + 1]) aller(etape + 1); else fin(); return; }
      if (b === 'reponse') {
        erreurs++;
        if (e === 'formees') { choisis = new Set(D.formees.map(D.repr)); afficher(); reussi(`Réponse${NB}: ${D.formees.map(k => nomLiP(A, k)).join(', ')}.`); return; }
        if (e === 'rompues') { choisis = new Set(D.rompues.map(k => 'li:' + k)); afficher(); reussi(D.rompues.length ? `Réponse${NB}: ${D.rompues.map(k => nomLi(A, k)).join(', ')}.` : 'Réponse${NB}: aucune liaison n\'est rompue.'.replace('${NB}', NB)); return; }
        if (e === 'charges' && inst.reglages.charges === 'placer') { out.chargesPosees = chargesJustes(A); action('valider'); return; }
        if (e === 'charges') { choisis = new Set(D.charges.flatMap(x => ['at:' + x, 'P:at:' + x])); afficher(); reussi(D.charges.length ? D.charges.map(x => bref(A, x)).join('<br>') : 'Aucune charge ne change.'); return; }
        if (e === 'delta') { out.deltasPoses = deltasJustes(A); action('valider'); return; }
        if (e === 'fleches') { dessiner(questions[qi].e); return; }
        if (e === 'sites') {
          out.sites = out.sites.concat(sitesJustes(A).filter(s => s.k === sousSite))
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
        choisis.forEach(k => { if (!E.has(k)) diags.push(`${nomLi(A, k.slice(3)).replace(/^l/, 'L')} existe encore dans les produits.`); });
        const manque = Array.from(E).filter(k => !choisis.has(k)).length;
        if (manque) diags.push(`${manque > 1 ? manque + NB + 'liaisons sont rompues' : 'Une liaison est rompue'}${NB}: une liaison des réactifs a disparu (ou une double liaison est devenue simple).`);
        if (diags.length) rate(diags);
        else reussi(E.size ? `Liaison${E.size > 1 ? 's' : ''} rompue${E.size > 1 ? 's' : ''}${NB}: ${D.rompues.map(k => nomLi(A, k)).join(', ')}.` : 'Aucune liaison n\'est rompue${NB}: toutes les liaisons des réactifs se retrouvent dans les produits.'.replace('${NB}', NB));
      } else if (e === 'charges' && inst.reglages.charges === 'placer') {
        const r = evaluerCharges(A, out.chargesPosees);
        out.chargesStatut = r.statut; out.marques = r.ok ? [] : (r.diags[0] ? r.diags[0].marques : []);
        out.rendre();
        if (!r.ok) { rate(r.diags.map(d => d.html)); return; }
        out.chargesStatut = null; out.rendre();
        const L = chargesP(A);
        reussi(L.length ? L.map(x => brefProduit(A, x)).join('<br>') : 'Aucun atome n\'est chargé dans les produits.');
      } else if (e === 'charges') {
        const ids = new Set(Array.from(choisis).map(k => k.replace(/^P:/, '').slice(3))), E = new Set(D.charges), diags = [];
        ids.forEach(x => { if (!E.has(x)) diags.push(`${nomAt(A, x)} a la même charge dans les réactifs et dans les produits.`); });
        const manque = D.charges.filter(x => !ids.has(x)).length;
        if (manque) diags.push(`Il manque ${manque > 1 ? manque + NB + 'atomes' : 'un atome'}${NB}: compare les charges ⊕ et ⊖ des deux côtés.`);
        if (diags.length) rate(diags); else reussi(D.charges.length ? D.charges.map(x => bref(A, x)).join('<br>') : 'Aucune charge ne change.');
      } else if (e === 'delta') {
        const r = evaluerDeltas(A, out.deltasPoses);
        out.deltasStatut = r.statut; out.marques = r.ok ? [] : (r.diags[0] ? r.diags[0].marques : []);
        out.rendre();
        if (!r.ok) { rate(r.diags.map(d => d.html)); return; }
        out.deltasStatut = null; out.rendre();
        reussi(texteDeltas(A));
      } else if (e === 'sites') {
        const r = evaluerSites(A, out.sites, sousSite);
        out.sitesStatut = r.statut; out.marques = r.ok ? [] : (r.diags[0] ? r.diags[0].marques : []);
        out.rendre();
        if (!r.ok) { rate(r.diags.map(d => d.html)); return; }
        if (sousSite === 'd') { sousSite = 'a'; erreurs = 0; res.innerHTML = resultat('Sites donneurs justes.', true, 0); afficher(); return; }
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

    const estGroupe = (A, k, x) => { const a = A.cote(k).at[x]; return !a || (a.el || (VE[a.t] !== undefined ? a.t : 'R')) === 'R'; };
    tap(out.fig, pt => {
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
        const x = site(s.cle.replace(/^P:/, '')).a;
        if (estGroupe(A, 'p', x)) return;
        const q = out.chargesPosees[x] || 0, suiv = q === 0 ? 1 : q > 0 ? -1 : 0;
        if (suiv) out.chargesPosees[x] = suiv; else delete out.chargesPosees[x];
        out.chargesStatut = null; out.marques = []; res.innerHTML = '';
        out.choix = ['P:at:' + x];
        aide(decompte(A, 'p', x, true));
        out.rendre();
      } else if (e === 'charges') {
        const s = out.toucher(pt, { types: ['at', 'q'], cotes: ['r', 'p'] });
        if (!s) return;
        const k = 'at:' + site(s.cle.replace(/^P:/, '')).a;
        if (choisis.has(k)) { choisis.delete(k); choisis.delete('P:' + k); } else { choisis.add(k); choisis.add('P:' + k); }
        res.innerHTML = ''; afficher();
      } else if (e === 'delta') {
        const s = out.toucher(pt, { types: ['at', 'q', 'dl'], cotes: ['r'] });
        if (!s) return;
        const x = site(s.cle).a;
        if (estGroupe(A, 'r', x)) return;
        const d = out.deltasPoses[x], suiv = !d ? '+' : d === '+' ? '−' : null;
        if (suiv) out.deltasPoses[x] = suiv; else delete out.deltasPoses[x];
        out.deltasStatut = null; out.marques = []; res.innerHTML = ''; out.rendre();
      } else if (e === 'fleches' && qi < questions.length) {
        const s = out.toucher(pt, { types: ['dl', 'li', 'at', 'q'] });
        if (!s) return;
        const x = questions[qi], f = x.e, si = site(s.cle);
        if (x.t === 'forme') {
          if (s.cle === f.de) { dessiner(f); return; }
          out.marques = [s.cle]; out.rendre();
          if (si.t === 'at' || si.t === 'q') { rate([`Une flèche part toujours d'un <b>doublet d'électrons</b> (doublet non liant ou liaison), jamais d'un atome ni d'une charge. Touche le doublet lui-même.`]); return; }
          if (atomesDe(s.cle).indexOf(f.vers) >= 0 && atomesDe(f.de).indexOf(f.vers) < 0) { rate([`${nomAt(A, f.vers)} est le <b>site accepteur</b>${NB}: il reçoit le doublet. Le doublet vient de l'autre atome de la nouvelle liaison.`]); return; }
          rate([`Ce n'est pas ce doublet${NB}: regarde lequel a disparu ou s'est déplacé dans les produits.`]);
        } else {
          const at = si.a, [a, b] = [site(f.de).a, site(f.de).b];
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
      appliquerReglages(inst);
      out.charger(acte); faites = {}; preparer(); construireEtapes(); aller(0);
    }
    // mécanisme complet dessiné (« Afficher la réponse » du moteur de questions)
    inst.montrer = () => {
      montre = true;
      out.fleches = out.A.acte.fleches.map((e, i) => ({ de: e.de, vers: e.vers, c: i }));
      qi = questions.length;
      etapes.forEach(e => { faites[e.id] = true; });
      fin();
    };
    charger(o.acte);
    return inst;
  }

  /* ============================================================
     MONTAGE DANS UNE PAGE QUI DÉFILE (cours, séries, exercices)
     ============================================================ */
  // dessin (hauteur selon la largeur) puis commandes, l'un sous l'autre
  function monter(zone, o) {
    const fig = document.createElement('div'), ctrl = document.createElement('div');
    fig.className = 'mca-fig-cours'; ctrl.className = 'mca-ctrl-cours';
    zone.appendChild(fig); zone.appendChild(ctrl);
    const cfg = Object.assign({ hauteur: 'auto' }, o, { fig, ctrl });
    const inst = o.type === 'C' ? outilC(cfg) : outilA(cfg);
    ctrl.mecaInst = inst;
    return inst;
  }
  // partie de question « perso » (moteurs de questions des applications et assets/cours.js)
  function partie(o) {
    return { type: 'perso', q: o.q, solution: o.solution, aide: o.aide,
      monter(zone, api) {
        const inst = monter(zone, Object.assign({}, o, { integre: api }));
        return { montrer() { inst.montrer(); } };
      },
      // tests automatiques : la réponse attendue est posée puis validée (maquette A)
      auto(zone) {
        const c = zone.querySelector('.mca-ctrl-cours'), inst = c && c.mecaInst;
        if (!inst || !inst.remplir) return false;
        inst.remplir(); c.querySelector('[data-a="valider"]').click();
        return true;
      } };
  }

  const api = { NB, VE, EN, SEUIL_POL, virgule, sous, supCharge, compiler, charge, appliquer, verifier, evaluer, evaluerSites, evaluerCharges, evaluerDeltas,
    polarite, decompte, nomSite, nomAt, nomLi, site, atomesDe, estRupture, cle, flecheCourbe, outil, outilA, outilC, monter, partie,
    classification, chiActe, chargesJustes, deltasJustes, sitesJustes, REGLAGES_DEFAUT };
  if (typeof window !== 'undefined') {
    window.MECA = api;
    if (window.ORGA) window.ORGA.meca = api;
  }
  if (typeof module !== 'undefined') module.exports = api;
})();
