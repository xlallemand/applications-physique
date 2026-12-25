/* ============================================================
   Constructions de l'image A′B′ d'un objet AB par une lentille convergente
   (application « Images et couleurs »), sur les outils de « Lunette astronomique » :
   LA.grille, LA.tracer (construction.js), LA.sitAlg, LA.objetImage (algebrique.js).
   Coordonnées en carreaux, centre optique O en (0, 0), la lumière va de gauche à droite.

   IC.RAYONS                     les trois rayons particuliers : 'parallele', 'centre', 'foyer' (nom, regle)
   IC.rayon(sit, type)           rayon particulier issu de B → { I (sur la lentille), e (direction de sortie) }
   IC.REELLES, IC.LOUPES         situations tirées par LA.tirerSit(…) (images sur un nœud ou un demi-nœud)
   IC.nature(sit)                { reelle, droite, taille: 'grande' | 'petite' | 'egale' }

   IC.figRayon(type)             figure d'un rayon particulier (code HTML)
   IC.figImage(sit, o)           construction terminée (code HTML) ; o.etape 1 à 4 : 1er rayon, 2e rayon, B′, A′B′ ;
                                 o.types : rayons tracés

   IC.Planche(sit, o)            figure où l'élève construit ; o = { sansFoyers, sansObjet, image (déjà dessinée),
                                 ecran (écran dessiné en A′), rayons (déjà tracés), aria }
     .place()                    emplacement de la figure dans un énoncé (HTML)
     .monter(zone)               ou montage direct (figure d'une série)
     .rayon(type)                partie : tracer la suite d'un rayon particulier
     .rayonVersImage(yI, q)      partie : tracer la suite d'un rayon quelconque issu de B (il passe par B′) ; q : consigne
     .croisement()               partie (choix) : les rayons qui sortent se croisent-ils ?
     .pointB(), .piedA()         parties : placer B′ (croisement des rayons), puis A′
     .pointBEcran()              partie : B′ sur l'écran (o.ecran), au bout du rayon qui passe par O
     .imageCalculee()            partie : placer B′ à partir de OA′ et A′B′ calculés
     .foyer(s, o)                partie : placer F′ (s = 1) ou F (s = −1) ; o.lire : foyer à trouver avec le rayon tracé
     .construction(types)        les parties d'une construction complète (deux rayons, B′, A′)
     Les parties d'une planche se font dans l'ordre où elles sont créées ; avec « Afficher tout le
     cours », la suivante attend que la précédente soit finie.
   ============================================================ */
