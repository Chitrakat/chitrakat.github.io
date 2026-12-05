/* Photography grid manifest loader and lightbox — shared across all project pages */
(function () {
  'use strict';

  var allImages = [];
  var currentIndex = 0;
  var scrollTopButton = null;
  var scrollTopAnchor = null;
  var lightboxRequestId = 0;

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
    var progress = document.querySelector('.photo-loading-progress');
    if (progress) {
      progress.remove();
    }

    var message = document.createElement('p');
    message.className = 'photo-grid-error';
    message.textContent = 'Unable to load photography images. Run the photo manifest script, then reload the page.';
    grid.replaceChildren(message);
    console.error('Photography grid failed to load.', error);
  }

  function createLoadingProgress(grid, total) {
    var existing = document.querySelector('.photo-loading-progress');
    if (existing) {
      existing.remove();
    }

    var progress = document.createElement('div');
    progress.className = 'photo-loading-progress';
    progress.setAttribute('role', 'progressbar');
    progress.setAttribute('aria-label', 'Loading photography images');
    progress.setAttribute('aria-valuemin', '0');
    progress.setAttribute('aria-valuemax', String(total));
    progress.setAttribute('aria-valuenow', '0');

    var fill = document.createElement('div');
    fill.className = 'photo-loading-progress__fill';
    progress.appendChild(fill);
    grid.parentNode.insertBefore(progress, grid);

    return {
      complete: 0,
      total: total,
      increment: function () {
        this.complete += 1;
        var percent = this.total ? (this.complete / this.total) * 100 : 100;
        fill.style.width = Math.min(percent, 100) + '%';
        progress.setAttribute('aria-valuenow', String(Math.min(this.complete, this.total)));

        if (this.complete >= this.total) {
          progress.classList.add('is-complete');
          window.setTimeout(function () {
            progress.classList.add('is-hidden');
          }, 250);
          window.setTimeout(function () {
            progress.remove();
          }, 450);
        }
      }
    };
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

      var eagerCount = Math.min(project.length, 2);
      var progress = eagerCount ? createLoadingProgress(grid, eagerCount) : null;
      var fragment = document.createDocumentFragment();
      project.forEach(function (image, index) {
        var columns = Number(image.columns);
        var size = image.size || 'normal';
        var img = document.createElement('img');
        img.alt = getProjectTitle() + ' — ' + image.alt;
        img.className = 'photo-grid-img';
        img.decoding = 'async';
        img.dataset.originalSrc = root + '/' + encodePath(image.src);
        img.width = Number(image.width) || 0;
        img.height = Number(image.height) || 0;

        if (index < eagerCount) {
          img.loading = 'eager';
          var settled = false;
          var markComplete = function (failed) {
            if (settled) return;
            settled = true;
            progress.increment();
            if (failed) {
              this.classList.add('is-load-error');
            }
          };
          img.addEventListener('load', function () { markComplete.call(this, false); }, { once: true });
          img.addEventListener('error', function () { markComplete.call(this, true); }, { once: true });
          if (index === 0) {
            img.setAttribute('fetchpriority', 'high');
          }
        } else {
          img.loading = 'lazy';
        }

        if (columns === 3) {
          img.classList.add('photo-grid-img--full');
        } else if (columns === 2) {
          img.classList.add('photo-grid-img--large');
        }
        if (size === 'mid') {
          img.classList.add('photo-grid-img--mid');
        }

        img.src = root + '/' + encodePath(image.gridSrc || image.src);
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

  function preloadOriginal(index) {
    if (!allImages.length) return;
    var wrappedIndex = (index + allImages.length) % allImages.length;
    var source = allImages[wrappedIndex].dataset.originalSrc;
    if (!source) return;

    var image = new Image();
    image.decoding = 'async';
    image.src = source;
  }

  function showLightboxImage(index) {
    if (!allImages.length) return;

    currentIndex = index;
    var selected = allImages[index];
    var lightboxImage = getLightboxImg();
    var requestId = ++lightboxRequestId;
    lightboxImage.src = selected.currentSrc || selected.src;
    lightboxImage.alt = selected.alt;

    var originalSrc = selected.dataset.originalSrc;
    if (originalSrc && originalSrc !== lightboxImage.src) {
      var original = new Image();
      original.decoding = 'async';
      original.onload = function () {
        if (
          requestId !== lightboxRequestId ||
          !getLightbox().classList.contains('open')
        ) {
          return;
        }

        lightboxImage.src = originalSrc;
        preloadOriginal(index - 1);
        preloadOriginal(index + 1);
      };
      original.src = originalSrc;
    }
  }

  function openLightbox(index) {
    showLightboxImage(index);
    getLightbox().classList.add('open');
  }

  function closeLightbox() {
    lightboxRequestId += 1;
    getLightbox().classList.remove('open');
    getLightboxImg().src = '';
  }

  function navLightbox(dir) {
    if (allImages.length === 0) return;
    showLightboxImage((currentIndex + dir + allImages.length) % allImages.length);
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
