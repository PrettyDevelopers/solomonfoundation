/* The Solomon Foundation - site behaviour (no dependencies) */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header: solid once the page scrolls */
  var hdr = document.querySelector('.hdr');
  if (hdr) {
    var onScroll = function () { hdr.classList.toggle('is-scrolled', window.scrollY > 40); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Mobile menu */
  var menu = document.getElementById('site-menu');
  var openBtn = document.querySelector('[data-menu-open]');
  var closeBtn = document.querySelector('[data-menu-close]');
  function setMenu(open) {
    if (!menu || !openBtn) return;
    menu.hidden = !open;
    openBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    (open ? closeBtn : openBtn).focus();
  }
  if (openBtn) openBtn.addEventListener('click', function () { setMenu(true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu && !menu.hidden) setMenu(false); });

  /* Scroll reveals */
  var revealSel = '.rv, .rv-img, .rv-clip, .bar-fill';
  var items = document.querySelectorAll(revealSel);
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* Generic tabs: [role=tablist][data-tabs] with buttons [data-target] -> [data-panel] */
  document.querySelectorAll('[data-tabs]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    var progress = list.hasAttribute('data-progress');
    function select(i, focus) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (progress) t.classList.toggle('is-done', j <= i);
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) {
          p.hidden = !on;
          if (on) { p.classList.remove('swap'); void p.offsetWidth; p.classList.add('swap'); }
        }
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = tabs.length;
        if (k === 'ArrowDown' || k === 'ArrowRight') { e.preventDefault(); select((i + 1) % n, true); }
        if (k === 'ArrowUp' || k === 'ArrowLeft') { e.preventDefault(); select((i - 1 + n) % n, true); }
        if (k === 'Home') { e.preventDefault(); select(0, true); }
        if (k === 'End') { e.preventDefault(); select(n - 1, true); }
      });
    });
    select(0);
  });

  /* Patient viewer: frames inside each patient panel */
  var viewer = document.querySelector('[data-viewer]');
  if (viewer) {
    var patientTabs = Array.prototype.slice.call(viewer.querySelectorAll('[data-tabs] [role="tab"]'));
    function currentPanel() { return viewer.querySelector('[data-panel]:not([hidden])'); }
    function showFrame(panel, f) {
      var frames = panel.querySelectorAll('[data-frame]');
      var thumbs = panel.querySelectorAll('.thumb');
      f = Math.max(0, Math.min(f, frames.length - 1));
      frames.forEach(function (fr, j) { fr.hidden = j !== f; if (j === f) { fr.classList.remove('swap'); void fr.offsetWidth; fr.classList.add('swap'); } });
      thumbs.forEach(function (t, j) { t.setAttribute('aria-pressed', String(j === f)); });
      panel.setAttribute('data-current', f);
    }
    viewer.querySelectorAll('[data-panel]').forEach(function (panel) {
      panel.querySelectorAll('.thumb').forEach(function (t, j) { t.addEventListener('click', function () { showFrame(panel, j); }); });
      showFrame(panel, 0);
    });
    function step(dir) {
      var panel = currentPanel(); if (!panel) return;
      var f = +panel.getAttribute('data-current') || 0;
      var n = panel.querySelectorAll('[data-frame]').length;
      var p = patientTabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
      if (f + dir >= 0 && f + dir < n) { showFrame(panel, f + dir); return; }
      var np = (p + dir + patientTabs.length) % patientTabs.length;
      patientTabs[np].click();
      var next = currentPanel();
      showFrame(next, dir > 0 ? 0 : next.querySelectorAll('[data-frame]').length - 1);
    }
    viewer.querySelectorAll('[data-prev]').forEach(function (b) { b.addEventListener('click', function () { step(-1); }); });
    viewer.querySelectorAll('[data-next]').forEach(function (b) { b.addEventListener('click', function () { step(1); }); });
  }

  /* Footer year */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