(function () {
  'use strict';
  const LA = window.LA, IC = window.IC, V = OPT.V;
  const { fmt, bar } = LA;

  const RAYONS = {
    parallele: { nom: 'parallèle à l\'axe optique', regle: 'Un rayon parallèle à l\'axe optique ressort en passant par le foyer image F′.' },
    centre: { nom: 'qui passe par O', regle: 'Un rayon qui passe par le centre optique O n\'est pas dévié.' },
    foyer: { nom: 'qui passe par le foyer objet F', regle: 'Un rayon qui passe par le foyer objet F ressort parallèle à l\'axe optique.' },
  };
  const REELLES = [
    { f: 2, a: -6, h: [2, 3] }, { f: 2, a: -4, h: [1.5, 2] }, { f: 3, a: -6, h: [1.5, 2] }, { f: 2, a: -3, h: [1, 1.5] },
    { f: 3, a: -7.5, h: [1.5, 3] }, { f: 2.5, a: -5, h: [1.5, 2] }, { f: 3, a: -4.5, h: [1, 1.5] }, { f: 3, a: -9, h: [2, 3] },
  ];
  // image réelle plus petite, plus grande
  const PETITES = REELLES.filter(s => -s.a > 2 * s.f), GRANDES = REELLES.filter(s => -s.a < 2 * s.f);
  const LOUPES = [
    { f: 4, a: -2, h: [1, 1.5] }, { f: 3, a: -1.5, h: [1, 1.5] }, { f: 3, a: -2, h: [1] }, { f: 5, a: -2.5, h: [1, 1.5] }, { f: 6, a: -3, h: [1, 1.5] },
  ];

  function rayon(sit, type) {
    const B = [sit.a, sit.h];
    if (type === 'parallele') return { I: [0, sit.h], e: V.norm([sit.f, -sit.h]) };
    if (type === 'centre') return { I: [0, 0], e: V.norm(V.mul(B, -1)) };
    // par F : le rayon arrive sur la lentille à la hauteur de B′
    return { I: [0, sit.hp], e: [1, 0] };
  }
  function nature(sit) {
    const g = Math.abs(sit.g);
    return { reelle: sit.ap > 0, droite: sit.g > 0, taille: Math.abs(g - 1) < 1e-6 ? 'egale' : g > 1 ? 'grande' : 'petite' };
  }

  /* ============================================================
     CADRE ET TRACÉS
     ============================================================ */
  function options(sit, o) {
    o = o || {};
    const H = Math.max(Math.abs(sit.h), Math.abs(sit.hp), 1.6) + 0.5, k = 24 / (o.pas || LA.pasFigure() + 2);
    // F′ écrit au-dessus de l'axe, à droite du foyer : les rayons qui sortent passent en dessous
    return { places: { 'F′': [sit.f + 0.42 * k, 0.5 * k] }, lentilles: [{ x: 0, f: sit.f, h: H, foyers: !o.sansFoyers }], xmin: Math.min(sit.a, sit.ap, -sit.f) - 1.4,
      xmax: Math.max(sit.ap, sit.f, 2.5) + (sit.ap > 0 ? 1.7 : 2.2), ymax: H + (o.ecran ? 1.2 : 0.6), pas: o.pas || LA.pasFigure() + 2, largeurMax: o.largeurMax || 640,
      aria: o.aria || 'Lentille convergente et objet AB sur un quadrillage' };
  }
  // rayon issu de B jusqu'à la lentille (dans la loupe, le rayon « par F » semble venir de F : pointillés de F à B)
  function incident(F, cal, sit, I, type) {
    const B = [sit.a, sit.h];
    if (type === 'foyer' && sit.a > -sit.f) F.rayon(cal, [-sit.f, 0], B, { virtuel: true, fleche: 0 });
    F.rayon(cal, B, I);
  }
  const emergent = (F, cal, I, e) => F.rayon(cal, I, F.bord(I, e));
  // prolongement d'un rayon de sortie jusqu'à l'image virtuelle
  const prolonge = (F, sit, I) => F.rayon('rayons', I, [sit.ap, sit.hp], { virtuel: true, fleche: 0 });

  function figRayon(type) {
    const sit = LA.sitAlg({ f: 2, a: -4, h: 1.5 }), r = rayon(sit, type);
    return LA.dessin(Object.assign(options(sit), { largeurMax: 380, aria: RAYONS[type].regle }), F => {
      F.point('textes', [sit.a, sit.h], 'B');
      incident(F, 'rayons', sit, r.I, type); emergent(F, 'rayons', r.I, r.e);
    });
  }
  function figImage(sit, o) {
    o = o || {};
    const etape = o.etape || 4, types = o.types || ['parallele', 'centre'], virtuelle = sit.ap < 0;
    return LA.dessin(Object.assign(options(sit, o), { aria: o.aria || 'Construction de l\'image A′B′ de l\'objet AB' }), F => {
      LA.objetImage(F, sit, { image: etape >= 4 });
      types.slice(0, etape === 1 ? 1 : 3).forEach(t => {
        const r = rayon(sit, t);
        incident(F, 'rayons', sit, r.I, t); emergent(F, 'rayons', r.I, r.e);
        if (virtuelle && etape >= 3) prolonge(F, sit, r.I);
      });
      if (etape === 3) nommerB(F, sit);
    });
  }
  function nommerB(F, sit) {
    const k = 24 / F.pas;
    F.S.cercle('textes', F.c([sit.ap, sit.hp]), 4.5, 'opt-pose');
    F.texte('textes', sit.ap < 0 ? [sit.ap - 0.5 * k, sit.hp - 0.15] : [sit.ap + 0.55 * k, sit.hp + 0.42 * k], 'B′', { cls: 'opt-nom-pt la-opt-image' });
  }

  /* ============================================================
     PLANCHE : la figure que l'élève complète
     ============================================================ */
  let nPlanche = 0;
  function Planche(sit, o) {
    if (!(this instanceof Planche)) return new Planche(sit, o);
    this.sit = sit; this.o = o || {}; this.F = null;
    this.id = 'ic-planche-' + (++nPlanche);
    this.traces = [];             // rayons tracés : { I }
    this.nb = 0; this.faits = 0; this.attente = []; this.finir = [];
  }
  const P = Planche.prototype;

  P.monter = function (zone) {
    if (this.F) return this.F;
    const { sit, o } = this, div = LA.el('div', 'la-cons-fig');
    zone.appendChild(div);
    // la figure reste visible en haut de l'écran pendant toutes les étapes (styles : ic.css)
    const bloc = zone.closest('.crs-enonce, [data-a="fig"]');
    if (bloc) bloc.classList.add('ic-collee');
    const F = this.F = LA.grille(div, options(sit, o)), vb = F.S.svg.viewBox.baseVal;
    div.style.setProperty('--ic-ratio', (vb.width / vb.height).toFixed(3));   // largeur limitée par la hauteur disponible (ic.css)
    if (o.ecran) {
      const h = Math.abs(sit.hp) + 0.6;
      F.S.ligne('deco', F.c([sit.ap, -h]), F.c([sit.ap, h]), 'ic-ecran');
      F.texte('textes', [sit.ap, h + 0.4], 'écran', { cls: 'la-opt-etiq' });
    }
    LA.objetImage(F, sit, { image: !!o.image });
    (o.rayons || []).forEach(t => this.tracer(rayon(sit, t), t));
    return F;
  };
  P.place = function () { return LA.outil(div => this.monter(div)).replace('<div class="la-outil"', `<div class="la-outil" id="${this.id}"`); };
  P.figure = function () { return this.F || this.monter(document.getElementById(this.id)); };
  // rayon complet dessiné (incident et émergent)
  P.tracer = function (r, type) {
    const F = this.F, sit = this.sit;
    incident(F, 'rayons', sit, r.I, type); emergent(F, 'rayons', r.I, r.e);
    this.traces.push(r);
    if (this.prolonges) prolonge(F, sit, r.I);
  };
  P.prolonger = function () {
    if (this.prolonges || this.sit.ap > 0) return;
    this.prolonges = true;
    this.traces.forEach(r => prolonge(this.F, this.sit, r.I));
  };

  /* Une partie de la planche. etape = { monter(zone, api, F) → { arreter() } , reponse() (dessine la réponse) }
     (« Afficher la réponse » termine d'abord les parties précédentes) */
  P.partie = function (q, solution, etape) {
    const n = this.nb++, pl = this;
    return {
      type: 'perso', q, solution,
      monter(zone, api) {
        let outil = null, fini = false;
        const attente = LA.el('p', 'la-aide-t', 'Termine d\'abord l\'étape précédente sur la figure.');
        const clore = () => { fini = true; attente.remove(); pl.faits = n + 1; const a = pl.attente[n + 1]; pl.attente[n + 1] = null; if (a) a(); };
        pl.finir[n] = () => { if (fini) return; if (outil && outil.arreter) outil.arreter(); etape.reponse(pl.figure()); clore(); };
        const activer = () => {
          if (fini) return;
          attente.remove();
          outil = etape.monter(zone, {
            erreur: d => { if (!fini) api.erreur(d); },
            reussi() { if (fini) return; if (outil && outil.arreter) outil.arreter(); etape.reponse(pl.figure()); clore(); api.reussi(); },
          }, pl.figure());
        };
        if (pl.faits === n) activer(); else { zone.appendChild(attente); pl.attente[n] = activer; }
        return { montrer() { for (let i = pl.faits; i <= n; i++) if (pl.finir[i]) pl.finir[i](); } };
      },
    };
  };
  // partie où l'on touche la figure : juger(P) → true (juste) ou diagnostic
  P.toucher = function (q, aide, solution, juger, reponse) {
    return this.partie(q, solution, {
      reponse,
      monter(zone, api, F) {
        let actif = true;
        const p = LA.el('p', 'la-aide-t', aide);
        if (aide) zone.appendChild(p);
        OPT.surAppui(F.S.svg, evt => {
          if (!actif) return;
          const v = juger(F.toucher(evt), F);
          if (v === true) api.reussi(); else api.erreur(v);
        });
        return { arreter() { actif = false; p.remove(); } };
      },
    });
  };
  // partie où l'on trace la fin d'un rayon : r = { I, e }
  P.tracerFin = function (q, solution, r, type, diag) {
    const pl = this;
    return this.partie(q, solution, {
      reponse: () => pl.tracer(r, type),
      monter(zone, api, F) {
        const g = OPT.svgEl('g', null, F.S.calque('rayons')), cmd = LA.el('div');
        incident(F, g, pl.sit, r.I, type);
        zone.appendChild(cmd);
        const tr = LA.tracer(F, cmd, { I: r.I, juste: r.e, incident: V.sub(r.I, [pl.sit.a, pl.sit.h]), diag, surJuste: () => api.reussi(), surErreur: d => api.erreur(d) });
        return { arreter() { tr.montrer(); g.remove(); } };
      },
    });
  };

  /* ---------- les rayons ---------- */
  P.rayon = function (type) {
    const sit = this.sit, r = rayon(sit, type), B = [sit.a, sit.h], droit = V.norm(V.sub(r.I, B)), versFp = V.norm(V.sub([sit.f, 0], r.I));
    const meme = (P1, d) => Math.abs(V.cross(V.norm(V.sub(P1, r.I)), d)) < 0.06;
    const q = type === 'foyer' && sit.a > -sit.f ? 'Trace la suite du rayon issu de B qui semble venir du <b>foyer objet F</b>.'
      : `Trace la suite du rayon issu de B <b>${RAYONS[type].nom}</b>.`;
    return this.tracerFin(q, `<p>${RAYONS[type].regle}</p>`, r, type, p => {
      if (type !== 'centre' && meme(p, droit)) return `Seul le rayon qui passe par O n'est pas dévié. ${RAYONS[type].regle}`;
      if (type === 'foyer' && meme(p, versFp)) return `C'est le rayon parallèle à l'axe qui ressort par F′. ${RAYONS.foyer.regle}`;
      return RAYONS[type].regle;
    });
  };
  P.rayonVersImage = function (yI, q) {
    const sit = this.sit, I = [0, yI], B = [sit.a, sit.h], droit = V.norm(V.sub(I, B));
    return this.tracerFin(q || 'Trace la suite de ce rayon quelconque issu de B.', '<p>Tous les rayons issus de B passent, après la lentille, par son image B′.</p>', { I, e: V.norm(V.sub([sit.ap, sit.hp], I)) }, '', p => {
      const v = V.norm(V.sub(p, I));
      if (Math.abs(V.cross(v, droit)) < 0.06) return 'Ce rayon ne passe pas par O : il est dévié. Où vont tous les rayons issus de B ?';
      if (Math.abs(V.cross(v, V.norm(V.sub([sit.f, 0], I)))) < 0.06) return 'Seul un rayon parallèle à l\'axe ressort par F′. Où vont tous les rayons issus de B ?';
      return 'B′ est l\'image de B : tous les rayons issus de B passent par B′ après la lentille.';
    });
  };
  P.croisement = function () {
    const virt = this.sit.ap < 0;
    return { type: 'choix', q: 'Après la lentille, les deux rayons qui sortent :', bonne: virt ? 'e' : 'c', options: [LA.o('c', 'se croisent en un point'), LA.o('e', 's\'écartent l\'un de l\'autre')],
      indices: { c: 'Suis les deux rayons à droite de la lentille : ils s\'éloignent l\'un de l\'autre.', e: 'Suis les deux rayons à droite de la lentille : ils se rejoignent.' },
      solution: virt ? '<p>Ils ne se croisent pas : aucune image sur un écran. On les prolonge <b>en arrière</b>, en pointillés : l\'image est <b>virtuelle</b>.</p>' : '<p>Ils se croisent en B′ : l\'image est <b>réelle</b>, on peut la recueillir sur un écran.</p>' };
  };

  /* ---------- B′, A′ ---------- */
  P.pointB = function () {
    const sit = this.sit, pl = this, Bi = [sit.ap, sit.hp], virt = sit.ap < 0;
    return this.toucher(virt ? 'Les rayons sont prolongés en pointillés. Touche la figure à l\'endroit de <b>B′</b>.' : 'Touche la figure à l\'endroit de <b>B′</b>, image de B.', '',
      virt ? '<p>B′ est à l\'intersection des <b>prolongements</b> des rayons qui sortent de la lentille.</p>' : '<p>B′ est à l\'intersection des rayons qui sortent de la lentille.</p>',
      p => {
        if (V.len(V.sub(p, Bi)) <= 0.5) return true;
        if (Math.abs(p[1]) < 0.45) return 'Ce point est sur l\'axe optique. B′ est le croisement de deux rayons, pas d\'un rayon et de l\'axe.';
        if (V.len(V.sub(p, [sit.a, sit.h])) <= 0.5) return 'C\'est B, l\'objet. Son image B′ est le point où se croisent les rayons <b>qui sortent</b> de la lentille.';
        if (virt && p[0] > 0) return 'À droite de la lentille, les rayons s\'écartent. Cherche le croisement de leurs prolongements, à gauche.';
        return virt ? 'B′ est au croisement des pointillés.' : 'B′ est au croisement des rayons qui sortent de la lentille.';
      }, F => { pl.prolonger(); if (!pl.bPose) { pl.bPose = true; nommerB(F, sit); } });
  };
  // écran : B′ est le point de l'écran touché par le rayon qui passe par O (l'image A′B′ est alors dessinée)
  P.pointBEcran = function () {
    const sit = this.sit;
    return this.toucher('Touche l\'écran à l\'endroit de <b>B′</b>, image de B.', '', '<p>L\'image est nette sur l\'écran : tous les rayons issus de B s\'y rejoignent en B′. Le rayon qui passe par O y arrive aussi.</p>', p => {
      if (Math.abs(p[0] - sit.ap) > 0.6) return 'L\'image est nette sur l\'écran : B′ est sur l\'écran.';
      return Math.abs(p[1] - sit.hp) <= 0.5 ? true : 'B′ est au point où le rayon issu de B touche l\'écran.';
    }, F => LA.objetImage(F, sit, { objet: false }));
  };
  P.piedA = function () {
    const sit = this.sit;
    return this.toucher('Touche l\'axe optique à l\'endroit de <b>A′</b>, image de A.', '', '<p>A est sur l\'axe, donc A′ aussi : A′ est à la verticale de B′.</p>', p => {
      if (Math.abs(p[1]) > 0.6) return 'A est sur l\'axe optique : son image A′ aussi.';
      return Math.abs(p[0] - sit.ap) <= 0.5 ? true : 'A′ est sur l\'axe optique, à la verticale de B′.';
    }, F => {
      const k = 24 / F.pas;
      F.fleche('textes', [sit.ap, 0], [sit.ap, sit.hp], 'opt-image');
      F.texte('textes', sit.ap < 0 ? [sit.ap - 0.5 * k, 0.45 * k] : [sit.ap + 0.5 * k, 0.5 * k], 'A′', { cls: 'opt-nom-pt la-opt-image' });
    });
  };
  // image placée à partir des valeurs calculées (OA′ et A′B′ en cm)
  P.imageCalculee = function () {
    const sit = this.sit, e = sit.ech, OAp = `${bar('OA′')} = ${LA.signe(sit.ap * e)} cm`, ApBp = `${bar('A′B′')} = ${LA.signe(sit.hp * e)} cm`;
    return this.toucher(`Place <b>B′</b> sur la figure avec tes résultats : ${OAp} et ${ApBp}${e === 1 ? ' (1 carreau = 1 cm)' : ` (1 carreau ↔ ${fmt(e)} cm)`}.`, '',
      `<p>${bar('OA′')} ${sit.ap > 0 ? '> 0 : à droite de O' : '< 0 : à gauche de O'} ; ${bar('A′B′')} ${sit.hp > 0 ? '> 0 : au-dessus de l\'axe' : '< 0 : sous l\'axe'}.</p>`, p => {
        const dx = Math.abs(p[0] - sit.ap) <= 0.5, dy = Math.abs(p[1] - sit.hp) <= 0.5;
        if (dx && dy) return true;
        if (Math.abs(p[0] + sit.ap) <= 0.5) return `${bar('OA′')} ${sit.ap > 0 ? '> 0 : l\'image est à droite de O' : '< 0 : l\'image est à gauche de O'}.`;
        if (dx && Math.abs(p[1] + sit.hp) <= 0.5) return `${bar('A′B′')} ${sit.hp > 0 ? '> 0 : B′ est au-dessus de l\'axe' : '< 0 : B′ est sous l\'axe'}.`;
        if (dx) return `B′ est à ${fmt(Math.abs(sit.hp))} carreau${Math.abs(sit.hp) >= 2 ? 'x' : ''} de l'axe optique.`;
        return `Compte ${fmt(Math.abs(sit.ap))} carreaux à partir de O pour trouver A′ ; B′ est à la verticale de A′.`;
      }, F => LA.objetImage(F, sit, { objet: false }));
  };

  /* ---------- foyers ---------- */
  P.foyer = function (s, o) {
    o = o || {};
    const sit = this.sit, x = s * sit.f, nom = s > 0 ? 'F′' : 'F', e = sit.ech;
    return this.toucher(`Touche l'axe optique à l'endroit du <b>foyer ${s > 0 ? 'image F′' : 'objet F'}</b>.`, o.lire ? '' : `f′ = ${fmt(sit.f * e)} cm ; ${e === 1 ? '1 carreau = 1 cm' : `1 carreau ↔ ${fmt(e)} cm`}.`,
      o.lire ? '<p>Le rayon parallèle à l\'axe ressort par F′ : F′ est le point où ce rayon coupe l\'axe optique.</p>' : `<p>${s > 0 ? 'F′ est après la lentille' : 'F est avant la lentille'}, à la distance f′ de O.</p>`, p => {
        if (Math.abs(p[1]) > 0.6) return 'Les foyers sont sur l\'axe optique.';
        if (Math.abs(p[0] - x) <= 0.4) return true;
        if (Math.abs(p[0] + x) <= 0.4) return s > 0 ? 'F′, le foyer image, est après la lentille, du côté où va la lumière.' : 'F, le foyer objet, est avant la lentille, du côté d\'où vient la lumière.';
        return o.lire ? 'Suis le rayon qui était parallèle à l\'axe : après la lentille, il coupe l\'axe optique en F′.' : `${nom} est à ${fmt(sit.f)} carreaux de O${e === 1 ? '' : ` (${fmt(sit.f * e)} cm)`}.`;
      }, F => {
        F.S.ligne('deco', F.c([x, -0.25]), F.c([x, 0.25]), 'opt-foyer');
        const k = 24 / F.pas;
        F.texte('deco', s > 0 ? [x + 0.42 * k, 0.5 * k] : [x, -0.62], nom, { cls: 'opt-nom-pt' });
      });
  };

  P.construction = function (types) {
    return (types || ['parallele', 'centre']).map(t => this.rayon(t)).concat(this.sit.ap < 0 ? [this.croisementVirtuel()] : [], [this.pointB(), this.piedA()]);
  };
  // image virtuelle : la question « se croisent-ils ? » fait partie de la planche (elle déclenche les prolongements)
  P.croisementVirtuel = function () {
    const pl = this, c = this.croisement();
    return this.partie(c.q, c.solution, {
      reponse: () => pl.prolonger(),
      monter(zone, api) {
        const box = LA.el('div');
        zone.appendChild(box);
        const ctx = LA.PARTIES.choix(box, c, { fini: () => false, reussi: () => api.reussi(), erreur: d => api.erreur(d) });
        return { arreter: () => ctx.montrer() };
      },
    });
  };

  Object.assign(IC, { RAYONS, REELLES, PETITES, GRANDES, LOUPES, rayonDe: rayon, nature, figRayon, figImage, Planche });
})();
