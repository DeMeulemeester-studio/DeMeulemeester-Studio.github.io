/* ==========================================================================
   DM STUDIO — Générateur de Devis Interactif (GitHub Pages Ready)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('devisForm');
  if (!form) return;

  const checkboxes = Array.from(document.querySelectorAll('input[name="services"]'));
  const summaryList = document.getElementById('summaryList');
  const summaryTotal = document.getElementById('summaryTotal');
  const patrimoineNote = document.getElementById('patrimoineNote');
  const copyBtn = document.getElementById('copySummaryBtn');
  const modal = document.getElementById('devisModal');
  const modalPreview = document.getElementById('modalPreview');
  const modalMailtoBtn = document.getElementById('modalMailtoBtn');
  const closeModalBtn = document.getElementById('closeModalBtn');

  const CONTACT_EMAIL = 'bonjour@sitevraimentsuper.fr';

  // Pré-sélectionner un service si passé dans l'URL (?service=...)
  const params = new URLSearchParams(window.location.search);
  const preselected = params.get('service');
  if (preselected) {
    const target = checkboxes.find((cb) => cb.value === preselected);
    if (target) {
      target.checked = true;
    }
  }

  const formatEuro = (val) => `${val.toLocaleString('fr-FR')} €`;

  const getSelectedServices = () =>
    checkboxes
      .filter((cb) => cb.checked)
      .map((cb) => ({
        slug: cb.value,
        label: cb.dataset.label,
        min: Number(cb.dataset.min || 0),
        max: Number(cb.dataset.max || 0),
        unit: cb.dataset.unit || '',
        isFree: cb.dataset.free === 'true',
      }));

  const updateSummary = () => {
    checkboxes.forEach((cb) => {
      const card = cb.closest('.service-checkbox-card');
      if (card) card.classList.toggle('is-selected', cb.checked);
    });

    const selected = getSelectedServices();

    if (selected.length === 0) {
      summaryList.innerHTML =
        '<p class="summary-empty">Sélectionnez un ou plusieurs services pour afficher votre estimation.</p>';
      summaryTotal.textContent = 'Sur mesure';
      patrimoineNote.classList.remove('visible');
      return;
    }

    let minTotal = 0;
    let maxTotal = 0;
    let hasPatrimoine = false;

    summaryList.innerHTML = selected
      .map((item) => {
        if (item.isFree) {
          hasPatrimoine = true;
          return `<div class="summary-item">
            <span>${item.label}</span>
            <span class="summary-item-price">Gratuit</span>
          </div>`;
        }
        minTotal += item.min;
        maxTotal += item.max;
        const rangeText = `${formatEuro(item.min)} – ${formatEuro(item.max)}${item.unit ? ' ' + item.unit : ''}`;
        return `<div class="summary-item">
          <span>${item.label}</span>
          <span class="summary-item-price">${rangeText}</span>
        </div>`;
      })
      .join('');

    if (minTotal === 0 && maxTotal === 0 && hasPatrimoine) {
      summaryTotal.textContent = '1er bilan offert';
    } else {
      summaryTotal.textContent = `${formatEuro(minTotal)} – ${formatEuro(maxTotal)}`;
    }

    patrimoineNote.classList.toggle('visible', hasPatrimoine);
  };

  const buildSummaryText = () => {
    const selected = getSelectedServices();
    const nom = document.getElementById('clientName').value.trim() || '(Non renseigné)';
    const email = document.getElementById('clientEmail').value.trim() || '(Non renseigné)';
    const phone = document.getElementById('clientPhone').value.trim() || '(Non renseigné)';
    const horizon = document.getElementById('projectHorizon').value;
    const message = document.getElementById('projectMessage').value.trim() || '(Aucun détail supplémentaire)';

    const servicesLines =
      selected.length > 0
        ? selected
            .map((s) =>
              s.isFree
                ? `- ${s.label} (1er bilan gratuit & confidentiel)`
                : `- ${s.label} (${formatEuro(s.min)} – ${formatEuro(s.max)} ${s.unit})`
            )
            .join('\n')
        : '- Aucun service sélectionné';

    return [
      'DEMANDE DE DEVIS — DM STUDIO',
      '----------------------------------------',
      `Nom / Entreprise : ${nom}`,
      `Email : ${email}`,
      `Téléphone : ${phone}`,
      `Horizon souhaité : ${horizon}`,
      '',
      'Services sélectionnés :',
      servicesLines,
      '',
      `Estimation indicative : ${summaryTotal.textContent}`,
      '',
      'Message :',
      message,
    ].join('\n');
  };

  checkboxes.forEach((cb) => cb.addEventListener('change', updateSummary));
  updateSummary();

  // Copier le récapitulatif dans le presse-papiers
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = buildSummaryText();
      try {
        await navigator.clipboard.writeText(text);
        const original = copyBtn.textContent;
        copyBtn.textContent = 'Récapitulatif copié !';
        setTimeout(() => {
          copyBtn.textContent = original;
        }, 2200);
      } catch {
        alert('Impossible de copier automatiquement. Utilisez le bouton d’envoi par e-mail.');
      }
    });
  }

  // Soumission du formulaire -> Modale + mailto pré-rempli
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const selected = getSelectedServices();
    if (selected.length === 0) {
      alert('Veuillez sélectionner au moins un service avant d’envoyer votre demande.');
      return;
    }

    const summaryText = buildSummaryText();
    modalPreview.textContent = summaryText;

    const subject = encodeURIComponent('Demande de devis — DM Studio');
    const body = encodeURIComponent(summaryText);
    modalMailtoBtn.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

    modal.classList.add('is-open');
  });

  const closeModal = () => modal.classList.remove('is-open');
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
});
