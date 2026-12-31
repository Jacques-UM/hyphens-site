(() => {
  'use strict';
  const toggle = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#navigation');
  function closeMenu() {
    toggle.setAttribute('aria-expanded', 'false');
    navigation.removeAttribute('data-open');
  }
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    navigation.toggleAttribute('data-open', open);
  });
  navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      toggle.focus();
    }
  });
  document.addEventListener('click', event => { if (!event.target.closest('.site-header')) closeMenu(); });
  matchMedia('(min-width: 1001px)').addEventListener('change', closeMenu);
  document.documentElement.dataset.navigation = 'ready';

  const form = document.querySelector('#project-form');
  const fields = document.querySelector('#project-fields');
  const preview = document.querySelector('#project-preview');
  const status = document.querySelector('#project-status');
  fields.disabled = false;
  const requestedMission = new URL(location.href).searchParams.get('mission');
  if ([...form.elements.mission.options].some(option => option.value === requestedMission)) form.elements.mission.value = requestedMission;

  const $ = selector => form.querySelector(selector);
  function checkReach() {
      const email = form.elements.email.value.trim();
      const phone = form.elements.phone.value.trim();
      if (!email && !phone) return { error: 'Indiquez un email ou un téléphone, l’un des deux suffit.' };
      if (email && !form.elements.email.validity.valid) return { field: 'email', error: 'Cette adresse email semble incomplète.' };
      if (phone && (phone.replace(/\D/g, '').length < 6 || !/^\+?[\d\s().-]+$/.test(phone))) {
        return { field: 'phone', error: 'Vérifiez le numéro de téléphone.' };
      }
      return { error: '' };
  }
  const rules = {
    name: () => form.elements.name.value.trim() ? '' : 'Indiquez votre nom.',
    reach: () => checkReach().error,
    message: () => form.elements.message.value.trim() ? '' : 'Décrivez brièvement votre projet.'
  };
  const targets = {
    name: ['#contact-name'], reach: ['#contact-email', '#contact-phone'], message: ['#contact-message']
  };
  function showError(key, text) {
    const box = $(`#contact-${key}-error`);
    box.textContent = text;
    const invalidField = key === 'reach' && text ? checkReach().field : null;
    targets[key].forEach(selector => {
      const field = $(selector);
      if (text && (!invalidField || invalidField === field.name)) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    });
    box.closest('.contact-group, .contact-field')?.toggleAttribute('data-invalid', Boolean(text));
  }
  const steps = [...document.querySelectorAll('.contact-steps li')];
  function updateSteps() {
    const done = [
      !rules.name(),
      !rules.reach(),
      !rules.message()
    ];
    steps.forEach((step, index) => step.toggleAttribute('data-done', done[index]));
    form.querySelectorAll('.contact-group').forEach((group, index) => group.toggleAttribute('data-done', done[index]));
  }
  const counter = $('#contact-message-count');
  function updateCount() { counter.textContent = `${form.elements.message.value.length} / 4000`; }
  form.addEventListener('input', event => {
    const field = event.target;
    for (const key of Object.keys(targets)) {
      if (targets[key].some(selector => $(selector) === field) && field.hasAttribute('aria-invalid')) showError(key, rules[key]());
    }
    if (field === form.elements.message) updateCount();
    updateSteps();
  });
  form.addEventListener('focusout', event => {
    // Le contrôle complet suit au submit. Ne pas déplacer le bouton sous le pointeur.
    if (event.relatedTarget?.matches('button[type="submit"]')) return;
    const field = event.target;
    for (const key of Object.keys(targets)) {
      if (!targets[key].some(selector => $(selector) === field)) continue;
      // L'erreur de contact n'apparaît qu'une fois les deux champs quittés ou remplis d'une valeur invalide.
      if (key === 'reach' && !form.elements.email.value.trim() && !form.elements.phone.value.trim()) continue;
      if (field.value.trim() || key === 'name' || key === 'message') showError(key, rules[key]());
    }
    updateSteps();
  });
  updateCount();
  updateSteps();
  form.addEventListener('submit', event => {
    event.preventDefault();
    let first = null;
    for (const key of Object.keys(targets)) {
      const text = rules[key]();
      showError(key, text);
      if (text && !first) first = form.querySelector('[aria-invalid="true"]');
    }
    updateSteps();
    if (first) { first.focus(); return; }
    sendRequest();
  });
  const submitButton = form.querySelector('button[type="submit"]');
  const submitLabel = submitButton.innerHTML;
  async function sendRequest() {
    const endpoint = form.dataset.endpoint?.trim();
    if (!endpoint) {
      // Aucune adresse de réception configurée : ne jamais simuler un envoi réussi.
      status.textContent = 'L’envoi n’est pas encore disponible : l’adresse de réception reste à configurer.';
      status.dataset.state = 'error';
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    if (data._gotcha) return;
    data._subject = `Site HYPHENS | ${String(data.name || '').trim()}`;
    submitButton.disabled = true;
    submitButton.textContent = 'Envoi en cours…';
    status.textContent = '';
    delete status.dataset.state;
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      updateCount();
      updateSteps();
      form.hidden = true;
      preview.hidden = false;
      document.querySelector('#project-preview-title').focus();
      preview.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    } catch {
      status.textContent = 'Votre message n’a pas pu être envoyé. Réessayez dans un instant.';
      status.dataset.state = 'error';
      // Rendre le focus au bouton, perdu pendant sa désactivation.
      submitButton.disabled = false;
      if (document.activeElement === document.body) submitButton.focus({ preventScroll: true });
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = submitLabel;
    }
  }
  document.querySelector('#edit-project').addEventListener('click', () => {
    preview.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });
})();
