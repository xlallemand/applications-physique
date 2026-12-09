/* Relecture des flashcards de l'application « Chapitre 7 : Théorème de l'énergie cinétique » (energie-cinetique)
   Tour 1 (compétences) : un paquet par cours (le cours du module 1, chaque sous-module de cours des modules 2 à 4) ;
   le module 5 (exercices) n'a pas de cours : pas de paquet. Retours de l'enseignant : m1/c1 et m1/c2 regroupées
   (une carte) ; m1/c4 : la formule et ce que représente chaque terme, un sens ; m2b/c1, c2 : « la force aide
   (s'oppose) au déplacement » ; m2c/c1 : la formule, pas de calcul ; m3a/c1 : définir = donner la formule ;
   retirées : m1/c3, c6, c7, c9, m2a/c4, m2c/c2, m3a/c2, m3b/c2, m3d/c1 (le paquet m3d n'a plus de carte), m4b/c2.
   Prérequis inchangés (chaque paquet après son cours).
   Tour 2 (cartes) : toutes les cartes, statut « nouvelle ».
   Tour 3 : retours du tour 2 appliqués (sens retirés, questions reformulées) ; supprimées : ec-4a-signe,
   ec-4c-hauteur, ec-4d-frottements, ec-4d-force, ec-4e-arret, ec-4f-motrice, ec-4f-demarrage (leurs compétences
   et le paquet m4e disparaissent) ; nouvelle : ec-4f-acceleration.
   Tour 4 : retours du tour 3 appliqués (ec-1-frottements, ec-1-trainee, ec-1-rho, ec-2a-formule, ec-3a-ec) ;
   nouvelle : ec-4f-balle. */
