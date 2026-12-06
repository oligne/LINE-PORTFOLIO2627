(function () {
  const listEl = document.getElementById('archive-list');
  if (!listEl) return;
  const detail = document.getElementById('archive-detail');
  const detailContent = detail.querySelector('.archive-detail-content');
  const following = document.getElementById('archive-following');
  const backButton = document.querySelector('.archive-back');
  const indexSection = document.getElementById('archive-index');
  const sectionNav = document.querySelector('.archive-detail-nav');
  const images = {
    windows: './docs/projets_opti/windows_01.png.webp',
    basis: './docs/projets_opti/basis_01.png.webp',
    'mister-garden': './docs/projets_opti/mistergarden_02.png.webp',
    ubiquity: './docs/projets_opti/ubiquité_01.png.webp',
    empreinte: './docs/projets_opti/empreinte_01.png.webp',
    matheriautheque: './docs/projets_opti/matheriautheque_01.png.webp',
    'la-danseuse': './docs/projets_opti/la-danseuse_01.png.webp',
    'oligne-keyring': './docs/projets_opti/oligne-keyring_01.png.webp',
    square: './docs/projets_opti/square_01.png.webp',
    tissages: './docs/projets_opti/tissages_01.png.webp',
    pulsar: './docs/projets_opti/pulsar_01.png.webp',
    'papier-ciseaux': './docs/projets_opti/papierfeuciseaux_01.png.webp',
    'sortir-du-cadre': './docs/projets_opti/sortirducaadre_01.jpg.webp',
    'petite-ceinture': './docs/projets_opti/petiteceinture_01.png.webp',
    toron: './docs/projets_opti/toron_01.png.webp',
    'photoreportage-jmw-studio': './docs/projets_opti/JMW_01.png.webp',
    'chantier-participatif': './docs/projets_opti/RICHELIEU_01.png.webp'
  };
  const previewVideos = { sauvegarde: './docs/projets_opti/sauvegarde_video_01.mp4', figure: './docs/projets_opti/figure_01.mp4.mp4', 'sortir-du-cadre': './docs/projets_opti/sortirducadre_01_recadre.mp4' };
  let activeProject = null;
  let selectedProject = null;
  let descriptions = {};
  let alignmentObserver = null;
  const projectKeys = {
    windows: ['diplomaProjectContext', null, 'diplomaCarouselText'],
    ubiquity: ['ubiquityProjectContext', 'ubiquityProjectCredit', 'windowsCarouselText'],
    empreinte: ['empreinteProjectContext', 'empreinteProjectCredit', null]
  };


  function renderDetail(project) {
    const english = window.PortfolioI18n?.getLanguage() === 'en';
    const keys = projectKeys[project.id] || [];
    const config = window.ARCHIVE_SECTIONS?.[project.id] || {};
    const description = descriptions[project.id] || {};
    const translate = (key) => key ? (window.PortfolioI18n?.t(key) || '') : '';
    const cleanText = (text) => String(text || '').replace(/<br\s*\/?>/gi, '\n');
    const createSoundToggle = (onChange) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'archive-sound-toggle';
      let soundOn = false;
      const renderIcon = () => {
        const label = soundOn
          ? (english ? 'Mute sound' : 'Couper le son')
          : (english ? 'Enable sound' : 'Activer le son');
        button.setAttribute('aria-label', label);
        button.setAttribute('title', label);
        button.setAttribute('aria-pressed', String(soundOn));
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '1.5');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        const speaker = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        speaker.setAttribute('d', 'M4 9v6h4l5 4V5L8 9H4z');
        const sound = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        sound.setAttribute('d', soundOn ? 'M16 9a5 5 0 0 1 0 6 M18.5 6.5a8.5 8.5 0 0 1 0 11' : 'M16 9l5 6 M21 9l-5 6');
        svg.append(speaker, sound);
        button.replaceChildren(svg);
      };
      button.addEventListener('click', () => {
        soundOn = !soundOn;
        renderIcon();
        onChange(soundOn);
      });
      renderIcon();
      return button;
    };
    const addText = (container, text, className) => {
      if (!text) return;
      const paragraph = document.createElement('p');
      paragraph.className = className;
      paragraph.textContent = cleanText(text);
      container.appendChild(paragraph);
    };
    const addVisual = (container, visual, index, className = '') => {
      if (!visual?.image && !visual?.video) return;
      const figure = document.createElement('figure');
      figure.className = `archive-detail-visual ${className}`;
      const isVideo = Boolean(visual.video);
      const image = document.createElement(isVideo ? 'video' : 'img');
      image.src = visual.video || visual.image;
      if (isVideo) {
        image.muted = true;
        image.autoplay = true;
        image.loop = true;
        image.playsInline = true;
        image.controls = Boolean(visual.controls);
        image.preload = 'metadata';
        image.setAttribute('aria-label', visual.alt || `${project.title} — ${index}`);
      } else {
        image.alt = visual.alt || `${project.title} — ${index}`;
        image.loading = index > 1 ? 'lazy' : 'eager';
      }
      figure.appendChild(image);
      const filename = (visual.video || visual.image).split('/').pop().replace(/\.webp$/i, '').normalize('NFC');
      const photoCredit = description.credits_photo?.[filename];
      const credit = photoCredit ? `Photo : ${photoCredit}` : visual.credit;
      if (visual.caption || credit) {
        const caption = document.createElement('figcaption');
        caption.textContent = [visual.caption, credit].filter(Boolean).join(' — ');
        figure.appendChild(caption);
      }
      container.appendChild(figure);
      return image;
    };
    const section = (kind, number) => {
      const element = document.createElement('section');
      element.className = `archive-detail-section archive-detail-section--${kind}`;
      element.dataset.project = project.id;
      if (number) element.dataset.section = number;
      if (kind === 'long') element.tabIndex = 0;
      (kind === 'intro' ? detailContent : following).appendChild(element);
      return element;
    };

    if (alignmentObserver) { alignmentObserver.disconnect(); alignmentObserver = null; }
    following.style.removeProperty('--archive-rail-width');
    following.style.removeProperty('--archive-rail-offset');
    detailContent.replaceChildren();
    following.replaceChildren();
    const intro = section('intro');
    if (project.section === 'recherche') intro.classList.add('is-research');
    const introInner = document.createElement('div');
    introInner.className = 'archive-detail-section-inner';
    intro.appendChild(introInner);
    if (images[project.id] || previewVideos[project.id]) {
      addVisual(introInner, { image: images[project.id], video: previewVideos[project.id] }, 1, 'archive-detail-main-visual');
    } else {
      const emptyVisual = document.createElement('div');
      emptyVisual.className = 'archive-detail-main-visual';
      emptyVisual.setAttribute('aria-hidden', 'true');
      introInner.appendChild(emptyVisual);
    }
    const heading = document.createElement('h2');
    heading.id = 'archive-detail-title';
    heading.textContent = project.year ? `${project.title}, ${project.startDate?.year || project.year}` : project.title;
    introInner.appendChild(heading);
    const isResearch = project.section === 'recherche';
    const introText = isResearch
      ? (english ? (description.section3_en || description.section3_fr || description.texte_en || description.texte_fr) : (description.section3_fr || description.texte_fr))
      : (english ? (description.texte_en || description.texte_fr) : description.texte_fr);
    addText(introInner, introText, 'archive-detail-text');
    const researchPdfs = {
      'pdf-memoire-dnmade': './docs/projets_opti/HTIS_2024_MEMOIRE_JOUSSET Coline_2023.pdf',
      'analyse-site-diplome': './docs/projets_opti/diagnostic_lesetoilesdivry_JOUSSET2023.pdf',
      'pdf-memoire-dsaa2': "./docs/projets_opti/Habiter l'entre deux monde - JOUSSET Coline.pdf"
    };
    if (isResearch && researchPdfs[project.id]) {
      const pdf = researchPdfs[project.id];
      fetch(pdf, { method: 'HEAD' }).then((response) => {
        if (!response.ok || !introInner.isConnected) return;
        const link = document.createElement('a');
        link.className = 'archive-detail-link';
        link.href = pdf;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = english ? 'Read the PDF ↗' : 'Consulter le PDF ↗';
        introInner.appendChild(link);
      }).catch(() => {});
    }
    if (!description.credits_photo?.[images[project.id]?.split('/').pop().replace(/\.webp$/i, '').normalize('NFC')]) addText(introInner, translate(keys[1]), 'archive-detail-credit');
    if (project.url) {
      try {
        const url = new URL(project.url);
        if (url.protocol === 'https:' || url.protocol === 'http:') {
          const link = document.createElement('a');
          link.className = 'archive-detail-link';
          link.href = url.href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = english ? 'View project ↗' : 'Voir le projet ↗';
          introInner.appendChild(link);
        }
      } catch (error) { console.warn('Invalid project link:', project.id); }
    }
    const addSection2Copy = (container) => {
      const copy = document.createElement('div');
      copy.className = 'archive-hero-copy';
      const title = document.createElement('h2');
      title.textContent = project.year ? `${project.title}, ${project.startDate?.year || project.year}` : project.title;
      copy.appendChild(title);
      const localizedContext = english
        ? (description.section2_en || description.section2_fr)
        : description.section2_fr;
      const context = localizedContext || translate(keys[0]) || project.context;
      if (context && !/^lorem ipsum/i.test(context.trim())) addText(copy, context, 'archive-hero-description');
      container.appendChild(copy);
    };
    if (config.section2?.embed && project.url) {
      try {
        const url = new URL(project.url);
        if (url.protocol === 'https:' || url.protocol === 'http:') {
          const embedded = section('embed');
          const frame = document.createElement('iframe');
          frame.src = project.id === 'pulsar' ? './pulsar-embed.html' : url.href;
          frame.title = project.title;
          frame.loading = 'lazy';
          frame.allow = 'autoplay; fullscreen';
          const controls = document.createElement('div');
          controls.className = 'archive-embed-controls';
          let soundOn = false;
          const updateSound = () => {
            frame.contentWindow?.postMessage({ type: 'pulsar:set-muted', muted: !soundOn }, window.location.origin);
          };
          const toggle = createSoundToggle((enabled) => {
            soundOn = enabled;
            updateSound();
          });
          frame.addEventListener('load', updateSound);
          const link = document.createElement('a');
          link.href = url.href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = english ? 'Open project ↗' : 'Ouvrir le projet ↗';
          if (project.id === 'pulsar') controls.appendChild(toggle);
          controls.appendChild(link);
          embedded.classList.add('is-interactive');
          embedded.append(frame, controls);
          addSection2Copy(embedded);
        }
      } catch (error) { console.warn('Invalid embed link:', project.id); }
    } else if (config.section2?.image && config.section2.scroll) {
      const longSection = section('long');
      const content = document.createElement('div');
      content.className = 'archive-long-content';
      longSection.appendChild(content);
      addSection2Copy(content);
      const caption = english ? (description.legende_02_en || description.legende_02_fr) : description.legende_02_fr;
      addVisual(content, { ...config.section2, caption }, 2);
    } else if (config.section2?.image || config.section2?.video) {
      const hero = section('hero');
      const media = addVisual(hero, config.section2, 2);
      if (project.id === 'empreinte' && config.section2.video && media) {
        const controls = document.createElement('div');
        controls.className = 'archive-embed-controls';
        controls.appendChild(createSoundToggle((enabled) => {
          media.muted = !enabled;
          if (enabled && media.paused) media.play().catch(() => {});
        }));
        hero.appendChild(controls);
      }
      addSection2Copy(hero);
    }
    const addFlexibleSection = (content, number) => {
      if (!content?.length) return;
      const flexible = section('flexible', number);
      const blocks = document.createElement('div');
      blocks.className = 'archive-detail-blocks';
      blocks.dataset.project = project.id;
      if (number === 3 && config.section3Layout === 'stacked') blocks.classList.add('is-stacked');
      if (content.length === 3 && content.every((block) => block.image && !block.wide)) blocks.classList.add('is-three-visuals');
      flexible.appendChild(blocks);
      content.forEach((block, index) => {
        if (block.image || block.video) addVisual(blocks, block, index + number, block.wide ? 'is-wide' : '');
        else if (block.descriptionField) {
          const french = description[`${block.descriptionField}_fr`];
          const text = english ? (description[`${block.descriptionField}_en`] || french) : french;
          addText(blocks, text, `archive-detail-text${block.wide ? ' is-wide' : ''}`);
        } else addText(blocks, block.textKey ? translate(block.textKey) : (english && block.text_en ? block.text_en : block.text), 'archive-detail-text');
      });
    };
    const addFinalVisual = (configSection, number) => {
      const visuals = configSection?.images || (configSection?.image ? [configSection] : []);
      if (!visuals.length) return;
      const visualSection = section('visual', number);
      if (visuals.length > 1) {
        const pair = document.createElement('div');
        pair.className = 'archive-detail-pair';
        visuals.slice(0, 2).forEach((item, index) => addVisual(pair, typeof item === 'string' ? { image: item } : item, index + number));
        visualSection.appendChild(pair);
      } else {
        const item = visuals[0];
        addVisual(visualSection, typeof item === 'string' ? { image: item } : item, number);
      }
    };
    let section3 = config.section3;
    const hasSection3Text = section3?.some((block) => block.descriptionField === 'section3');
    const fullDescription = description.section3_fr || description.section3_en;
    if (!hasSection3Text && fullDescription && !/^lorem ipsum/i.test(fullDescription.trim())) {
      section3 = [...(section3 || []), { descriptionField: 'section3', wide: Boolean(section3?.length > 1) }];
    }
    if (!isResearch) addFlexibleSection(section3, 3);
    if (Array.isArray(config.section4)) addFlexibleSection(config.section4, 4);
    else addFinalVisual(config.section4, 4);
    addFlexibleSection(config.section5, 5);
    addFinalVisual(config.section6, 6);
    // A single, uncropped image may be narrower than the common maximum width.
    // Match the preceding composition to the actual visual, and keep it in sync on resize.
    const fourth = following.querySelector('.archive-detail-section--visual[data-section="4"]');
    const alignmentTarget = fourth?.querySelector('.archive-detail-pair') || fourth?.querySelector('img');
    if (alignmentTarget) {
      if (alignmentTarget.tagName === 'IMG') alignmentTarget.loading = 'eager';
      const alignSections = () => {
        if (!following.contains(alignmentTarget)) return;
        const targetRect = alignmentTarget.getBoundingClientRect();
        if (targetRect.width <= 1) return;
        following.style.setProperty('--archive-rail-width', `${targetRect.width}px`);
        const flexible = following.querySelector('.archive-detail-section--flexible[data-section="3"]');
        if (flexible) {
          const leftPadding = parseFloat(window.getComputedStyle(flexible).paddingLeft) || 0;
          const offset = targetRect.left - flexible.getBoundingClientRect().left - leftPadding;
          following.style.setProperty('--archive-rail-offset', `${Math.max(0, offset)}px`);
        }
      };
      if (window.ResizeObserver) {
        alignmentObserver = new ResizeObserver(alignSections);
        alignmentObserver.observe(alignmentTarget);
        const flexible = following.querySelector('.archive-detail-section--flexible[data-section="3"]');
        if (flexible) alignmentObserver.observe(flexible);
      }
      if (alignmentTarget.tagName === 'IMG') alignmentTarget.addEventListener('load', alignSections, { once: true });
      window.requestAnimationFrame(alignSections);
    }
    backButton.textContent = english ? 'Back to the list ↑' : 'Retour à la liste ↑';
  }

  function getSections() {
    return [indexSection, ...following.querySelectorAll('.archive-detail-section')];
  }

  function sectionTop(section) {
    return section.getBoundingClientRect().top + window.scrollY;
  }

  function updateSectionNav() {
    const sections = getSections();
    if (!sections.length) return;
    const active = sections.reduce((best, section, index) =>
      Math.abs(sectionTop(section) - window.scrollY) < Math.abs(sectionTop(sections[best]) - window.scrollY) ? index : best, 0);
    sectionNav.querySelectorAll('button').forEach((button, index) => {
      if (index === active) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
  }

  function goToSection(section) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: sectionTop(section), behavior: reduced ? 'auto' : 'smooth' });
  }

  function buildSectionNav() {
    sectionNav.replaceChildren();
    const sections = getSections();
    sectionNav.hidden = sections.length < 2;
    sections.forEach((section, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = String(index + 1).padStart(2, '0');
      button.setAttribute('aria-label', `Section ${index + 1}`);
      button.addEventListener('click', () => goToSection(section));
      sectionNav.appendChild(button);
    });
    updateSectionNav();
  }

  function updateBackButton() {
    const firstSection = following.querySelector('.archive-detail-section');
    const distance = firstSection?.getBoundingClientRect().top ?? window.innerHeight;
    const opacity = Math.max(0, Math.min(1, (window.innerHeight * 0.5 - distance) / (window.innerHeight * 0.4)));
    backButton.hidden = !selectedProject || !firstSection || opacity === 0;
    backButton.style.opacity = String(opacity);
  }

  window.addEventListener('scroll', () => {
    updateSectionNav();
    updateBackButton();
  }, { passive: true });
  window.addEventListener('resize', updateBackButton);

  function openDetail(project) {
    if (selectedProject?.id === project.id && !detail.hidden) return;
    activeProject = project;
    selectedProject = project;
    renderDetail(project);
    detail.hidden = false;
    detail.parentElement.classList.add('detail-open');
    window.scrollTo({ top: 0, behavior: 'instant' });
    buildSectionNav();
    updateBackButton();
    listEl.querySelectorAll('button').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.project === project.id)));
    const url = new URL(window.location.href);
    url.searchParams.set('project', project.id);
    history.replaceState(null, '', url);
  }

  backButton.addEventListener('click', () => goToSection(indexSection));

  Promise.all([
    window.loadArchiveGraphSource(),
    fetch('./docs/descriptions-archives.json', { cache: 'no-cache' }).then((response) => {
      if (!response.ok) throw new Error('Impossible de charger les descriptions des archives');
      return response.json();
    })
  ]).then(([source, texts]) => {
    descriptions = texts;
    const projects = source.projects.slice().sort((a, b) => {
      const aDate = (a.startDate?.year || a.year) * 12 + (a.startDate?.month || 1);
      const bDate = (b.startDate?.year || b.year) * 12 + (b.startDate?.month || 1);
      return bDate - aDate || a.title.localeCompare(b.title);
    });
    const labels = {
      fr: { projets: 'Projets', collectible: 'Collectible', archives: 'Archives', recherche: 'Recherche', 'experiences-documentees': 'Expériences documentées', 'collectif-scale': 'avec Collectif Scale' },
      en: { projets: 'Projects', collectible: 'Collectible', archives: 'Archives', recherche: 'Research', 'experiences-documentees': 'Documented experiences', 'collectif-scale': 'with Collectif Scale' }
    };
    const normalizeSection = (value) => {
      const normalized = String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
      return ['projets', 'collectible', 'recherche', 'archives', 'experiences-documentees', 'collectif-scale'].includes(normalized) ? normalized : 'archives';
    };
    const aaStudioProjects = new Set(['basis', 'mister-garden']);
    const groups = new Map(Object.keys(labels.fr).map((name) => [name, []]));
    projects.forEach((project) => groups.get(normalizeSection(project.section)).push(project));
    const fragment = document.createDocumentFragment();
    const groupElements = new Map();
    groups.forEach((items, name) => {
      if (name === 'archives') items.sort((a, b) => Number(aaStudioProjects.has(a.id)) - Number(aaStudioProjects.has(b.id)));
      const group = document.createElement('section');
      group.className = 'archive-list-group';
      group.dataset.section = name;
      const heading = document.createElement('h2');
      heading.className = 'archive-list-group-title';
      heading.dataset.section = name;
      if (name === 'collectif-scale') {
        const prefix = document.createElement('span');
        prefix.className = 'archive-scale-prefix';
        prefix.textContent = window.PortfolioI18n?.getLanguage() === 'en' ? 'with ' : 'avec ';
        heading.appendChild(prefix);
        const link = document.createElement('a');
        link.href = 'https://www.collectifscale.com';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Collectif Scale';
        heading.appendChild(link);
      } else {
        heading.textContent = labels[window.PortfolioI18n?.getLanguage() === 'en' ? 'en' : 'fr'][name];
      }
      const list = document.createElement('ul');
      list.className = 'archive-list-items';
      items.forEach((project, index) => {
        const item = document.createElement('li');
        if (name === 'archives' && aaStudioProjects.has(project.id) && (index === 0 || !aaStudioProjects.has(items[index - 1].id))) item.className = 'archive-aa-studio-start';
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-controls', 'archive-detail');
        button.setAttribute('aria-pressed', 'false');
        button.dataset.project = project.id;
        const title = document.createElement('span');
        title.className = 'archive-list-title';
        title.textContent = project.title;
        const date = document.createElement('span');
        date.className = 'archive-list-date';
        date.textContent = project.year ? `, ${project.startDate?.year || project.year}` : '';
        button.appendChild(title);
        if (aaStudioProjects.has(project.id)) {
          const studio = document.createElement('span');
          studio.className = 'archive-aa-studio-label';
          studio.textContent = window.PortfolioI18n?.getLanguage() === 'en' ? ', at AA Studio' : ', avec AA Studio';
          button.appendChild(studio);
        }
        button.appendChild(date);
        button.addEventListener('pointerenter', (event) => { if (event.pointerType !== 'touch' && window.scrollY < 20) openDetail(project); });
        button.addEventListener('focus', () => openDetail(project));
        button.addEventListener('click', () => {
          openDetail(project);
          const nextSection = following.querySelector('.archive-detail-section');
          if (nextSection) window.requestAnimationFrame(() => {
            if (selectedProject?.id === project.id && nextSection.isConnected) goToSection(nextSection);
          });
        });
        item.appendChild(button);
        list.appendChild(item);
      });
      group.append(heading, list);
      groupElements.set(name, group);
    });
    const researchStack = document.createElement('div');
    researchStack.className = 'archive-list-research-stack';
    researchStack.append(groupElements.get('recherche'), groupElements.get('experiences-documentees'));
    fragment.append(groupElements.get('projets'), groupElements.get('collectible'), groupElements.get('archives'), researchStack, groupElements.get('collectif-scale'));
    listEl.replaceChildren(fragment);
    const requested = new URLSearchParams(window.location.search).get('project');
    const requestedProject = projects.find((project) => project.id === requested);
    if (requestedProject) openDetail(requestedProject);
    if (window.PortfolioI18n) window.PortfolioI18n.refreshArchive = () => {
      const lang = window.PortfolioI18n.getLanguage() === 'en' ? 'en' : 'fr';
      listEl.querySelectorAll('.archive-list-group-title').forEach((heading) => {
        if (heading.dataset.section === 'collectif-scale') heading.querySelector('.archive-scale-prefix').textContent = lang === 'en' ? 'with ' : 'avec ';
        else heading.textContent = labels[lang][heading.dataset.section];
      });
      listEl.querySelectorAll('.archive-aa-studio-label').forEach((label) => { label.textContent = lang === 'en' ? ', at AA Studio' : ', avec AA Studio'; });
      if (selectedProject) { renderDetail(selectedProject); buildSectionNav(); }
    };
  }).catch((error) => {
    listEl.textContent = window.PortfolioI18n?.t('archiveDataUnavailable') || 'Archive data unavailable';
    console.error(error);
  });
}());
