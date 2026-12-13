/* ============================================================
   Lisibilité en projection : facteur d'agrandissement des figures
   PROJ.k() → 1 en temps normal ; > 1 sur ordinateur pour les pages
   marquées <html class="projection"> (voir assets/projection.css).
   Une figure dessinée à la taille de son cadre (viewBox = largeur × hauteur
   en pixels) se dessine dans un viewBox divisé par k : textes, traits et
   schémas grossissent d'autant, sans rien changer au dessin.
   ============================================================ */
window.PROJ = {
  K: 1.45,
  k() {
    return document.documentElement.classList.contains('projection') && matchMedia('(min-width: 900px)').matches ? this.K : 1;
  }
};
