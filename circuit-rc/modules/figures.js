/* ============================================================
   Figures de l'application « Circuit RC » (cours, séries, fiches, exercices).

   SCHÉMAS (dessinés par l'outil commun MONTAGE.schema, assets/montage.js)
   CRC.circuit(nom, o) → description du circuit pour MONTAGE.schema
     nom : 'charge'     source E, résistance R en haut, condensateur à droite, interrupteur K en bas
           'decharge'   condensateur chargé, résistance R, interrupteur K (pas de générateur)
           'inverseur'  source E, interrupteur trois voies (1 : charge, 2 : décharge), R, C ; points A et B
           'creneau'    générateur de tension en créneaux e(t), R, C
     o : { E, i, uR, uC, uG (flèches à dessiner : true), charges (+q et −q sur les armatures),
           ferme (interrupteur K fermé), position (1 ou 2), R, C, E (textes : 'R', '1,0 kΩ'…),
           voie (CH1 de l'oscilloscope aux bornes de C), points (A et B),
           iC (charge : i fléchée sur le fil juste avant le condensateur), maille (boucle orientée dessinée dans
           la maille, sens horaire : true ou son nom), Couvert (condensateur remplacé par un interrupteur ouvert) }
           'echelle'    deux mailles : source E à gauche, R1 en haut, R2 au milieu et R3 à droite en parallèle
                        o : { E, i (i, i1, i2), u (u_R1, u_R2, u_R3), mailles, C3 (condensateur à la place de R3),
                              ouvert (C3 remplacé par un interrupteur ouvert), R1, R2, R3 (textes) }
           'deux_mailles'  circuit du cours : source E en haut, R1 et R2 en série au milieu, R3 en bas
                        o : { E, i, u, mailles }
           'mesure'     source G (+ en haut), R1 en haut, R2 à droite, un appareil de mesure
                        o : { app ('A' ou 'V'), place ('serie' : dans le fil du bas, 'R1' ou 'R2' : en dérivation) }
           'oscillo'    circuit de charge (K fermé) et oscilloscope : CH1 à la borne + de la source (E),
                        CH2 à l'armature du haut du condensateur (u_C), masse au fil du bas
   CRC.dipole(type, conv, o) → un dipôle seul ('resistance', 'source', 'condensateur'), fléché en convention
     'recepteur' (u et i de sens opposés) ou 'generateur' (même sens) ; o : { u, i (noms), gauche (i vers la gauche), nom }
   CRC.schema(circuit, o) → emplacement HTML ; le schéma y est dessiné dès qu'il est dans la page
     o : { etats (MONTAGE), cls (classe en plus), aria }
   CRC.position(circuit) → { dipoles par id } (utile au simulateur)

   GRAPHIQUES (SVG à la largeur disponible : CRC.fig(W => CRC.graphe(W, def)))
   CRC.graphe(W, def) → code SVG d'un graphique quadrillé
     def = { x: [min, max, pas, nom], y: [min, max, pas, nom], sous: [nx, ny] (petits carreaux par graduation),
             courbes: [{ f(x), coul, ep, tirets, de, a, pts: [[x, y]], marque: '+'|'o' }],
             traits: [{ x1, y1, x2, y2, coul, tirets, ep }], textes: [{ x, y, t, coul, a, dx, dy }],
             largeur (largeur maximale, px), ratio (hauteur / largeur), aria, fmtX(v), fmtY(v) }
   CRC.courbeCharge(o), CRC.courbeDecharge(o)  graphiques du cours (allure, tangente, 63 % ou 37 %, τ, 5τ)
   ============================================================ */
