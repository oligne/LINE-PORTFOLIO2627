(function () {
  const graphEl = document.getElementById('archive-graph');
  const timelineEl = document.getElementById('archive-timeline');
  const projectPanel = document.getElementById('archive-project');
  if (!graphEl || !timelineEl || !projectPanel) return;

  window.loadArchiveGraphSource().then(init).catch((error) => {
    graphEl.classList.add('archive-graph-fallback');
    graphEl.textContent = window.PortfolioI18n?.t('archiveDataUnavailable') || 'Archive data unavailable';
    console.error(error);
  });

  function init(source) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const projects = source.projects;
    const years = Array.from({ length: source.endYear - source.startYear + 1 }, (_, i) => source.startYear + i);
    const links = [...(source.progressionLinks || []), ...(source.exchanges || [])];
    const projectKeys = {
      windows: ['diplomaProjectCaption', 'diplomaProjectContext', null],
      ubiquity: ['ubiquityProjectCaption', 'ubiquityProjectContext', 'ubiquityProjectCredit'],
      empreinte: ['empreinteProjectCaption', 'empreinteProjectContext', 'empreinteProjectCredit']
    };
    let selectedProject = null;
    let highlightedProject = null;
    let startYear = source.startYear;
    const graphWidth = years.length * 260;
    const graphHeight = 340;
    const axisY = 304;
    const positions = new Map();
    const laneEnds = Array(6).fill(-Infinity);
    const ordered = projects.slice().sort((a, b) => (a.startDate?.year || a.year) - (b.startDate?.year || b.year) || (a.startDate?.month || 1) - (b.startDate?.month || 1) || a.title.localeCompare(b.title));
    ordered.forEach((project) => {
      const year = Math.max(source.startYear, Math.min(source.endYear, project.startDate?.year || project.year));
      const month = project.startDate?.month || 1;
      const axisX = 55 + ((year - source.startYear) + (month - 1) / 12) * 250;
      const labelWidth = Math.min(175, Math.max(45, project.title.length * 6));
      let lane = laneEnds.findIndex((end) => end + 20 < axisX);
      if (lane < 0) lane = laneEnds.indexOf(Math.min(...laneEnds));
      const x = Math.max(axisX, laneEnds[lane] + 18);
      laneEnds[lane] = x + labelWidth;
      positions.set(project.id, { x, y: 35 + lane * 40, axisX, year });
    });

    function element(name, attrs = {}, content) {
      const node = document.createElementNS(svgNS, name);
      Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
      if (content != null) node.textContent = content;
      return node;
    }

    function renderGraph() {
      const svg = element('svg', { viewBox: `0 0 ${graphWidth} ${graphHeight}`, class: 'archive-diagram', role: 'group', 'aria-label': 'Projets des archives' });
      const visible = new Set(projects.filter((project) => (project.endDate?.year || project.year) >= startYear).map((project) => project.id));
      const focus = highlightedProject || selectedProject?.id;
      const connected = new Set(focus ? [focus] : []);
      links.forEach((link) => {
        if (link.source === focus) connected.add(link.target);
        if (link.target === focus) connected.add(link.source);
      });
      const paths = element('g', { class: 'archive-diagram-links' });
      links.forEach((link) => {
        const a = positions.get(link.source), b = positions.get(link.target);
        if (!a || !b || !visible.has(link.source) || !visible.has(link.target)) return;
        const dx = b.x - a.x;
        const path = element('path', { d: `M ${a.x} ${a.y} C ${a.x + dx * .45} ${a.y}, ${b.x - dx * .45} ${b.y}, ${b.x} ${b.y}`, class: focus && (link.source === focus || link.target === focus) ? 'is-connected' : '' });
        path.dataset.source = link.source;
        path.dataset.target = link.target;
        paths.appendChild(path);
      });
      svg.appendChild(paths);
      svg.appendChild(element('path', { d: `M 35 ${axisY} L ${graphWidth - 35} ${axisY}`, class: 'archive-diagram-axis' }));
      ordered.filter((project) => visible.has(project.id)).forEach((project) => {
        const pos = positions.get(project.id);
        const group = element('g', { class: `archive-diagram-project${selectedProject?.id === project.id ? ' is-selected' : ''}${focus && !connected.has(project.id) ? ' is-muted' : ''}`, tabindex: '0', role: 'button', 'aria-label': `${project.title}, ${project.date || pos.year}`, 'aria-pressed': selectedProject?.id === project.id ? 'true' : 'false' });
        group.appendChild(element('path', { d: `M ${pos.axisX} ${axisY} C ${pos.axisX} ${axisY - 55}, ${pos.x} ${pos.y + 60}, ${pos.x} ${pos.y}`, class: 'archive-diagram-branch' }));
        group.appendChild(element('circle', { cx: pos.x, cy: pos.y, r: 20, class: 'archive-diagram-hit' }));
        group.appendChild(element('circle', { cx: pos.x, cy: pos.y, r: 3.5, class: 'archive-diagram-dot' }));
        group.appendChild(element('text', { x: pos.x + 10, y: pos.y + 3.5 }, project.title));
        group.addEventListener('click', () => openProject(project));
        group.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openProject(project); } });
        group.addEventListener('pointerenter', () => { highlightedProject = project.id; updateHighlight(svg); });
        group.addEventListener('pointerleave', () => { highlightedProject = null; updateHighlight(svg); });
        group.addEventListener('focus', () => { highlightedProject = project.id; updateHighlight(svg); });
        group.addEventListener('blur', () => { highlightedProject = null; updateHighlight(svg); });
        group.dataset.project = project.id;
        svg.appendChild(group);
      });
      graphEl.replaceChildren(svg, timelineEl);
      updateHighlight(svg);
    }

    function updateHighlight(svg) {
      const focus = highlightedProject || selectedProject?.id;
      const connected = new Set(focus ? [focus] : []);
      links.forEach((link) => { if (link.source === focus) connected.add(link.target); if (link.target === focus) connected.add(link.source); });
      svg.querySelectorAll('.archive-diagram-project').forEach((node) => {
        node.classList.toggle('is-muted', Boolean(focus && !connected.has(node.dataset.project)));
        node.classList.toggle('is-active', node.dataset.project === focus);
      });
      svg.querySelectorAll('.archive-diagram-links path').forEach((node) => {
        const active = Boolean(focus && (node.dataset.source === focus || node.dataset.target === focus));
        node.classList.toggle('is-connected', active);
        node.classList.toggle('is-dimmed', Boolean(focus) && !active);
      });
    }

    function renderTimeline() {
      timelineEl.replaceChildren();
      years.forEach((year) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = year;
        button.className = year === startYear ? 'is-start' : '';
        button.setAttribute('aria-pressed', String(year === startYear));
        button.addEventListener('click', () => { startYear = year; renderTimeline(); renderGraph(); });
        timelineEl.appendChild(button);
      });
    }

    function openProject(project) {
      selectedProject = project;
      if ((project.endDate?.year || project.year) < startYear) { startYear = source.startYear; renderTimeline(); }
      renderProject();
      renderGraph();
      const url = new URL(window.location.href);
      url.searchParams.set('project', project.id);
      history.replaceState(null, '', url);
    }

  function renderProject() {
    const empty = projectPanel.querySelector('.archive-empty');
    const content = projectPanel.querySelector('.archive-project-content');
    empty.hidden = Boolean(selectedProject);
    content.hidden = !selectedProject;
    const english = window.PortfolioI18n?.getLanguage() === 'en';
    projectPanel.querySelector('.archive-empty h1').innerHTML = english ? 'A constellation<br>of projects<span> .</span>' : 'Une constellation<br>de projets<span> .</span>';
    projectPanel.querySelector('.archive-empty div > p').textContent = english ? 'Explore the connections, ideas and experiments that run through the practice.' : 'Explorez les liens, les idées et les expériences qui traversent la pratique.';
    projectPanel.querySelector('.archive-empty-instruction').innerHTML = english ? 'Select a point<br>to discover a project <span>↗</span>' : 'Sélectionnez un point<br>pour découvrir un projet <span>↗</span>';
    projectPanel.querySelector('.archive-project-copy .archive-section-label').textContent = english ? '02 / SELECTED PROJECT' : '02 / PROJET SÉLECTIONNÉ';
    projectPanel.querySelector('.archive-scroll-hint').textContent = english ? 'SCROLL TO EXPLORE ↓' : 'DÉFILER POUR EXPLORER ↓';
    if (!selectedProject) return;
    const keys = projectKeys[selectedProject.id];
    const translate = (key) => key ? window.PortfolioI18n?.t(key) || '' : '';
    projectPanel.querySelector('h2').textContent = keys ? translate(keys[0]) : `${selectedProject.title} — ${selectedProject.date}`;
    const disciplineNames = window.PortfolioI18n?.getLanguage() === 'en'
      ? { space: 'Space', hybrid: 'Space × digital', digital: 'Digital', object: 'Object & design', image: 'Image & art', material: 'Craft & material' }
      : { space: 'Espace', hybrid: 'Espace × numérique', digital: 'Numérique', object: 'Objet & design', image: 'Image & création artistique', material: 'Artisanat & matière' };
    projectPanel.querySelector('.archive-project-discipline').textContent = disciplineNames[selectedProject.discipline] || '';
    projectPanel.querySelector('.archive-project-context').textContent = keys ? translate(keys[1]) : '';
    projectPanel.querySelector('.archive-project-credit').textContent = keys ? translate(keys[2]) : '';
    const galleries = {
      windows: ['./docs/projets_opti/windows_01.png.webp', './docs/projets_opti/windows_02.png.webp', './docs/projets_opti/windows_03.png.webp', './docs/projets_opti/windows_04.png.webp'],
      ubiquity: ['./docs/projets_opti/ubiquité_01.png.webp']
    };
    const images = galleries[selectedProject.id] || [];
    const cover = projectPanel.querySelector('.archive-project-cover');
    const details = projectPanel.querySelector('.archive-project-details');
    cover.replaceChildren();
    details.replaceChildren();
    images.forEach((src, index) => {
      const image = document.createElement('img');
      image.src = src;
      image.alt = `${selectedProject.title} — ${index + 1}`;
      image.loading = index ? 'lazy' : 'eager';
      (index ? details : cover).appendChild(image);
    });
    cover.classList.toggle('is-empty', !images.length);
    const descriptionKey = selectedProject.id === 'ubiquity' ? 'windowsCarouselText' : selectedProject.id === 'windows' ? 'diplomaCarouselText' : null;
    const description = descriptionKey && window.PortfolioI18n?.t(descriptionKey);
    if (description) {
      const text = document.createElement('p');
      text.className = 'archive-project-description';
      text.textContent = description.replace(/<br\s*\/?>/gi, ' ');
      details.prepend(text);
    }
    details.hidden = images.length < 2 && !description;
    projectPanel.classList.add('is-selected');
  }

    function closeProject() {
      selectedProject = null;
      highlightedProject = null;
      projectPanel.classList.remove('is-selected');
      renderProject();
      renderGraph();
      const url = new URL(window.location.href);
      url.searchParams.delete('project');
      history.replaceState(null, '', url);
    }

    projectPanel.querySelector('.archive-project-close').addEventListener('click', closeProject);
    if (window.PortfolioI18n) window.PortfolioI18n.refreshArchive = () => { renderProject(); renderTimeline(); };
    renderTimeline();
    renderProject();
    renderGraph();
    const requested = new URLSearchParams(window.location.search).get('project');
    const requestedProject = projects.find((project) => project.id === requested);
    if (requestedProject) openProject(requestedProject);
  }
}());