(function () {
  /* ---------- Écriture (charte §7), styles en ligne : la page Révisions ne charge pas ec.css ---------- */
  const formule = s => `<p class="rev-formule">${s}</p>`;
  const unites = s => `<p class="rev-unites">${s}</p>`;
  const fig = s => `<div class="rev-fig">${s}</div>`;
  const UNITES = '<small>Unités de chaque grandeur</small>';
  const quoi = s => `<p>Données : ${s}. Quelle énergie peux-tu calculer ? Avec quelle formule ?</p>`;
  const MS = 'm·s<sup>−1</sup>';
  // nom de vecteur surmonté d'une flèche
  const V = (l, i) => `<span style="white-space:nowrap"><span style="position:relative;display:inline-block;padding-top:.42em;line-height:1">${l}` +
    `<span style="position:absolute;left:0;right:0;top:-.12em;text-align:center;font-size:.62em;font-weight:700;line-height:1" aria-hidden="true">→</span></span>${i ? `<sub>${i}</sub>` : ''}</span>`;
  const W = (l, i) => `W<sub>AB</sub>(${V(l, i)})`;
  // fraction : le trait a la longueur du plus long des deux termes
  const fr = (n, d) => `<span style="display:inline-flex;flex-direction:column;align-items:stretch;vertical-align:middle;text-align:center;line-height:1.15">` +
    `<span style="border-bottom:.08em solid currentColor;padding:0 .2em">${n}</span><span style="padding:0 .2em">${d}</span></span>`;
  // racine carrée : signe √ (SVG étiré à la hauteur du contenu) relié à la barre posée sur le contenu (modèle : EC.rac)
  const rac = x => '<span style="display:inline-flex;align-items:stretch;vertical-align:baseline;white-space:nowrap;margin:0 .05em">' +
    '<span style="position:relative;flex:none;width:.62em"><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">√</span>' +
    '<svg viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;left:0;top:.75px;width:100%;height:calc(100% - .75px);overflow:visible" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">' +
    '<path d="M0,62 L2.6,55 L5.6,99 L10,0" vector-effect="non-scaling-stroke"/></svg></span>' +
    `<span style="align-self:baseline;border-top:1.5px solid currentColor;padding:.12em .15em 0 .12em">${x}</span></span>`;
  const EC = 'E<sub>c</sub>', vA = 'v<sub>A</sub>', vB = 'v<sub>B</sub>', Fm = 'F<sub>m</sub>';
  const v2 = v => v.replace('</sub>', '</sub>') + '²';

  /* ---------- Figures (dessins de l'application, styles recopiés : SVG autonomes) ---------- */
  const FROT = '<svg viewBox="0 18 320 114" role="img" aria-label="Bloc qui glisse vers la droite : réaction normale verticale vers le haut, frottements vers la gauche, réaction R, somme des deux, oblique vers le haut et la gauche" width="320" height="114"><line x1="20" y1="120" x2="300" y2="120" stroke="#16181d" stroke-width="2"></line><line x1="28" y1="121" x2="20" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="42" y1="121" x2="34" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="56" y1="121" x2="48" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="70" y1="121" x2="62" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="84" y1="121" x2="76" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="98" y1="121" x2="90" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="112" y1="121" x2="104" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="126" y1="121" x2="118" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="140" y1="121" x2="132" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="154" y1="121" x2="146" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="168" y1="121" x2="160" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="182" y1="121" x2="174" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="196" y1="121" x2="188" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="210" y1="121" x2="202" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="224" y1="121" x2="216" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="238" y1="121" x2="230" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="252" y1="121" x2="244" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="266" y1="121" x2="258" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="280" y1="121" x2="272" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="294" y1="121" x2="286" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><rect x="120" y="86" width="80" height="34" rx="3" fill="#ebe7f8" stroke="#5a3fc4" stroke-width="2"></rect><g><line x1="214.0" y1="96.0" x2="263.0" y2="96.0" stroke="#16181d" stroke-width="2"></line><path d="M270.0,96.0 L263.0,99.5 L263.0,92.5 Z" fill="#16181d" stroke="none"></path></g><text x="242" y="88" text-anchor="middle" fill="#55585f" font-size="12.5" font-weight="600">mouvement</text><path d="M160,48 H116 V120" fill="none" stroke="#8d8f94" stroke-width="1.2" stroke-dasharray="4 4"></path><g><line x1="160.0" y1="120.0" x2="160.0" y2="59.0" stroke="#1971c2" stroke-width="3" stroke-linecap="round"></line><path d="M160.0,48.0 L165.5,59.0 L154.5,59.0 Z" fill="#1971c2" stroke="none"></path></g><g><text x="164.9" y="40.0" fill="#1971c2" stroke="#ffffff" stroke-width="3" font-size="15" font-weight="800" text-anchor="start" paint-order="stroke">R<tspan dy="4" font-size="10.5">N</tspan></text><path d="M165.9,25.0 H175.4 M172.4,22.4 L175.4,25.0 L172.4,27.6" fill="none" stroke="#1971c2" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></g><g><line x1="160.0" y1="120.0" x2="127.0" y2="120.0" stroke="#c2255c" stroke-width="3" stroke-linecap="round"></line><path d="M116.0,120.0 L127.0,114.5 L127.0,125.5 Z" fill="#c2255c" stroke="none"></path></g><g><text x="97.3" y="118.0" fill="#c2255c" stroke="#ffffff" stroke-width="3" font-size="15" font-weight="800" text-anchor="start" paint-order="stroke">f</text><path d="M98.3,103.0 H107.8 M104.8,100.4 L107.8,103.0 L104.8,105.6" fill="none" stroke="#c2255c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></g><g><line x1="160.0" y1="120.0" x2="121.7" y2="57.4" stroke="#1c3782" stroke-width="3" stroke-linecap="round"></line><path d="M116.0,48.0 L126.4,54.5 L117.0,60.3 Z" fill="#1c3782" stroke="none"></path></g><g><text x="99.3" y="44.0" fill="#1c3782" stroke="#ffffff" stroke-width="3" font-size="15" font-weight="800" text-anchor="start" paint-order="stroke">R</text><path d="M100.3,29.0 H109.8 M106.8,26.4 L109.8,29.0 L106.8,31.6" fill="none" stroke="#1c3782" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></g></svg>';           // EC.figFrottement()
  const TRAVAIL = '<svg viewBox="0 0 320 140" role="img" aria-label="Le solide va de A à B ; la force F fait un angle alpha avec le déplacement" width="320" height="140"><line x1="60" y1="112" x2="270" y2="112" stroke="#5a3fc4" stroke-width="2.4" stroke-dasharray="7 5"></line><path d="M280,112 l-11,-5 v10 Z" fill="#5a3fc4" stroke="none"></path><circle cx="60" cy="112" r="4" fill="#16181d" stroke="none"></circle><circle cx="280" cy="112" r="4" fill="#16181d" stroke="none"></circle><text x="54" y="134" fill="#16181d" stroke="#ffffff" stroke-width="3" font-size="14" font-weight="800" text-anchor="start" paint-order="stroke">A</text><text x="274" y="134" fill="#16181d" stroke="#ffffff" stroke-width="3" font-size="14" font-weight="800" text-anchor="start" paint-order="stroke">B</text><text x="170" y="134" text-anchor="middle" fill="#55585f" font-size="12.5" font-weight="600">déplacement AB</text><path d="M94,112 A34,34 0 0 0 89.4,95.0" fill="none" stroke="#16181d" stroke-width="1.5"></path><text x="104.4" y="105.1" text-anchor="middle" fill="#16181d" stroke="#ffffff" stroke-width="3" font-size="12.5" font-weight="800" paint-order="stroke">α</text><g><line x1="60.0" y1="112.0" x2="130.1" y2="71.5" stroke="#b35c00" stroke-width="3" stroke-linecap="round"></line><path d="M139.7,66.0 L132.9,76.3 L127.4,66.7 Z" fill="#b35c00" stroke="none"></path></g><g><text x="147.0" y="65.0" fill="#b35c00" stroke="#ffffff" stroke-width="3" font-size="15" font-weight="800" text-anchor="start" paint-order="stroke">F</text><path d="M148.0,50.0 H157.5 M154.5,47.4 L157.5,50.0 L154.5,52.6" fill="none" stroke="#b35c00" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></g></svg>';     // EC.figTravail({ alpha: 30 })
  const FREIN_Q = '<svg viewBox="0 20 360 136" width="360" height="136" role="img" aria-label="Une voiture roule vers la droite sur une route horizontale, de A vers B"><line x1="14" y1="112" x2="346" y2="112" stroke="#16181d" stroke-width="2"></line><line x1="90" y1="112" x2="260" y2="112" stroke="#5a3fc4" stroke-width="2.4" stroke-dasharray="7 5"></line><path d="M270,112 l-11,-5 v10 Z" fill="#5a3fc4" stroke="none"></path><text x="204" y="130" text-anchor="middle" fill="#55585f" font-size="11.5" font-weight="600">déplacement</text><line x1="90" y1="107" x2="90" y2="117" stroke="#16181d" stroke-width="2"></line><text x="78" y="132" text-anchor="middle" fill="#16181d" stroke="#ffffff" stroke-width="3" font-size="14" font-weight="800" paint-order="stroke">A</text><line x1="270" y1="107" x2="270" y2="117" stroke="#16181d" stroke-width="2"></line><text x="258" y="132" text-anchor="middle" fill="#16181d" stroke="#ffffff" stroke-width="3" font-size="14" font-weight="800" paint-order="stroke">B</text><g><path d="M59,104 v-12 q0,-5 5,-5 h11 l9,-10 h19 l10,10 h8 q4,0 4,5 v12 Z" fill="#ebe7f8" stroke="#5a3fc4" stroke-width="2"></path><path d="M78,86 l7,-7 h7 v7 Z M95,86 v-7 h8 l7,7 Z" fill="#ffffff" stroke="#5a3fc4" stroke-width="1.2"></path></g><circle cx="72" cy="106" r="6" fill="#55585f" stroke="#16181d" stroke-width="1.5"></circle><circle cx="108" cy="106" r="6" fill="#55585f" stroke="#16181d" stroke-width="1.5"></circle></svg>';      // EC.schemaMvt voiture, sans forces
  const FREIN_R = '<svg viewBox="0 20 360 136" width="360" height="136" role="img" aria-label="Voiture qui freine sur une route horizontale : poids vers le bas et réaction normale vers le haut, à 90° du déplacement ; frottements vers l\'arrière, à 180° du déplacement"><line x1="14" y1="112" x2="346" y2="112" stroke="#16181d" stroke-width="2"></line><line x1="90" y1="112" x2="260" y2="112" stroke="#5a3fc4" stroke-width="2.4" stroke-dasharray="7 5"></line><path d="M270,112 l-11,-5 v10 Z" fill="#5a3fc4" stroke="none"></path><text x="204" y="130" text-anchor="middle" fill="#55585f" font-size="11.5" font-weight="600">déplacement</text><line x1="90" y1="107" x2="90" y2="117" stroke="#16181d" stroke-width="2"></line><text x="78" y="132" text-anchor="middle" fill="#16181d" stroke="#ffffff" stroke-width="3" font-size="14" font-weight="800" paint-order="stroke">A</text><line x1="270" y1="107" x2="270" y2="117" stroke="#16181d" stroke-width="2"></line><text x="258" y="132" text-anchor="middle" fill="#16181d" stroke="#ffffff" stroke-width="3" font-size="14" font-weight="800" paint-order="stroke">B</text><g><path d="M59,104 v-12 q0,-5 5,-5 h11 l9,-10 h19 l10,10 h8 q4,0 4,5 v12 Z" fill="#ebe7f8" stroke="#5a3fc4" stroke-width="2"></path><path d="M78,86 l7,-7 h7 v7 Z M95,86 v-7 h8 l7,7 Z" fill="#ffffff" stroke="#5a3fc4" stroke-width="1.2"></path></g><circle cx="72" cy="106" r="6" fill="#55585f" stroke="#16181d" stroke-width="1.5"></circle><circle cx="108" cy="106" r="6" fill="#55585f" stroke="#16181d" stroke-width="1.5"></circle><line x1="90" y1="93" x2="144" y2="93" stroke="#8d8f94" stroke-width="1.3" stroke-dasharray="4 4"></line><path d="M105,93 A15,15 0 0 0 75,93" fill="none" stroke="#16181d" stroke-width="1.5"></path><text x="74" y="63" text-anchor="end" fill="#16181d" stroke="#ffffff" stroke-width="3" font-size="12.5" font-weight="800" paint-order="stroke">α = 180°</text><path d="M98,93 v-8 h-8" fill="none" stroke="#16181d" stroke-width="1.5"></path><g><line x1="90.0" y1="93.0" x2="90.0" y2="118.0" stroke="#d9480f" stroke-width="3" stroke-linecap="round"></line><path d="M90.0,129.0 L84.5,118.0 L95.5,118.0 Z" fill="#d9480f" stroke="none"></path></g><g><text x="98.3" y="149.0" fill="#d9480f" stroke="#ffffff" stroke-width="3" font-size="15" font-weight="800" text-anchor="start" paint-order="stroke">P</text><path d="M99.3,134.0 H108.8 M105.8,131.4 L108.8,134.0 L105.8,136.6" fill="none" stroke="#d9480f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></g><g><line x1="90.0" y1="93.0" x2="90.0" y2="62.0" stroke="#1971c2" stroke-width="3" stroke-linecap="round"></line><path d="M90.0,51.0 L95.5,62.0 L84.5,62.0 Z" fill="#1971c2" stroke="none"></path></g><g><text x="95.0" y="43.0" fill="#1971c2" stroke="#ffffff" stroke-width="3" font-size="15" font-weight="800" text-anchor="start" paint-order="stroke">R<tspan dy="4" font-size="10.5">N</tspan></text><path d="M96.0,28.0 H105.5 M102.5,25.4 L105.5,28.0 L102.5,30.6" fill="none" stroke="#1971c2" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></g><g><line x1="90.0" y1="93.0" x2="49.0" y2="93.0" stroke="#c2255c" stroke-width="3" stroke-linecap="round"></line><path d="M38.0,93.0 L49.0,87.5 L49.0,98.5 Z" fill="#c2255c" stroke="none"></path></g><g><text x="19.3" y="91.0" fill="#c2255c" stroke="#ffffff" stroke-width="3" font-size="15" font-weight="800" text-anchor="start" paint-order="stroke">f</text><path d="M20.3,76.0 H29.8 M26.8,73.4 L29.8,76.0 L26.8,78.6" fill="none" stroke="#c2255c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></g></svg>';      // EC.schemaMvt voiture, forces P, RN, f et angles
  const FROT_Q = '<svg viewBox="0 70 320 66" role="img" aria-label="Bloc posé sur un support horizontal, qui glisse vers la droite" width="320" height="66"><line x1="20" y1="120" x2="300" y2="120" stroke="#16181d" stroke-width="2"></line><line x1="28" y1="121" x2="20" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="42" y1="121" x2="34" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="56" y1="121" x2="48" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="70" y1="121" x2="62" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="84" y1="121" x2="76" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="98" y1="121" x2="90" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="112" y1="121" x2="104" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="126" y1="121" x2="118" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="140" y1="121" x2="132" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="154" y1="121" x2="146" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="168" y1="121" x2="160" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="182" y1="121" x2="174" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="196" y1="121" x2="188" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="210" y1="121" x2="202" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="224" y1="121" x2="216" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="238" y1="121" x2="230" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="252" y1="121" x2="244" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="266" y1="121" x2="258" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="280" y1="121" x2="272" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><line x1="294" y1="121" x2="286" y2="130" stroke="#8d8f94" stroke-width="1.2"></line><rect x="120" y="86" width="80" height="34" rx="3" fill="#ebe7f8" stroke="#5a3fc4" stroke-width="2"></rect><g><line x1="214.0" y1="96.0" x2="263.0" y2="96.0" stroke="#16181d" stroke-width="2"></line><path d="M270.0,96.0 L263.0,99.5 L263.0,92.5 Z" fill="#16181d" stroke="none"></path></g><text x="242" y="88" text-anchor="middle" fill="#55585f" font-size="12.5" font-weight="600">mouvement</text></svg>';      // EC.figFrottement(), sans les forces
  const ACCEL_Q = '<svg viewBox="0 20 360 136" width="360" height="136" role="img" aria-label="Une voiture accélère sur une route horizontale, de A vers B : poids vers le bas, réaction normale vers le haut, frottements vers l’arrière, force motrice vers l’avant"><line x1="14" y1="112" x2="346" y2="112" stroke="#16181d" stroke-width="2"></line><line x1="90" y1="112" x2="260" y2="112" stroke="#5a3fc4" stroke-width="2.4" stroke-dasharray="7 5"></line><path d="M270,112 l-11,-5 v10 Z" fill="#5a3fc4" stroke="none"></path><text x="204" y="130" text-anchor="middle" fill="#55585f" font-size="11.5" font-weight="600">déplacement</text><line x1="90" y1="107" x2="90" y2="117" stroke="#16181d" stroke-width="2"></line><text x="78" y="132" text-anchor="middle" fill="#16181d" stroke="#ffffff" stroke-width="3" font-size="14" font-weight="800" paint-order="stroke">A</text><line x1="270" y1="107" x2="270" y2="117" stroke="#16181d" stroke-width="2"></line><text x="258" y="132" text-anchor="middle" fill="#16181d" stroke="#ffffff" stroke-width="3" font-size="14" font-weight="800" paint-order="stroke">B</text><g><path d="M59,104 v-12 q0,-5 5,-5 h11 l9,-10 h19 l10,10 h8 q4,0 4,5 v12 Z" fill="#ebe7f8" stroke="#5a3fc4" stroke-width="2"></path><path d="M78,86 l7,-7 h7 v7 Z M95,86 v-7 h8 l7,7 Z" fill="#ffffff" stroke="#5a3fc4" stroke-width="1.2"></path></g><circle cx="72" cy="106" r="6" fill="#55585f" stroke="#16181d" stroke-width="1.5"></circle><circle cx="108" cy="106" r="6" fill="#55585f" stroke="#16181d" stroke-width="1.5"></circle><g><line x1="90.0" y1="93.0" x2="90.0" y2="118.0" stroke="#d9480f" stroke-width="3" stroke-linecap="round"></line><path d="M90.0,129.0 L84.5,118.0 L95.5,118.0 Z" fill="#d9480f" stroke="none"></path></g><g><text x="98.3" y="149.0" fill="#d9480f" stroke="#ffffff" stroke-width="3" font-size="15" font-weight="800" text-anchor="start" paint-order="stroke">P</text><path d="M99.3,134.0 H108.8 M105.8,131.4 L108.8,134.0 L105.8,136.6" fill="none" stroke="#d9480f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></g><g><line x1="90.0" y1="93.0" x2="90.0" y2="62.0" stroke="#1971c2" stroke-width="3" stroke-linecap="round"></line><path d="M90.0,51.0 L95.5,62.0 L84.5,62.0 Z" fill="#1971c2" stroke="none"></path></g><g><text x="95.0" y="43.0" fill="#1971c2" stroke="#ffffff" stroke-width="3" font-size="15" font-weight="800" text-anchor="start" paint-order="stroke">R<tspan dy="4" font-size="10.5">N</tspan></text><path d="M96.0,28.0 H105.5 M102.5,25.4 L105.5,28.0 L102.5,30.6" fill="none" stroke="#1971c2" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></g><g><line x1="90.0" y1="93.0" x2="49.0" y2="93.0" stroke="#c2255c" stroke-width="3" stroke-linecap="round"></line><path d="M38.0,93.0 L49.0,87.5 L49.0,98.5 Z" fill="#c2255c" stroke="none"></path></g><g><text x="19.3" y="91.0" fill="#c2255c" stroke="#ffffff" stroke-width="3" font-size="15" font-weight="800" text-anchor="start" paint-order="stroke">f</text><path d="M20.3,76.0 H29.8 M26.8,73.4 L29.8,76.0 L26.8,78.6" fill="none" stroke="#c2255c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></g><g><line x1="90.0" y1="93.0" x2="131.0" y2="93.0" stroke="#b35c00" stroke-width="3" stroke-linecap="round"></line><path d="M142.0,93.0 L131.0,98.5 L131.0,87.5 Z" fill="#b35c00" stroke="none"></path></g><g><text x="147.9" y="91.0" fill="#b35c00" stroke="#ffffff" stroke-width="3" font-size="15" font-weight="800" text-anchor="start" paint-order="stroke">F<tspan dy="4" font-size="10.5">m</tspan></text><path d="M148.9,76.0 H158.4 M155.4,73.4 L158.4,76.0 L155.4,78.6" fill="none" stroke="#b35c00" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></g></svg>';      // EC.schemaMvt voiture, forces P, RN, f, Fm
  const BALLE = '<svg viewBox="0 20 160 232" width="120" height="174" role="img" aria-label="Balle lancée verticalement vers le haut : départ en A avec la vitesse v0, sommet en B, à la hauteur h au-dessus de A ; poids vers le bas"><line x1="82" y1="182" x2="82" y2="40" stroke="#5a3fc4" stroke-width="2.4" stroke-dasharray="7 5"></line><path d="M82,30 l-5,11 h10 Z" fill="#5a3fc4" stroke="none"></path><line x1="22" y1="30" x2="22" y2="182" stroke="#55585f" stroke-width="1.4"></line><path d="M22,30 l-4,8 h8 Z M22,182 l-4,-8 h8 Z" fill="#55585f" stroke="none"></path><text x="30" y="110" fill="#16181d" stroke="#ffffff" stroke-width="3" font-size="14" font-weight="800" text-anchor="start" paint-order="stroke">h</text><line x1="77" y1="182" x2="87" y2="182" stroke="#16181d" stroke-width="2"></line><text x="62" y="187" text-anchor="middle" fill="#16181d" stroke="#ffffff" stroke-width="3" font-size="14" font-weight="800" paint-order="stroke">A</text><line x1="77" y1="30" x2="87" y2="30" stroke="#16181d" stroke-width="2"></line><text x="62" y="35" text-anchor="middle" fill="#16181d" stroke="#ffffff" stroke-width="3" font-size="14" font-weight="800" paint-order="stroke">B</text><circle cx="82" cy="182" r="9" fill="#ebe7f8" stroke="#5a3fc4" stroke-width="2"></circle><g><line x1="82.0" y1="182.0" x2="82.0" y2="217.0" stroke="#d9480f" stroke-width="3" stroke-linecap="round"></line><path d="M82.0,228.0 L76.5,217.0 L87.5,217.0 Z" fill="#d9480f" stroke="none"></path></g><g><text x="90.2" y="248.0" fill="#d9480f" stroke="#ffffff" stroke-width="3" font-size="15" font-weight="800" text-anchor="start" paint-order="stroke">P</text><path d="M91.2,233.0 H100.7 M97.7,230.4 L100.7,233.0 L97.7,235.6" fill="none" stroke="#d9480f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></g><text x="98" y="35" fill="#55585f" font-size="13" font-weight="600">sommet</text><text x="98" y="187" fill="#16181d" stroke="#ffffff" stroke-width="3" font-size="14" font-weight="800" paint-order="stroke">v<tspan dy="4" font-size="10">0</tspan></text></svg>';      // EC.schemaMvt({ sens: 'haut', forces: ['P'], d: 'h' }), « sommet » et v0 ajoutés

  const C = (id, type, competence, statut, faces, o) => Object.assign({ id, type, competence, statut, faces }, o);

  RELECTURE({
    dossier: 'energie-cinetique', titre: 'Chapitre 7 : Théorème de l\'énergie cinétique', court: 'Chapitre 7', matiere: 'physique',
    tour: 4, etape: 'cartes',
    // pages de cours de l'application (clés du PLAN)
    cours: [
      { cle: 'module_1_simulation', nom: 'Activité : la traînée' },
      { cle: 'module_1_cours', nom: 'Cours : forces de frottement' },
      { cle: 'module_2a_cours', nom: 'Cours : définition et formule (travail)' },
      { cle: 'module_2b_cours', nom: 'Cours : travail moteur, résistant ou nul' },
      { cle: 'module_2c_cours', nom: 'Cours : travail du poids' },
      { cle: 'module_2d_cours', nom: 'Cours : force perpendiculaire au déplacement' },
      { cle: 'module_3a_cours', nom: 'Cours : l\'énergie cinétique' },
      { cle: 'module_3b_cours', nom: 'Cours : vitesse en km/h' },
      { cle: 'module_3c_cours', nom: 'Cours : retrouver la vitesse' },
      { cle: 'module_4a_cours', nom: 'Cours : énoncé du théorème' },
      { cle: 'module_4b_cours', nom: 'Utilisation : chute' },
      { cle: 'module_4c_cours', nom: 'Utilisation : lancé vers le haut' },
      { cle: 'module_4d_cours', nom: 'Utilisation : freinage' },
      { cle: 'module_4e_cours', nom: 'Utilisation : distance d\'arrêt' },
      { cle: 'module_4f_cours', nom: 'Utilisation : démarrage' },
    ],
    paquets: [
      /* ---------- Module 1 · Forces de frottement ---------- */
      { id: 'm1', module: 1, titre: 'Forces de frottement', apres: ['module_1_cours'],
        competences: [
          { id: 'c1', texte: 'Dessiner la réaction d\'un support avec frottements : RN perpendiculaire au support (la réaction sans frottements), f parallèle au support et opposée au mouvement, R = RN + f · crayon (un sens)', types: ['schema'], source: 'fiche_1 · Frottements solides ; cours 1 · étape 1 ; À retenir' },
          { id: 'c4', texte: 'Formule de la traînée fₓ = ½ × ρ × v² × S × Cₓ donnée : dire ce que représente chaque terme, avec son unité (un sens)', types: ['formule'], source: 'fiche_1 · tableau des unités ; À retenir ; série 1 · groupes 1 et 3' },
          { id: 'c5', texte: 'Définir la masse volumique ρ du fluide (kg·m−3) ; ρeau = 1 000 kg/m³, ρair ≈ 1 kg/m³', types: ['definition'], source: 'fiche_1 ; À retenir ; série 1 · diagnostic « Dans l\'eau, ρ = 1 000 kg/m³ »' },
          { id: 'c8', texte: 'Définir la portance : force vers le haut sur une aile, due à la différence de pression entre le dessous et le dessus', types: ['definition'], source: 'fiche_1 · Aile d\'avion ; activité · doc. 2 ; série 1 · « Portance »' },
          { id: 'c10', texte: 'Réflexe : vitesse en km/h ou maître-couple en cm² → convertir (÷ 3,6 ; × 10−4) avant de calculer fₓ', types: ['reflexe'], source: 'série 1 · diagnostics « Utilise la vitesse en m/s », « Utilise S en m² »' },
        ],
        cartes: [
          C('ec-1-frottements', 'schema', 'c1', 'modifiee', [
            { q: `${fig(FROT_Q)}<p>Un solide glisse sur un support. Dessine les forces qui correspondent à la réaction du support, avec les frottements.</p>`,
              r: `${fig(FROT)}${formule(`${V('R')} = ${V('R', 'N')} + ${V('f')}`)}<p><b>${V('R', 'N')}</b> : réaction normale, <b>⊥</b> au support (la réaction sans frottements)<br><b>${V('f')}</b> : frottements, <b>parallèles</b> au support, <b>opposés au glissement</b></p>` }], { outils: ['crayon'] }),
          C('ec-1-trainee', 'formule', 'c4', 'modifiee', [
            { q: `${formule('f<sub>x</sub> = ½ × ρ × v² × S × C<sub>x</sub>')}<p>Que représente chaque terme de la formule de la traînée ?</p>${UNITES}`,
              r: `<p>f<sub>x</sub> : traînée (force de frottement dans un fluide), en N<br>ρ : masse volumique du fluide, en kg·m<sup>−3</sup><br>v : vitesse, en ${MS}<br>S : maître-couple (surface vue de face), en m²<br>C<sub>x</sub> : coefficient de traînée, sans unité</p>` }]),
          C('ec-1-rho', 'definition', 'c5', 'modifiee', [
            { q: '<p>Qu\'est-ce que ρ dans la formule de la traînée ? Unité ? Donne la valeur de ρ<sub>eau</sub> avec son unité.</p>',
              r: '<p><b>La masse volumique du fluide</b>, en kg·m<sup>−3</sup>.</p><p>ρ<sub>eau</sub> = 1 000 kg/m³</p>' }]),
          C('ec-1-portance', 'definition', 'c8', 'validee', [
            { q: '<p>Qu\'est-ce que la portance d\'une aile d\'avion ? D\'où vient-elle ?</p>',
              r: '<p><b>La force vers le haut</b> qui permet à l\'avion de voler.</p><p>Elle vient de la <b>différence de pression</b> : l\'air passe plus vite au-dessus de l\'aile, la pression est plus forte sous l\'aile.</p>' },
            { q: '<p>Comment s\'appelle la force vers le haut exercée par l\'air sur une aile d\'avion, due à la différence de pression entre le dessous et le dessus de l\'aile ?</p>',
              r: '<p><b>La portance.</b></p><p>L\'autre force de l\'air sur l\'aile, opposée au mouvement, est la traînée.</p>' }]),
          C('ec-1-conversions', 'reflexe', 'c10', 'validee', [
            { q: `${formule('f<sub>x</sub> = ½ × ρ × v² × S × C<sub>x</sub>')}<p>Une vitesse en km/h et un maître-couple en cm² : que fais-tu avant de calculer la traînée ?</p>`,
              r: '<p><b>Je convertis</b> :</p><p>v en m/s : ÷ 3,6 ;<br>S en m² : × 10<sup>−4</sup> (1 cm² = 10<sup>−4</sup> m²).</p>' }]),
        ] },

      /* ---------- Module 2 · Travail d'une force ---------- */
      { id: 'm2a', module: 2, titre: 'Travail : définition et formule', apres: ['module_2a_cours'],
        competences: [
          { id: 'c1', texte: 'Définir le travail d\'une force : énergie transmise à un solide par cette force au cours d\'un déplacement, en J', types: ['definition'], source: 'fiche_2 · Définition (à connaître) ; À retenir' },
          { id: 'c2', texte: 'Calculer un travail : WAB(F) = F × AB × cos α, avec F en N, AB en m, α angle entre F et le déplacement · calculatrice', types: ['formule'], source: 'fiche_2 ; À retenir ; série 2 · groupe 1' },
          { id: 'c3', texte: 'Connaître cos 0° = 1, cos 90° = 0, cos 180° = −1', types: ['savoir'], source: 'À retenir du cours 2a ; fiche_2 · tableau du signe' },
        ],
        cartes: [
          C('ec-2a-travail', 'definition', 'c1', 'validee', [
            { q: '<p>Qu\'est-ce que le travail d\'une force ? Unité ?</p>',
              r: '<p><b>L\'énergie transmise à un solide par cette force au cours d\'un déplacement</b>, en joules (J).</p>' },
            { q: '<p>Comment s\'appelle l\'énergie transmise à un solide par une force au cours d\'un déplacement ? Symbole, unité ?</p>',
              r: `<p><b>Le travail de la force</b>, ${W('F')}, en joules (J).</p>${fig(TRAVAIL)}` }]),
          C('ec-2a-formule', 'formule', 'c2', 'modifiee', [
            { q: `<p>La formule qui donne le travail ${W('F')} d'une force constante ?</p>${UNITES}`,
              r: `${formule(`${W('F')} = F × AB × cos α`)}${unites('W en J ; F en N ; AB en m ;<br>α : angle entre la force et le déplacement (calculatrice en degrés)')}${fig(TRAVAIL)}` },
            { q: quoi(`une force constante ${V('F')}, de valeur F en N ; son point d'application va de A à B (AB en m) ; α, l'angle entre ${V('F')} et le déplacement`),
              r: `<p><b>Le travail de la force</b>, en J :</p>${formule(`${W('F')} = F × AB × cos α`)}` }]),
          C('ec-2a-cos', 'savoir', 'c3', 'validee', [
            { q: '<p>Que valent cos 0°, cos 90° et cos 180° ?</p>',
              r: '<p><b>cos 0° = 1</b> (force dans le sens du déplacement)<br><b>cos 90° = 0</b> (force ⊥ au déplacement)<br><b>cos 180° = −1</b> (force opposée au déplacement)</p>' }]),
        ] },
      { id: 'm2b', module: 2, titre: 'Travail moteur, résistant ou nul', apres: ['module_2b_cours'],
        competences: [
          { id: 'c1', texte: 'Définir un travail moteur : la force aide au déplacement, W > 0', types: ['definition'], source: 'fiche_2 · Signe du travail ; À retenir' },
          { id: 'c2', texte: 'Définir un travail résistant : la force s\'oppose au déplacement, W < 0', types: ['definition'], source: 'fiche_2 · Signe du travail ; À retenir' },
          { id: 'c3', texte: 'Donner les valeurs de α pour un travail nul (α = 90°), moteur (α < 90°), résistant (α > 90°)', types: ['savoir'], source: 'À retenir ; série 2 · groupe 2' },
        ],
        cartes: [
          C('ec-2b-moteur', 'definition', 'c1', 'validee', [
            { q: '<p>Qu\'est-ce qu\'un travail moteur ? Signe de W ?</p>',
              r: '<p><b>La force aide au déplacement</b> : W &gt; 0.</p>' },
            { q: '<p>Que signifie W &gt; 0 ?</p>',
              r: '<p><b>Un travail moteur</b> : la force aide au déplacement.</p>' }]),
          C('ec-2b-resistant', 'definition', 'c2', 'validee', [
            { q: '<p>Qu\'est-ce qu\'un travail résistant ? Signe de W ?</p>',
              r: '<p><b>La force s\'oppose au déplacement</b> : W &lt; 0.</p>' },
            { q: '<p>Que signifie W &lt; 0 ?</p>',
              r: '<p><b>Un travail résistant</b> : la force s\'oppose au déplacement.</p>' }]),
          C('ec-2b-signe', 'savoir', 'c3', 'validee', [
            { q: '<p>Une force fait un angle α avec le déplacement. Quelles sont les valeurs de α pour avoir :</p><p>un travail nul ?<br>un travail moteur ?<br>un travail résistant ?</p>',
              r: '<p><b>α = 90°</b> : travail nul, W = 0<br><b>α &lt; 90°</b> : travail moteur, W &gt; 0<br><b>α &gt; 90°</b> : travail résistant, W &lt; 0</p>' }]),
        ] },
      { id: 'm2c', module: 2, titre: 'Travail du poids', apres: ['module_2c_cours'],
        competences: [
          { id: 'c1', texte: 'Donner la formule du travail du poids : WAB(P) = m × g × h à la descente, −m × g × h à la montée (pas de calcul)', types: ['formule'], source: 'fiche_2 · Travail du poids ; À retenir ; série 2 · groupe 3' },
        ],
        cartes: [
          C('ec-2c-poids', 'formule', 'c1', 'validee', [
            { q: `<p>La formule qui donne le travail du poids ${W('P')} quand le solide descend de h ? Quand il monte de h ?</p>${UNITES}`,
              r: `${formule(`${W('P')} = m × g × h`)}<p style="text-align:center">à la descente (moteur)</p>${formule(`${W('P')} = −m × g × h`)}<p style="text-align:center">à la montée (résistant)</p>${unites('W en J ; m en kg ; g = 9,81 N/kg ;<br>h en m : la différence d\'altitude')}` },
            { q: quoi('un solide de masse m, en kg, qui descend d\'une hauteur h, en m ; g, en N/kg'),
              r: `<p><b>Le travail du poids</b>, en J (moteur) :</p>${formule(`${W('P')} = m × g × h`)}<p>À la montée : −m × g × h.</p>` }]),
        ] },
      { id: 'm2d', module: 2, titre: 'Force perpendiculaire au déplacement', apres: ['module_2d_cours'],
        competences: [
          { id: 'c1', texte: 'Savoir qu\'une force perpendiculaire au déplacement ne travaille pas (W = 0, sans calcul) ; exemple : P et RN sur une route horizontale', types: ['savoir'], source: 'fiche_2 · Force perpendiculaire ; À retenir ; série 2 · groupe 4' },
        ],
        cartes: [
          C('ec-2d-perp', 'savoir', 'c1', 'validee', [
            { q: '<p>Une force est perpendiculaire au déplacement. Que vaut son travail ? Comment le justifies-tu ?</p>',
              r: `<p><b>W = 0</b>, sans calcul :</p><p>« la force est ⊥ au déplacement donc W = 0 ».</p><p>Sur une route horizontale : ${W('P')} = 0 et ${W('R', 'N')} = 0.</p>` }]),
        ] },

      /* ---------- Module 3 · Énergie cinétique ---------- */
      { id: 'm3a', module: 3, titre: 'L\'énergie cinétique', apres: ['module_3a_cours'],
        competences: [
          { id: 'c1', texte: 'Définir l\'énergie cinétique par sa formule : Ec = ½ × m × v², Ec en J, m en kg, v en m·s−1', types: ['definition'], source: 'cours 3a · Définition ; fiche_3 · Définition (à connaître) ; À retenir' },
          { id: 'c3', texte: 'Réflexe : masse en g ou en tonnes → la convertir en kg (÷ 1 000 ; × 1 000)', types: ['reflexe'], source: 'fiche_3 ; À retenir ; série 3 · diagnostic g ou t non convertis' },
        ],
        cartes: [
          C('ec-3a-ec', 'definition', 'c1', 'modifiee', [
            { q: `<p>Donne la formule de l'énergie cinétique ${EC} d'un solide de masse m qui se déplace à la vitesse v.</p>${UNITES}`,
              r: `${formule(`${EC} = ½ × m × v²`)}${unites(`${EC} en J ; m en kg ; v en ${MS}`)}<p>Un solide immobile a une énergie cinétique nulle.</p>` },
            { q: quoi(`la masse m d'un solide, en kg, et sa vitesse v, en ${MS}`),
              r: `<p><b>Son énergie cinétique ${EC}</b>, en J :</p>${formule(`${EC} = ½ × m × v²`)}` }]),
          C('ec-3a-masse', 'reflexe', 'c3', 'validee', [
            { q: `<p>Une masse en g ou en tonnes : que fais-tu avant de calculer ${EC} ?</p>`,
              r: '<p><b>Je la convertis en kg</b> :</p><p>g → kg : ÷ 1 000 ;<br>tonnes → kg : × 1 000.</p>' }]),
        ] },
      { id: 'm3b', module: 3, titre: 'Vitesse en km/h', apres: ['module_3b_cours'],
        competences: [
          { id: 'c1', texte: 'Convertir une vitesse : v (m/s) = v (km/h) / 3,6 ; v (km/h) = v (m/s) × 3,6', types: ['formule'], source: 'fiche_3 · Vitesse en km/h ; À retenir ; série 3 · diagnostics « On divise par 3,6 », « on multiplie par 3,6 »' },
        ],
        cartes: [
          C('ec-3b-kmh', 'formule', 'c1', 'validee', [
            { q: '<p>Comment convertir une vitesse des km/h en m/s ? Et des m/s en km/h ?</p>',
              r: `${formule('v (m/s) = v (km/h) / 3,6')}${formule('v (km/h) = v (m/s) × 3,6')}${unites(`car 1 km/h = ${fr('1 000 m', '3 600 s')} = ${fr('1', '3,6')} m/s`)}` }]),
        ] },
      { id: 'm3c', module: 3, titre: 'Retrouver la vitesse', apres: ['module_3c_cours'],
        competences: [
          { id: 'c1', texte: 'Exprimer v à partir de Ec = ½ × m × v² : v = √(2 × Ec / m) (un sens)', types: ['formule'], source: 'fiche_3 · Retrouver la vitesse ; À retenir ; série 3 · groupe 2' },
        ],
        cartes: [
          C('ec-3c-vitesse', 'formule', 'c1', 'validee', [
            { q: `${formule(`${EC} = ½ × m × v²`)}<p>Exprime v.</p>`,
              r: `${formule(`v = ${rac(fr(`2 × ${EC}`, 'm'))}`)}${unites(`v en ${MS} ; ${EC} en J ; m en kg`)}` }]),
        ] },

      /* ---------- Module 4 · Théorème de l'énergie cinétique ---------- */
      { id: 'm4a', module: 4, titre: 'Théorème de l\'énergie cinétique', apres: ['module_4a_cours'],
        competences: [
          { id: 'c1', texte: 'Énoncer le théorème : ΔEc = Ec(B) − Ec(A) = Σ WAB, soit ½ m vB² − ½ m vA² = WAB(F1) + WAB(F2) + …', types: ['formule'], source: 'fiche_4 · Le théorème (à connaître) ; À retenir ; série 4' },
        ],
        cartes: [
          C('ec-4a-theoreme', 'formule', 'c1', 'validee', [
            { q: `<p>Le théorème de l'énergie cinétique, pour un solide qui va de A à B ?</p>${UNITES}`,
              r: `${formule(`Δ${EC} = ${EC}(B) − ${EC}(A) = Σ W<sub>AB</sub>`)}<p style="text-align:center">½ m ${v2(vB)} − ½ m ${v2(vA)}<br>= ${W('F', '1')} + ${W('F', '2')} + …</p>${unites(`énergies et travaux en J ; m en kg ; vitesses en ${MS}`)}` }]),
        ] },
      { id: 'm4b', module: 4, titre: 'Utilisation : chute', apres: ['module_4b_cours'],
        competences: [
          { id: 'c1', texte: 'Appliquer la méthode en 4 étapes : schéma, Ec(A) et Ec(B), travail de chaque force, théorème puis isoler l\'inconnue · crayon', types: ['methode'], source: 'fiche_4 · Méthode (comme au tableau) ; À retenir ; exercices 1 à 4, 18, 19' },
        ],
        cartes: [
          C('ec-4b-methode', 'methode', 'c1', 'validee', [
            { q: '<p>Comment résoudre un exercice avec le théorème de l\'énergie cinétique ? Les quatre étapes.</p>',
              r: `<ol><li><b>Schéma</b> : A, B, déplacement, chaque force et son angle α, les grandeurs à leur place (« ? » sur la grandeur cherchée).</li>` +
                `<li><b>${EC}(A)</b> et <b>${EC}(B)</b> : calculer celles qu'on peut (v en m/s).</li>` +
                `<li><b>Travail de chaque force</b> : ⊥ → 0 ; α = 180° → cos α = −1.</li>` +
                `<li><b>Théorème</b> ${EC}(B) − ${EC}(A) = Σ W, puis isoler l'inconnue.</li></ol>` }], { outils: ['crayon'] }),
        ] },
      { id: 'm4c', module: 4, titre: 'Utilisation : lancé vers le haut', apres: ['module_4c_cours'],
        competences: [
          { id: 'c2', texte: 'Réflexe : au sommet de la trajectoire, vB = 0 donc Ec(B) = 0', types: ['reflexe'], source: 'À retenir ; série 4 · diagnostic vB ≠ 0 au sommet' },
        ],
        cartes: [
          C('ec-4c-sommet', 'reflexe', 'c2', 'validee', [
            { q: `<p>Un objet lancé vers le haut arrive au sommet de sa trajectoire. Que valent sa vitesse ${vB} et ${EC}(B) ?</p>`,
              r: `<p><b>${vB} = 0</b>, donc <b>${EC}(B) = 0</b>.</p><p>Le théorème donne : 0 − ½ m ${v2(vA)} = −m g h.</p>` }]),
        ] },
      { id: 'm4d', module: 4, titre: 'Utilisation : freinage', apres: ['module_4d_cours'],
        competences: [
          { id: 'c3', texte: 'Dessiner les forces sur une voiture qui freine sur une route horizontale (P, RN, f) avec leur angle α · crayon', types: ['schema'], source: 'fiche_4 · schéma du freinage ; exercice 18 (outil schéma)' },
        ],
        cartes: [
          C('ec-4d-schema', 'schema', 'c3', 'validee', [
            { q: `${fig(FREIN_Q)}<p>Une voiture freine sur une route horizontale. Dessine les forces qui s'exercent sur elle et donne l'angle α de chacune avec le déplacement.</p>`,
              r: `${fig(FREIN_R)}<p>${V('P')} et ${V('R', 'N')} : <b>α = 90°</b>, travail nul.<br>${V('f')} : <b>α = 180°</b>, ${W('f')} = −f × AB.</p>` }], { outils: ['crayon'] }),
        ] },
      { id: 'm4f', module: 4, titre: 'Utilisation : démarrage', apres: ['module_4f_cours'],
        competences: [
          { id: 'c3', texte: 'Voiture qui accélère de A à B (P, RN, f, Fm) : écrire le théorème et l\'expression de chaque énergie et de chaque travail, avec cos α · crayon', types: ['methode'], source: 'fiche_4 · Utilisation : démarrage ; À retenir ; série 4 · diagnostic force motrice oubliée ; exercice 3' },
          { id: 'c4', texte: 'Balle lancée vers le haut à la vitesse v0 (P seul) : écrire le théorème, les énergies cinétiques (nulle au sommet) et le travail du poids pour trouver h · crayon', types: ['methode'], source: 'fiche_4 · Utilisation : lancé vers le haut ; À retenir ; série 4 · diagnostic vB ≠ 0 au sommet' },
        ],
        cartes: [
          C('ec-4f-acceleration', 'methode', 'c3', 'validee', [
            { q: `${fig(ACCEL_Q)}<p>Une voiture de masse m accélère de A à B sur une route horizontale. Écris le théorème de l'énergie cinétique, puis l'expression de chaque énergie et de chaque travail (donne cos α pour chaque force).</p>`,
              r: `${formule(`${EC}(B) − ${EC}(A) = ${W('P')} + ${W('R', 'N')} + ${W('f')} + ${W('F', 'm')}`)}<p>${EC}(A) = ½ m ${v2(vA)} ; ${EC}(B) = ½ m ${v2(vB)}<br>` +
                `${V('P')} : α = 90°, cos α = 0 → ${W('P')} = 0<br>${V('R', 'N')} : α = 90°, cos α = 0 → ${W('R', 'N')} = 0<br>` +
                `${V('f')} : α = 180°, cos α = −1 → ${W('f')} = −f × AB<br>${V('F', 'm')} : α = 0°, cos α = 1 → ${W('F', 'm')} = ${Fm} × AB</p>` }], { outils: ['crayon'] }),
          C('ec-4f-balle', 'methode', 'c4', 'nouvelle', [
            { q: `<div style="display:flex;align-items:center;gap:.8em">${fig(BALLE).replace('class="rev-fig"', 'class="rev-fig" style="flex:none;width:auto;margin:0"')}<p>Une balle de masse m est lancée vers le haut avec la vitesse v<sub>0</sub>. On cherche l'altitude h atteinte. Écris le théorème de l'énergie cinétique, les énergies cinétiques et le travail du poids.</p></div>`,
              r: `${formule(`${EC}(B) − ${EC}(A) = ${W('P')}`)}<p>${EC}(A) = ½ m v<sub>0</sub>²<br>${EC}(B) = 0 (au sommet, ${vB} = 0)<br>` +
                `${V('P')} : α = 180°, cos α = −1 → ${W('P')} = −m g h</p>${formule('0 − ½ m v<sub>0</sub>² = −m g h')}` }], { outils: ['crayon'] }),
        ] },
    ],
  });
})();
