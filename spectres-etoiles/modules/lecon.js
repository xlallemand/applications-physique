/* ============================================================
   Cours et fiches — application « Spectres et étoiles »
   Figures communes aux cours (module_N_cours.html) et aux fiches (fiche_N.html).

   LEC.figures(zone)   remplace chaque <div data-lec="cle"></div> de la zone par sa figure
   LEC.lignes(zone, [[nom, options]], hauteur)   spectres superposés, noms à gauche
   ============================================================ */
(function () {
  'use strict';

  const { S, COULEURS } = window.BANQUE;
  const E = window.SP.ELEMENTS;
  const deg = T => `${window.EX.milliers(T)} °C`;

  // spectres superposés ; graduation en nm sous le dernier seulement
  function lignes(zone, liste, hauteur) {
    const g = document.createElement('div');
    g.className = 'sp-mini lec-lignes';
    zone.appendChild(g);
    liste.forEach(([nom, o], k) => window.EX.ligne(g, nom, Object.assign({ hauteur: hauteur || 30, axe: k === liste.length - 1 }, o)));
  }

  // étoiles des couleurs du programme, de la moins chaude à la plus chaude
  function couleurs(zone) {
    const g = document.createElement('div');
    g.className = 'lec-couleurs';
    COULEURS.forEach(c => {
      const d = document.createElement('div');
      d.appendChild(window.EX.astre(c.T));
      d.insertAdjacentHTML('beforeend', `<b>${c.label.replace('Étoile ', '')}</b><span>environ ${deg(c.T)}</span>`);
      g.appendChild(d);
    });
    zone.appendChild(g);
  }

  // trajet de la lumière d'une étoile : régions internes, couches superficielles, spectroscope
  function trajet(zone) {
    zone.innerHTML = `<svg class="lec-trajet" viewBox="0 0 372 262" role="img" aria-label="La lumière émise par les régions internes traverse les couches superficielles, puis arrive au spectroscope">
      <text x="6" y="18" class="lec-t">Couches superficielles</text><text x="6" y="37" class="lec-p">plus froides : absorbent certaines radiations</text>
      <path d="M58 44 L66 66" class="lec-renvoi"/>
      <circle cx="84" cy="138" r="78" class="lec-couche"/><circle cx="84" cy="138" r="54" class="lec-interne"/>
      <text x="80" y="124" text-anchor="middle" class="lec-t">Régions</text><text x="80" y="162" text-anchor="middle" class="lec-t">internes</text>
      <path d="M84 138 H236" class="lec-rayon"/><path d="M252 138 l-17 -8 v16 z" class="lec-pointe"/>
      <rect x="254" y="112" width="114" height="52" rx="12" class="lec-app"/><text x="311" y="143" text-anchor="middle" class="lec-t">spectroscope</text>
      <text x="6" y="238" class="lec-p">Lumière reçue : fond coloré et raies noires</text>
    </svg>`;
  }

  const raies = el => ({ fond: 'noir', emission: E[el].raies });
  // étoile qui contient de l'hydrogène (abondant) et du sodium (peu abondant)
  const ETOILE = S.etoile(6000, [{ raies: E.H.raies, ab: 1 }, { raies: E.Na.raies, ab: .55 }]);

  const FIGURES = {
    // module 1
    emission: z => lignes(z, [['Émission', S.emr('Hg')]]),
    absorption: z => lignes(z, [['Absorption', S.abr('Hg')]]),
    types: z => lignes(z, [['Émission, continu', S.emc(6000)], ['Émission, de raies', S.emr('Hg')], ['Absorption, de raies', S.abr('Hg')],
      ['Absorption, continu', { fond: 'continu', T: null, bandes: [[500, 580, 1]] }]]),
    sodium: z => lignes(z, [['Lampe à sodium', S.emr('Na')]]),
    signature: z => lignes(z, [['Hélium, émission', S.emr('He')], ['Hélium, absorption', S.abr('He')]], 36),
    // module 2
    temperatures: z => lignes(z, [1500, 3000, 6000, 20000].map(T => [deg(T), S.emc(T)])),
    couleurs,
    profil: z => window.SP.profil(z, { T: 4000, max: true }),
    // module 3
    trajet,
    etoile: z => lignes(z, [['Étoile', ETOILE]], 40),
    comparaison: z => lignes(z, [['Étoile', ETOILE], ['Hydrogène', raies('H')], ['Hélium', raies('He')], ['Sodium', raies('Na')]], 32),
  };

  function figures(zone) {
    zone.querySelectorAll('[data-lec]').forEach(z => { FIGURES[z.dataset.lec](z); });
  }

  window.LEC = { figures, lignes, deg };
})();
