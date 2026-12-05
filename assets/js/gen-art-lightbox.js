(function () {
  'use strict';

  function onReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
      return;
    }
    fn();
  }


  onReady(function () {
    var body = document.body;
    if (!body || !body.classList.contains('gen-art-page')) {
      return;
    }

    if (body.classList.contains('fixed-intro')) {
      var layout = document.querySelector('.gen-art-layout');
      var intro = document.querySelector('.gen-art-intro');
      var title = document.querySelector('.gen-art-title');
      var gallery = document.querySelector('.gen-art-gallery');

      if (layout && intro && title && gallery && !document.querySelector('.gen-art-content-column')) {
        var content = document.createElement('div');
        content.className = 'gen-art-content-column';

        var titleBlock = document.createElement('section');
        titleBlock.className = 'gen-art-title-block';
        titleBlock.appendChild(title);
        content.appendChild(titleBlock);

        intro.classList.add('gen-art-sidebar');
        gallery.insertAdjacentElement('beforebegin', content);
        content.appendChild(gallery);
      }
    }

    var lightbox = document.getElementById('gen-lightbox');
    var lightboxImg = document.getElementById('gen-lightbox-img');
    var closeBtn = document.getElementById('gen-lightbox-close');
    var items = Array.from(document.querySelectorAll('.gen-art-item img'));

    if (!lightbox || !lightboxImg || items.length === 0) {
      return;
    }

    function open(src, alt) {
      lightboxImg.src = src;
      lightboxImg.alt = alt || '';
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function close() {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      lightboxImg.src = '';
      lightboxImg.alt = '';
      document.body.style.overflow = '';
    }

    items.forEach(function (img) {
      img.addEventListener('click', function () {
        open(img.src, img.alt);
      });
    });

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) {
        close();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', close);
    }

    document.addEventListener('keydown', function (event) {
      if (!lightbox.classList.contains('open')) {
        return;
      }

      if (event.key === 'Escape') {
        close();
      }
    });
  });
}());