(function () {
  'use strict';
  const CRC = window.CRC;
  const { fmt, COUL, POLICE, ENCRE, ENCRE2, ENCRE3, f1 } = CRC;
  const NB = ' ';

  /* ============================================================
     SCHÉMAS
     ============================================================ */
  function circuit(nom, o) {
    o = o || {};
    const c = { dipoles: [], fils: [], noeuds: [], intensites: [], tensions: [], textes: [] };
    const tR = o.R || 'R', tC = o.C || 'C';
    if (nom === 'charge' || nom === 'decharge' || nom === 'creneau') {
      // cadre : coins (40, 30), (220, 30), (220, 130), (40, 130)
      c.vb = [285, 160];
      c.dipoles.push({ id: 'R', type: 'resistance', x: 130, y: 30, valeur: tR });
      // Couvert : le condensateur en régime permanent, remplacé par un interrupteur ouvert
      c.dipoles.push({ id: 'C', type: o.Couvert ? 'interrupteur' : 'condensateur', x: 220, y: 80, rot: 90 });
      c.textes.push({ x: 198, y: 80, t: tC, a: 'end' });
      if (nom === 'decharge') {
        c.dipoles.push({ id: 'K', type: 'interrupteur', x: 130, y: 130 });
        c.etats = { K: { ouvert: !o.ferme } };
        c.fils.push({ id: 'f1', pts: [[109, 30], [40, 30], [40, 130], [116, 130]] });
        c.textes.push({ x: 130, y: 146, t: 'K' });
      } else {
        c.dipoles.push({ id: 'G', type: 'source', x: 40, y: 80, rot: 90 });
        c.fils.push({ id: 'f1', pts: [[40, 68], [40, 30], [109, 30]] });
        if (nom === 'charge') {
          c.dipoles.push({ id: 'K', type: 'interrupteur', x: 130, y: 130 });
          c.etats = { K: { ouvert: !o.ferme } };
          c.fils.push({ id: 'f4', pts: [[116, 130], [40, 130], [40, 92]] });
          c.textes.push({ x: 130, y: 146, t: 'K' });
        } else c.fils.push({ id: 'f4', pts: [[220, 130], [40, 130], [40, 92]] });
      }
      c.fils.push({ id: 'f2', pts: [[151, 30], [220, 30], [220, 66]] });
      c.fils.push({ id: 'f3', pts: nom === 'creneau' ? [[220, 94], [220, 130]] : [[220, 94], [220, 130], [144, 130]] });
      const gauche = nom !== 'decharge';
      if (o.E && gauche) c.tensions.push({ nom: nom === 'creneau' ? 'e(t)' : (o.E === true ? 'E' : o.E), x1: 18, y1: 98, x2: 18, y2: 62, cote: 'gauche', coul: COUL.E });
      // orientation du cours, la même en charge et en décharge : i arrive sur l'armature +q (i = dq/dt),
      // u_R et u_C fléchées en convention récepteur (en décharge, i est négative)
      if (o.i) c.intensites.push({ nom: 'i', x: 78, y: 30, dir: 'droite', cote: 'haut', coul: COUL.i });
      if (o.uR) c.tensions.push({ nom: 'u_R', x1: 151, y1: 14, x2: 109, y2: 14, cote: 'haut', coul: COUL.uR });
      if (o.uC) c.tensions.push({ nom: 'u_C', x1: 262, y1: 96, x2: 262, y2: 64, cote: 'droite', coul: COUL.uC });
      if (o.iC) c.intensites.push({ nom: 'i', x: 220, y: 50, dir: 'bas', cote: 'gauche', coul: COUL.i });
      if (o.charges) { c.textes.push({ x: 235, y: 70, t: '+q', a: 'start', coul: COUL.plus }); c.textes.push({ x: 235, y: 91, t: '−q', a: 'start', coul: COUL.moins }); }
      // maille orientée dans le sens horaire (le nom du condensateur, à droite, reste hors de la boucle)
      if (o.maille) c.boucles = [{ x1: 62, y1: 52, x2: Math.min(176, 190 - 7 * String(tC).length), y2: 108, sens: 'horaire', nom: o.maille === true ? '' : o.maille, coul: COUL.maille }];
      if (o.Couvert) c.etats = Object.assign(c.etats || {}, { C: { ouvert: true } });
      return c;
    }
    if (nom === 'echelle') {
      // cadre : source à gauche (x = 40), R1 en haut, nœuds en x = 200, R3 (ou C) à droite en x = 300
      c.vb = [o.C3 ? 372 : 362, 178];
      const D = o.C3 ? (o.ouvert ? 'interrupteur' : 'condensateur') : 'resistance', L3 = o.C3 ? 14 : 21;
      c.dipoles.push({ id: 'G', type: 'source', x: 40, y: 90, rot: 90 });
      c.dipoles.push({ id: 'R1', type: 'resistance', x: 110, y: 30, valeur: o.R1 || 'R₁' });
      c.dipoles.push({ id: 'R2', type: 'resistance', x: 200, y: 90, rot: 90, valeur: o.R2 || 'R₂' });
      c.dipoles.push({ id: 'D3', type: D, x: 300, y: 90, rot: 90, valeur: o.R3 || 'R₃' });
      if (o.C3) c.textes.push({ x: 314, y: 90, t: o.ouvert ? 'K' : 'C', a: 'start' });
      c.etats = { D3: { ouvert: true } };
      c.fils.push({ id: 'f1', pts: [[40, 78], [40, 30], [89, 30]] });
      c.fils.push({ id: 'f2', pts: [[131, 30], [300, 30], [300, 90 - L3]] });
      c.fils.push({ id: 'f3', pts: [[200, 30], [200, 69]] });
      c.fils.push({ id: 'f4', pts: [[200, 111], [200, 150]] });
      c.fils.push({ id: 'f5', pts: [[300, 90 + L3], [300, 150], [40, 150], [40, 102]] });
      c.noeuds.push({ id: 'n1', x: 200, y: 30 }, { id: 'n2', x: 200, y: 150 });
      if (o.E) c.tensions.push({ nom: 'E', x1: 18, y1: 108, x2: 18, y2: 72, cote: 'gauche', coul: COUL.E });
      if (o.i) {
        c.intensites.push({ nom: 'i', x: 62, y: 30, dir: 'droite', cote: 'haut', coul: COUL.i });
        c.intensites.push({ nom: 'i_1', x: 200, y: 50, dir: 'bas', cote: 'droite', coul: COUL.i });
        c.intensites.push({ nom: 'i_2', x: 255, y: 30, dir: 'droite', cote: 'haut', coul: COUL.i });
      }
      if (o.u) {
        c.tensions.push({ nom: 'u_R1', x1: 131, y1: 14, x2: 89, y2: 14, cote: 'haut', coul: COUL.uR });
        c.tensions.push({ nom: 'u_R2', x1: 178, y1: 108, x2: 178, y2: 72, cote: 'gauche', coul: COUL.uR });
        c.tensions.push({ nom: o.C3 ? 'u_C' : 'u_R3', x1: o.C3 ? 336 : 324, y1: 106, x2: o.C3 ? 336 : 324, y2: 74, cote: 'droite', coul: o.C3 ? COUL.uC : COUL.uR });
      }
      if (o.mailles) c.boucles = [{ x1: 60, y1: 54, x2: 136, y2: 126, sens: 'horaire', nom: 'maille 1', coul: COUL.maille },
        { x1: 226, y1: 54, x2: 280, y2: 126, sens: 'horaire', nom: 'maille 2', coul: COUL.maille2 }];
      return c;
    }
    if (nom === 'deux_mailles') {
      // circuit du cours : branche du haut (source), du milieu (R1 et R2), du bas (R3) ; nœuds en x = 40 et x = 270
      c.vb = [310, 250];
      c.dipoles.push({ id: 'G', type: 'source', x: 155, y: 36 });
      c.dipoles.push({ id: 'R1', type: 'resistance', x: 110, y: 126, valeur: 'R₁' });
      c.dipoles.push({ id: 'R2', type: 'resistance', x: 200, y: 126, valeur: 'R₂' });
      c.dipoles.push({ id: 'R3', type: 'resistance', x: 155, y: 216, valeur: 'R₃' });
      c.fils.push({ id: 'f1', pts: [[143, 36], [40, 36], [40, 216], [134, 216]] });
      c.fils.push({ id: 'f2', pts: [[167, 36], [270, 36], [270, 216], [176, 216]] });
      c.fils.push({ id: 'f3', pts: [[40, 126], [89, 126]] });
      c.fils.push({ id: 'f4', pts: [[131, 126], [179, 126]] });
      c.fils.push({ id: 'f5', pts: [[221, 126], [270, 126]] });
      c.noeuds.push({ id: 'n1', x: 40, y: 126 }, { id: 'n2', x: 270, y: 126 });
      if (o.E) c.tensions.push({ nom: 'E', x1: 137, y1: 18, x2: 173, y2: 18, cote: 'haut', coul: COUL.E });
      if (o.i) {
        c.intensites.push({ nom: 'i', x: 222, y: 36, dir: 'droite', cote: 'haut', coul: COUL.i });
        c.intensites.push({ nom: 'i_1', x: 248, y: 126, dir: 'gauche', cote: 'haut', coul: COUL.i });
        c.intensites.push({ nom: 'i_2', x: 270, y: 172, dir: 'bas', cote: 'droite', coul: COUL.i });
      }
      if (o.u) {
        c.tensions.push({ nom: 'u_R1', x1: 89, y1: 110, x2: 131, y2: 110, cote: 'haut', coul: COUL.uR });
        c.tensions.push({ nom: 'u_R2', x1: 179, y1: 110, x2: 221, y2: 110, cote: 'haut', coul: COUL.uR });
        c.tensions.push({ nom: 'u_R3', x1: 134, y1: 232, x2: 176, y2: 232, cote: 'bas', coul: COUL.uR });
      }
      if (o.mailles) c.boucles = [{ x1: 62, y1: 54, x2: 232, y2: 92, sens: 'horaire', nom: 'maille 1', coul: COUL.maille },
        { x1: 62, y1: 146, x2: 248, y2: 196, sens: 'horaire', nom: 'maille 2', coul: COUL.maille2 }];
      return c;
    }
    if (nom === 'mesure') {
      // source G (+ en haut) à gauche, R1 en haut, R2 à droite ; un ampèremètre ou un voltmètre
      const app = o.app === 'V' ? 'voltmetre' : 'amperemetre', pl = o.place || 'serie';
      c.vb = [275, 165];
      c.dipoles.push({ id: 'G', type: 'generateur', x: 30, y: 85, rot: 90 });
      c.dipoles.push({ id: 'R1', type: 'resistance', x: 120, y: 30, valeur: 'R₁' });
      c.dipoles.push({ id: 'R2', type: 'resistance', x: 210, y: 85, rot: 90, valeur: 'R₂' });
      c.fils.push({ id: 'f1', pts: [[30, 73], [30, 30], [99, 30]] });
      c.fils.push({ id: 'f2', pts: [[141, 30], [210, 30], [210, 64]] });
      if (pl === 'serie') {
        c.dipoles.push({ id: 'M', type: app, x: 120, y: 140 });
        c.fils.push({ id: 'f3', pts: [[210, 106], [210, 140], [131, 140]] });
        c.fils.push({ id: 'f4', pts: [[109, 140], [30, 140], [30, 97]] });
      } else {
        c.fils.push({ id: 'f3', pts: [[210, 106], [210, 140], [30, 140], [30, 97]] });
        if (pl === 'R1') {
          c.dipoles.push({ id: 'M', type: app, x: 120, y: 72 });
          c.fils.push({ id: 'f5', pts: [[75, 30], [75, 72], [109, 72]] });
          c.fils.push({ id: 'f6', pts: [[131, 72], [165, 72], [165, 30]] });
          c.noeuds.push({ id: 'n1', x: 75, y: 30 }, { id: 'n2', x: 165, y: 30 });
        } else {
          c.dipoles.push({ id: 'M', type: app, x: 252, y: 85, rot: 90 });
          c.fils.push({ id: 'f5', pts: [[210, 46], [252, 46], [252, 74]] });
          c.fils.push({ id: 'f6', pts: [[252, 96], [252, 124], [210, 124]] });
          c.noeuds.push({ id: 'n1', x: 210, y: 46 }, { id: 'n2', x: 210, y: 124 });
        }
      }
      return c;
    }
    if (nom === 'oscillo') {
      // même cadre que le circuit de charge, sans interrupteur ; les voies partent des fils verticaux
      c.vb = [285, 165];
      c.dipoles.push({ id: 'G', type: 'source', x: 40, y: 80, rot: 90 });
      c.dipoles.push({ id: 'R', type: 'resistance', x: 130, y: 30, valeur: tR });
      c.dipoles.push({ id: 'C', type: 'condensateur', x: 220, y: 80, rot: 90 });
      c.textes.push({ x: 198, y: 80, t: tC, a: 'end' });
      c.fils.push({ id: 'f1', pts: [[40, 68], [40, 30], [109, 30]] });
      c.fils.push({ id: 'f2', pts: [[151, 30], [220, 30], [220, 66]] });
      c.fils.push({ id: 'f3', pts: [[220, 94], [220, 130], [40, 130], [40, 92]] });
      c.masse = { x: 130, y: 130 };
      c.dipoles.push({ id: 'Y1', type: 'voie', voie: 1, dir: 'gauche', x: 40, y: 44, masse: [130, 130] });
      c.dipoles.push({ id: 'Y2', type: 'voie', voie: 2, dir: 'droite', x: 220, y: 44, masse: [130, 130] });
      c.noeuds.push({ id: 'n1', x: 40, y: 44 }, { id: 'n2', x: 220, y: 44 }, { id: 'nm', x: 130, y: 130 });
      c.tensions.push({ nom: 'E', x1: 18, y1: 100, x2: 18, y2: 64, cote: 'gauche', coul: COUL.E });
      c.tensions.push({ nom: 'u_C', x1: 262, y1: 96, x2: 262, y2: 64, cote: 'droite', coul: COUL.uC });
      return c;
    }
    if (nom === 'inverseur') {
      c.vb = [305, 185];
      c.dipoles.push({ id: 'G', type: 'source', x: 34, y: 100, rot: 90 });
      c.dipoles.push({ id: 'K', type: 'inverseur', x: 92, y: 40 });
      c.dipoles.push({ id: 'R', type: 'resistance', x: 158, y: 40, valeur: tR });
      c.dipoles.push({ id: 'C', type: 'condensateur', x: 236, y: 100, rot: 90 });
      c.etats = { K: { position: o.position === 1 ? 1 : 2 } };
      c.fils.push({ id: 'f1', pts: [[34, 88], [34, 30], [80, 30]] });
      c.fils.push({ id: 'f2', pts: [[80, 50], [80, 155]] });
      c.fils.push({ id: 'f3', pts: [[108, 40], [137, 40]] });
      c.fils.push({ id: 'f4', pts: [[179, 40], [236, 40], [236, 86]] });
      c.fils.push({ id: 'f5', pts: [[236, 114], [236, 155], [34, 155], [34, 112]] });
      c.noeuds.push({ id: 'n1', x: 80, y: 155 });
      c.textes.push({ x: 214, y: 100, t: tC, a: 'end' });
      if (o.points !== false) { c.textes.push({ x: 247, y: 33, t: 'A', a: 'start' }); c.textes.push({ x: 247, y: 162, t: 'B', a: 'start' }); }
      if (o.E) c.tensions.push({ nom: o.E === true ? 'E' : o.E, x1: 12, y1: 118, x2: 12, y2: 82, cote: 'gauche', coul: COUL.E });
      if (o.i) c.intensites.push({ nom: 'i', x: 122, y: 40, dir: 'droite', cote: 'haut', coul: COUL.i });
      if (o.uR) c.tensions.push({ nom: 'u_R', x1: 179, y1: 24, x2: 137, y2: 24, cote: 'haut', coul: COUL.uR });
      if (o.uC) c.tensions.push({ nom: 'u_C', x1: 280, y1: 116, x2: 280, y2: 84, cote: 'droite', coul: COUL.uC });
      if (o.charges) { c.textes.push({ x: 251, y: 90, t: '+q', a: 'start', coul: COUL.plus }); c.textes.push({ x: 251, y: 111, t: '−q', a: 'start', coul: COUL.moins }); }
      if (o.voie) {
        c.dipoles.push({ id: 'Y1', type: 'voie', voie: 1, x: 236, y: 62, dir: 'droite', masse: [236, 155] });
        c.masse = { x: 236, y: 155 };
      }
      return c;
    }
    throw new Error('circuit inconnu : ' + nom);
  }

  // un dipôle seul, fléché dans une convention (cours du module 1, série)
  function dipole(type, conv, o) {
    o = o || {};
    const L = { resistance: 21, condensateur: 14, source: 12 }[type] || 14, x = 100;
    const c = { vb: [200, 84], dipoles: [{ id: 'D', type, x, y: 40, valeur: o.nom || 'R' }], fils: [], noeuds: [], intensites: [], tensions: [], textes: [] };
    c.fils.push({ id: 'f1', pts: [[22, 40], [x - L, 40]] });
    c.fils.push({ id: 'f2', pts: [[x + L, 40], [178, 40]] });
    if (type !== 'resistance' && o.nom) c.textes.push({ x, y: 22, t: o.nom, a: 'middle' });
    const versD = !o.gauche;
    c.intensites.push({ nom: o.i || 'i', x: versD ? 46 : 154, y: 40, dir: versD ? 'droite' : 'gauche', cote: 'haut', coul: COUL.i });
    // convention récepteur : flèche de u opposée à i ; générateur : même sens
    const memeSens = conv === 'generateur';
    const d = versD === memeSens;            // flèche de u vers la droite ?
    c.tensions.push({ nom: o.u || 'u', x1: d ? x - L : x + L, y1: 62, x2: d ? x + L : x - L, y2: 62, cote: 'bas', coul: o.coulU || COUL.uC });
    return c;
  }

  // emplacement HTML d'un schéma : dessiné par MONTAGE.schema dès qu'il est dans la page
  function schema(c, o) {
    o = o || {};
    return CRC.outil(div => {
      div.classList.add('crc-schema');
      if (o.cls) div.classList.add(o.cls);
      MONTAGE.schema(div, c, { etats: o.etats || c.etats || {} });
      const svg = div.querySelector('svg');
      if (svg && o.aria) svg.setAttribute('aria-label', o.aria);
    });
  }

  /* ============================================================
     GRAPHIQUES QUADRILLÉS
     ============================================================ */
  const t = (x, y, s, o) => { o = o || {}; return `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.t || 12}" font-weight="${o.g || 600}" fill="${o.c || ENCRE2}" text-anchor="${o.a || 'start'}" font-family="${POLICE}">${s}</text>`; };
  // nom d'axe avec indice : 'u_C (V)' → u<tspan>C</tspan> (V)
  const nomAxe = s => String(s).replace(/_(\w+)/, '<tspan font-size="9" dy="3">$1</tspan><tspan dy="-3"></tspan>');
  function graphe(W, d) {
    const L = Math.min(W, d.largeur || 520), H = Math.round(L * (d.ratio || .6));
    const [x0, x1, xp, xn] = d.x, [y0, y1, yp, yn] = d.y, [sx, sy] = d.sous || [1, 1];
    const mg = 46, md = 18, mh = 22, mb = 34;
    const X = v => mg + (v - x0) / (x1 - x0) * (L - mg - md), Y = v => H - mb - (v - y0) / (y1 - y0) * (H - mb - mh);
    const fx = d.fmtX || (v => fmt(+v.toFixed(6))), fy = d.fmtY || (v => fmt(+v.toFixed(6)));
    let g = '';
    // quadrillage : petits carreaux, puis graduations
    const nxs = Math.round((x1 - x0) / xp * sx), nys = Math.round((y1 - y0) / yp * sy);
    for (let k = 0; k <= nxs; k++) { const x = X(x0 + k * xp / sx); g += `<line x1="${f1(x)}" y1="${f1(Y(y0))}" x2="${f1(x)}" y2="${f1(Y(y1))}" stroke="${COUL.grille}" stroke-width="${k % sx ? .6 : 1.1}"/>`; }
    for (let k = 0; k <= nys; k++) { const y = Y(y0 + k * yp / sy); g += `<line x1="${f1(X(x0))}" y1="${f1(y)}" x2="${f1(X(x1))}" y2="${f1(y)}" stroke="${COUL.grille}" stroke-width="${k % sy ? .6 : 1.1}"/>`; }
    // axes
    g += CRC.fl(X(x0), Y(Math.max(y0, 0)), X(x1) + 12, Y(Math.max(y0, 0)), ENCRE, { ep: 1.4, lt: 8 });
    g += CRC.fl(X(Math.max(x0, 0)), Y(y0), X(Math.max(x0, 0)), Y(y1) - 12, ENCRE, { ep: 1.4, lt: 8 });
    for (let v = x0; v <= x1 + 1e-9; v += xp) if (Math.abs(v) > 1e-12 || y0 < 0) g += t(X(v), Y(Math.max(y0, 0)) + 15, fx(v), { a: 'middle', t: 11 });
    for (let v = y0; v <= y1 + 1e-9; v += yp) if (Math.abs(v) > 1e-12) g += t(X(Math.max(x0, 0)) - 5, Y(v) + 4, fy(v), { a: 'end', t: 11 });
    g += t(X(Math.max(x0, 0)) - 5, Y(Math.max(y0, 0)) + 15, '0', { a: 'end', t: 11 });
    g += t(X(x1) + 4, Y(Math.max(y0, 0)) - 7, nomAxe(xn), { a: 'end', t: 12, c: ENCRE, g: 700 });
    g += t(X(Math.max(x0, 0)) + 7, Y(y1) - 6, nomAxe(yn), { t: 12, c: ENCRE, g: 700 });
    // traits (tangentes, asymptotes, repères)
    (d.traits || []).forEach(s => {
      g += `<line x1="${f1(X(s.x1))}" y1="${f1(Y(s.y1))}" x2="${f1(X(s.x2))}" y2="${f1(Y(s.y2))}" stroke="${s.coul || ENCRE}" stroke-width="${s.ep || 1.4}"${s.tirets ? ' stroke-dasharray="5 4"' : ''}/>`;
    });
    // courbes : fonction échantillonnée, ou points de mesure
    (d.courbes || []).forEach(k => {
      if (k.pts) {
        k.pts.forEach(([a, b]) => {
          const x = X(a), y = Y(b);
          g += k.marque === 'o' ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="3.4" fill="none" stroke="${k.coul || ENCRE}" stroke-width="1.4"/>`
            : `<path d="M${f1(x - 4)} ${f1(y)} H${f1(x + 4)} M${f1(x)} ${f1(y - 4)} V${f1(y + 4)}" stroke="${k.coul || ENCRE}" stroke-width="1.6"/>`;
        });
        return;
      }
      const a = k.de == null ? x0 : k.de, b = k.a == null ? x1 : k.a, n = 240;
      let p = '';
      for (let j = 0; j <= n; j++) {
        const x = a + (b - a) * j / n, y = Math.max(y0, Math.min(y1, k.f(x)));
        p += (j ? ' L' : 'M') + f1(X(x)) + ' ' + f1(Y(y));
      }
      g += `<path d="${p}" fill="none" stroke="${k.coul || COUL.uC}" stroke-width="${k.ep || 2.2}" stroke-linejoin="round"${k.tirets ? ` stroke-dasharray="${k.tirets === true ? '6 4' : k.tirets}"` : ''}/>`;
    });
    (d.textes || []).forEach(s => { g += t(X(s.x) + (s.dx || 0), Y(s.y) + (s.dy || 0), s.t, { a: s.a, c: s.coul || ENCRE, g: 700, t: s.taille || 12 }); });
    return `<div class="crc-fig-cadre"><svg viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" class="crc-figure crc-graphe-svg" role="img" aria-label="${d.aria || 'Graphique'}">${g}</svg></div>`;
  }

  /* Courbes du cours. o : { E (valeur écrite, 'E'), tangente, pourcent (63 ou 37), cinq (repère 5τ), regimes } :
     l'allure, en unités réduites (τ = 1, E = 1) ; les graduations sont écrites en lettres (τ, E) */
  function courbeCours(charge, o) {
    o = o || {};
    return CRC.fig(W => {
      const f = charge ? x => 1 - Math.exp(-x) : x => Math.exp(-x);
      const d = { x: [0, 6, 1, 't (s)'], y: [0, 1.2, .2, 'u_C (V)'], sous: [1, 1], ratio: .55, largeur: 440,
        fmtX: () => '', fmtY: () => '', courbes: [{ f, coul: COUL.uC }], traits: [], textes: [], aria: charge ? 'Charge du condensateur : u_C croît de 0 à E' : 'Décharge du condensateur : u_C décroît de E à 0' };
      d.textes.push({ x: 0, y: 1, t: 'E', a: 'end', dx: -6, dy: 4, coul: COUL.E });
      if (charge) d.traits.push({ x1: 0, y1: 1, x2: 6, y2: 1, coul: COUL.E, tirets: true, ep: 1.2 });
      if (o.tangente) {
        d.traits.push(charge ? { x1: 0, y1: 0, x2: 1.15, y2: 1.15 } : { x1: 0, y1: 1, x2: 1, y2: 0 });
        d.traits.push({ x1: 1, y1: 0, x2: 1, y2: charge ? 1 : 0, coul: ENCRE2, tirets: true, ep: 1 });
        d.textes.push({ x: 1, y: 0, t: 'τ', a: 'middle', dy: 16 });
      }
      if (o.pourcent) {
        const v = charge ? 1 - Math.exp(-1) : Math.exp(-1);
        d.traits.push({ x1: 0, y1: v, x2: 1, y2: v, coul: ENCRE2, tirets: true, ep: 1 });
        d.traits.push({ x1: 1, y1: v, x2: 1, y2: 0, coul: ENCRE2, tirets: true, ep: 1 });
        d.textes.push({ x: 0, y: v, t: charge ? '0,63 E' : '0,37 E', a: 'end', dx: -6, dy: 4 });
        if (!o.tangente) d.textes.push({ x: 1, y: 0, t: 'τ', a: 'middle', dy: 16 });
      }
      if (o.cinq) {
        d.traits.push({ x1: 5, y1: 0, x2: 5, y2: 1.1, coul: ENCRE2, tirets: true, ep: 1 });
        d.textes.push({ x: 5, y: 0, t: '5τ', a: 'middle', dy: 16 });
      }
      if (o.regimes) {
        d.textes.push({ x: 2.5, y: .45, t: 'régime transitoire', a: 'middle', coul: ENCRE2, taille: 11 });
        d.textes.push({ x: 5.5, y: .45, t: 'permanent', a: 'middle', coul: ENCRE2, taille: 11 });
      }
      return graphe(W, d);
    });
  }

  Object.assign(CRC, { circuit, dipole, schema, graphe, courbeCharge: o => courbeCours(true, o), courbeDecharge: o => courbeCours(false, o) });
})();
