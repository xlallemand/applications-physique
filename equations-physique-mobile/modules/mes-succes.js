/* ============================================================
   Équations en physique (smartphone) — les succès de l'application
   ------------------------------------------------------------
   Rôle : déclare les succès (moteur commun assets/succes.js, objet SUC),
   compte ce qu'il faut à chaque question et à chaque séance, et calcule
   l'état de départ d'après le suivi déjà enregistré (première fois).
   Chargé après epm.js (EPM.statut, EPM.C, EPM.decouverteFaits…).

   Compteurs (SUC, clé equations-physique-mobile-succes) :
     seances      séances terminées            sansFaute   séances à 20/20
     serie        équations sans erreur d'affilée (en cours) ; serieMax : record
     autonome     équations résolues sans erreur et sans aide (rappel, indice, exemple)
     tenace       équations réussies après une erreur (1 point)
     difficiles   équations de difficulté 3 résolues sans erreur
     papier       séances papier terminées     papier5     séances papier à 5/5 (déclaré par l'élève)
   Jours : jours avec au moins une séance terminée.
   Ensembles : « maitrisees » : compétences maîtrisées au moins une fois ;
     « toutMaitrise » : jours ('AAAA-MM-JJ') où, après une question, toutes les
     compétences de la classe étaient maîtrisées en même temps (succès « Le défi d'Isaac ») ;
     « joursPapier » : jours ('AAAA-MM-JJ') avec une séance papier terminée.
   Version papier : ses séances ne comptent que pour les succès « Version papier ».

   API :
     EPM.succesApres(occasions, note)  appelé par EPM.enregistrer (séances) et par la Découverte ; occasion : { r, ok, diff, aide } ;
                                       renvoie les nouveaux succès et les ajoute à EPM.nouveauxSucces
     EPM.succesPapier(trouvees, nb)    fin d'une séance papier (trouvees questions sur nb) ; renvoie les nouveaux succès
     EPM.nouveauxSucces                nouveaux succès depuis le chargement de la page
     EPM.carteSucces()                 carte « Mes succès » (page Mon suivi)
     EPM.blocSucces(liste)             bloc « Nouveaux succès » avec le lien vers Mon suivi (ou null)
   ============================================================ */
