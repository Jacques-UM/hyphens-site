/* Fiches de l’équipe HYPHENS. */
(() => {
  'use strict';

  const dialog = document.querySelector('#member-dialog');
  const sheet = dialog?.querySelector('.member-sheet');
  const portrait = dialog?.querySelector('.member-portrait');
  const projects = dialog?.querySelector('.member-projects');
  const projectList = projects?.querySelector('ul');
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
      career: 'Après avoir piloté des opérations pour des maîtres d’ouvrage publics et privés chez Builders & Partners, Thomas a assuré la direction de travaux chez Patriarche Augmented Architecture. Il accompagne aujourd’hui les clients de HYPHENS en Auvergne-Rhône-Alpes, de la conception à la mise en exploitation. Ses domaines d’expertise vont de la coordination des études à la maîtrise d’œuvre d’exécution et à la direction de travaux.',
      projects: [
        { name: 'Hôtels Novotel et ibis Gerland', context: 'Lyon · HYPHENS', mission: 'Rénovation en site occupé · MOEX, OPC et synthèse technique et architecturale' },
        { name: 'Hall et galerie Béraudier, gare de Lyon Part-Dieu', context: 'Lyon · Builders & Partners', mission: 'Extension de la gare · MOEX en phase travaux' },
        { name: 'Île de Bendor', context: 'Bandol · Builders & Partners', mission: 'Reconstruction du site hôtelier · Coordination des études en phase conception' },
        { name: 'Silex²', context: 'Lyon · Builders & Partners', mission: 'Restructuration d’un immeuble de grande hauteur · MOEX en phase exécution' },
        { name: 'Siège de la CAVBS', context: 'Villefranche-sur-Saône · Patriarche Augmented Architecture', mission: 'Réhabilitation de deux bâtiments · MOEX et OPC' },
        { name: 'Groupe scolaire de Caluire-et-Cuire', context: 'Caluire-et-Cuire · Patriarche Augmented Architecture', mission: 'Réhabilitation et extension · Conception-réalisation en marché global de performance' },
        { name: 'Pfeiffer Vacuum Academy & R&D', context: 'Chavanod · Patriarche Augmented Architecture', mission: 'Centre de recherche et de formation · Réalisation en contractant général' },
        { name: 'Siège de la Haute Autorité de santé', context: 'Saint-Denis · Patriarche Augmented Architecture', mission: 'Réaménagement en site occupé · Conception-réalisation' },
        { name: 'Pepper & Spicy', context: 'Dijon · Patriarche Augmented Architecture', mission: 'Construction d’un ensemble tertiaire · MOEX et OPC' },
        { name: 'Siège de la Casden Banque Populaire', context: 'Champs-sur-Marne · Builders & Partners', mission: 'Réalisation du siège · MOEX et OPC en phase exécution' },
        { name: 'Qu4drans', context: 'Paris · Builders & Partners', mission: 'Première tranche du projet tertiaire · MOEX en phase exécution' }
      ]
    },
    'valerie-phung': {
      name: 'Valérie Phung',
      intro: 'Architecte DPLG, Valérie a également suivi un mastère en management des entreprises de construction à l’ESTP.',
      career: 'Son parcours associe maîtrise d’ouvrage, assistance à maîtrise d’ouvrage et maîtrise d’œuvre d’exécution. Elle a accompagné des utilisateurs, des investisseurs et des promoteurs sur des opérations immobilières complexes, notamment dans l’industrie. Elle pilote les opérations et suit les études en tenant compte des contraintes techniques, des coûts et des délais.',
      projects: [
        { name: 'Centre de données Hyperscale', context: 'Aulnay' },
        { name: 'ARQUUS Satory' },
        { name: 'Mille Arbres' },
        { name: 'Tour Occitanie' }
      ]
    },
    'elisa-charamel': {
      name: 'Elisa Charamel',
      role: 'HYPHENS Auvergne-Rhône-Alpes',
      intro: 'Ingénieure diplômée de l’ENISE, école interne de Centrale Lyon, Elisa a commencé sa carrière chez Patriarche Augmented Architecture, en maîtrise d’œuvre d’exécution sur des opérations de construction neuve et de réhabilitation.',
      career: 'Elle a rejoint HYPHENS en Auvergne-Rhône-Alpes, où elle met sa connaissance du terrain au service du suivi des opérations. Son parcours couvre notamment des projets hôteliers, tertiaires et résidentiels, dont des réhabilitations en site occupé.',
      projects: [
        { name: 'Hôtels Novotel et ibis Gerland', context: 'Lyon · HYPHENS', mission: 'Rénovation en site occupé · MOEX, OPC et synthèse technique et architecturale' },
        { name: 'Siège de la CAVBS', context: 'Villefranche-sur-Saône · Patriarche', mission: 'Réhabilitation de deux bâtiments · MOEX et OPC' },
        { name: 'Bureaux pour l’UNESCO', context: 'Paris · Patriarche', mission: 'Réhabilitation du bâtiment V en site occupé · MOEX' },
        { name: 'Pepper & Spicy', context: 'Dijon · Patriarche', mission: 'Construction de deux bâtiments de bureaux et d’un commerce · MOEX et OPC' },
        { name: 'Logements et commerce', context: 'Grenoble · Patriarche', mission: 'Construction d’un bâtiment de logements et d’un commerce · MOEX et OPC' }
      ]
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

  function renderProjects(references) {
    if (!projects || !projectList) return;
    projectList.replaceChildren(...references.map(({ name, context, mission }) => {
      const item = document.createElement('li');
      const title = document.createElement('h4');
      title.textContent = name;
      item.append(title);
      const summary = [context, mission].filter(Boolean).join(' · ');
      if (summary) {
        const details = document.createElement('p');
        details.textContent = summary;
        item.append(details);
      }
      return item;
    }));
    projects.hidden = references.length === 0;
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
    renderProjects(member.projects ?? []);
    portrait.querySelector('img')?.remove();
    const photo = card.querySelector('.people-photo img');
    if (photo) {
      const sheetPhoto = photo.cloneNode();
      sheetPhoto.loading = 'eager';
      portrait.append(sheetPhoto);
    }
    opener = card;
    savedOverflow = document.body.style.overflow;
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
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = sheet.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeMember();
  });
  dialog.addEventListener('close', () => {
    dialog.removeAttribute('data-closing');
    document.body.style.overflow = savedOverflow;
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
