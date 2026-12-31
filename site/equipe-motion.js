/* Fiches de l’équipe HYPHENS. */
(() => {
  'use strict';

  const dialog = document.querySelector('#member-dialog');
  const sheet = dialog?.querySelector('.member-sheet');
  const portrait = dialog?.querySelector('.member-portrait');
  const cards = [...document.querySelectorAll('.people-card[data-member]')];
  if (!dialog || !sheet || typeof dialog.showModal !== 'function') return;

  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const tokens = getComputedStyle(document.documentElement);
  const easing = tokens.getPropertyValue('--ui-ease').trim() || 'cubic-bezier(.22,1,.36,1)';
  const members = {
    'thomas-brudnicki': {
      name: 'Thomas Brudnicki',
      role: 'HYPHENS Auvergne-Rhône-Alpes',
      intro: 'Ingénieur diplômé des Mines d’Alès en conception et management de la construction, Thomas a plus de dix ans d’expérience en maîtrise d’œuvre d’exécution et en pilotage d’opérations.',
      career: 'Après avoir piloté des opérations pour des maîtres d’ouvrage publics et privés chez Builders & Partners, Thomas a assuré la direction de travaux chez Patriarche Augmented Architecture. Il accompagne aujourd’hui les clients de HYPHENS en Auvergne-Rhône-Alpes, de la conception à la mise en exploitation. Ses domaines d’expertise vont de la coordination des études à la maîtrise d’œuvre d’exécution et à la direction de travaux.'
    },
    'valerie-phung': {
      name: 'Valérie Phung',
      intro: 'Architecte DPLG (1998), diplômée du mastère en management des entreprises de construction (AMEC) de l’ESTP et du Feng Shui Chue Style, Valérie a plus de 25 ans d’expérience en project management et en ingénierie sur tout type de produits : tertiaire, centres de données, hôtellerie, immeubles de grande hauteur.',
      career: 'Elle a dirigé Builders & Partners, société de maîtrise d’œuvre d’exécution, OPC et AMO, au service de plus de 40 clients. Elle a ensuite assuré la direction de la maîtrise d’ouvrage de la Compagnie de Phalsbourg, où elle a piloté plus de 500 000 m² de grands projets urbains, puis celle de Harvey, pour un nouveau concept hôtelier et résidentiel autour du bien-être. Elle accompagne investisseurs, promoteurs et utilisateurs de la conception à la mise en exploitation, en particulier sur les opérations complexes, en partant toujours des enjeux et des usages du client.'
    },
    'elisa-charamel': {
      name: 'Elisa Charamel',
      role: 'HYPHENS Auvergne-Rhône-Alpes',
      intro: 'Ingénieure diplômée de l’ENISE, école interne de Centrale Lyon, Elisa a commencé sa carrière chez Patriarche Augmented Architecture, en maîtrise d’œuvre d’exécution sur des opérations de construction neuve et de réhabilitation.',
      career: 'Elle a rejoint HYPHENS en Auvergne-Rhône-Alpes, où elle met sa connaissance du terrain au service du suivi des opérations. Son parcours couvre notamment des projets hôteliers, tertiaires et résidentiels, dont des réhabilitations en site occupé.'
    },
    'jerome-flauto': {
      name: 'Jérôme Flauto',
      intro: 'Ingénieur ETP et architecte DPLG, titulaire d’un Executive Master en stratégie et finance de l’immobilier de Sciences Po Paris, Jérôme a commencé sa carrière en agence d’architecture et en maîtrise d’œuvre, chez Stratus puis AXC.',
      career: 'Il s’est ensuite orienté vers l’AMO et la maîtrise d’ouvrage déléguée chez Builders & Partners, comme project manager auprès de foncières et de promoteurs. Il a également conduit des projets d’investissement locatif clés en main pour des particuliers. Ces dernières années, il a été project manager au sein d’une foncière familiale, sur la rénovation et la restructuration d’immeubles de bureaux, de logements et de commerces.'
    }
  };
  const provisionalMember = {
    name: 'Nom à renseigner',
    role: 'Fonction à renseigner',
    portrait: 'Portrait à ajouter',
    intro: 'La présentation de cette personne sera ajoutée ici.',
    career: 'À renseigner'
  };
  const animations = new Set();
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

  function openMember(card) {
    if (dialog.open || closing) return;
    const member = members[card.dataset.member] ?? provisionalMember;
    const fields = {
      'member-name': member.name,
      'member-function': member.role ?? '',
      'member-photo-label': member.portrait ?? provisionalMember.portrait,
      'member-intro': member.intro,
      'member-career': member.career
    };
    Object.entries(fields).forEach(([id, value]) => {
      const field = dialog.querySelector(`#${id}`);
      if (field) {
        field.textContent = value;
        field.hidden = !value;
      }
    });
    portrait.querySelector('img')?.remove();
    const photo = card.querySelector('.people-photo img');
    if (photo) {
      const sheetPhoto = photo.cloneNode();
      sheetPhoto.loading = 'eager';
      portrait.append(sheetPhoto);
    }
    opener = card;
    savedOverflow = document.body.style.overflow;
    // Compense la barre de défilement pour éviter un décalage de la page.
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.paddingRight = gap > 0 ? `${gap}px` : '';
    document.body.style.overflow = 'hidden';
    card.setAttribute('aria-expanded', 'true');
    dialog.removeAttribute('data-closing');
    dialog.showModal();
    sheet.querySelector('.member-sheet-scroll').scrollTop = 0;
    dialog.querySelector('[data-close-member]')?.focus({ preventScroll: true });
    sheetAnimation = animate(sheet,
      [{ transform: 'translateX(40px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }],
      { duration: 420, easing }
    );
  }

  async function closeMember() {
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

  cards.forEach(card => {
    card.disabled = false;
    card.setAttribute('aria-haspopup', 'dialog');
    card.setAttribute('aria-controls', dialog.id);
    card.setAttribute('aria-expanded', 'false');
    card.addEventListener('click', () => openMember(card));
  });
  dialog.querySelectorAll('[data-close-member]').forEach(button => button.addEventListener('click', closeMember));
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeMember();
  });
  // Une sélection de texte relâchée hors de la fiche ne doit pas la fermer.
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', event => { pressedOutside = event.target === dialog; });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog || !pressedOutside) return;
    const bounds = sheet.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeMember();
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
  document.querySelectorAll('.people-hero-copy > *').forEach((target, index) => {
    const bounds = target.getBoundingClientRect();
    if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;
    animate(target,
      [{ transform: 'translateY(12px)', opacity: .35 }, { transform: 'translateY(0)', opacity: 1 }],
      { duration: 560, easing, delay: index * 60, fill: 'backwards' }
    );
  });
})();
