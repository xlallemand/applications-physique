/* ============================================================
   Banque d'actes élémentaires de l'application « Cinétique chimique »
   (format de assets/orga-meca.js : voir son en-tête).
   CCH.ACTES : liste ; CCH.acte(id) : un acte par son identifiant ; CCH.dessinActe(id, o) : dessin seul.
   - ex1, ex2, ex2b, ex3a, ex3b, ex4 : exemples 1 à 4 du cours (pages 9 et 10), repris des maquettes
     (docs/cinetique-chimique/maquettes/meca.js) ; ex4 = hydroboration (décision du professeur) ;
   - sn1a, sn1b : SN1 du 2-chloro-2-méthylpropane (ex. 28) ;
   - amine, alcool : protonation d'une amine, d'un alcool (ex. 26 a) ;
   - acide : acide éthanoïque et ion hydroxyde (déprotonation) ;
   - hcl1, hcl2 : addition de HCl sur l'éthène, deux étapes ;
   - ex22a, ex22b : ouverture de l'époxyde par HO⁻ (ex. 22) ; ex24 : protonation de l'éthanal (ex. 24) ;
   - ex25a, ex25b : formation de l'ion phosphonium catalysée par I⁻ (ex. 25) ;
   - ex26b, ex26c : synthèse du diméthyléther (ex. 26) ; ex27a, ex27b, ex27c : estérification (ex. 27).
   Chaque acte est vérifié par MECA.verifier (les flèches transforment les réactifs en produits).
   Positions en longueurs de liaison, y vers le haut ; groupes condensés (H3C, Ph, C5H11) : el 'R'.
   ============================================================ */
