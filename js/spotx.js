(function () {
  'use strict';

  var isChinese = /^zh/.test(document.documentElement.lang);
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- side menu (tablet and mobile) ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.site-nav');

  if (toggle && nav) {
    var setMenu = function (open) {
      document.body.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', isChinese ? (open ? '關閉選單' : '開啟選單') : (open ? 'Close menu' : 'Open menu'));
    };

    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    document.querySelector('.menu-overlay').addEventListener('click', function () {
      setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
        setMenu(false);
        toggle.focus();
      }
    });

    window.matchMedia('(min-width: 1025px)').addEventListener('change', function (event) {
      if (event.matches) setMenu(false);
    });
  }

  /* ---------- language switch ---------- */
  var langToggle = document.querySelector('.lang__toggle');

  if (langToggle) {
    var setLang = function (open) {
      langToggle.setAttribute('aria-expanded', String(open));
    };

    langToggle.addEventListener('click', function () {
      setLang(langToggle.getAttribute('aria-expanded') !== 'true');
    });

    document.addEventListener('click', function (event) {
      if (!event.target.closest('.lang')) setLang(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && langToggle.getAttribute('aria-expanded') === 'true') {
        setLang(false);
        langToggle.focus();
      }
    });
  }

  /* ---------- tabs: audience on home, our approach on the case study ---------- */
  document.querySelectorAll('[data-tabs]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));

    var select = function (tab) {
      tabs.forEach(function (item) {
        var on = item === tab;
        item.setAttribute('aria-selected', String(on));
        item.tabIndex = on ? 0 : -1;
        document.getElementById(item.getAttribute('aria-controls')).hidden = !on;
      });
    };

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () { select(tab); });

      tab.addEventListener('keydown', function (event) {
        var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        var next = tabs[(index + step + tabs.length) % tabs.length];
        select(next);
        next.focus();
      });
    });
  });

  /* ---------- hero animation: keep the still when motion is reduced ---------- */
  var heroVideo = document.querySelector('.hero__visual video');

  if (heroVideo && reducedMotion.matches) {
    heroVideo.autoplay = false;
    heroVideo.pause();
    heroVideo.load();
  }

  /* ---------- custom cursor, mouse only ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var root = document.documentElement;
    var cursor = document.createElement('div');
    cursor.className = 'fake-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cursor);

    document.addEventListener('pointermove', function (event) {
      if (event.pointerType !== 'mouse') {
        root.classList.remove('has-cursor');
        return;
      }
      cursor.style.left = event.clientX + 'px';
      cursor.style.top = event.clientY + 'px';
      root.classList.add('has-cursor');
    }, { passive: true });

    document.addEventListener('mouseover', function (event) {
      cursor.classList.toggle('is-hover', !!event.target.closest('a, button, .screens__item:not(.is-active)'));
    });

    root.addEventListener('mouseleave', function () {
      root.classList.remove('has-cursor');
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
        view.scrollBy({ top: o.top, left: o.left, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      });
    });

    update();
  });
})();
