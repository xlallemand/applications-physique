/* ============================================================
   Atelier « Séquence réactionnelle » (module 3), sur un écran.
   Une molécule de départ, une molécule cible (dessinées par ORGA) et une banque de réactions
   (cartes : réactif et conditions). L'élève touche les cartes dans l'ordre pour aller du départ
   à la cible ; une carte qui ne convient pas est refusée avec son explication (groupe absent,
   autre groupe touché : « protège-le d'abord », mauvaise étape…). Après chaque étape, il donne
   sa catégorie (substitution, addition, élimination, oxydoréduction, acide-base), sauf pour
   les étapes de protection et de déprotection par le méthanal (hors programme).
   Défis : exemples du cours (N-méthyléthanamide, protection du 3-hydroxybutanal) et exercices
   (ex. 8 glycine, ex. 9 ester, ex. 11 de A à F, ex. 12 éthanoate de butyle).
   SOR.atelierSequence(zone)
   SOR.CARTES, SOR.DEFIS_SEQ, SOR.appliquer(defi, etat, carte)   (vérifications)
   ============================================================ */
(function () {
  'use strict';
  const SOR = window.SOR;
  const NB = '\u00a0';

  /* ---------- Banque de réactions ----------
     refus : explication quand la carte ne s'applique à aucun groupe de la molécule */
  const CARTES = [
    { id: 'ox', t: 'MnO<sub>4</sub><sup>−</sup> ou Cr<sub>2</sub>O<sub>7</sub><sup>2−</sup>, H<sup>+</sup>', s: 'oxydant fort, en excès', refus: 'Un oxydant fort transforme un alcool (primaire en acide, secondaire en cétone) ou un aldéhyde en acide : il n\'y en a pas ici.' },
    { id: 'socl2', t: 'SOCl<sub>2</sub>, Δ', s: 'chlorure de thionyle', refus: 'SOCl<sub>2</sub> transforme un acide carboxylique en chlorure d\'acyle : il n\'y a pas de groupe carboxyle ici.' },
    { id: 'amine', t: 'CH<sub>3</sub>NH<sub>2</sub>', s: 'méthanamine', refus: 'La méthanamine réagit avec un chlorure d\'acyle (pour former un amide) : il n\'y en a pas ici.' },
    { id: 'ethanol', t: 'CH<sub>3</sub>CH<sub>2</sub>OH, H<sup>+</sup>, Δ', s: 'éthanol (estérification)', refus: 'L\'éthanol estérifie un acide carboxylique : il n\'y en a pas ici.' },
    { id: 'acetique', t: 'CH<sub>3</sub>COOH, H<sup>+</sup>, Δ', s: 'acide éthanoïque (estérification)', refus: 'L\'acide éthanoïque estérifie un groupe hydroxyle : il n\'y en a pas ici.' },
    { id: 'hydrolyse', t: 'H<sub>2</sub>O, H<sup>+</sup>, Δ', s: 'hydrolyse', refus: 'L\'hydrolyse coupe un ester (ou une imine) : il n\'y en a pas ici.' },
    { id: 'methanal', t: 'H<sub>2</sub>C=O', s: 'méthanal (protège –NH<sub>2</sub>)', refus: 'Le méthanal protège un groupe amino –NH<sub>2</sub> : il n\'y en a pas ici.' },
    { id: 'nabh4', t: 'NaBH<sub>4</sub>, éthanol', s: 'réducteur', refus: 'NaBH<sub>4</sub> réduit un aldéhyde ou une cétone en alcool : il n\'y en a pas ici.' },
    { id: 'hydratation', t: 'H<sub>2</sub>O, H<sup>+</sup>', s: 'hydratation d\'une C=C (H sur le C le plus hydrogéné)', refus: 'L\'hydratation s\'ajoute sur une liaison C=C : il n\'y en a pas ici.' },
    { id: 'deshydratation', t: 'H<sup>+</sup>, Δ', s: 'déshydratation d\'un alcool', refus: 'La déshydratation élimine H<sub>2</sub>O d\'un alcool : il n\'y en a pas ici.' },
    { id: 'dhl', t: 'HO<sup>−</sup>, Δ', s: 'élimination de HCl', refus: 'HO<sup>−</sup> à chaud élimine HCl d\'un chloroalcane : il n\'y en a pas ici.' },
  ];
  const carteDe = id => CARTES.find(c => c.id === id);

  /* ---------- Défis : états (SMILES) et transitions ----------
     etapes : { 'état|carte': { vers, cat (liste des catégories acceptées ; null : pas demandée) } | { refus } } */
  const DEFIS_SEQ = [
    { id: 'amide', titre: 'N-méthyléthanamide à partir de l\'éthanol (cours)', depart: 'CCO', nomD: 'éthanol', cible: 'CC(=O)NC', nomC: 'N-méthyléthanamide',
      etapes: {
        'CCO|ox': { vers: 'CC(=O)O', cat: ['redox'] },
        'CCO|socl2': { refus: 'SOCl<sub>2</sub> agit sur un acide carboxylique : obtiens d\'abord l\'acide éthanoïque.' },
        'CCO|acetique': { refus: 'Tu obtiendrais un ester, pas un amide : il faut d\'abord un acide carboxylique.' },
        'CC(=O)O|socl2': { vers: 'CC(=O)Cl', cat: ['substitution'] },
        'CC(=O)O|amine': { refus: 'Avec un acide, l\'amine fait surtout une réaction acide-base : passe d\'abord par le chlorure d\'acyle (SOCl<sub>2</sub>).' },
        'CC(=O)O|ethanol': { refus: 'Tu obtiendrais l\'éthanoate d\'éthyle, un ester : la cible est un amide.' },
        'CC(=O)Cl|amine': { vers: 'CC(=O)NC', cat: ['substitution'] },
      } },
    { id: 'ex9', titre: '2-méthylpropanoate d\'éthyle (ex. 9)', depart: 'CC(C)CO', nomD: '2-méthylpropan-1-ol', cible: 'CC(C)C(=O)OCC', nomC: '2-méthylpropanoate d\'éthyle',
      etapes: {
        'CC(C)CO|ox': { vers: 'CC(C)C(=O)O', cat: ['redox'] },
        'CC(C)CO|acetique': { refus: 'Tu obtiendrais l\'éthanoate de 2-méthylpropyle : dans la cible, la partie acide a 4 C, la partie alcool 2 C.' },
        'CC(C)C(=O)O|ethanol': { vers: 'CC(C)C(=O)OCC', cat: ['substitution'] },
      } },
    { id: 'protection', titre: 'Acide 3-hydroxybutanoïque (cours : protection)', depart: 'CC(O)CC=O', nomD: '3-hydroxybutanal', cible: 'CC(O)CC(=O)O', nomC: 'acide 3-hydroxybutanoïque',
      etapes: {
        'CC(O)CC=O|ox': { refus: 'Cette réaction oxyde aussi le groupe hydroxyle (en cétone) : protège-le d\'abord.' },
        'CC(O)CC=O|acetique': { vers: 'CC(OC(C)=O)CC=O', cat: ['substitution'], note: 'protection' },
        'CC(O)CC=O|nabh4': { refus: 'NaBH<sub>4</sub> réduirait l\'aldéhyde en alcool : il faut l\'oxyder.' },
        'CC(OC(C)=O)CC=O|ox': { vers: 'CC(OC(C)=O)CC(=O)O', cat: ['redox'] },
        'CC(OC(C)=O)CC=O|hydrolyse': { refus: 'Tu déprotégerais l\'hydroxyle avant l\'oxydation : il serait oxydé ensuite.' },
        'CC(OC(C)=O)CC(=O)O|hydrolyse': { vers: 'CC(O)CC(=O)O', cat: ['substitution'], note: 'déprotection' },
      } },
    { id: 'glycine', titre: 'Glycine (ex. 8)', depart: 'NCCO', nomD: '2-aminoéthanol', cible: 'NCC(=O)O', nomC: 'glycine',
      etapes: {
        'NCCO|ox': { refus: 'MnO<sub>4</sub><sup>−</sup> oxyde aussi –NH<sub>2</sub> en –NO<sub>2</sub> : protège d\'abord le groupe amino.' },
        'NCCO|methanal': { vers: 'C=NCCO', cat: null, note: 'protection' },
        'C=NCCO|ox': { vers: 'C=NCC(=O)O', cat: ['redox'] },
        'C=NCCO|hydrolyse': { refus: 'Tu déprotégerais le groupe amino avant l\'oxydation.' },
        'C=NCC(=O)O|hydrolyse': { vers: 'NCC(=O)O', cat: null, note: 'déprotection' },
      } },
    { id: 'ex11', titre: 'De A à F (ex. 11)', depart: 'CC(Cl)C(C)C(C)O', nomD: 'A : 4-chloro-3-méthylpentan-2-ol', cible: 'CCC(C)(O)C(C)O', nomC: 'F : 3-méthylpentane-2,3-diol',
      etapes: {
        'CC(Cl)C(C)C(C)O|dhl': { vers: 'CC=C(C)C(C)O', cat: ['elimination'] },
        'CC(Cl)C(C)C(C)O|deshydratation': { refus: 'La déshydratation toucherait le groupe hydroxyle, qui doit rester : il faut éliminer HCl (HO<sup>−</sup>, Δ).' },
        'CC=C(C)C(C)O|hydratation': { vers: 'CCC(C)(O)C(C)O', cat: ['addition'] },
        'CC=C(C)C(C)O|dhl': { refus: 'Il n\'y a plus de chlore à éliminer.' },
      } },
    { id: 'ex12', titre: 'Éthanoate de butyle à partir du butanal (ex. 12)', depart: 'CCCC=O', nomD: 'butanal', cible: 'CCCCOC(C)=O', nomC: 'éthanoate de butyle',
      etapes: {
        'CCCC=O|nabh4': { vers: 'CCCCO', cat: ['addition', 'redox'] },
        'CCCC=O|ox': { refus: 'Tu obtiendrais l\'acide butanoïque : dans la cible, la chaîne à 4 C est du côté de l\'alcool.' },
        'CCCCO|acetique': { vers: 'CCCCOC(C)=O', cat: ['substitution'] },
        'CCCCO|ox': { refus: 'L\'alcool doit rester : il est estérifié par l\'acide éthanoïque.' },
      } },
  ];

  /* transition d'un état par une carte : { vers, cat, note } ou { refus } ;
     carte qui agit sur un groupe de la molécule mais n'est pas prévue : « ne mène pas à la cible » */
  function appliquer(defi, etat, carte) {
    const t = defi.etapes[etat + '|' + carte];
    if (t) return t;
    if (aGroupe(etat, carte)) return { refus: 'Cette réaction transformerait bien un groupe de la molécule, mais elle ne mène pas à la cible : compare les groupes de la molécule en cours et de la cible.' };
    return { refus: carteDe(carte).refus };
  }
  // la carte agit-elle sur un groupe de la molécule ? (sinon : refus de la carte ; sinon : mauvaise piste)
  function aGroupe(smi, carte) {
    const O = window.ORGA;
    const gs = O.groupes(O.lire(smi)).map(g => g.cle);
    const has = k => gs.some(x => x.indexOf(k) === 0);
    const chlorureAcyle = /C\(=O\)Cl|ClC\(=O\)/.test(smi), imine = /C=N|N=C/.test(smi);
    const cc = /C=C/.test(smi);
    switch (carte) {
      case 'ox': return has('alcool') || has('aldehyde') || has('amine');
      case 'socl2': case 'ethanol': return has('acide');
      case 'amine': return chlorureAcyle;
      case 'acetique': return has('alcool');
      case 'hydrolyse': return has('ester') || imine;
      case 'methanal': return has('amine');
      case 'nabh4': return has('aldehyde') || (has('cetone') && !chlorureAcyle);
      case 'hydratation': return cc;
      case 'deshydratation': return has('alcool');
      case 'dhl': return has('halogeno') && !chlorureAcyle;
    }
    return false;
  }

  function atelierSequence(zone) {
    const CAT = SOR.CATEGORIES;
    const bilan = `<div class="sor-bilan">
      <div class="cle"><p>On compare le départ et la cible : chaîne carbonée, groupes caractéristiques ; on choisit chaque réaction pour transformer un groupe à la fois.</p></div>
      <div class="cle"><p>Si une réaction toucherait aussi un groupe à garder, on le <b>protège</b> d'abord (hydroxyle → ester ; amino → imine avec le méthanal), puis on le <b>déprotège</b> à la fin (hydrolyse).</p></div>
      <div class="cle"><p>Oxydation : oxydoréduction ; estérification, chlorure d'acyle, amide, hydrolyse : substitution ; hydratation d'une C=C : addition ; déshydratation, élimination de HCl : élimination.</p></div></div>`;
    const C_ = SOR.cadre(zone, {
      badge: 'MODULE 3 · ATELIER', titre: 'Séquence réactionnelle', cls: 'sor-seq',
      bande: '<div data-a="titreDefi"></div>',
      bas: '<div data-a="cat"></div><div class="sor-anim-ctrl"><button type="button" class="btn-secondary" data-a="annuler">↶ Annuler l\'étape</button><button type="button" class="btn-secondary" data-a="rec">↺ Recommencer</button></div>',
      onglets: [
        { id: 'cartes', nom: 'Réactions', sections: ['cartes'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'cartes', html: `<p class="sor-petit-t">Touche la réaction à faire sur la molécule en cours.</p><div class="sor-cartes">${CARTES.map(c => `<button type="button" class="sor-carte" data-c="${c.id}"><b>${c.t}</b><span>${c.s}</span></button>`).join('')}</div>` },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: bilan },
      ],
    });
    const $ = C_.$, fig = C_.fig;
    fig.classList.add('sor-seq-fig');
    let defi = DEFIS_SEQ[0], chemin = [], attenteCat = null, reussis = new Set();
    const mol = (s, nom) => SOR.mol(s, { nom });
    const courant = () => (chemin.length ? chemin[chemin.length - 1].vers : defi.depart);

    function dessiner() {
      $('titreDefi').innerHTML = `<b>${defi.titre}</b>`;
      let h = `<div class="sor-seq-but"><div><span class="sor-lab">Départ</span>${mol(defi.depart, defi.nomD)}</div><span class="sor-op">⟹</span><div><span class="sor-lab">Cible</span>${mol(defi.cible, defi.nomC)}</div></div>`;
      h += `<div class="sor-seq-chaine">${mol(defi.depart)}${chemin.map(e => {
        const c = carteDe(e.carte), catTxt = e.cat == null ? (e.note || '') : e.ok ? CAT.find(x => x[0] === e.rep)[1] + ' ✓' : '?';
        return `<span class="sor-seq-fl"><span class="sor-seq-c">${c.t}</span><span class="sor-seq-arrow">→</span><span class="sor-seq-cat">${e.note && e.cat != null ? e.note + ' · ' : ''}${catTxt}</span></span>${mol(e.vers)}`;
      }).join('')}</div>`;
      fig.innerHTML = h;
      const ch = fig.querySelector('.sor-seq-chaine'); if (ch) ch.scrollLeft = ch.scrollWidth;
      // catégorie de l'étape en attente
      if (attenteCat) {
        $('cat').innerHTML = `<p class="sor-lab">Catégorie de cette étape :</p><div class="sor-seg" role="group" aria-label="Catégorie de l'étape">${CAT.map(c => `<button type="button" data-k="${c[0]}">${c[1]}</button>`).join('')}</div>`;
        $('cat').querySelectorAll('[data-k]').forEach(b => { b.onclick = () => repondre(b.dataset.k); });
      } else $('cat').innerHTML = '';
      zone.querySelectorAll('.sor-carte').forEach(b => { b.disabled = !!attenteCat || fini(); });
    }
    const fini = () => courant() === defi.cible && !attenteCat;
    function jouer(id) {
      if (attenteCat || fini()) return;
      const r = appliquer(defi, courant(), id);
      if (r.refus) { C_.message(r.refus, 'refus'); return; }
      const e = { carte: id, vers: r.vers, cat: r.cat, note: r.note, ok: r.cat == null };
      chemin.push(e);
      if (r.cat) { attenteCat = e; C_.message('Bonne réaction. Donne sa catégorie.'); }
      else C_.message(r.note ? `Étape de ${r.note} du groupe amino.` : 'Bonne réaction.', 'ok');
      dessiner(); verifierFin();
    }
    function repondre(k) {
      const e = attenteCat;
      if (e.cat.indexOf(k) < 0) {
        const aide = { substitution: 'Un atome ou groupe a-t-il été remplacé par un autre ?', addition: 'Tous les atomes s\'ajoutent-ils dans un seul produit, une liaison double disparaît-elle ?', elimination: 'Une liaison double apparaît-elle, une petite molécule est-elle éliminée ?', redox: 'Y a-t-il un oxydant ou un réducteur ?', acidobase: 'Un ion H<sup>+</sup> est-il échangé ?' };
        C_.message(`Ce n'est pas ça. ${aide[e.cat[0]]}`, 'refus'); return;
      }
      e.ok = true; e.rep = k; attenteCat = null;
      C_.message(e.cat.length > 1 ? 'Juste (addition de H sur C=O, et réduction : les deux sont acceptées).' : 'Juste.', 'ok');
      dessiner(); verifierFin();
    }
    function verifierFin() {
      if (!fini()) return;
      reussis.add(defi.id);
      C_.message(`Cible atteinte en ${chemin.length} étape${chemin.length > 1 ? 's' : ''} ! Choisis un autre défi.`, 'ok');
      D.verifier({ reussis });
    }
    function charger(d) { defi = d; chemin = []; attenteCat = null; C_.message('Choisis la première réaction (onglet Réactions).'); dessiner(); C_.onglet('cartes'); }
    zone.querySelectorAll('.sor-carte').forEach(b => { b.onclick = () => jouer(b.dataset.c); });
    $('annuler').onclick = () => { if (!chemin.length) return; chemin.pop(); attenteCat = null; C_.message(''); dessiner(); };
    $('rec').onclick = () => charger(defi);
    const D = SOR.defis($('zoneDefis'), DEFIS_SEQ.map(d => ({ t: `<b>${d.titre}</b>.`, ok: e => e.reussis.has(d.id), preparer: () => charger(d) })),
      { bilan: 'Tous les défis sont réussis : tu sais enchaîner des réactions, protéger un groupe et classer chaque étape.' });
    charger(DEFIS_SEQ[0]);
  }

  Object.assign(SOR, { atelierSequence, CARTES, DEFIS_SEQ, appliquer });
})();
