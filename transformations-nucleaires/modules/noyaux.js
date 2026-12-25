/* ============================================================
   Données simplifiées des noyaux (application « Transformations nucléaires ») :
   diagramme (N, Z) de l'atelier, des cours, des séries et des exercices.

   - Noyaux stables : la liste des isotopes stables (ou de très longue durée de vie,
     comptés stables comme dans les tables du lycée) de l'hydrogène au bismuth.
   - Noyaux radioactifs : quelques noyaux de part et d'autre de la vallée de stabilité,
     avec leur type de radioactivité PRINCIPAL (données simplifiées) :
       vers l'isobare stable le plus proche : Z plus grand → β⁻, Z plus petit → β⁺
       (sinon : trop de neutrons → β⁻ ; trop de protons → β⁺ ; α pour certains noyaux lourds) ;
       Z ≥ 84 (aucun noyau stable) → α, ou β⁻ du côté riche en neutrons ;
     les noyaux de la famille de l'uranium 238, des exercices et du cours sont fixés à la main.

   TN.NOYAUX_NZ                 Map 'Z-N' → { Z, N, A, s, type } ; type : 'stable' | 'alpha' | 'moins' | 'plus'
   TN.noyauNZ(Z, N)             le noyau, ou null s'il n'est pas dans le diagramme
   TN.isotopes(Z)               noyaux de l'élément Z (dans l'ordre des N)
   TN.fils(noyau)               { Z, N } du noyau fils (α : Z − 2, N − 2 ; β⁻ : Z + 1, N − 1 ; β⁺ : Z − 1, N + 1)
   TN.FAMILLE_U238              chaîne simplifiée de l'uranium 238 au plomb 206 (types des désintégrations)
   TN.NZ_MAX                    { Z, N } les plus grands du diagramme
   ============================================================ */
