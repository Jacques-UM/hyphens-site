(() => {
  'use strict';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const hero = document.querySelector('.home-hero');
  const heroCopy = document.querySelector('.home-hero-copy');
  const heroFrame = document.querySelector('.home-hero-frame');
  // Titres révélés mot à mot : le texte reste identique pour les lecteurs d'écran.
  document.querySelectorAll('[data-apparition="mots"]').forEach(title => {
    const words = title.textContent.trim().split(/\s+/);
    title.setAttribute('aria-label', title.textContent.trim());
    title.textContent = '';
    words.forEach((word, index) => {
      const outer = document.createElement('span');
      outer.className = 'mot';
      outer.setAttribute('aria-hidden', 'true');
      outer.style.setProperty('--i', index);
      const inner = document.createElement('span');
      inner.textContent = word;
      outer.append(inner);
      title.append(outer, index < words.length - 1 ? ' ' : '');
    });
  });
  const motionTargets = [...document.querySelectorAll('main [data-apparition]')];
  const role = document.querySelector('.home-role');
  const roleImage = document.querySelector('.home-role-image');
  const approach = document.querySelector('.home-approach-layout');
  const approachVisual = approach.querySelector('.home-approach-visual');
  const missionSheet = document.querySelector('#mission-sheet');
  if (typeof missionSheet?.showModal === 'function') {
    const sheetIcon = missionSheet.querySelector('hyphens-icon');
    const sheetTitle = missionSheet.querySelector('h2');
    const sheetBody = missionSheet.querySelector('.home-mission-sheet-body');
    const sheetContent = missionSheet.querySelector('.home-mission-sheet-content');
    const closeButton = missionSheet.querySelector('.home-mission-sheet-close');
    let trigger;
    let pointerOnBackdrop = false;

    // Sans dialogue natif, les détails et les liens restent disponibles dans les cartes.
    document.querySelectorAll('.home-service').forEach(card => {
      const button = card.querySelector('.home-service-toggle');
      const details = card.querySelector('.home-service-more');
      details.hidden = true;
      button.hidden = false;
      button.addEventListener('click', () => {
        trigger = button;
        sheetIcon.setAttribute('name', card.dataset.icon);
        sheetTitle.textContent = card.querySelector('h3').textContent;
        sheetBody.replaceChildren(details.firstElementChild.cloneNode(true));
        missionSheet.showModal();
        sheetContent.scrollTop = 0;
      });
    });

    closeButton.addEventListener('click', () => missionSheet.close());
    missionSheet.addEventListener('pointerdown', event => { pointerOnBackdrop = event.target === missionSheet; });
    missionSheet.addEventListener('click', event => {
      if (pointerOnBackdrop && event.target === missionSheet) missionSheet.close();
      pointerOnBackdrop = false;
    });
    missionSheet.addEventListener('close', () => {
      pointerOnBackdrop = false;
      if (!missionSheet.open) trigger?.focus({ preventScroll: true });
    });
  }
  let frame = 0;
  let revealObserver;
  const clamp = value => Math.min(1, Math.max(0, value));
  function update() {
    frame = 0;
    const roleRect = role.getBoundingClientRect();
    const roleProgress = clamp((innerHeight - roleRect.top) / (innerHeight + roleRect.height));
    roleImage.style.transform = motion.matches ? '' : `translate3d(0,${((roleProgress - .5) * -64).toFixed(1)}px,0)`;
    // Parallaxe discrète du hero, calculée seulement tant qu'il est visible.
    const heroHeight = hero.offsetHeight;
    if (!motion.matches && scrollY < heroHeight) {
      const ratio = scrollY / Math.max(1, heroHeight);
      heroFrame.style.transform = `translate3d(0,${(scrollY * .22).toFixed(1)}px,0)`;
      heroCopy.style.transform = `translate3d(0,${(scrollY * .08).toFixed(1)}px,0)`;
      heroCopy.style.opacity = (1 - ratio * .7).toFixed(3);
    } else if (motion.matches) {
      heroFrame.style.transform = heroCopy.style.transform = heroCopy.style.opacity = '';
    }
    // Au zoom ou avec de grandes polices, ne jamais fixer un bloc trop haut.
    const stickyClearance = parseFloat(getComputedStyle(document.documentElement).fontSize) * 3;
    const headerOffset = parseFloat(getComputedStyle(approachVisual).getPropertyValue('--ui-header-offset')) || 0;
    approachVisual.toggleAttribute('data-sticky-overflow', approachVisual.offsetHeight > innerHeight - stickyClearance - headerOffset);
    const steps = [...approach.querySelectorAll('.home-step')];
    const first = steps[0].getBoundingClientRect();
    const last = steps[steps.length - 1].getBoundingClientRect();
    const span = Math.max(1, last.top - first.top);
    const progress = clamp((innerHeight * .55 - first.top) / span);
    approach.style.setProperty('--approach-progress', progress.toFixed(3));
    // Une étape devient courante quand son début atteint le milieu de l'écran.
    const current = steps.reduce((active, step, index) => step.getBoundingClientRect().top <= innerHeight * .55 ? index : active, 0);
    steps.forEach((step, index) => step.toggleAttribute('data-active', index === current));
    approach.querySelectorAll('[data-step-node]').forEach((node, index) => node.toggleAttribute('data-active', index === current));
    approach.querySelector('.home-current-label').textContent = steps[current].querySelector('h3').textContent;
    const currentIcon = approach.querySelector('.home-current-icon');
    if (currentIcon.getAttribute('name') !== steps[current].dataset.icon) currentIcon.setAttribute('name', steps[current].dataset.icon);
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  function configureMotion() {
    if (revealObserver) revealObserver.disconnect();
    // Sans IntersectionObserver ou avec réduction des mouvements, tout reste affiché.
    if (motion.matches || !('IntersectionObserver' in window)) {
      root.classList.remove('motion-pret');
      motionTargets.forEach(target => target.setAttribute('data-visible', ''));
    } else {
      root.classList.add('motion-pret');
      revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.setAttribute('data-visible', '');
        revealObserver.unobserve(entry.target);
      }), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
      motionTargets.forEach(target => { if (!target.hasAttribute('data-visible')) revealObserver.observe(target); });
    }
    schedule();
  }
  configureMotion();
  // Entrée du hero : elle attend la fin de la signature (brand-intro.js) sans la modifier.
  let heroLance = false;
  function lancerHero() {
    if (heroLance) return;
    heroLance = true;
    if (!root.classList.contains('hero-attente')) return;
    root.classList.add('hero-entree');
    void hero.offsetWidth; // fixe l'état de départ avant de lancer les transitions
    root.classList.remove('hero-attente');
  }
  const intro = document.querySelector('.brand-intro');
  if (motion.matches || !intro || !intro.isConnected) lancerHero();
  else {
    // Le texte arrive pendant le fondu de sortie, pour un enchaînement continu.
    const surveillance = new MutationObserver(() => { if (!intro.isConnected) finIntro(); });
    const secours = setTimeout(finIntro, 2000);
    function finIntro() { surveillance.disconnect(); clearTimeout(secours); lancerHero(); }
    surveillance.observe(document.body, { childList: true });
    intro.addEventListener('animationstart', event => {
      if (event.target === intro) setTimeout(finIntro, 180);
    });
  }
  motion.addEventListener('change', configureMotion);
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(approachVisual);
})();
