/* ============================================================
   Page de suivi des audits (docs/audit/index.html), à partir de suivi.js.
   Chaque bouton copie une consigne complète, à coller dans n'importe quelle session.
   Dans une copie autonome (window.AUTONOME), les liens vers les rapports sont retirés.
   ============================================================ */
(function () {
  'use strict';
  const S = window.SUIVI, zone = document.getElementById('app');
  const NOMS = { 'a-auditer': 'À auditer', 'audit-en-cours': 'Audit commencé', 'choix': 'À toi : choix à faire', 'a-appliquer': 'Modifications à faire', 'a-verifier': 'À toi : avant/après à valider', 'termine': 'Terminé' };
  const DEBUT = `Dépôt xlallemand/applications-physique, branche ${S.branche} (travaille et pousse dessus). Lis docs/${S.serie || 'audit'}/METHODE.md, `;
  const par = e => S.apps.filter(a => a.etape === e), noms = l => l.map(a => a.dossier).join(', ');
  const lot = par('a-auditer').slice(0, S.lot), appliquer = par('a-appliquer'), cours = par('audit-en-cours'), toi = par('choix').concat(par('a-verifier'));
  // même ordre que docs/outils/audit/suivi.py
  const suite = appliquer.length ? `Appliquer tes choix : ${noms(appliquer)}` : cours.length ? `Terminer l'audit commencé : ${noms(cours)}` : lot.length ? `Auditer le lot suivant : ${noms(lot)}` : 'Rien à faire pour Claude';
  const lien = a => a.etape === 'a-auditer' || a.etape === 'audit-en-cours' || window.AUTONOME || a.rapport === false ? '' : ` · <a href="${a.dossier}/index.html">ouvrir le rapport</a>`;
  const ligne = a => `<tr><td><b>${a.titre}</b><br><span class="au-ou">${a.dossier}${lien(a)}${a.note ? `<br>${a.note}` : ''}</span></td>
    <td><span class="au-eti ${/^À toi/.test(NOMS[a.etape]) ? 'haute' : a.etape === 'a-auditer' ? '' : 'type'}">${NOMS[a.etape]}</span></td>
    <td>${a.etape === 'a-auditer' ? `<button type="button" data-app="${a.dossier}" aria-label="Copier la consigne pour auditer ${a.titre}">Copier</button>` : ''}</td></tr>`;
  zone.innerHTML = `<h1>${S.titre || 'Suivi des audits'}</h1><p class="au-ou">Mis à jour le ${S.maj}, branche ${S.branche}</p>
    <div class="au-carte"><p><b>${par('termine').length}\u00a0/\u00a0${S.apps.length}</b> applications terminées, ${toi.length} en attente de tes choix.</p>
      <p><span class="au-lab">Prochaine étape pour Claude.</span> ${suite}</p>
      <div class="au-choix"><button type="button" class="principal" data-app="">Copier la consigne</button></div>
      <p class="au-ou">Colle-la dans n'importe quelle session. Pour tes choix, le texte de « Copier mes choix » d'un rapport suffit, sans rien ajouter.</p></div>
    ${S.apps.map(a => a.groupe).filter((g, i, l) => l.indexOf(g) === i).map(g => `<section class="au-carte"><h2>${g}</h2><table>${S.apps.filter(a => a.groupe === g).map(ligne).join('')}</table></section>`).join('')}
    ${S.jauge.length ? `<section class="au-carte"><h2>Consommation hebdomadaire</h2><table>${S.jauge.map(j => `<tr><td>${j.date}</td><td>${j.quoi}</td><td>${j.avant} → ${j.apres} %</td></tr>`).join('')}</table></section>` : ''}`;
  zone.querySelectorAll('button').forEach(b => {
    const nom = b.textContent;
    b.onclick = async () => {
      const t = DEBUT + (b.dataset.app ? `puis fais l'audit de ${b.dataset.app}.` : 'puis fais la prochaine action du suivi.');
      let ok = false;
      try { await navigator.clipboard.writeText(t); ok = true; } catch (e) {
        // fichier ouvert sans serveur : copie par une zone de texte
        const z = document.createElement('textarea'); z.value = t; document.body.appendChild(z); z.select();
        try { ok = document.execCommand('copy'); } catch (er) { /* refusée */ }
        z.remove();
      }
      if (!ok) window.prompt('Copie ce texte :', t);
      b.textContent = ok ? '✓ Copié' : nom;
      setTimeout(() => { b.textContent = nom; }, 1800);
    };
  });
})();
