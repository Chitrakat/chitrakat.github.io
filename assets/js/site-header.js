(function () {
  function getConfig() {
    const body = document.body;
    const root = body.dataset.siteRoot || '.';

    return {
      root
    };
  }

  function getCurrentDivisionSlug() {
    const pathname = (window.location.pathname || '').toLowerCase();

    if (pathname.endsWith('/about.html')) {
      return 'about';
    }

    if (pathname.endsWith('/design.html') || pathname.indexOf('/design/') !== -1) {
      return 'publications';
    }

    if (pathname.endsWith('/photography.html') || pathname.indexOf('/photography/') !== -1) {
      return 'photography';
    }

    if (pathname.endsWith('/motion.html') || pathname.indexOf('/p5js/') !== -1) {
      return 'motion';
    }

    if (pathname.endsWith('/product-design.html')) {
      return 'product-design';
    }

    if (pathname.endsWith('/poster.html')) {
      return 'poster';
    }

    return '';
  }

  function renderProjectNavigation() {
    if (document.querySelector('[data-project-navigation-mounted]')) {
      return;
    }

    const main = document.querySelector('main');
    if (!main || !main.parentNode) {
      return;
    }

    const pathname = window.location.pathname.toLowerCase();
    let sequence = null;

    if (pathname.indexOf('/photography/') !== -1) {
      sequence = [
        { file: 'america.html', title: 'Empty America' },
        { file: 'stills-from-an-unmade-movie.html', title: 'Still from an unmade film' },
        { file: 'gai-jatra.html', title: 'Gai Jatra' },
        { file: 'nepals-street.html', title: "Nepal's Streets" },
        { file: 'swoyambhu.html', title: 'Swayambhu' },
        { file: 'dance-at-knox.html', title: 'Dance at Knox' },
        { file: 'dream-sequence.html', title: 'Dream Sequence' },
        { file: 'jazz-at-knox.html', title: 'Jazz at Knox' },
        { file: 'portraits-of-graduation.html', title: 'Portraits of Graduation' },
        { file: 'self-without-the-self.html', title: 'Self Without the Self' }
      ];
    } else if (pathname.indexOf('/p5js/') !== -1) {
      sequence = [
        { file: 'photographing-particles.html', title: 'Photographing Particles' },
        { file: 'interrupting-the-grid.html', title: 'No Meaning Required' },
        { file: 'senior-finals.html', title: 'Senior Finals' },
        { file: 'x-journal-submissions-call.html', title: 'X-Journal Submissions Call' },
        { file: 'p5js3.html', title: 'Interactive Identity for X-Journal II' },
        { file: 'p5js1.html', title: 'Interactive Identity for X-Journal I' },
        { file: 'p5js4.html', title: 'Hierarchy' },
        { file: 'p5js2.html', title: 'Generative Designs' },
        { file: 'app-design.html', title: 'App Design' },
        { file: 'p5js5.html', title: 'p5.js Project 5' }
      ];
    } else if (pathname.indexOf('/design/') !== -1) {
      sequence = [
        { file: 'vol55-2.html', title: 'Catch Magazine: VOL. 55 NO. 2' },
        { file: 'vol56-1.html', title: 'Catch Magazine: VOL. 56 NO. 1' },
        { file: 'vol56-2.html', title: 'Catch Magazine: VOL. 56 NO. 2' },
        { file: 'vol57-2.html', title: 'Catch Magazine VOL. 57 NO.2' },
        { file: 'x-journal.html', title: 'x journal' },
        { file: 'vol57-double.html', title: 'Catch Magazine: VOL. 57 NO. 1 and NO. 2' },
        { file: 'lines.html', title: 'Lines in The Shed, Ryan Tracy' }
      ];
    }

    if (!sequence) return;

    const currentFile = pathname.slice(pathname.lastIndexOf('/') + 1);
    const currentIndex = sequence.findIndex(function (project) {
      return project.file === currentFile;
    });
    if (currentIndex === -1) return;

    const previousProject = currentIndex > 0 ? sequence[currentIndex - 1] : null;
    const nextProject = currentIndex < sequence.length - 1 ? sequence[currentIndex + 1] : null;
    const config = getConfig();

    function resolveProjectHref(projectFile) {
      if (pathname.indexOf('/photography/') !== -1) {
        return config.root + '/photography/' + projectFile;
      }
      if (pathname.indexOf('/p5js/') !== -1) {
        return config.root + '/p5js/' + projectFile;
      }
      if (pathname.indexOf('/design/') !== -1) {
        return config.root + '/design/' + projectFile;
      }
      return projectFile;
    }

    function escapeHtml(value) {
      return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    const pager = document.createElement('nav');
    pager.className = 'project-navigation';
    pager.setAttribute('aria-label', 'Project navigation');
    pager.setAttribute('data-project-navigation-mounted', 'true');
    pager.innerHTML = [
      '<div class="project-navigation__inner">',
      previousProject
        ? '<a class="project-navigation__link project-navigation__link--previous" href="' + escapeHtml(resolveProjectHref(previousProject.file)) + '">\u2190 ' + escapeHtml(previousProject.title) + '</a>'
        : '<span class="project-navigation__slot" aria-hidden="true"></span>',
      nextProject
        ? '<a class="project-navigation__link project-navigation__link--next" href="' + escapeHtml(resolveProjectHref(nextProject.file)) + '">' + escapeHtml(nextProject.title) + ' \u2192</a>'
        : '<span class="project-navigation__slot" aria-hidden="true"></span>',
      '</div>'
    ].join('');

    const photographyLayout = document.body.classList.contains('photo-project-page')
      ? main.closest('.photo-project-layout')
      : null;
    const anchor = photographyLayout || main;
    anchor.parentNode.insertBefore(pager, anchor.nextSibling);
  }

  function getPhotographyProjects() {
    return [
      { href: 'photography/america.html', label: 'Empty America' },
      { href: 'photography/stills-from-an-unmade-movie.html', label: 'Still from an unmade film' },
      { href: 'photography/gai-jatra.html', label: 'Gai Jatra' },
      { href: 'photography/nepals-street.html', label: "Nepal's Streets" },
      { href: 'photography/swoyambhu.html', label: 'Swayambhu' }
    ];
  }

  function getPublicationProjects() {
    return [
      { href: 'design/vol55-2.html', label: 'Catch Magazine: VOL. 55 NO. 2' },
      { href: 'design/vol56-1.html', label: 'Catch Magazine: VOL. 56 NO. 1' },
      { href: 'design/vol56-2.html', label: 'Catch Magazine: VOL. 56 NO. 2' },
      { href: 'design/vol57-2.html', label: 'Catch Magazine VOL. 57 NO.2' },
      { href: 'design/x-journal.html', label: 'x journal' },
      { href: 'design/vol57-double.html', label: 'Catch Magazine: VOL. 57 NO. 1 and NO. 2' },
      { href: 'design/lines.html', label: 'Lines in The Shed, Ryan Tracy' }
    ];
  }

  function isCurrentPage(path) {
    const pathname = (window.location.pathname || '').toLowerCase();
    return pathname.endsWith('/' + path.toLowerCase());
  }

  function buildLinks(root) {
    const activeSection = getCurrentDivisionSlug();
    const links = [
      { slug: 'about', href: root + '/about.html', label: 'about' },
      { slug: 'publications', href: root + '/design.html', label: 'publications' },
      { slug: 'photography', href: root + '/photography.html', label: 'photography' },
      { slug: 'motion', href: root + '/motion.html', label: 'creative coding' },
    ];

    return links.map(function (link) {
      const current = link.slug === activeSection ? ' aria-current="page"' : '';
      const item = '<a href="' + link.href + '" class="dropdown-item"' + current + '>' + link.label + '</a>';

      // Show project sub-pages only while the matching section is active.
      if (link.slug === 'photography' && activeSection === 'photography') {
        const subItems = getPhotographyProjects().map(function (project) {
          const projectHref = root + '/' + project.href;
          const projectCurrent = isCurrentPage(project.href) ? ' aria-current="page"' : '';
          return '<a href="' + projectHref + '" class="dropdown-item dropdown-subitem"' + projectCurrent + '>' + project.label + '</a>';
        }).join('');

        return item + subItems;
      }

      if (link.slug === 'publications' && activeSection === 'publications') {
        const subItems = getPublicationProjects().map(function (project) {
          const projectHref = root + '/' + project.href;
          const projectCurrent = isCurrentPage(project.href) ? ' aria-current="page"' : '';
          return '<a href="' + projectHref + '" class="dropdown-item dropdown-subitem"' + projectCurrent + '>' + project.label + '</a>';
        }).join('');

        return item + subItems;
      }

      return item;
    }).join('');
  }

  function renderHeader() {
    if (document.querySelector('[data-site-header-mounted]')) {
      return;
    }

    const config = getConfig();
    const header = document.createElement('header');
    header.className = 'site-shell-header';
    header.setAttribute('data-site-header-mounted', 'true');
    header.innerHTML = [
      '<a href="' + config.root + '/index.html" class="site-shell-header__title">Suyash Chitrakar</a>',
      '<div class="site-shell-header__right site-shell-header__right--mobile-nav">',
      '  <div class="dropdown" data-dropdown-root>',
      '    <button class="dropdown-toggle" type="button" aria-expanded="false">menu</button>',
      '    <div class="dropdown-menu">' + buildLinks(config.root) + '</div>',
      '  </div>',
      '</div>'
    ].join('');

    document.body.classList.add('has-site-header');
    document.body.insertBefore(header, document.body.firstChild);
    renderProjectNavigation();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderHeader, { once: true });
    return;
  }

  renderHeader();
}());