/* Childhood Heirloom Portraiture: what every page of the new site shares.
   The menu, the before and after, the color or black and white switch, and sections arriving softly.
   Plain JavaScript. Nothing here saves or sends anything. */
(function () {
  'use strict';
  var root = document.documentElement;
  if (root.className.indexOf('js') === -1) root.className += ' js';
  var still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- the menu on phones and iPads ---------- */
  (function menu() {
    var top = document.querySelector('.site-top');
    if (!top) return;
    var btn = top.querySelector('.menu-btn');
    var nav = top.querySelector('.snav');
    var word = top.querySelector('.menu-word');
    if (!btn || !nav) return;

    function isOpen() { return top.classList.contains('is-open'); }
    function set(open, returnFocus) {
      top.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (word) word.textContent = open ? 'Close' : 'Menu';
      if (open) {
        var first = nav.querySelector('a');
        if (first) first.focus({ preventScroll: true });
      } else if (returnFocus) {
        btn.focus();
      }
    }
    btn.addEventListener('click', function () { set(!isOpen(), false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) set(false, true);
    });
    document.addEventListener('click', function (e) {
      if (isOpen() && !top.contains(e.target)) set(false, false);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) set(false, false);
    });
    if (window.matchMedia) {
      var wide = window.matchMedia('(min-width: 1180px)');
      var onWide = function () { if (wide.matches && isOpen()) set(false, false); };
      if (wide.addEventListener) wide.addEventListener('change', onWide); else if (wide.addListener) wide.addListener(onWide);
    }
  })();

  /* ---------- the before and after ----------
     A finger or a mouse anywhere on the picture moves the line; a hidden range input answers the arrow keys.
     On arrival the first one leans toward the phone photo and settles back to the middle, once. */
  Array.prototype.forEach.call(document.querySelectorAll('.compare'), function (box, index) {
    var range = box.querySelector('.compare-range');
    if (!range) return;
    var touched = false;
    function set(v) { box.style.setProperty('--pos', v + '%'); }
    range.addEventListener('input', function () { touched = true; set(range.value); });
    range.addEventListener('keydown', function () { touched = true; });
    set(range.value);

    if (window.PointerEvent) {
      box.setAttribute('data-drag', '');
      var dragging = null;
      var moveTo = function (x) {
        var r = box.getBoundingClientRect();
        var v = Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100));
        range.value = v;
        set(Math.round(v * 10) / 10);
      };
      box.addEventListener('pointerdown', function (e) {
        if (e.button > 0) return;
        touched = true;
        dragging = e.pointerId;
        if (box.setPointerCapture) box.setPointerCapture(e.pointerId);
        box.classList.add('is-dragging');
        moveTo(e.clientX);
      });
      box.addEventListener('pointermove', function (e) { if (dragging === e.pointerId) moveTo(e.clientX); });
      var stop = function (e) { if (dragging === e.pointerId) { dragging = null; box.classList.remove('is-dragging'); } };
      box.addEventListener('pointerup', stop);
      box.addEventListener('pointercancel', stop);
    }

    if (index > 0 || still || !window.requestAnimationFrame || !box.hasAttribute('data-intro')) return;
    var mid = 50, reach = 28, ms = 1800, start = null;
    function ease(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }
    function step(now) {
      if (touched) return;
      if (start === null) start = now;
      var t = Math.min((now - start) / ms, 1);
      var v = mid + reach * Math.sin(Math.PI * ease(t));
      range.value = v; set(v);
      if (t < 1) window.requestAnimationFrame(step); else { range.value = mid; set(mid); }
    }
    var go = function () { setTimeout(function () { window.requestAnimationFrame(step); }, 450); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  });

  /* ---------- color or black and white ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-tone]'), function (group) {
    var target = document.getElementById(group.getAttribute('data-tone'));
    var buttons = group.querySelectorAll('button');
    if (!target) return;
    Array.prototype.forEach.call(buttons, function (b) {
      b.addEventListener('click', function () {
        var bw = b.getAttribute('data-mode') === 'bw';
        target.classList.toggle('is-bw', bw);
        Array.prototype.forEach.call(buttons, function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      });
    });
  });

  /* ---------- sections arrive softly (only those below the first screen) ---------- */
  if (!still && 'IntersectionObserver' in window) {
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
    var fold = window.innerHeight * 0.9;
    items = items.filter(function (el) { return el.getBoundingClientRect().top > fold; });
    if (items.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('rv-in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
      items.forEach(function (el) { el.classList.add('rv-wait'); io.observe(el); });
      /* a jump to an anchor shows the section at once */
      window.addEventListener('hashchange', function () {
        var t = document.querySelector(window.location.hash);
        if (t) Array.prototype.forEach.call(t.querySelectorAll('.rv-wait'), function (el) { el.classList.add('rv-in'); });
        if (t && t.classList.contains('rv-wait')) t.classList.add('rv-in');
      });
    }
  }
})();
