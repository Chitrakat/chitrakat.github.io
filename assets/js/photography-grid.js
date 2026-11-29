/* Photography grid manifest loader and lightbox — shared across all project pages */
(function () {
  'use strict';

  var allImages = [];
  var currentIndex = 0;
  var scrollTopButton = null;
  var scrollTopAnchor = null;

  function getLightbox() { return document.getElementById('photo-lightbox'); }
  function getLightboxImg() { return document.getElementById('photo-lightbox-img'); }

  function getSiteRoot() {
    return (document.body && document.body.dataset.siteRoot) || '.';
  }

  function encodePath(path) {
    return path.split('/').map(function (part) {
      return encodeURIComponent(part);
    }).join('/');
  }

  function getProjectTitle() {
    var title = document.querySelector('.photo-project-title');
    return title ? title.textContent.trim() : 'Photography';
  }

  function showLoadError(grid, error) {
    var message = document.createElement('p');
    message.className = 'photo-grid-error';
    message.textContent = 'Unable to load photography images. Run the photo manifest script, then reload the page.';
    grid.replaceChildren(message);
    console.error('Photography grid failed to load.', error);
  }

  async function loadManifestImages() {
    var grid = document.getElementById('photo-grid');
    if (!grid || !grid.dataset.photoProject) {
      return;
    }

    var projectName = grid.dataset.photoProject;
    var root = getSiteRoot();
    grid.setAttribute('aria-busy', 'true');

    try {
      var response = await fetch(
        root + '/assets/data/photography-images.json',
        { cache: 'no-cache' }
      );
      if (!response.ok) {
        throw new Error('Manifest request returned ' + response.status);
      }

      var manifest = await response.json();
      var project = manifest.projects && manifest.projects[projectName];
      if (!Array.isArray(project)) {
        throw new Error('Project "' + projectName + '" is missing from the photography manifest.');
      }

      var fragment = document.createDocumentFragment();
      project.forEach(function (image) {
        var columns = Number(image.columns);
        var size = image.size || 'normal';
        var img = document.createElement('img');
        img.src = root + '/' + encodePath(image.src);
        img.alt = getProjectTitle() + ' — ' + image.alt;
        img.className = 'photo-grid-img';
        img.loading = 'lazy';
        img.decoding = 'async';

        if (columns === 3) {
          img.classList.add('photo-grid-img--full');
        } else if (columns === 2) {
          img.classList.add('photo-grid-img--large');
        }
        if (size === 'mid') {
          img.classList.add('photo-grid-img--mid');
        }

        fragment.appendChild(img);
      });

      grid.replaceChildren(fragment);

      if (project.length === 0) {
        var empty = document.createElement('p');
        empty.className = 'photo-grid-empty';
        empty.textContent = 'No images added yet.';
        grid.appendChild(empty);
      }
    } catch (error) {
      showLoadError(grid, error);
    } finally {
      grid.removeAttribute('aria-busy');
    }
  }

  function openLightbox(index) {
    currentIndex = index;
    getLightboxImg().src = allImages[index].src;
    getLightboxImg().alt = allImages[index].alt;
    getLightbox().classList.add('open');
  }

  function closeLightbox() {
    getLightbox().classList.remove('open');
    getLightboxImg().src = '';
  }

  function navLightbox(dir) {
    if (allImages.length === 0) return;
    currentIndex = (currentIndex + dir + allImages.length) % allImages.length;
    getLightboxImg().src = allImages[currentIndex].src;
    getLightboxImg().alt = allImages[currentIndex].alt;
  }

  function ensureScrollTopButton() {
    if (
      scrollTopButton ||
      !document.body ||
      !document.body.classList.contains('photo-project-page') ||
      document.body.dataset.disableScrollTop === 'true'
    ) {
      return;
    }

    if (!scrollTopAnchor) {
      scrollTopAnchor = document.getElementById('photo-page-top');
      if (!scrollTopAnchor) {
        scrollTopAnchor = document.createElement('div');
        scrollTopAnchor.id = 'photo-page-top';
        document.body.insertBefore(scrollTopAnchor, document.body.firstChild);
      }
    }

    scrollTopButton = document.createElement('button');
    scrollTopButton.type = 'button';
    scrollTopButton.className = 'photo-scroll-top';
    scrollTopButton.setAttribute('aria-label', 'Back to top');
    scrollTopButton.title = 'Back to top';
    scrollTopButton.textContent = '↑';
    scrollTopButton.addEventListener('click', function () {
      if (scrollTopAnchor && typeof scrollTopAnchor.scrollIntoView === 'function') {
        scrollTopAnchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    });

    document.body.appendChild(scrollTopButton);
  }

  document.addEventListener('DOMContentLoaded', async function () {
    ensureScrollTopButton();
    await loadManifestImages();

    /* Collect all grid images after page scripts have rendered them */
    setTimeout(function () {
      allImages = Array.from(document.querySelectorAll('.photo-grid-img'));

      allImages.forEach(function (img, i) {
        img.addEventListener('click', function () { openLightbox(i); });
      });

      var lb = getLightbox();
      if (!lb) return;

      lb.addEventListener('click', function (e) {
        if (e.target === lb) closeLightbox();
      });

      var closeBtn = document.getElementById('photo-lightbox-close');
      var prevBtn  = document.getElementById('photo-lightbox-prev');
      var nextBtn  = document.getElementById('photo-lightbox-next');

      if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
      if (prevBtn)  prevBtn.addEventListener('click', function (e) { e.stopPropagation(); navLightbox(-1); });
      if (nextBtn)  nextBtn.addEventListener('click', function (e) { e.stopPropagation(); navLightbox(1); });

      document.addEventListener('keydown', function (e) {
        if (!lb.classList.contains('open')) return;
        if (e.key === 'Escape')      closeLightbox();
        if (e.key === 'ArrowLeft')   navLightbox(-1);
        if (e.key === 'ArrowRight')  navLightbox(1);
      });
    }, 0);
  });
}());