(function () {
  'use strict';
  const TN = window.TN;

  /* ---------- isotopes stables : Z → nombres de masse A ---------- */
  const STABLES = {
    1: [1, 2], 2: [3, 4], 3: [6, 7], 4: [9], 5: [10, 11], 6: [12, 13], 7: [14, 15], 8: [16, 17, 18], 9: [19], 10: [20, 21, 22],
    11: [23], 12: [24, 25, 26], 13: [27], 14: [28, 29, 30], 15: [31], 16: [32, 33, 34, 36], 17: [35, 37], 18: [36, 38, 40], 19: [39, 41], 20: [40, 42, 43, 44, 46, 48],
    21: [45], 22: [46, 47, 48, 49, 50], 23: [51], 24: [50, 52, 53, 54], 25: [55], 26: [54, 56, 57, 58], 27: [59], 28: [58, 60, 61, 62, 64], 29: [63, 65], 30: [64, 66, 67, 68, 70],
    31: [69, 71], 32: [70, 72, 73, 74, 76], 33: [75], 34: [74, 76, 77, 78, 80, 82], 35: [79, 81], 36: [78, 80, 82, 83, 84, 86], 37: [85], 38: [84, 86, 87, 88], 39: [89], 40: [90, 91, 92, 94, 96],
    41: [93], 42: [92, 94, 95, 96, 97, 98, 100], 44: [96, 98, 99, 100, 101, 102, 104], 45: [103], 46: [102, 104, 105, 106, 108, 110], 47: [107, 109], 48: [106, 108, 110, 111, 112, 113, 114, 116],
    49: [113], 50: [112, 114, 115, 116, 117, 118, 119, 120, 122, 124], 51: [121, 123], 52: [120, 122, 123, 124, 125, 126, 128, 130], 53: [127], 54: [124, 126, 128, 129, 130, 131, 132, 134, 136],
    55: [133], 56: [130, 132, 134, 135, 136, 137, 138], 57: [139], 58: [136, 138, 140, 142], 59: [141], 60: [142, 143, 145, 146, 148, 150], 62: [144, 149, 150, 152, 154], 63: [151, 153],
    64: [154, 155, 156, 157, 158, 160], 65: [159], 66: [156, 158, 160, 161, 162, 163, 164], 67: [165], 68: [162, 164, 166, 167, 168, 170], 69: [169], 70: [168, 170, 171, 172, 173, 174, 176],
    71: [175], 72: [176, 177, 178, 179, 180], 73: [181], 74: [182, 183, 184, 186], 75: [185], 76: [184, 187, 188, 189, 190, 192], 77: [191, 193], 78: [192, 194, 195, 196, 198], 79: [197],
    80: [196, 198, 199, 200, 201, 202, 204], 81: [203, 205], 82: [204, 206, 207, 208], 83: [209],
  };

  /* ---------- noyaux lourds sans isotope stable (Z ≥ 84) : [A min, A max, A à partir duquel β⁻] ---------- */
  const LOURDS = { 84: [204, 220, 219], 85: [207, 223, 220], 86: [208, 224, 223], 87: [212, 225, 222], 88: [216, 230, 227],
    89: [220, 231, 226], 90: [223, 235, 233], 91: [226, 236, 232], 92: [228, 240, 239] };

  /* ---------- noyaux fixés à la main (cours, exercices, famille de l'uranium 238) : 'Z-A' → type ---------- */
  const FIXES = {
    '1-3': 'moins', '2-6': 'moins', '2-8': 'moins', '3-8': 'moins', '3-9': 'moins', '4-8': 'alpha', '4-10': 'moins', '4-11': 'moins',
    '5-8': 'plus', '5-12': 'moins', '5-13': 'moins',
    '37-87': 'moins', '19-40': 'moins', '25-54': 'plus', '60-144': 'alpha', '62-147': 'alpha', '62-148': 'alpha', '64-152': 'alpha', '72-174': 'alpha', '73-174': 'plus',
    '83-211': 'alpha', '83-212': 'moins', '86-221': 'moins', '86-222': 'alpha', '88-225': 'moins', '90-231': 'moins', '90-232': 'alpha', '91-231': 'alpha', '92-237': 'moins',
  };
  // noyaux à ne pas représenter (hors du diagramme simplifié) ; béryllium 7 : capture électronique seulement, pas β⁺
  const ABSENTS = new Set(['1-4', '1-5', '2-2', '2-5', '2-7', '3-4', '3-5', '4-6', '4-7', '5-7', '5-9']);

  const NOYAUX_NZ = new Map();
  const ajouter = (Z, A, type) => {
    const N = A - Z;
    if (N < 0 || ABSENTS.has(`${Z}-${A}`)) return;
    NOYAUX_NZ.set(`${Z}-${N}`, { Z, N, A, s: TN.symboleDe(Z), type: FIXES[`${Z}-${A}`] || type });
  };
  // isobares stables : A → numéros atomiques Z des noyaux stables de nombre de masse A
  const ISOBARES = {};
  Object.keys(STABLES).forEach(z => STABLES[z].forEach(A => { (ISOBARES[A] = ISOBARES[A] || []).push(+z); }));
  // éléments 1 à 83 : stables, puis radioactifs de part et d'autre
  for (let Z = 1; Z <= 83; Z++) {
    // Tc (43) et Pm (61) n'ont aucun isotope stable : la vallée passe entre leurs voisins
    const As = STABLES[Z] || [];
    const ref = As.length ? As : [Math.round((STABLES[Z - 1][0] + STABLES[Z + 1][0]) / 2) + 1];
    const aMin = Math.min(...ref), aMax = Math.max(...ref);
    const w = 2 + Math.floor(Z / 15);                 // largeur de la bande des radioactifs (en neutrons)
    for (let A = aMin - w - (Z > 60 ? 2 : 0); A <= aMax + w; A++) {
      if (As.includes(A)) { ajouter(Z, A, 'stable'); continue; }
      if (A < Z) continue;
      const riche = A > (As.length ? (aMin + aMax) / 2 : aMin);      // trop de neutrons (au-delà du milieu des stables)
      let type = riche ? 'moins' : 'plus';
      // un noyau radioactif se transforme vers l'isobare stable (même A) le plus proche :
      // Z plus grand → β⁻ ; Z plus petit → β⁺ (à égalité, β⁻)
      const iso = ISOBARES[A] || [];
      if (iso.length) {
        const zp = iso.reduce((m, z) => (Math.abs(z - Z) < Math.abs(m - Z) || (Math.abs(z - Z) === Math.abs(m - Z) && z > m) ? z : m), iso[0]);
        type = zp > Z ? 'moins' : 'plus';
      }
      if (Z >= 72 && !riche && A < aMin - 3) type = 'alpha';
      ajouter(Z, A, type);
    }
  }
  // éléments lourds 84 à 92
  Object.keys(LOURDS).forEach(k => {
    const Z = +k, [a0, a1, ab] = LOURDS[k];
    for (let A = a0; A <= a1; A++) ajouter(Z, A, A >= ab ? 'moins' : 'alpha');
  });

  const noyauNZ = (Z, N) => NOYAUX_NZ.get(`${Z}-${N}`) || null;
  const isotopes = Z => Array.from(NOYAUX_NZ.values()).filter(x => x.Z === Z).sort((a, b) => a.N - b.N);
  const DEPL = { alpha: [-2, -2], moins: [1, -1], plus: [-1, 1] };           // [ΔZ, ΔN]
  const fils = x => (DEPL[x.type] ? { Z: x.Z + DEPL[x.type][0], N: x.N + DEPL[x.type][1] } : null);
  let zMax = 0, nMax = 0;
  NOYAUX_NZ.forEach(x => { zMax = Math.max(zMax, x.Z); nMax = Math.max(nMax, x.N); });

  // famille de l'uranium 238 (simplifiée : la branche principale), du père au plomb 206 stable
  const FAMILLE_U238 = ['alpha', 'moins', 'moins', 'alpha', 'alpha', 'alpha', 'alpha', 'alpha', 'moins', 'moins', 'alpha', 'moins', 'moins', 'alpha'];

  Object.assign(TN, { NOYAUX_NZ, noyauNZ, isotopes, fils, DEPL, FAMILLE_U238, NZ_MAX: { Z: zMax, N: nMax } });
})();