(function () {
  'use strict';
  const ACTES = [
    /* ---------- exemples du cours ---------- */
    {
      id: 'ex1', nom: 'Ex. 1', titre: 'NH<sub>3</sub> + H<sup>+</sup> → NH<sub>4</sub><sup>+</sup>', titreTexte: 'Ammoniac et ion hydrogène',
      r: {
        atomes: [{ id: 'N', t: 'N', x: 0, y: 0, d: [0] }, { id: 'Ha', t: 'H', x: 0, y: 1 }, { id: 'Hb', t: 'H', x: -1, y: 0 }, { id: 'Hc', t: 'H', x: 0, y: -1 },
          { id: 'Hp', t: 'H', x: 2.5, y: 0, qa: 50 }],
        liaisons: [['N', 'Ha', 1], ['N', 'Hb', 1], ['N', 'Hc', 1]], plus: [[1.45, 0]],
      },
      p: {
        atomes: [{ id: 'N', t: 'N', x: 0, y: 0, qa: 45 }, { id: 'Ha', t: 'H', x: 0, y: 1 }, { id: 'Hb', t: 'H', x: -1, y: 0 }, { id: 'Hc', t: 'H', x: 0, y: -1 }, { id: 'Hp', t: 'H', x: 1, y: 0 }],
        liaisons: [['N', 'Ha', 1], ['N', 'Hb', 1], ['N', 'Hc', 1], ['N', 'Hp', 1]],
      },
      fleches: [{ de: 'dl:N', vers: 'Hp' }],
    },
    {
      id: 'ex2', nom: 'Ex. 2', titre: 'Couplage de deux chaînes carbonées (Li, Br)', titreTexte: 'Organolithien et bromoalcane',
      r: {
        atomes: [{ id: 'C1', t: 'C', x: 0, y: 0, delta: '−', da: 45 }, { id: 'Me1', t: 'H3C', x: -1.25, y: 0 }, { id: 'Am', t: 'NH2', x: 0, y: 1 }, { id: 'Me2', t: 'CH3', x: 0, y: -1 },
          { id: 'Li', t: 'Li', x: 1.05, y: 0, delta: '+', da: 90 },
          { id: 'Br', t: 'Br', x: 3.35, y: 0, d: [90, 180, 270], delta: '−', da: 135 }, { id: 'C2', t: 'C', x: 4.4, y: 0, delta: '+', da: 45 },
          { id: 'Et', t: 'C2H5', x: 4.4, y: 1 }, { id: 'Me3', t: 'CH3', x: 5.6, y: 0 }, { id: 'Me4', t: 'CH3', x: 4.4, y: -1 }],
        liaisons: [['C1', 'Me1', 1], ['C1', 'Am', 1], ['C1', 'Me2', 1], ['C1', 'Li', 1], ['Br', 'C2', 1], ['C2', 'Et', 1], ['C2', 'Me3', 1], ['C2', 'Me4', 1]],
        plus: [[2.2, 0]],
      },
      p: {
        atomes: [{ id: 'C1', t: 'C', x: 0, y: 0 }, { id: 'Me1', t: 'H3C', x: -1.25, y: 0 }, { id: 'Am', t: 'NH2', x: 0, y: 1 }, { id: 'Me2', t: 'CH3', x: 0, y: -1 },
          { id: 'C2', t: 'C', x: 1.1, y: 0 }, { id: 'Et', t: 'C2H5', x: 1.1, y: 1 }, { id: 'Me3', t: 'CH3', x: 2.3, y: 0 }, { id: 'Me4', t: 'CH3', x: 1.1, y: -1 },
          { id: 'Li', t: 'Li', x: 4.05, y: 0, qa: 55 }, { id: 'Br', t: 'Br', x: 5.9, y: 0, d: [0, 90, 180, 270], qa: 45 }],
        liaisons: [['C1', 'Me1', 1], ['C1', 'Am', 1], ['C1', 'Me2', 1], ['C1', 'C2', 1], ['C2', 'Et', 1], ['C2', 'Me3', 1], ['C2', 'Me4', 1]],
        plus: [[3.25, 0], [4.85, 0]],
      },
      fleches: [{ de: 'li:C1|Li', vers: 'C2' }, { de: 'li:Br|C2', vers: 'Br' }],
    },
    {
      id: 'ex2b', nom: 'Ex. 2 bis', titre: 'Acide éthanoïque + eau', titreTexte: 'Acide éthanoïque et eau',
      r: {
        atomes: [{ id: 'Me', t: 'H3C', x: 0, y: 0 }, { id: 'C', t: 'C', x: 1.15, y: 0 }, { id: 'O1', t: 'O', x: 1.7, y: .85, d: [0, 120] },
          { id: 'O2', t: 'O', x: 1.7, y: -.85, d: [240, 300], delta: '−', da: 190 }, { id: 'Ha', t: 'H', x: 2.75, y: -.85, delta: '+', da: 60 },
          { id: 'O3', t: 'O', x: 4.7, y: -.6, d: [225, 315] }, { id: 'Hw1', t: 'H', x: 4.1, y: .2 }, { id: 'Hw2', t: 'H', x: 5.3, y: .2 }],
        liaisons: [['Me', 'C', 1], ['C', 'O1', 2], ['C', 'O2', 1], ['O2', 'Ha', 1], ['O3', 'Hw1', 1], ['O3', 'Hw2', 1]],
        plus: [[3.5, -.1]],
      },
      p: {
        atomes: [{ id: 'Me', t: 'H3C', x: 0, y: 0 }, { id: 'C', t: 'C', x: 1.15, y: 0 }, { id: 'O1', t: 'O', x: 1.7, y: .85, d: [0, 120] },
          { id: 'O2', t: 'O', x: 1.7, y: -.85, d: [0, 240, 300], qa: 185 },
          { id: 'O3', t: 'O', x: 4.6, y: 0, d: [345], qa: 200 }, { id: 'Hw1', t: 'H', x: 3.9, y: .7 }, { id: 'Hw2', t: 'H', x: 5.3, y: .7 }, { id: 'Ha', t: 'H', x: 4.6, y: -1 }],
        liaisons: [['Me', 'C', 1], ['C', 'O1', 2], ['C', 'O2', 1], ['O3', 'Hw1', 1], ['O3', 'Hw2', 1], ['O3', 'Ha', 1]],
        plus: [[3.05, 0]],
      },
      fleches: [{ de: 'dl:O3', vers: 'Ha' }, { de: 'li:Ha|O2', vers: 'O2' }],
    },
    {
      id: 'ex3a', nom: 'Ex. 3 · étape 1', titre: 'Addition de HBr sur le but-2-ène : première étape', titreTexte: 'But-2-ène et ion hydrogène',
      r: {
        atomes: [{ id: 'C1', t: 'C', x: 0, y: 0 }, { id: 'C2', t: 'C', x: 1.2, y: 0 }, { id: 'Ha', t: 'H', x: -.6, y: .9 }, { id: 'Me1', t: 'H3C', x: -.75, y: -.85 },
          { id: 'Me2', t: 'CH3', x: 1.9, y: .85 }, { id: 'Hb', t: 'H', x: 1.8, y: -.9 }, { id: 'Hp', t: 'H', x: 3.9, y: 0, qa: 50 }],
        liaisons: [['C1', 'C2', 2], ['C1', 'Ha', 1], ['C1', 'Me1', 1], ['C2', 'Me2', 1], ['C2', 'Hb', 1]],
        plus: [[2.9, 0]],
      },
      p: {
        atomes: [{ id: 'Me1', t: 'H3C', x: -1.25, y: 0 }, { id: 'C1', t: 'C', x: 0, y: 0 }, { id: 'Ha', t: 'H', x: 0, y: 1 }, { id: 'Hp', t: 'H', x: 0, y: -1 },
          { id: 'C2', t: 'C', x: 1.15, y: 0, qa: 0 }, { id: 'Me2', t: 'CH3', x: 1.85, y: .85 }, { id: 'Hb', t: 'H', x: 1.75, y: -.85 }],
        liaisons: [['Me1', 'C1', 1], ['C1', 'Ha', 1], ['C1', 'Hp', 1], ['C1', 'C2', 1], ['C2', 'Me2', 1], ['C2', 'Hb', 1]],
      },
      fleches: [{ de: 'li:C1|C2', vers: 'Hp' }],
    },
    {
      id: 'ex3b', nom: 'Ex. 3 · étape 2', titre: 'Addition de HBr sur le but-2-ène : deuxième étape', titreTexte: 'Carbocation et ion bromure',
      r: {
        atomes: [{ id: 'Me1', t: 'H3C', x: -1.25, y: 0 }, { id: 'C1', t: 'C', x: 0, y: 0 }, { id: 'Ha', t: 'H', x: 0, y: 1 }, { id: 'Hp', t: 'H', x: 0, y: -1 },
          { id: 'C2', t: 'C', x: 1.15, y: 0, qa: 112 }, { id: 'Me2', t: 'CH3', x: 1.85, y: .85 }, { id: 'Hb', t: 'H', x: 1.75, y: -.85 },
          { id: 'Br', t: 'Br', x: 4.15, y: 0, d: [0, 90, 180, 270], qa: 45 }],
        liaisons: [['Me1', 'C1', 1], ['C1', 'Ha', 1], ['C1', 'Hp', 1], ['C1', 'C2', 1], ['C2', 'Me2', 1], ['C2', 'Hb', 1]],
        plus: [[3.0, 0]],
      },
      p: {
        atomes: [{ id: 'Me1', t: 'H3C', x: -1.25, y: 0 }, { id: 'C1', t: 'C', x: 0, y: 0 }, { id: 'Ha', t: 'H', x: 0, y: 1 }, { id: 'Hp', t: 'H', x: 0, y: -1 },
          { id: 'C2', t: 'C', x: 1.1, y: 0 }, { id: 'Me2', t: 'CH3', x: 1.1, y: 1 }, { id: 'Hb', t: 'H', x: 2.1, y: 0 }, { id: 'Br', t: 'Br', x: 1.1, y: -1, d: [180, 270, 0] }],
        liaisons: [['Me1', 'C1', 1], ['C1', 'Ha', 1], ['C1', 'Hp', 1], ['C1', 'C2', 1], ['C2', 'Me2', 1], ['C2', 'Hb', 1], ['C2', 'Br', 1]],
      },
      fleches: [{ de: 'dl:Br', vers: 'C2' }],
    },
    {
      // hydroboration : une seule étape, deux flèches (le bore se lie au carbone le moins encombré,
      // l'hydrogène au plus substitué)
      id: 'ex4', nom: 'Ex. 4', titre: 'Hydroboration du 2-méthylpropène (une étape)', titreTexte: '2-méthylpropène et borane',
      r: {
        atomes: [{ id: 'Me1', t: 'H3C', x: -.95, y: .55 }, { id: 'Me2', t: 'H3C', x: -.95, y: -.55 }, { id: 'C2', t: 'C', x: 0, y: 0 },
          { id: 'C1', t: 'CH2', el: 'C', h: 2, x: 1.3, y: 0 },
          { id: 'Hb', t: 'H', x: 0, y: 1.6 }, { id: 'B', t: 'B', x: 1.3, y: 1.6 }, { id: 'Hc', t: 'H', x: 1.3, y: 2.7 }, { id: 'Hd', t: 'H', x: 2.45, y: 1.6 }],
        liaisons: [['Me1', 'C2', 1], ['Me2', 'C2', 1], ['C2', 'C1', 2], ['B', 'Hb', 1], ['B', 'Hc', 1], ['B', 'Hd', 1]],
      },
      p: {
        atomes: [{ id: 'Me1', t: 'H3C', x: -.95, y: .55 }, { id: 'Me2', t: 'H3C', x: -.95, y: -.55 }, { id: 'C2', t: 'C', x: 0, y: 0 },
          { id: 'C1', t: 'CH2', el: 'C', h: 2, x: 1.3, y: 0 },
          { id: 'Hb', t: 'H', x: 0, y: 1.1 }, { id: 'B', t: 'B', x: 1.3, y: 1.2 }, { id: 'Hc', t: 'H', x: 1.3, y: 2.3 }, { id: 'Hd', t: 'H', x: 2.45, y: 1.2 }],
        liaisons: [['Me1', 'C2', 1], ['Me2', 'C2', 1], ['C2', 'C1', 1], ['C2', 'Hb', 1], ['C1', 'B', 1], ['B', 'Hc', 1], ['B', 'Hd', 1]],
      },
      fleches: [{ de: 'li:C1|C2', vers: 'B' }, { de: 'li:B|Hb', vers: 'C2' }],
    },

    /* ---------- SN1 du 2-chloro-2-méthylpropane (ex. 28) ---------- */
    {
      id: 'sn1a', nom: 'SN1 · étape 1', titre: 'SN1 : rupture de la liaison C–Cl', titreTexte: '2-chloro-2-méthylpropane',
      r: {
        atomes: [{ id: 'C', t: 'C', x: 0, y: 0, delta: '+', da: 45 }, { id: 'Me1', t: 'H3C', x: -1.25, y: 0 }, { id: 'Me2', t: 'CH3', x: 0, y: 1 }, { id: 'Me3', t: 'CH3', x: 0, y: -1 },
          { id: 'Cl', t: 'Cl', x: 1.15, y: 0, d: [0, 90, 270], delta: '−', da: 135 }],
        liaisons: [['C', 'Me1', 1], ['C', 'Me2', 1], ['C', 'Me3', 1], ['C', 'Cl', 1]],
      },
      p: {
        atomes: [{ id: 'C', t: 'C', x: 0, y: 0, qa: 30 }, { id: 'Me1', t: 'H3C', x: -1.25, y: 0 }, { id: 'Me2', t: 'CH3', x: 0, y: 1 }, { id: 'Me3', t: 'CH3', x: 0, y: -1 },
          { id: 'Cl', t: 'Cl', x: 2.4, y: 0, d: [0, 90, 180, 270], qa: 45 }],
        liaisons: [['C', 'Me1', 1], ['C', 'Me2', 1], ['C', 'Me3', 1]],
        plus: [[1.3, 0]],
      },
      fleches: [{ de: 'li:C|Cl', vers: 'Cl' }],
    },
    {
      id: 'sn1b', nom: 'SN1 · étape 2', titre: 'SN1 : attaque de l\'ion hydroxyde', titreTexte: 'Carbocation et ion hydroxyde',
      r: {
        atomes: [{ id: 'C', t: 'C', x: 0, y: 0, qa: 30 }, { id: 'Me1', t: 'H3C', x: -1.25, y: 0 }, { id: 'Me2', t: 'CH3', x: 0, y: 1 }, { id: 'Me3', t: 'CH3', x: 0, y: -1 },
          { id: 'O', t: 'O', x: 2.5, y: 0, d: [90, 180, 270], qa: 45 }, { id: 'H', t: 'H', x: 3.5, y: 0 }],
        liaisons: [['C', 'Me1', 1], ['C', 'Me2', 1], ['C', 'Me3', 1], ['O', 'H', 1]],
        plus: [[1.3, 0]],
      },
      p: {
        atomes: [{ id: 'C', t: 'C', x: 0, y: 0 }, { id: 'Me1', t: 'H3C', x: -1.25, y: 0 }, { id: 'Me2', t: 'CH3', x: 0, y: 1 }, { id: 'Me3', t: 'CH3', x: 0, y: -1 },
          { id: 'O', t: 'O', x: 1.1, y: 0, d: [90, 270] }, { id: 'H', t: 'H', x: 2.1, y: 0 }],
        liaisons: [['C', 'Me1', 1], ['C', 'Me2', 1], ['C', 'Me3', 1], ['C', 'O', 1], ['O', 'H', 1]],
      },
      fleches: [{ de: 'dl:O', vers: 'C' }],
    },

    /* ---------- protonations, déprotonation ---------- */
    {
      id: 'amine', nom: 'Amine', titre: 'CH<sub>3</sub>NH<sub>2</sub> + H<sup>+</sup> → CH<sub>3</sub>NH<sub>3</sub><sup>+</sup>', titreTexte: 'Méthylamine et ion hydrogène',
      r: {
        atomes: [{ id: 'Me', t: 'H3C', x: -1.25, y: 0 }, { id: 'N', t: 'N', x: 0, y: 0, d: [0] }, { id: 'Ha', t: 'H', x: 0, y: 1 }, { id: 'Hb', t: 'H', x: 0, y: -1 },
          { id: 'Hp', t: 'H', x: 2.5, y: 0, qa: 50 }],
        liaisons: [['Me', 'N', 1], ['N', 'Ha', 1], ['N', 'Hb', 1]], plus: [[1.45, 0]],
      },
      p: {
        atomes: [{ id: 'Me', t: 'H3C', x: -1.25, y: 0 }, { id: 'N', t: 'N', x: 0, y: 0, qa: 45 }, { id: 'Ha', t: 'H', x: 0, y: 1 }, { id: 'Hb', t: 'H', x: 0, y: -1 }, { id: 'Hp', t: 'H', x: 1, y: 0 }],
        liaisons: [['Me', 'N', 1], ['N', 'Ha', 1], ['N', 'Hb', 1], ['N', 'Hp', 1]],
      },
      fleches: [{ de: 'dl:N', vers: 'Hp' }],
    },
    {
      id: 'alcool', nom: 'Alcool', titre: 'CH<sub>3</sub>OH + H<sup>+</sup> → CH<sub>3</sub>OH<sub>2</sub><sup>+</sup>', titreTexte: 'Méthanol et ion hydrogène (ex. 26)',
      r: {
        atomes: [{ id: 'Me', t: 'H3C', x: -1.25, y: 0 }, { id: 'O', t: 'O', x: 0, y: 0, d: [90, 0] }, { id: 'H', t: 'H', x: 0, y: -1 },
          { id: 'Hp', t: 'H', x: 2.5, y: 0, qa: 50 }],
        liaisons: [['Me', 'O', 1], ['O', 'H', 1]], plus: [[1.45, 0]],
      },
      p: {
        atomes: [{ id: 'Me', t: 'H3C', x: -1.25, y: 0 }, { id: 'O', t: 'O', x: 0, y: 0, d: [90], qa: 40 }, { id: 'H', t: 'H', x: 0, y: -1 }, { id: 'Hp', t: 'H', x: 1, y: 0 }],
        liaisons: [['Me', 'O', 1], ['O', 'H', 1], ['O', 'Hp', 1]],
      },
      fleches: [{ de: 'dl:O', vers: 'Hp' }],
    },
    {
      id: 'acide', nom: 'Déprotonation', titre: 'Acide éthanoïque + ion hydroxyde', titreTexte: 'Acide éthanoïque et ion hydroxyde',
      r: {
        atomes: [{ id: 'Me', t: 'H3C', x: 0, y: 0 }, { id: 'C', t: 'C', x: 1.15, y: 0 }, { id: 'O1', t: 'O', x: 1.7, y: .85, d: [0, 120] },
          { id: 'O2', t: 'O', x: 1.7, y: -.85, d: [240, 300] }, { id: 'Ha', t: 'H', x: 2.75, y: -.85 },
          { id: 'O3', t: 'O', x: 4.8, y: -.85, d: [90, 180, 270], qa: 45 }, { id: 'Hw', t: 'H', x: 5.8, y: -.85 }],
        liaisons: [['Me', 'C', 1], ['C', 'O1', 2], ['C', 'O2', 1], ['O2', 'Ha', 1], ['O3', 'Hw', 1]],
        plus: [[3.75, -.45]],
      },
      p: {
        atomes: [{ id: 'Me', t: 'H3C', x: 0, y: 0 }, { id: 'C', t: 'C', x: 1.15, y: 0 }, { id: 'O1', t: 'O', x: 1.7, y: .85, d: [0, 120] },
          { id: 'O2', t: 'O', x: 1.7, y: -.85, d: [0, 240, 300], qa: 185 },
          { id: 'O3', t: 'O', x: 4.6, y: 0, d: [240, 300] }, { id: 'Hw', t: 'H', x: 5.3, y: .7 }, { id: 'Ha', t: 'H', x: 3.9, y: .7 }],
        liaisons: [['Me', 'C', 1], ['C', 'O1', 2], ['C', 'O2', 1], ['O3', 'Hw', 1], ['O3', 'Ha', 1]],
        plus: [[3.05, 0]],
      },
      fleches: [{ de: 'dl:O3', vers: 'Ha' }, { de: 'li:Ha|O2', vers: 'O2' }],
    },

    /* ---------- addition de HCl sur l'éthène ---------- */
    {
      id: 'hcl1', nom: 'HCl · étape 1', titre: 'Addition de HCl sur l\'éthène : première étape', titreTexte: 'Éthène et ion hydrogène',
      r: {
        atomes: [{ id: 'C1', t: 'H2C', el: 'C', h: 2, x: 0, y: 0 }, { id: 'C2', t: 'CH2', el: 'C', h: 2, x: 1.3, y: 0 }, { id: 'Hp', t: 'H', x: 3.4, y: 0, qa: 50 }],
        liaisons: [['C1', 'C2', 2]], plus: [[2.4, 0]],
      },
      p: {
        atomes: [{ id: 'C1', t: 'H2C', el: 'C', h: 2, x: 0, y: 0 }, { id: 'Hp', t: 'H', x: 0, y: -1 }, { id: 'C2', t: 'CH2', el: 'C', h: 2, x: 1.3, y: 0, qa: 60 }],
        liaisons: [['C1', 'C2', 1], ['C1', 'Hp', 1]],
      },
      fleches: [{ de: 'li:C1|C2', vers: 'Hp' }],
    },
    {
      id: 'hcl2', nom: 'HCl · étape 2', titre: 'Addition de HCl sur l\'éthène : deuxième étape', titreTexte: 'Carbocation et ion chlorure',
      r: {
        atomes: [{ id: 'Me', t: 'H3C', x: -1.3, y: 0 }, { id: 'C', t: 'CH2', el: 'C', h: 2, x: 0, y: 0, qa: 60 }, { id: 'Cl', t: 'Cl', x: 2.4, y: 0, d: [0, 90, 180, 270], qa: 45 }],
        liaisons: [['Me', 'C', 1]], plus: [[1.2, 0]],
      },
      p: {
        atomes: [{ id: 'Me', t: 'H3C', x: -1.3, y: 0 }, { id: 'C', t: 'CH2', el: 'C', h: 2, x: 0, y: 0 }, { id: 'Cl', t: 'Cl', x: 1.3, y: 0, d: [0, 90, 270] }],
        liaisons: [['Me', 'C', 1], ['C', 'Cl', 1]],
      },
      fleches: [{ de: 'dl:Cl', vers: 'C' }],
    },

    /* ---------- ex. 22 : ouverture d'un époxyde ---------- */
    {
      id: 'ex22a', nom: 'Ex. 22 · étape 1', titre: 'Époxyde + ion hydroxyde', titreTexte: 'Oxyde d\'éthylène et ion hydroxyde',
      r: {
        atomes: [{ id: 'C1', t: 'H2C', el: 'C', h: 2, x: 0, y: 0 }, { id: 'C2', t: 'CH2', el: 'C', h: 2, x: 1.3, y: 0 }, { id: 'O', t: 'O', x: .65, y: .95, d: [45, 135] },
          { id: 'Ow', t: 'O', x: 3.5, y: 0, d: [90, 180, 270], qa: 45 }, { id: 'Hw', t: 'H', x: 4.5, y: 0 }],
        liaisons: [['C1', 'C2', 1], ['C1', 'O', 1], ['C2', 'O', 1], ['Ow', 'Hw', 1]],
        plus: [[2.45, 0]],
      },
      p: {
        atomes: [{ id: 'C1', t: 'H2C', el: 'C', h: 2, x: 0, y: 0 }, { id: 'C2', t: 'CH2', el: 'C', h: 2, x: 1.3, y: 0 },
          { id: 'O', t: 'O', x: 0, y: 1, d: [0, 90, 180], qa: 135 }, { id: 'Ow', t: 'O', x: 1.3, y: -1, d: [180, 270] }, { id: 'Hw', t: 'H', x: 2.3, y: -1 }],
        liaisons: [['C1', 'C2', 1], ['C1', 'O', 1], ['C2', 'Ow', 1], ['Ow', 'Hw', 1]],
      },
      fleches: [{ de: 'dl:Ow', vers: 'C2' }, { de: 'li:C2|O', vers: 'O' }],
    },
    {
      id: 'ex22b', nom: 'Ex. 22 · étape 2', titre: 'Ion alcoolate + eau', titreTexte: 'Ion alcoolate et eau',
      r: {
        atomes: [{ id: 'Hw', t: 'H', x: -1.1, y: 0 }, { id: 'Ow', t: 'O', x: 0, y: 0, d: [90, 270] }, { id: 'C2', t: 'CH2', el: 'C', h: 2, x: 1.2, y: 0 },
          { id: 'C1', t: 'CH2', el: 'C', h: 2, x: 2.6, y: 0 }, { id: 'O', t: 'O', x: 3.75, y: 0, d: [0, 90, 270], qa: 45 },
          { id: 'Hx', t: 'H', x: 5.8, y: 0 }, { id: 'O3', t: 'O', x: 6.8, y: 0, d: [90, 270] }, { id: 'Hy', t: 'H', x: 7.8, y: 0 }],
        liaisons: [['Hw', 'Ow', 1], ['Ow', 'C2', 1], ['C2', 'C1', 1], ['C1', 'O', 1], ['Hx', 'O3', 1], ['O3', 'Hy', 1]],
        plus: [[4.85, 0]],
      },
      p: {
        atomes: [{ id: 'Hw', t: 'H', x: -1.1, y: 0 }, { id: 'Ow', t: 'O', x: 0, y: 0, d: [90, 270] }, { id: 'C2', t: 'CH2', el: 'C', h: 2, x: 1.2, y: 0 },
          { id: 'C1', t: 'CH2', el: 'C', h: 2, x: 2.6, y: 0 }, { id: 'O', t: 'O', x: 3.75, y: 0, d: [90, 270] }, { id: 'Hx', t: 'H', x: 4.75, y: 0 },
          { id: 'O3', t: 'O', x: 6.6, y: 0, d: [90, 180, 270], qa: 45 }, { id: 'Hy', t: 'H', x: 7.6, y: 0 }],
        liaisons: [['Hw', 'Ow', 1], ['Ow', 'C2', 1], ['C2', 'C1', 1], ['C1', 'O', 1], ['O', 'Hx', 1], ['O3', 'Hy', 1]],
        plus: [[5.65, 0]],
      },
      fleches: [{ de: 'dl:O', vers: 'Hx' }, { de: 'li:Hx|O3', vers: 'O3' }],
    },

    /* ---------- ex. 24 : protonation de l'éthanal ---------- */
    {
      id: 'ex24', nom: 'Ex. 24 · étape 1', titre: 'Éthanal + ion hydrogène', titreTexte: 'Éthanal et ion hydrogène',
      r: {
        atomes: [{ id: 'Me', t: 'H3C', x: 0, y: 0 }, { id: 'C', t: 'C', x: 1.15, y: 0 }, { id: 'O', t: 'O', x: 1.7, y: .85, d: [0, 120] }, { id: 'Hc', t: 'H', x: 1.7, y: -.85 },
          { id: 'Hp', t: 'H', x: 3.7, y: .85, qa: 50 }],
        liaisons: [['Me', 'C', 1], ['C', 'O', 2], ['C', 'Hc', 1]],
        plus: [[2.95, -.1]],
      },
      p: {
        atomes: [{ id: 'Me', t: 'H3C', x: 0, y: 0 }, { id: 'C', t: 'C', x: 1.15, y: 0 }, { id: 'O', t: 'O', x: 1.7, y: .85, d: [120], qa: 60 }, { id: 'Hc', t: 'H', x: 1.7, y: -.85 },
          { id: 'Hp', t: 'H', x: 2.75, y: .85 }],
        liaisons: [['Me', 'C', 1], ['C', 'O', 2], ['C', 'Hc', 1], ['O', 'Hp', 1]],
      },
      fleches: [{ de: 'dl:O', vers: 'Hp' }],
    },

    /* ---------- ex. 25 : ion phosphonium, catalyse par I⁻ ---------- */
    {
      id: 'ex25a', nom: 'Ex. 25 · étape 1', titre: 'Ph–CH<sub>2</sub>–Br + I<sup>−</sup>', titreTexte: 'Bromure de benzyle et ion iodure',
      r: {
        atomes: [{ id: 'Ph', t: 'Ph', x: -1.25, y: 0 }, { id: 'C', t: 'CH2', el: 'C', h: 2, x: 0, y: 0, delta: '+', da: 60 }, { id: 'Br', t: 'Br', x: 1.3, y: 0, d: [0, 90, 270], delta: '−', da: 135 },
          { id: 'I', t: 'I', x: 3.5, y: 0, d: [0, 90, 180, 270], qa: 45 }],
        liaisons: [['Ph', 'C', 1], ['C', 'Br', 1]],
        plus: [[2.4, 0]],
      },
      p: {
        atomes: [{ id: 'Ph', t: 'Ph', x: -1.25, y: 0 }, { id: 'C', t: 'CH2', el: 'C', h: 2, x: 0, y: 0 }, { id: 'I', t: 'I', x: 1.2, y: 0, d: [0, 90, 270] },
          { id: 'Br', t: 'Br', x: 3.4, y: 0, d: [0, 90, 180, 270], qa: 45 }],
        liaisons: [['Ph', 'C', 1], ['C', 'I', 1]],
        plus: [[2.3, 0]],
      },
      fleches: [{ de: 'dl:I', vers: 'C' }, { de: 'li:C|Br', vers: 'Br' }],
    },
    {
      id: 'ex25b', nom: 'Ex. 25 · étape 2', titre: 'Ph–CH<sub>2</sub>–I + P(Ph)<sub>3</sub>', titreTexte: 'Iodure de benzyle et triphénylphosphine',
      r: {
        atomes: [{ id: 'Ph', t: 'Ph', x: -1.25, y: 0 }, { id: 'C', t: 'CH2', el: 'C', h: 2, x: 0, y: 0 }, { id: 'I', t: 'I', x: 1.2, y: 0, d: [0, 90, 270] },
          { id: 'P', t: 'P', x: 3.6, y: 0, d: [180] }, { id: 'Ph1', t: 'Ph', x: 3.6, y: 1 }, { id: 'Ph2', t: 'Ph', x: 4.75, y: 0 }, { id: 'Ph3', t: 'Ph', x: 3.6, y: -1 }],
        liaisons: [['Ph', 'C', 1], ['C', 'I', 1], ['P', 'Ph1', 1], ['P', 'Ph2', 1], ['P', 'Ph3', 1]],
        plus: [[2.4, 0]],
      },
      p: {
        atomes: [{ id: 'Ph', t: 'Ph', x: -1.25, y: 0 }, { id: 'C', t: 'CH2', el: 'C', h: 2, x: 0, y: 0 }, { id: 'P', t: 'P', x: 1.3, y: 0, qa: 45 },
          { id: 'Ph1', t: 'Ph', x: 1.3, y: 1 }, { id: 'Ph2', t: 'Ph', x: 2.45, y: 0 }, { id: 'Ph3', t: 'Ph', x: 1.3, y: -1 },
          { id: 'I', t: 'I', x: 4.4, y: 0, d: [0, 90, 180, 270], qa: 45 }],
        liaisons: [['Ph', 'C', 1], ['C', 'P', 1], ['P', 'Ph1', 1], ['P', 'Ph2', 1], ['P', 'Ph3', 1]],
        plus: [[3.4, 0]],
      },
      fleches: [{ de: 'dl:P', vers: 'C' }, { de: 'li:C|I', vers: 'I' }],
    },

    /* ---------- ex. 26 : synthèse du diméthyléther ---------- */
    {
      id: 'ex26b', nom: 'Ex. 26 · étape 2', titre: 'CH<sub>3</sub>OH + CH<sub>3</sub>OH<sub>2</sub><sup>+</sup>', titreTexte: 'Méthanol et ion méthyloxonium',
      r: {
        atomes: [{ id: 'Me2', t: 'H3C', x: 0, y: 0 }, { id: 'O2', t: 'O', x: 1.15, y: 0, d: [90, 270] }, { id: 'H2', t: 'H', x: 2.15, y: 0 },
          { id: 'C1', t: 'H3C', el: 'C', h: 3, x: 3.9, y: 0 }, { id: 'O1', t: 'O', x: 5.05, y: 0, d: [270], qa: 45 }, { id: 'Ha', t: 'H', x: 5.05, y: 1 }, { id: 'Hb', t: 'H', x: 6.05, y: 0 }],
        liaisons: [['Me2', 'O2', 1], ['O2', 'H2', 1], ['C1', 'O1', 1], ['O1', 'Ha', 1], ['O1', 'Hb', 1]],
        plus: [[3.0, 0]],
      },
      p: {
        atomes: [{ id: 'Me2', t: 'H3C', x: 0, y: 0 }, { id: 'O2', t: 'O', x: 1.15, y: 0, d: [270], qa: 45 }, { id: 'H2', t: 'H', x: 1.15, y: 1 },
          { id: 'C1', t: 'CH3', el: 'C', h: 3, x: 2.4, y: 0 },
          { id: 'Ha', t: 'H', x: 4.3, y: 0 }, { id: 'O1', t: 'O', x: 5.3, y: 0, d: [90, 270] }, { id: 'Hb', t: 'H', x: 6.3, y: 0 }],
        liaisons: [['Me2', 'O2', 1], ['O2', 'H2', 1], ['O2', 'C1', 1], ['O1', 'Ha', 1], ['O1', 'Hb', 1]],
        plus: [[3.4, 0]],
      },
      fleches: [{ de: 'dl:O2', vers: 'C1' }, { de: 'li:C1|O1', vers: 'O1' }],
    },
    {
      id: 'ex26c', nom: 'Ex. 26 · étape 3', titre: 'Déprotonation : CH<sub>3</sub>–O<sup>+</sup>(H)–CH<sub>3</sub>', titreTexte: 'Ion diméthyloxonium',
      r: {
        atomes: [{ id: 'Me2', t: 'H3C', x: 0, y: 0 }, { id: 'O', t: 'O', x: 1.15, y: 0, d: [270], qa: 45 }, { id: 'H', t: 'H', x: 1.15, y: 1 }, { id: 'Me1', t: 'CH3', x: 2.4, y: 0 }],
        liaisons: [['Me2', 'O', 1], ['O', 'H', 1], ['O', 'Me1', 1]],
      },
      p: {
        atomes: [{ id: 'Me2', t: 'H3C', x: 0, y: 0 }, { id: 'O', t: 'O', x: 1.15, y: 0, d: [90, 270] }, { id: 'Me1', t: 'CH3', x: 2.4, y: 0 },
          { id: 'H', t: 'H', x: 4.3, y: 0, qa: 50 }],
        liaisons: [['Me2', 'O', 1], ['O', 'Me1', 1]],
        plus: [[3.4, 0]],
      },
      fleches: [{ de: 'li:H|O', vers: 'O' }],
    },

    /* ---------- ex. 27 : estérification (arôme de banane) ---------- */
    {
      id: 'ex27a', nom: 'Ex. 27 · étape 1', titre: 'Protonation de l\'acide éthanoïque', titreTexte: 'Acide éthanoïque et ion hydrogène',
      r: {
        atomes: [{ id: 'Me', t: 'H3C', x: 0, y: 0 }, { id: 'C', t: 'C', x: 1.15, y: 0 }, { id: 'O1', t: 'O', x: 1.7, y: .85, d: [0, 120] },
          { id: 'O2', t: 'O', x: 1.7, y: -.85, d: [240, 300] }, { id: 'Ha', t: 'H', x: 2.75, y: -.85 }, { id: 'Hp', t: 'H', x: 3.8, y: .85, qa: 50 }],
        liaisons: [['Me', 'C', 1], ['C', 'O1', 2], ['C', 'O2', 1], ['O2', 'Ha', 1]],
        plus: [[3.4, -.2]],
      },
      p: {
        atomes: [{ id: 'Me', t: 'H3C', x: 0, y: 0 }, { id: 'C', t: 'C', x: 1.15, y: 0 }, { id: 'O1', t: 'O', x: 1.7, y: .85, d: [120], qa: 60 },
          { id: 'O2', t: 'O', x: 1.7, y: -.85, d: [240, 300] }, { id: 'Ha', t: 'H', x: 2.75, y: -.85 }, { id: 'Hp', t: 'H', x: 2.75, y: .85 }],
        liaisons: [['Me', 'C', 1], ['C', 'O1', 2], ['C', 'O2', 1], ['O2', 'Ha', 1], ['O1', 'Hp', 1]],
      },
      fleches: [{ de: 'dl:O1', vers: 'Hp' }],
    },
    {
      id: 'ex27b', nom: 'Ex. 27 · étape 2', titre: 'Attaque de l\'alcool sur le carbocation', titreTexte: 'Carbocation B et 3-méthylbutan-1-ol',
      r: {
        atomes: [{ id: 'Me', t: 'H3C', x: 0, y: 0 }, { id: 'C', t: 'C', x: 1.15, y: 0, qa: 0 }, { id: 'O1', t: 'O', x: 1.7, y: .85, d: [90, 150] }, { id: 'Hs', t: 'H', x: 2.75, y: .85 },
          { id: 'O2', t: 'O', x: 1.7, y: -.85, d: [210, 270] }, { id: 'Ha', t: 'H', x: 2.75, y: -.85 },
          { id: 'Oa', t: 'O', x: 4.2, y: 0, d: [180, 270] }, { id: 'Hr', t: 'H', x: 4.2, y: 1 }, { id: 'R', t: 'C5H11', x: 5.6, y: 0 }],
        liaisons: [['Me', 'C', 1], ['C', 'O1', 1], ['O1', 'Hs', 1], ['C', 'O2', 1], ['O2', 'Ha', 1], ['Oa', 'Hr', 1], ['Oa', 'R', 1]],
        plus: [[3.35, 0]],
      },
      p: {
        atomes: [{ id: 'Me', t: 'H3C', x: -1.15, y: 0 }, { id: 'C', t: 'C', x: 0, y: 0 }, { id: 'O1', t: 'O', x: 0, y: 1, d: [90, 180] }, { id: 'Hs', t: 'H', x: 1, y: 1 },
          { id: 'O2', t: 'O', x: 1.15, y: 0, d: [90, 270] }, { id: 'Ha', t: 'H', x: 2.15, y: 0 },
          { id: 'Oa', t: 'O', x: 0, y: -1, d: [270], qa: 225 }, { id: 'Hr', t: 'H', x: -1, y: -1 }, { id: 'R', t: 'C5H11', x: 1.4, y: -1 }],
        liaisons: [['Me', 'C', 1], ['C', 'O1', 1], ['O1', 'Hs', 1], ['C', 'O2', 1], ['O2', 'Ha', 1], ['C', 'Oa', 1], ['Oa', 'Hr', 1], ['Oa', 'R', 1]],
      },
      fleches: [{ de: 'dl:Oa', vers: 'C' }],
    },
    {
      id: 'ex27c', nom: 'Ex. 27 · étape 3', titre: 'Déprotonation de l\'ester protoné', titreTexte: 'Ester protoné D',
      r: {
        atomes: [{ id: 'Me', t: 'H3C', x: 0, y: 0 }, { id: 'C', t: 'C', x: 1.15, y: 0 }, { id: 'O1', t: 'O', x: 1.7, y: .85, d: [120], qa: 60 }, { id: 'Hs', t: 'H', x: 2.75, y: .85 },
          { id: 'O2', t: 'O', x: 1.7, y: -.85, d: [240, 300] }, { id: 'R', t: 'C5H11', x: 3.1, y: -.85 }],
        liaisons: [['Me', 'C', 1], ['C', 'O1', 2], ['O1', 'Hs', 1], ['C', 'O2', 1], ['O2', 'R', 1]],
      },
      p: {
        atomes: [{ id: 'Me', t: 'H3C', x: 0, y: 0 }, { id: 'C', t: 'C', x: 1.15, y: 0 }, { id: 'O1', t: 'O', x: 1.7, y: .85, d: [0, 120] },
          { id: 'O2', t: 'O', x: 1.7, y: -.85, d: [240, 300] }, { id: 'R', t: 'C5H11', x: 3.1, y: -.85 }, { id: 'Hs', t: 'H', x: 4.9, y: .1, qa: 50 }],
        liaisons: [['Me', 'C', 1], ['C', 'O1', 2], ['C', 'O2', 1], ['O2', 'R', 1]],
        plus: [[4.15, .1]],
      },
      fleches: [{ de: 'li:Hs|O1', vers: 'O1' }],
    },
  ];
  const CCH = window.CCH = window.CCH || {};
  CCH.ACTES = ACTES;
  CCH.acte = id => ACTES.find(a => a.id === id);

  /* Dessin d'un acte (sans commandes) placé dans du HTML : CCH.dessinActe(id, o)
     o = { fleches: true (flèches du mécanisme, nouvelle liaison colorée), sites: true (« d » et « a »),
           deltas: 'donnes' | 'caches' (défaut), fragments: true (fragments entourés), umax } */
  CCH.dessinActe = (id, o) => CCH.outil(div => {
    o = o || {};
    const acte = CCH.acte(id);
    div.classList.add('cch-acte');
    const out = window.MECA.outil(div, { acte, hauteur: 'auto', umax: o.umax || 56, options: { deltas: o.deltas || 'caches', fragments: !!o.fragments } });
    out.charger(acte);
    if (o.fleches) {
      out.fleches = acte.fleches.map((e, i) => ({ de: e.de, vers: e.vers, c: i }));
      out.resultat = window.MECA.evaluer(out.A, out.fleches);
      out.opt.montrerNouvelles = true;
    }
    if (o.sites) out.sites = window.MECA.sitesJustes(out.A);
    out.rendre();
  });
})();
