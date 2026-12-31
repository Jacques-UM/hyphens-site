/* Références HYPHENS : données à compléter avec les opérations validées. */
(() => {
  'use strict';

  const dialog = document.querySelector('#project-dialog');
  const sheet = dialog?.querySelector('.project-sheet');
  const grid = document.querySelector('[data-projects-grid]');
  let cards = [];
  const status = document.querySelector('#projects-status');
  const variant = new URLSearchParams(location.search).get('variante');
  if (variant === 'liste' || variant === 'mosaique') {
    grid?.setAttribute('data-variant', variant);
  }
  if (!dialog || !sheet || typeof dialog.showModal !== 'function') return;

  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const easing = getComputedStyle(document.documentElement).getPropertyValue('--ui-ease').trim() || 'cubic-bezier(.22,1,.36,1)';
  const animations = new Set();
  let projects = new Map();
  let opener = null;
  let savedOverflow = '';
  let closing = false;
  let sheetAnimation = null;

  function animate(target, frames, options) {
    if (motionPreference.matches || typeof target.animate !== 'function') return null;
    const animation = target.animate(frames, options);
    animations.add(animation);
    animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
    return animation;
  }

  function text(value) {
    return typeof value === 'string' ? value.trim() : '';
  }

  // Seuls les visuels du site sont consommés, sans HTML fourni par les données.
  function localImage(value) {
    if (!text(value)) return null;
    try {
      const url = new URL(value, document.baseURI);
      return url.origin === location.origin && ['http:', 'https:'].includes(url.protocol) ? url.href : null;
    } catch { return null; }
  }

  // Liens de crédit : adresses https uniquement.
  function externalUrl(value) {
    try { const url = new URL(text(value)); return url.protocol === 'https:' ? url.href : null; } catch { return null; }
  }

  function creditLink(label, href) {
    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = label;
    link.setAttribute('aria-label', `${label} (nouvel onglet)`);
    return link;
  }

  function renderCredit(target, item) {
    target.replaceChildren(item.credit);
    if (item.creditUrl) target.append(' · ', creditLink('Source', item.creditUrl));
    if (item.licenseUrl) target.append(' · ', creditLink('Licence', item.licenseUrl), ' · Image redimensionnée');
    target.hidden = !item.credit;
  }

  function projectTitle(project) {
    return text(project.title) || 'Opération à renseigner';
  }

  // Une fiche peut porter plusieurs visuels (galerie) ; l’ancien champ image reste accepté.
  function projectImages(project) {
    const list = Array.isArray(project.images) ? project.images : (project.image ? [{ src: project.image, alt: project.imageAlt }] : []);
    return list.map(item => ({ src: localImage(item?.src), alt: text(item?.alt), credit: text(item?.credit), creditUrl: externalUrl(item?.creditUrl), licenseUrl: externalUrl(item?.licenseUrl), thumb: localImage(item?.thumb), position: text(item?.position) })).filter(item => item.src);
  }

  function placeholder(label) {
    const element = document.createElement('span');
    element.textContent = label;
    return element;
  }

  function imageElement(item, target, fallback) {
    const image = document.createElement('img');
    image.src = item.src;
    image.alt = item.alt;
    if (item.position) image.style.objectPosition = item.position;
    image.decoding = 'async';
    image.addEventListener('error', () => image.replaceWith(placeholder(fallback)), { once: true });
    return image;
  }

  function renderCardVisual(project, target, index) {
    const [first] = projectImages(project);
    if (first) {
      const image = imageElement({ ...first, src: first.thumb ?? first.src }, target, 'Visuel en attente');
      image.loading = 'lazy';
      target.replaceChildren(image);
    } else {
      const slot = placeholder(String(index + 1).padStart(2, '0'));
      slot.className = 'project-slot';
      slot.setAttribute('aria-hidden', 'true');
      target.replaceChildren(slot);
    }
  }

  function renderGallery(project) {
    const target = dialog.querySelector('#project-visual');
    const images = projectImages(project);
    target.replaceChildren();
    target.hidden = !images.length;
    if (!images.length) return;
    let current = 0;
    const frame = document.createElement('div');
    frame.className = 'project-gallery-frame';
    const credit = document.createElement('p');
    credit.className = 'project-credit';
    const show = index => {
      current = (index + images.length) % images.length;
      const item = images[current];
      frame.querySelector('img, span:not([class])')?.remove();
      frame.prepend(imageElement(item, frame, 'Visuel en attente'));
      renderCredit(credit, item);
      if (counter) counter.textContent = `${current + 1} / ${images.length}`;
    };
    let counter = null;
    target.append(frame, credit);
    if (images.length > 1) {
      const controls = document.createElement('div');
      controls.className = 'project-gallery-controls';
      const button = (label, symbol, step) => {
        const control = document.createElement('button');
        control.type = 'button';
        control.className = 'project-gallery-button';
        control.setAttribute('aria-label', label);
        control.textContent = symbol;
        control.addEventListener('click', () => show(current + step));
        return control;
      };
      counter = document.createElement('span');
      counter.className = 'project-gallery-count';
      counter.setAttribute('aria-live', 'polite');
      controls.append(button('Image précédente', '←', -1), counter, button('Image suivante', '→', 1));
      frame.append(controls);
    }
    show(0);
  }

  function createCard(project, index) {
    const card = document.createElement('button');
    card.className = 'project-card';
    card.type = 'button';
    card.dataset.project = project.id;
    const visual = document.createElement('span');
    visual.className = 'project-card-visual';
    renderCardVisual(project, visual, index);
    const copy = document.createElement('span');
    copy.className = 'project-card-copy';
    const words = document.createElement('span');
    const title = document.createElement('span');
    title.className = 'project-card-title';
    title.textContent = projectTitle(project);
    words.append(title);
    const summary = text(project.mission);
    if (summary) {
      const line = document.createElement('span');
      line.className = 'project-card-attribution';
      line.textContent = summary;
      words.append(line);
    }
    const arrow = document.createElement('span');
    arrow.className = 'project-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    copy.append(words, arrow);
    card.append(visual, copy);
    const attribution = text(project.attribution);
    card.setAttribute('aria-label', `Ouvrir la fiche : ${projectTitle(project)}${summary ? `, ${summary}` : ''}${attribution ? `, référence de ${attribution}` : ''}`);
    return card;
  }

  function renderProject(project) {
    const title = projectTitle(project);
    dialog.querySelector('#project-title').textContent = title;
    renderGallery(project);
    const facts = dialog.querySelector('#project-facts');
    facts.replaceChildren();
    [
      ['attribution', 'Référence de'], ['location', 'Localisation'], ['mission', 'Mission'],
      ['client', 'Maîtrise d’ouvrage'], ['architect', 'Architecte'],
      ['year', 'Année'], ['area', 'Surface']
    ].forEach(([key, label]) => {
      const value = text(project[key]);
      if (!value) return;
      const group = document.createElement('div');
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = label;
      detail.textContent = value;
      group.append(term, detail);
      facts.append(group);
    });
    facts.hidden = !facts.children.length;
    let hasPresentation = false;
    ['description', 'challenges', 'contribution'].forEach(key => {
      const content = dialog.querySelector(`#project-${key}`);
      const value = text(project[key]);
      content.textContent = value;
      content.closest('.project-detail').hidden = !value;
      hasPresentation ||= Boolean(value);
    });
    const empty = dialog.querySelector('#project-empty');
    empty.hidden = hasPresentation || !facts.hidden;
  }

  function openProject(card) {
    if (dialog.open || closing) return;
    const project = projects.get(card.dataset.project);
    if (!project) return;
    renderProject(project);
    opener = card;
    savedOverflow = document.body.style.overflow;
    // Compense la barre de défilement pour éviter un décalage de la page.
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.paddingRight = gap > 0 ? `${gap}px` : '';
    document.body.style.overflow = 'hidden';
    card.setAttribute('aria-expanded', 'true');
    dialog.removeAttribute('data-closing');
    dialog.showModal();
    sheet.querySelector('.project-sheet-scroll').scrollTop = 0;
    dialog.querySelector('[data-close-project]')?.focus({ preventScroll: true });
    sheetAnimation = animate(sheet,
      [{ transform: 'translateX(40px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }],
      { duration: 420, easing }
    );
  }

  async function closeProject() {
    if (!dialog.open || closing) return;
    closing = true;
    const current = getComputedStyle(sheet);
    const start = { transform: current.transform, opacity: current.opacity };
    sheetAnimation?.cancel();
    dialog.setAttribute('data-closing', '');
    sheetAnimation = animate(sheet,
      [start, { transform: 'translateX(32px)', opacity: 0 }],
      { duration: 240, easing, fill: 'forwards' }
    );
    if (sheetAnimation) await sheetAnimation.finished.catch(() => {});
    if (dialog.open) dialog.close();
    sheetAnimation?.cancel();
    sheetAnimation = null;
    closing = false;
  }

  dialog.querySelectorAll('[data-close-project]').forEach(button => button.addEventListener('click', closeProject));
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeProject();
  });
  // Une sélection de texte relâchée hors de la fiche ne doit pas la fermer.
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', event => { pressedOutside = event.target === dialog; });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog || !pressedOutside) return;
    const bounds = sheet.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeProject();
  });
  dialog.addEventListener('close', () => {
    dialog.removeAttribute('data-closing');
    document.body.style.overflow = savedOverflow;
    document.body.style.paddingRight = '';
    cards.forEach(card => card.setAttribute('aria-expanded', 'false'));
    opener?.focus({ preventScroll: true });
    opener = null;
  });
  motionPreference.addEventListener('change', () => {
    if (motionPreference.matches) animations.forEach(animation => animation.cancel());
  });
  document.querySelectorAll('.projects-hero-copy > *').forEach((target, index) => {
    const bounds = target.getBoundingClientRect();
    if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;
    animate(target,
      [{ transform: 'translateY(12px)', opacity: .35 }, { transform: 'translateY(0)', opacity: 1 }],
      { duration: 560, easing, delay: index * 60, fill: 'backwards' }
    );
  });

  fetch('assets/references.json', { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) throw new Error('Références indisponibles');
      return response.json();
    })
    .then(data => {
      if (!Array.isArray(data)) throw new Error('Format de références invalide');
      const list = data.filter(project => project && text(project.id));
      projects = new Map(list.map(project => [project.id, project]));
      cards = list.map(createCard);
      cards.forEach(card => {
        card.setAttribute('aria-haspopup', 'dialog');
        card.setAttribute('aria-controls', dialog.id);
        card.setAttribute('aria-expanded', 'false');
        card.addEventListener('click', () => openProject(card));
      });
      grid?.replaceChildren(...cards);
      if (status) status.hidden = true;
    })
    .catch(() => {
      cards.forEach(card => { card.disabled = true; });
      if (status) {
        status.textContent = 'Les fiches ne sont pas disponibles pour le moment. Rechargez la page pour réessayer.';
        status.hidden = false;
      }
    });
})();
