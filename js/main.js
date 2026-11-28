/* ==========================================================================
   DM STUDIO — Script principal (Navigation & Menu 3 lignes)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.getElementById('menuToggleBtn');
  const drawer = document.getElementById('allServicesDrawer');

  if (menuBtn && drawer) {
    const closeDrawer = () => {
      drawer.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    };

    const toggleDrawer = (e) => {
      e.stopPropagation();
      const isOpen = drawer.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    };

    menuBtn.addEventListener('click', toggleDrawer);

    // Fermer en cliquant à l'extérieur
    document.addEventListener('click', (e) => {
      if (!drawer.contains(e.target) && !menuBtn.contains(e.target)) {
        closeDrawer();
      }
    });

    // Fermer avec la touche Échap
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDrawer();
      }
    });

    // Fermer après clic sur un lien interne
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
  }
});