(function () {
  'use strict';
  const EPM = window.EPM, C = EPM.C;
  const APP = 'equations-physique-mobile';
  const pl = (n, mot) => n + ' ' + mot + (n > 1 ? 's' : '');

  // compétences de la classe choisie (toutes, ou celles d'une famille)
  const permises = fam => C.liste.filter(c => EPM.permise(c.id) && (!fam || c.famille === fam)).map(c => c.id);
  // compétences maîtrisées au moins une fois (dans la classe choisie)
  const maitrisees = (E, fam) => permises(fam).filter(id => (E.e.maitrisees || []).indexOf(id) >= 0).length;
  // seuils d'une famille : 25 %, 50 %, 75 % et toutes ses compétences
  const seuilsFamille = fam => () => { const n = permises(fam).length; return [0.25, 0.5, 0.75, 1].map(x => Math.max(1, Math.ceil(x * n))); };
  // compétences de la classe pas maîtrisées en ce moment (statut actuel, pas « au moins une fois »)
  const pasMaitrisees = () => permises().filter(id => EPM.statut(id) !== 'm');
  const nbDecouverte = () => (EPM.DECOUVERTE ? EPM.DECOUVERTE.length : 19);

  const categories = [
    { nom: 'Régularité', succes: [
      { id: 'regulier', ic: '🔥', nom: 'Régulier', cond: 'Jours d’affilée avec au moins une séance terminée', seuils: [3, 7, 14, 30], u: 'j',
        val: E => SUC.serie(E.j).record, avance: E => SUC.serie(E.j).encours,
        astuce: E => {
          const s = SUC.serie(E.j);
          if (!s.record) return '';
          if (s.aujourdhui) return 'Série en cours : ' + pl(s.encours, 'jour') + '. Séance faite aujourd’hui ✓ : reviens demain pour la prolonger.';
          if (s.encours) return 'Série en cours : ' + pl(s.encours, 'jour') + '. Fais une séance aujourd’hui pour la prolonger.';
          return 'Record : ' + pl(s.record, 'jour') + ' d’affilée. Fais une séance aujourd’hui pour commencer une nouvelle série.';
        } },
      { id: 'assidu', ic: '📅', nom: 'Assidu', cond: 'Jours différents avec au moins une séance terminée', seuils: [5, 15, 30, 60], u: 'j', val: E => E.j.length },
      { id: 'infatigable', ic: '🎯', nom: 'Infatigable', cond: 'Séances terminées', seuils: [10, 25, 50, 100], val: E => E.c.seances || 0 }
    ] },
    { nom: 'Réussite', succes: [
      { id: 'sansfaute', ic: '⭐', nom: 'Sans faute', cond: 'Séances terminées avec 20/20', seuils: [1, 5, 15, 40], val: E => E.c.sansFaute || 0 },
      { id: 'inarretable', ic: '⚡', nom: 'Inarrêtable', cond: 'Équations résolues sans erreur d’affilée', seuils: [10, 20, 40, 75],
        val: E => E.c.serieMax || 0, avance: E => E.c.serie || 0,
        astuce: E => (E.c.serieMax ? 'Série en cours : ' + (E.c.serie || 0) + ' · record : ' + E.c.serieMax + '. Une erreur ou la solution affichée remet la série à zéro.' : '') },
      { id: 'autonome', ic: '🧠', nom: 'Autonome', cond: 'Équations résolues sans erreur et sans aucune aide (rappel, indice, exemple)', seuils: [20, 60, 150, 300], val: E => E.c.autonome || 0 },
      { id: 'tenace', ic: '💪', nom: 'Tenace', cond: 'Équations réussies après une erreur, sans afficher la solution', seuils: [5, 15, 40, 100], val: E => E.c.tenace || 0 },
      { id: 'hautniveau', ic: '🏔️', nom: 'Haut niveau', cond: 'Équations de difficulté 3 résolues sans erreur', seuils: [5, 20, 50, 100], val: E => E.c.difficiles || 0 }
    ] },
    { nom: 'Compétences', succes: [
      { id: 'maitrise', ic: '🏅', nom: 'Maîtrise', cond: 'Compétences maîtrisées au moins une fois (Platine : toutes celles de ta classe)',
        seuils: () => { const n = permises().length; return [3, 6, 9, n]; }, val: E => maitrisees(E) },
      { id: 'isaac', ic: '🍎', nom: 'Le défi d’Isaac', cond: 'Jours où toutes les compétences de ta classe sont maîtrisées en même temps',
        seuils: [1, 3, 7, 15], u: 'j', val: E => (E.e.toutMaitrise || []).length,
        astuce: E => {
          const n = pasMaitrisees().length;
          if (!n) return (E.e.toutMaitrise || []).indexOf(SUC.jourDe(Date.now())) >= 0
            ? 'Tout est maîtrisé en ce moment ✓ : reviens un autre jour et garde ce niveau.'
            : 'Tout est maîtrisé en ce moment : réponds à une question aujourd’hui pour compter ce jour.';
          return 'En ce moment : ' + pl(n, 'compétence') + ' de ta classe pas encore maîtrisée' + (n > 1 ? 's' : '') + '.';
        } },
      { id: 'famille-MU', ic: '✖️', nom: 'Produits et quotients', cond: 'Compétences de la famille maîtrisées au moins une fois', seuils: seuilsFamille('MU'), val: E => maitrisees(E, 'MU') },
      { id: 'famille-AD', ic: '➕', nom: 'Termes additifs', cond: 'Compétences de la famille maîtrisées au moins une fois', seuils: seuilsFamille('AD'), val: E => maitrisees(E, 'AD') },
      { id: 'famille-FO', ic: '√', nom: 'Fonctions réciproques', cond: 'Compétences de la famille maîtrisées au moins une fois', seuils: seuilsFamille('FO'), val: E => maitrisees(E, 'FO') },
      { id: 'famille-CO', ic: '🔗', nom: 'Combiner des équations', cond: 'Compétences de la famille maîtrisées au moins une fois', seuils: seuilsFamille('CO'), val: E => maitrisees(E, 'CO') }
    ] },
    { nom: 'Découverte', succes: [
      { id: 'explorateur', ic: '🧭', nom: 'Explorateur', cond: 'Équations de la Découverte résolues', seuils: () => [4, 8, 12, nbDecouverte()], val: () => EPM.decouverteFaits().length }
    ] },
    { nom: 'Version papier', succes: [
      { id: 'papiercrayon', ic: '📄', nom: 'Papier-crayon', cond: 'Séances papier terminées', seuils: [5, 20, 50, 100], val: E => E.c.papier || 0 },
      { id: 'horsecran', ic: '🗓️', nom: 'Hors écran', cond: 'Jours différents avec une séance papier terminée', seuils: [3, 10, 25, 50], u: 'j', val: E => (E.e.joursPapier || []).length },
      { id: 'copiepropre', ic: '📝', nom: 'Copie propre', cond: 'Séances papier terminées avec toutes les réponses trouvées', seuils: [3, 10, 30, 60], val: E => E.c.papier5 || 0 }
    ] }
  ];

  // état de départ (première fois) : calculé d'après le suivi déjà enregistré
  function depart() {
    let v = null;
    try { v = JSON.parse(localStorage.getItem(APP + '-suivi')); } catch (e) { v = null; }
    const c = {}, j = [];
    if (v && typeof v === 'object') {
      const notes = Array.isArray(v.notes) ? v.notes.filter(x => Array.isArray(x) && x.length === 3) : [];
      c.seances = notes.length;
      c.sansFaute = notes.filter(x => x[2] === 20).length;
      notes.forEach(x => j.push(SUC.jourDe(x[0])));
      // toutes les questions, dans l'ordre : réussites après erreur, séries sans erreur
      const q = [];
      if (v.r && typeof v.r === 'object') Object.keys(v.r).forEach(k => { if (Array.isArray(v.r[k])) v.r[k].forEach(x => { if (Array.isArray(x)) q.push(x); }); });
      q.sort((a, b) => a[0] - b[0]);
      c.tenace = q.filter(x => x[1] === 0.5).length;
      let s = 0, m = 0;
      q.forEach(x => { s = x[1] === 1 ? s + 1 : 0; if (s > m) m = s; });
      c.serie = s; c.serieMax = m;
    }
    const e = { maitrisees: C.liste.filter(x => EPM.statut(x.id) === 'm').map(x => x.id) };
    return { c, j, e };
  }

  SUC.init({ app: APP, categories, depart });

  // compétences maîtrisées maintenant : ajoutées à l'ensemble (gardées pour toujours)
  const noterMaitrisees = () => SUC.reunir('maitrisees', C.liste.filter(x => EPM.statut(x.id) === 'm').map(x => x.id));

  // première fois : l'état de départ est enregistré tout de suite (niveaux déjà atteints, sans annonce),
  // avant que la question suivante ne s'ajoute au suivi
  try { if (localStorage.getItem(APP + '-succes') === null) { noterMaitrisees(); SUC.verifier(); } } catch (e) { /* stockage indisponible */ }

  const nouveauxSucces = [];
  // après chaque question (occasions) et à la fin d'une séance (note)
  function succesApres(occasions, note) {
    occasions.forEach(o => {
      if (o.ok === 1) {
        const E = SUC.etat();
        SUC.fixer('serie', (E.c.serie || 0) + 1);
        SUC.record('serieMax', (E.c.serie || 0) + 1);
        if (!o.aide) SUC.ajouter('autonome');
        if (o.diff === 3) SUC.ajouter('difficiles');
      } else {
        SUC.fixer('serie', 0);
        if (o.ok === 0.5) SUC.ajouter('tenace');
      }
    });
    if (note != null) {
      SUC.ajouter('seances');
      if (note === 20) SUC.ajouter('sansFaute');
      SUC.jour();
    }
    noterMaitrisees();
    // toutes les compétences de la classe maîtrisées en même temps : le jour compte (défi d'Isaac)
    if (occasions.length && permises().length && !pasMaitrisees().length) SUC.reunir('toutMaitrise', [SUC.jourDe(Date.now())]);
    return nouveaux();
  }
  // nouveaux niveaux atteints, ajoutés à EPM.nouveauxSucces
  function nouveaux() {
    const n = SUC.verifier();
    n.forEach(x => {
      const i = nouveauxSucces.findIndex(y => y.s === x.s);
      if (i < 0) nouveauxSucces.push(x); else if (x.niv > nouveauxSucces[i].niv) nouveauxSucces[i] = x;
    });
    return n;
  }
  // fin d'une séance papier : seulement les succès « Version papier »
  function succesPapier(trouvees, nb) {
    SUC.ajouter('papier');
    if (trouvees === nb) SUC.ajouter('papier5');
    SUC.reunir('joursPapier', [SUC.jourDe(Date.now())]);
    return nouveaux();
  }

  // carte « Mes succès » : niveaux à jour (compétences maîtrisées, classe, copie restaurée)
  function carteSucces() {
    noterMaitrisees();
    SUC.verifier();
    return SUC.carte();
  }

  const blocSucces = liste => SUC.blocNouveaux(liste, 'suivi.html#succes');

  Object.assign(EPM, { succesApres, succesPapier, nouveauxSucces, carteSucces, blocSucces });
})();
