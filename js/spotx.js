(function () {
  'use strict';

  /* ---------- side menu (tablet and mobile) ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.site-nav');

  if (toggle && nav) {
    var setMenu = function (open) {
      document.body.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };

    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
        setMenu(false);
        toggle.focus();
      }
    });

    window.matchMedia('(min-width: 900px)').addEventListener('change', function (event) {
      if (event.matches) setMenu(false);
    });
  }

  /* ---------- major screens: vertical on desktop, swipe on tablet/mobile ---------- */
  document.querySelectorAll('.screens__view').forEach(function (view) {
    var items = Array.prototype.slice.call(view.querySelectorAll('.screens__item'));
    var ticking = false;

    // distance between the start of an item and the start of the visible area
    var offset = function (item) {
      var a = item.getBoundingClientRect();
      var b = view.getBoundingClientRect();
      return { top: a.top - b.top, left: a.left - b.left };
    };

    var update = function () {
      ticking = false;
      var horizontal = view.scrollWidth > view.clientWidth + 1;
      var max = horizontal ? view.scrollWidth - view.clientWidth : view.scrollHeight - view.clientHeight;
      var position = horizontal ? view.scrollLeft : view.scrollTop;
      var active = items[0];

      if (max > 0 && position >= max - 2) {
        active = items[items.length - 1];
      } else {
        items.forEach(function (item) {
          var o = offset(item);
          var best = offset(active);
          var key = horizontal ? 'left' : 'top';
          if (Math.abs(o[key]) < Math.abs(best[key])) active = item;
        });
      }

      items.forEach(function (item) {
        item.classList.toggle('is-active', item === active);
        item.setAttribute('aria-current', String(item === active));
      });
    };

    view.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener('resize', update);

    items.forEach(function (item) {
      item.addEventListener('click', function () {
        var o = offset(item);
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        view.scrollBy({ top: o.top, left: o.left, behavior: reduced ? 'auto' : 'smooth' });
      });
    });

    update();
  });
})();
