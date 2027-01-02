(function () {
  'use strict';

  /* ---------- audience tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.audience [role="tab"]'));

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

  /* ---------- keep the still when motion is reduced ---------- */
  var video = document.querySelector('.hero__visual video');

  if (video && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.autoplay = false;
    video.pause();
    video.load();
  }
})();
