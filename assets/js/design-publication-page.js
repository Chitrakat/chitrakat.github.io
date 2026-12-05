(function () {
  function enableDragScroll(container) {
    if (!container || container.dataset.dragScrollBound === 'true') {
      return;
    }

    var isDown = false;
    var startX = 0;
    var startScrollLeft = 0;
    var moved = false;

    container.dataset.dragScrollBound = 'true';

    container.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse' && event.button !== 0) {
        return;
      }

      event.preventDefault();
      isDown = true;
      moved = false;
      startX = event.clientX;
      startScrollLeft = container.scrollLeft;
      container.classList.add('is-dragging');
      container.style.scrollSnapType = 'none';
      if (typeof container.setPointerCapture === 'function') {
        try {
          container.setPointerCapture(event.pointerId);
        } catch (error) {
          // Synthetic or canceled pointers may not support capture.
        }
      }
    });

    container.addEventListener('pointermove', function (event) {
      if (!isDown) {
        return;
      }

      var deltaX = event.clientX - startX;
      if (Math.abs(deltaX) > 3) {
        moved = true;
      }
      container.scrollTo({
        left: startScrollLeft - deltaX,
        behavior: 'auto'
      });
    });

    function endDrag(event) {
      if (!isDown) {
        return;
      }

      isDown = false;
      container.classList.remove('is-dragging');
      container.style.removeProperty('scroll-snap-type');
      if (event && container.hasPointerCapture(event.pointerId)) {
        container.releasePointerCapture(event.pointerId);
      }
    }

    container.addEventListener('pointerup', endDrag);
    container.addEventListener('pointercancel', endDrag);

    container.addEventListener('click', function (event) {
      if (!moved) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      moved = false;
    }, true);
  }

  function enableScrollProgress(container, scrollbar, fill) {
    if (!container || !scrollbar || !fill || scrollbar.dataset.scrollProgressBound === 'true') {
      return;
    }

    scrollbar.dataset.scrollProgressBound = 'true';
    var isRailDragging = false;

    function update() {
      const maxScroll = container.scrollWidth - container.clientWidth;
      const progress = maxScroll > 0 ? container.scrollLeft / maxScroll : 0;
      fill.style.width = (Math.min(1, Math.max(0, progress)) * 100) + '%';
    }

    function scrollFromRail(event) {
      const rect = scrollbar.getBoundingClientRect();
      const position = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      const maxScroll = container.scrollWidth - container.clientWidth;
      container.scrollTo({
        left: position * maxScroll,
        behavior: 'auto'
      });
    }

    scrollbar.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse' && event.button !== 0) {
        return;
      }

      event.preventDefault();
      isRailDragging = true;
      scrollbar.classList.add('is-dragging');
      container.style.scrollSnapType = 'none';
      scrollFromRail(event);
      if (typeof scrollbar.setPointerCapture === 'function') {
        try {
          scrollbar.setPointerCapture(event.pointerId);
        } catch (error) {
          // Synthetic or canceled pointers may not support capture.
        }
      }
    });

    scrollbar.addEventListener('pointermove', function (event) {
      if (!isRailDragging) {
        return;
      }
      scrollFromRail(event);
    });

    function endRailDrag(event) {
      if (!isRailDragging) {
        return;
      }
      isRailDragging = false;
      scrollbar.classList.remove('is-dragging');
      container.style.removeProperty('scroll-snap-type');
      if (event && scrollbar.hasPointerCapture(event.pointerId)) {
        scrollbar.releasePointerCapture(event.pointerId);
      }
    }

    scrollbar.addEventListener('pointerup', endRailDrag);
    scrollbar.addEventListener('pointercancel', endRailDrag);
    container.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    update();
  }

  const publicationData = {
    'vol57-2': {
      title: 'Catch Magazine VOL. 57 NO.2',
      year: '2026',
      kind: 'Book Design, Spread Design, Typography, Layout, Cyanotype Collage, Postcards',
      tools: 'InDesign, Photoshop, Illustrator',
      collaborators: 'None',
      website: '',
      images: [
        '../assets/img/design-popup/vol57-2/catch-vol57-2-1.jpg',
        '../assets/img/design-popup/vol57-2/catch-vol57-2-2.jpg',
        '../assets/img/design-popup/vol57-2/catch-vol57-2-3.jpg',
        '../assets/img/design-popup/vol57-2/catch-vol57-2-4.jpg',
        '../assets/img/design-popup/vol57-2/catch-vol57-2-5.jpg',
        '../assets/img/design-popup/vol57-2/catch-vol57-2-6.jpg',
        '../assets/img/design-popup/vol57-2/catch-vol57-2-7.jpg',
        '../assets/img/design-popup/vol57-2/catch-vol57-2-8.jpg',
        '../assets/img/design-popup/vol57-2/catch-vol57-2-9.jpg',
        '../assets/img/design-popup/vol57-2/catch-vol57-2-10.jpg',
        '../assets/img/design-popup/vol57-2/catch-vol57-2-11.jpg'
      ],
      descriptionHtml: `
        <p>This edition centers on process as much as final image. Using the cyanotype technique, we captured plants, branches, flowers, and other found objects gathered around Knox College, letting the sun and chemistry do the design work.</p>
        <h3>Behind the Design</h3>
        <p>The resulting prints were layered into a collage that runs throughout the issue. While the book keeps its familiar small-format scale, we added a new tactile element: perforated postcards featuring artwork from the college, made to be torn out, written on, and mailed.</p>
        <h3>Recognition</h3>
        <p>This edition was awarded 3rd place in the AWP 2026 Prize for Undergraduate Literary Magazines.</p>
      `
    },
    'vol55-2': {
      title: 'Catch Magazine: VOL. 55 NO. 2',
      year: '2023',
      kind: 'Book Design, Spread Design, Typography, Layout, Stickers',
      tools: 'InDesign, Photoshop, Illustrator',
      collaborators: 'None',
      website: 'https://www.knoxcatch.org/vol-55-no-2',
      images: [
        '../assets/img/design-popup/vol55-2/vol55-2-01.jpg',
        '../assets/img/design-popup/vol55-2/vol55-2-02.jpg',
        '../assets/img/design-popup/vol55-2/vol55-2-03.jpg',
        '../assets/img/design-popup/vol55-2/vol55-2-04.jpg',
        '../assets/img/design-popup/vol55-2/vol55-2-05.jpg',
        '../assets/img/design-popup/vol55-2/vol55-2-06.jpg',
        '../assets/img/design-popup/vol55-2/vol55-2-07.jpg',
        '../assets/img/design-popup/vol55-2/vol55-2-08.jpg'
      ],
      descriptionHtml: `
        <p><em>Catch</em> is an undergraduate literary magazine published by Knox College in Galesburg, Illinois. Established in 1922 and officially named <em>Catch</em> in 1969, it is the oldest continuously published undergraduate literary journal in the United States.</p>
        <h3>Behind the Design</h3>
        <p>For Volume 55, Number 2, the editorial staff selected a theme inspired by risograph printing. The visual language pulls from rough texture, visible layering, and imperfect registration without treating the process as a strict imitation.</p>
        <h3>Custom Stickers</h3>
        <p>In addition to the magazine layout, I designed a set of custom stickers tied to the internal division of content. They extend the issue identity beyond the bound object while keeping the system playful and modular.</p>
        <p>Together, the issue reflects the collaborative nature of <em>Catch</em> and the realities of student-led publishing, embracing experimentation, limitation, and collective authorship as active parts of the design.</p>
      `
    },
    'vol56-1': {
      title: 'Catch Magazine: VOL. 56 NO. 1',
      year: '2023',
      kind: 'Book Design, Spread Design, Typography, Layout',
      tools: 'InDesign, Photoshop, Illustrator',
      collaborators: 'None',
      website: 'https://www.knoxcatch.org/vol-56-no-1',
      images: [
        '../assets/img/design-popup/vol56-1/IMG_9503.JPG',
        '../assets/img/design-popup/vol56-1/IMG_9504.JPG',
        '../assets/img/design-popup/vol56-1/IMG_9506.JPG',
        '../assets/img/design-popup/vol56-1/IMG_9508.JPG',
        '../assets/img/design-popup/vol56-1/IMG_9509.JPG',
        '../assets/img/design-popup/vol56-1/vol56-1-01.jpg',
        '../assets/img/design-popup/vol56-1/vol56-1-03.jpg',
        '../assets/img/design-popup/vol56-1/vol56-1-04.jpg',
        '../assets/img/design-popup/vol56-1/vol56-1-05.jpg',
        '../assets/img/design-popup/vol56-1/vol56-1-06.jpg',
        '../assets/img/design-popup/vol56-1/vol56-1-08.jpg',
        '../assets/img/design-popup/vol56-1/vol56-1-09.jpg'
      ],
      descriptionHtml: `
        <h3>Behind the Design</h3>
        <p>For the first time in recent editions, the magazine expanded into a larger, traditional magazine scale. That shift created room for images to breathe, for text to stretch, and for graphics to work across spreads instead of being compressed into smaller layouts.</p>
        <h3>Themes</h3>
        <p>The issue centers on the scanner as both a tool and a concept. Scanned objects and images introduced flattening, distortion, shadows, and accidental detail that became part of the design language rather than errors to erase.</p>
        <h3>Cover Design</h3>
        <p>The back covers pull directly from artworks featured inside the issue, while the front cover uses a tree silhouette sourced from the Knox campus. Even the table of contents extends this site-specific logic through scanned floral details from the Pub Office.</p>
      `
    },
    'vol56-2': {
      title: 'Catch Magazine: VOL. 56 NO. 2',
      year: '2024',
      kind: 'Book Design, Spread Design, Typography, Layout',
      tools: 'InDesign, Photoshop, Illustrator',
      collaborators: 'Kevin Kox \u201926',
      website: 'https://www.knoxcatch.org/vol-56-no-2',
      images: [
        '../assets/img/design-popup/vol56-2/VOL56 (1).jpg',
        '../assets/img/design-popup/vol56-2/VOL56 (2).jpg',
        '../assets/img/design-popup/vol56-2/VOL56 (3).jpg',
        '../assets/img/design-popup/vol56-2/VOL56 (4).jpg',
        '../assets/img/design-popup/vol56-2/VOL56 (5).jpg',
        '../assets/img/design-popup/vol56-2/VOL56 (6).jpg',
        '../assets/img/design-popup/vol56-2/VOL56 (7).jpg',
        '../assets/img/design-popup/vol56-2/vol56-2-01.jpg',
        '../assets/img/design-popup/vol56-2/vol56-2-02.jpg',
        '../assets/img/design-popup/vol56-2/vol56-2-03.jpg',
        '../assets/img/design-popup/vol56-2/vol56-2-04.jpg',
        '../assets/img/design-popup/vol56-2/vol56-2-05.jpg'
      ],
      descriptionHtml: `
        <p>For Volume 56, Number 2, <em>Catch</em> shifted dramatically in both form and production. Rather than refining an existing format, the editorial and design team chose to dismantle it.</p>
        <p>The issue was produced as a spineless, unbound collection of printed pieces. Readers can reorder, separate, and circulate the pages, making the object participatory rather than fixed.</p>
        <p>The scale moved to a postcard format, turning many images into literal exchangeable objects. The result treats the magazine as something to mail, collect, and redistribute beyond the act of reading.</p>
        <p>The visual identity was developed with artist Kevin Dera, whose illustrations helped define the cover and reinforce the sense of the publication as a distributed collaborative object.</p>
      `
    },
    'x-journal': {
      title: 'x journal',
      year: '2025',
      kind: 'Art Photography, Book Design, Spread Design, Typography, Layout Design',
      tools: 'Sketch',
      collaborators: 'Urvi Bohra \u201926, Drishti Shrestha \u201926, Sania Shetty \u201926',
      website: 'https://xjournal.work/issues',
      images: [
        '../assets/img/design-popup/x-journal/x-journal-(1).jpg',
        '../assets/img/design-popup/x-journal/x-journal-(2).jpg',
        '../assets/img/design-popup/x-journal/x-journal-(3).jpg',
        '../assets/img/design-popup/x-journal/x-journal-(4).jpg',
        '../assets/img/design-popup/x-journal/x-journal-(5).jpg',
        '../assets/img/design-popup/x-journal/x-journal-(6).jpg',
        '../assets/img/design-popup/x-journal/x-journal-(7).jpg',
        '../assets/img/design-popup/x-journal/x-journal-(8).jpg',
        '../assets/img/design-popup/x-journal/x-journal-(9).jpg',
        '../assets/img/design-popup/x-journal/x-journal-(10).jpg',
        '../assets/img/design-popup/x-journal/x-journal-(11).jpg',
        '../assets/img/design-popup/x-journal/x-journal-(12).jpg'
      ],
      descriptionHtml: `
        <p>x journal is an annual visual arts publication created to publish, share, and archive student work at Knox College.</p>
        <h3>Behind the Design</h3>
        <p>This issue was built around the theme of liminality. As both designer and artwork photographer, I helped shape the aesthetic direction and the larger system that held photography, reproduction, and typography together.</p>
        <h3>Capturing the Work</h3>
        <p>A large part of the issue depended on accurate, high-fidelity photographs of physical artwork. I photographed, color-corrected, and cataloged every piece so the layouts could stay quiet and let the art lead.</p>
        <h3>Campus Presence</h3>
        <p>The project extended beyond the book itself through interactive promotional visuals and close collaboration with the printer during press checks, proofing, and final production adjustments.</p>
      `
    },
    'lines': {
      title: 'Lines in The Shed, Ryan Tracy',
      year: '2025',
      kind: 'Book Design, Logo Design, Typography, Product Photography',
      tools: 'InDesign, Photoshop, Illustrator',
      collaborators: 'None',
      website: 'https://www.ryantracy.com/books',
      images: [
        '../assets/img/design-popup/lines/lines (1).JPG',
        '../assets/img/design-popup/lines/lines (2).JPG',
        '../assets/img/design-popup/lines/lines (3).JPG',
        '../assets/img/design-popup/lines/lines (4).JPG',
        '../assets/img/design-popup/lines/lines (5).JPG',
        '../assets/img/design-popup/lines/lines (6).JPG',
        '../assets/img/design-popup/lines/lines (7).JPG',
        '../assets/img/design-popup/lines/lines (8).JPG'
      ],
      descriptionHtml: `
        <p><em>Lines in the Shed</em> is a poetry book designed for writer and scholar Ryan Tracy, whose work moves through social fracture, environmental anxiety, intimacy, and queer identity.</p>
        <h3>Design Concept</h3>
        <p>The design is built around the image of a shed in decay. Rather than presenting it as stable or orderly, the project treats it as broken, overgrown, and eroded, mirroring the emotional and social environments inside the poems.</p>
        <h3>Color and Material</h3>
        <p>The palette responds to recurring references in the writing, from radiation and artificial light to moss and contamination, letting the material language grow out of the text itself.</p>
        <h3>Typography and Identity</h3>
        <p>The title system draws from label-maker tape, grounding the book in a coded masculine workspace while reframing that space as a site for drag, self-expression, and transformation.</p>
      `
    }
  };

  const publicationTitleByKey = {
    'vol57-2': 'Catch Magazine VOL. 57 NO.2',
    'vol55-2': 'Catch Magazine: VOL. 55 NO. 2',
    'vol56-1': 'Catch Magazine: VOL. 56 NO. 1',
    'vol56-2': 'Catch Magazine: VOL. 56 NO. 2',
    'x-journal': 'X-JOURNAL',
    'lines': 'Lines in The Shed, Ryan Tracy'
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderWebsite(url) {
    if (!url) {
      return '\u2014';
    }

    const safeUrl = escapeHtml(url);
    return '<a href="' + safeUrl + '" target="_blank" rel="noreferrer">link</a>';
  }

  function normalizeImagePath(src) {
    if (!src) {
      return '';
    }

    const value = String(src).trim();
    if (!value) {
      return '';
    }

    if (value.indexOf('http://') === 0 || value.indexOf('https://') === 0 || value.indexOf('data:') === 0 || value.indexOf('../') === 0 || value.indexOf('/') === 0) {
      return value;
    }

    return '../' + value;
  }

  async function resolveProjectImages(key, fallbackImages) {
    const publicationTitle = publicationTitleByKey[key];
    if (!publicationTitle) {
      return fallbackImages || [];
    }

    try {
      const response = await fetch('../design-popup/carousel-data.json', { cache: 'no-store' });
      if (!response.ok) {
        return fallbackImages || [];
      }

      const projects = await response.json();
      if (!Array.isArray(projects)) {
        return fallbackImages || [];
      }

      const matchingProject = projects.find(function (project) {
        return project && project.title === publicationTitle;
      });

      if (!matchingProject || !Array.isArray(matchingProject.images) || matchingProject.images.length === 0) {
        return fallbackImages || [];
      }

      return matchingProject.images
        .map(normalizeImagePath)
        .filter(Boolean);
    } catch (error) {
      return fallbackImages || [];
    }
  }

  async function renderPage() {
    const target = document.getElementById('publication-page');
    const key = document.body.dataset.publicationKey;
    const project = publicationData[key];
    if (!target || !project) {
      return;
    }

    const images = await resolveProjectImages(key, project.images || []);

    const gallery = images.map(function (src, index) {
      return [
        '<figure class="publication-gallery-item">',
        '  <img src="' + escapeHtml(src) + '" alt="' + escapeHtml(project.title) + ' image ' + (index + 1) + '" loading="lazy" draggable="false">',
        '</figure>'
      ].join('');
    }).join('');

    const galleryHtml = gallery || '<p class="publication-gallery-empty">No project images are available yet.</p>';

    target.innerHTML = [
      '<section class="publication-page-layout">',
      '  <aside class="publication-page-sidebar">',
      '    <a class="publication-page-back" href="../design.html">\u2190 Back to publication design</a>',
      '    <div class="publication-meta-card">',
      '      <table>',
      '        <tr><td>Year</td><td>' + escapeHtml(project.year) + '</td></tr>',
      '        <tr><td>Kind</td><td>' + escapeHtml(project.kind) + '</td></tr>',
      '        <tr><td>Tools</td><td>' + escapeHtml(project.tools) + '</td></tr>',
      '        <tr><td>Collaborators</td><td>' + escapeHtml(project.collaborators) + '</td></tr>',
      '        <tr><td>Website</td><td>' + renderWebsite(project.website) + '</td></tr>',
      '      </table>',
      '      <div class="publication-description">' + project.descriptionHtml + '</div>',
      '    </div>',
      '  </aside>',
      '  <div class="publication-content-column">',
      '    <section class="publication-page-title-block">',
      '      <h1 class="publication-page-title">' + escapeHtml(project.title) + '</h1>',
      '    </section>',
      '    <div class="publication-gallery-wrap">',
      '      <p class="publication-gallery-label">Book spreads</p>',
      '      <div class="publication-gallery">' + galleryHtml + '</div>',
      '      <div class="publication-gallery-scrollbar"><div class="publication-gallery-scrollbar-fill"></div></div>',
      '    </div>',
      '  </div>',
      '</section>'
    ].join('');

    enableDragScroll(target.querySelector('.publication-gallery'));
    enableScrollProgress(
      target.querySelector('.publication-gallery'),
      target.querySelector('.publication-gallery-scrollbar'),
      target.querySelector('.publication-gallery-scrollbar-fill')
    );
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderPage, { once: true });
    return;
  }

  renderPage();
}());