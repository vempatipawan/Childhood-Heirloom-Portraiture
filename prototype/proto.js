/* Childhood Heirloom Portraiture: prototype pages.
   Plain JavaScript, no libraries. Each block runs only on the page that has its elements.
   The menu, the before and after and the color switch are in ../site.js.
   Nothing here saves, sends or charges anything. */
(function () {
  'use strict';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function show(el, on) { if (el) el.hidden = !on; }
  function param(name) {
    var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(window.location.search);
    return m ? decodeURIComponent(m[1]) : '';
  }
  var still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var IMG = '../assets/img/';

  /* Links and downloads that have nothing behind them yet */
  $$('[data-nofile]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var scope = a.closest('section, [data-view-panel]') || document;
      show($('#nofile-say', scope) || $('#nofile-say'), true);
    });
  });

  /* ---------- order.html ---------- */
  (function order() {
    var form = $('#order');
    if (!form) return;

    /* Sample figures. On the real site these come from settings, never from a page. */
    var PRICE = { portrait: 129, sibling: 99, print: 89, frame: 20 };
    var MAX_CHILDREN = 6;
    var children = 1;

    var pay = $('#pay');
    var kidsOut = $('#kids');
    var minus = $('#kids-minus');
    var plus = $('#kids-plus');
    var addPrint = $('#add-print');
    var addFrame = $('#add-frame');

    function isGift() { return $('input[name="gift"]:checked', form).value === 'yes'; }

    function update() {
      var siblings = children - 1;
      var total = PRICE.portrait + siblings * PRICE.sibling;
      if (addPrint.checked) total += PRICE.print;
      if (addFrame.checked) total += PRICE.frame;

      kidsOut.textContent = String(children);
      minus.disabled = children <= 1;
      plus.disabled = children >= MAX_CHILDREN;

      show($('[data-line="sibling"]'), siblings > 0);
      $('[data-sibling-label]').textContent = siblings > 1 ? siblings + ' brothers or sisters' : 'A brother or sister';
      $('[data-sibling-amt]').textContent = String(siblings * PRICE.sibling);
      show($('[data-line="print"]'), addPrint.checked);
      show($('[data-line="frame"]'), addFrame.checked);
      $('[data-frame-name]').textContent = $('input[name="frame"]:checked', form).value;
      $$('[data-total]').forEach(function (el) { el.textContent = String(total); });

      show($('#print-address'), addPrint.checked);
      show($('#frame-choices'), addFrame.checked);

      var gift = isGift();
      show($('#gift-note'), gift);
      pay.setAttribute('href', gift ? 'gift.html#announcement' : 'photos.html');
    }

    minus.addEventListener('click', function () { if (children > 1) { children -= 1; update(); } });
    plus.addEventListener('click', function () { if (children < MAX_CHILDREN) { children += 1; update(); } });
    form.addEventListener('change', update);
    form.addEventListener('submit', function (e) { e.preventDefault(); window.location.href = pay.getAttribute('href'); });

    /* grandmothers: two boxes to start, up to four */
    var addGran = $('#gran-add');
    addGran.addEventListener('click', function () {
      var next = $('#grans .pt-field[hidden]');
      if (next) { next.hidden = false; $('input', next).focus(); }
      if (!$('#grans .pt-field[hidden]')) { addGran.hidden = true; }
    });

    if (param('gift') === 'yes') $('input[name="gift"][value="yes"]', form).checked = true;
    update();

    /* phones: the total stays in sight until the summary itself is on screen */
    var bar = $('#totalbar');
    var summary = $('#summary');
    if (bar && summary && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        bar.classList.toggle('is-away', entries[0].isIntersecting);
      }, { threshold: 0.05 }).observe(summary);
    }
  })();

  /* ---------- photos.html ---------- */
  (function photos() {
    /* the moment she arrives from paying: a soft fall of gold, once, settled within about two seconds */
    var sky = $('#confetti');
    if (sky && !still) {
      var colors = ['#c9a55a', '#e6cf96', '#f3e3b3', '#b08a3e', '#ffffff'];
      var h = sky.offsetHeight || 420;
      var n = window.innerWidth < 600 ? 26 : 44;
      for (var i = 0; i < n; i++) {
        var f = document.createElement('i');
        var leaf = Math.random() < 0.45;
        var size = 4 + Math.random() * 6;
        f.className = 'pt-fleck';
        f.style.left = (Math.random() * 100).toFixed(2) + '%';
        f.style.width = (leaf ? size * 0.55 : size).toFixed(1) + 'px';
        f.style.height = (leaf ? size * 1.6 : size).toFixed(1) + 'px';
        f.style.borderRadius = leaf ? '1px' : '50%';
        f.style.background = colors[i % colors.length];
        if (colors[i % colors.length] === '#ffffff') f.style.boxShadow = '0 0 0 1px rgba(201,165,90,.5)';
        f.style.setProperty('--d', (1.25 + Math.random() * 0.55).toFixed(2) + 's');
        f.style.setProperty('--delay', (Math.random() * 0.35).toFixed(2) + 's');
        f.style.setProperty('--fall', Math.round(h * (0.55 + Math.random() * 0.45)) + 'px');
        f.style.setProperty('--dx', Math.round(-40 + Math.random() * 80) + 'px');
        f.style.setProperty('--rot', Math.round(-260 + Math.random() * 520) + 'deg');
        sky.appendChild(f);
      }
      setTimeout(function () { sky.innerHTML = ''; }, 2300);
    }

    var drop = $('#drop');
    var tiles = $('#tiles');
    if (!drop || !tiles) return;

    var MAX = 5; /* photosMax in settings */
    var input = $('#files');
    var count = $('#count');
    var say = $('#say');
    var names = [];

    function render() {
      tiles.innerHTML = '';
      names.forEach(function (name, i) {
        var li = document.createElement('li');
        li.className = 'pt-tile';
        var n = document.createElement('span');
        n.className = 'n';
        n.textContent = String(i + 1);
        var foot = document.createElement('span');
        var label = document.createElement('span');
        label.className = 'name';
        label.textContent = name;
        var remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'pt-textbtn';
        remove.textContent = 'Remove';
        remove.setAttribute('aria-label', 'Remove ' + name);
        remove.addEventListener('click', function () { names.splice(i, 1); show(say, false); render(); });
        foot.appendChild(label);
        foot.appendChild(document.createElement('br'));
        foot.appendChild(remove);
        li.appendChild(n);
        li.appendChild(foot);
        tiles.appendChild(li);
      });
      count.innerHTML = names.length === 0 ? 'No photos added yet.'
        : names.length + ' of ' + MAX + '<sup class="ast">*</sup> added.' + (names.length < MAX ? ' Add more if you like.' : '');
    }

    function add(list) {
      var room = MAX - names.length;
      var incoming = list.slice(0, Math.max(room, 0));
      names = names.concat(incoming);
      if (list.length > room) {
        say.textContent = 'Five is the most I can take, so I kept the first five.';
        show(say, true);
      } else {
        show(say, false);
      }
      render();
    }

    input.addEventListener('change', function () {
      add(Array.prototype.map.call(input.files, function (f) { return f.name; }));
      input.value = '';
    });
    ['dragenter', 'dragover'].forEach(function (type) {
      drop.addEventListener(type, function (e) { e.preventDefault(); drop.classList.add('is-over'); });
    });
    ['dragleave', 'drop'].forEach(function (type) {
      drop.addEventListener(type, function (e) { e.preventDefault(); drop.classList.remove('is-over'); });
    });
    drop.addEventListener('drop', function (e) {
      if (e.dataTransfer && e.dataTransfer.files) {
        add(Array.prototype.map.call(e.dataTransfer.files, function (f) { return f.name; }));
      }
    });

    var sample = $('#sample-files');
    if (sample) sample.addEventListener('click', function () { add(['IMG_4102.jpg', 'IMG_4103.jpg', 'IMG_4107.jpg']); });

    $('#send').addEventListener('click', function (e) {
      if (names.length === 0) {
        e.preventDefault();
        say.textContent = 'Add at least one photo first.';
        show(say, true);
      }
    });

    render();
  })();

  /* ---------- my-order.html ---------- */
  (function myOrder() {
    var root = $('#my-order');
    if (!root) return;

    var buttons = $$('#state-switch [data-show]');
    var panels = $$('[data-state]', root);
    var steps = $$('#prog li');

    function setState(name) {
      var panel = panels.filter(function (p) { return p.getAttribute('data-state') === name; })[0];
      if (!panel) return;
      panels.forEach(function (p) { p.hidden = p !== panel; });
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-show') === name)); });
      var now = parseInt(panel.getAttribute('data-step'), 10);
      steps.forEach(function (li, i) {
        li.classList.toggle('is-done', i + 1 < now);
        li.classList.toggle('is-now', i + 1 === now);
        if (i + 1 === now) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
    }

    buttons.forEach(function (b) {
      b.addEventListener('click', function () { setState(b.getAttribute('data-show')); });
    });

    var change = $('#change');
    var box = $('#change-box');
    change.addEventListener('click', function () {
      var open = box.hidden;
      box.hidden = !open;
      change.setAttribute('aria-expanded', String(open));
      if (open) $('#change-text').focus();
    });
    $('#change-send').addEventListener('click', function () {
      var text = $('#change-text').value.trim();
      $('#asked-text').textContent = text;
      show($('#asked'), text.length > 0);
      setState('redo');
      window.scrollTo(0, 0);
    });
    $('#love').addEventListener('click', function () { setState('loved'); window.scrollTo(0, 0); });

    setState(param('state') || 'proof');
  })();

  /* ---------- gift.html ---------- */
  (function gift() {
    var btn = $('#print-card');
    if (btn) btn.addEventListener('click', function () { window.print(); });
  })();

  /* ---------- course.html ---------- */
  (function course() {
    var root = $('#course');
    if (!root) return;

    var viewButtons = $$('#view-switch [data-view]');
    viewButtons.forEach(function (b) {
      b.addEventListener('click', function () {
        var view = b.getAttribute('data-view');
        viewButtons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $$('[data-view-panel]', root).forEach(function (p) { p.hidden = p.getAttribute('data-view-panel') !== view; });
      });
    });

    var lessons = $$('.pt-lesson', root);
    lessons.forEach(function (lesson) {
      lesson.addEventListener('click', function () {
        lessons.forEach(function (l) { l.classList.remove('is-open'); l.removeAttribute('aria-current'); });
        lesson.classList.add('is-open');
        lesson.setAttribute('aria-current', 'true');
        $('#now-module').textContent = lesson.getAttribute('data-module');
        $('#now-title').innerHTML = $('.t', lesson).innerHTML;
        if (window.matchMedia('(max-width: 979px)').matches) {
          $('.pt-player', root).scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
        }
      });
    });
    $('#play').addEventListener('click', function () {
      var open = $('.pt-lesson.is-open', root);
      if (open) open.classList.add('is-watched');
    });

    $('#signin').addEventListener('submit', function (e) {
      e.preventDefault();
      show($('#signin-done'), true);
    });
  })();

  /* ---------- studio.html: Melanie's dashboard ---------- */
  (function studio() {
    var root = $('#studio');
    if (!root) return;

    var panes = $('#studio-panes');
    var orders = $$('.pt-order', root);
    var tilesBox = $('#studio-tiles');
    var say = $('#studio-say');
    var detail = $('#detail');
    var current = orders[0];
    var wide = window.matchMedia('(min-width: 1000px)');
    var LABEL = { photos: 'New photos to look at', making: 'Proofs to make', proof: 'Waiting on the family', loved: 'Delivered' };

    /* a greeting for the time of day */
    var hour = new Date().getHours();
    $('#hello').textContent = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

    function field(name) { return $('[data-f="' + name + '"]', root); }
    function tell(text) { say.textContent = text; show(say, true); }
    function byFamily(name) { return orders.filter(function (o) { return o.getAttribute('data-family') === name; })[0]; }

    /* the numbers at the top and the list of what needs her today */
    function recount() {
      ['photos', 'making', 'proof', 'loved'].forEach(function (key) {
        var n = orders.filter(function (o) { return o.getAttribute('data-key') === key; }).length;
        $$('[data-count="' + key + '"]', root).forEach(function (el) { el.textContent = String(n); });
      });
      var open = 0;
      $$('#todo li', root).forEach(function (li) {
        var o = byFamily(li.getAttribute('data-family'));
        var done = !o || o.getAttribute('data-key') !== li.getAttribute('data-need') || o.getAttribute('data-done') === 'true';
        li.classList.toggle('is-done', done);
        var when = $('.st-when', li);
        if (done) { when.textContent = 'Done'; when.classList.remove('is-soon'); } else { open++; }
      });
      show($('#alldone'), open === 0);
    }

    function setRow(key, label) {
      current.setAttribute('data-key', key);
      current.setAttribute('data-state', label);
      var pill = $('.pill', current);
      pill.setAttribute('data-key', key);
      pill.textContent = label;
      var p = field('pill');
      p.setAttribute('data-key', key);
      p.textContent = label;
      if (key !== 'photos' && key !== 'making') { $('.days', current).innerHTML = ''; field('days-line').innerHTML = ''; }
      sections(key);
      recount();
    }

    function sections(key) {
      $$('[data-for]', root).forEach(function (s) { s.hidden = s.getAttribute('data-for') !== key; });
    }

    function pictures(order) {
      var list = (order.getAttribute('data-photos') || '').split(',').filter(Boolean);
      tilesBox.innerHTML = '';
      list.forEach(function (item, i) {
        var bits = item.split('|');
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'st-ph';
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', 'Photo ' + (i + 1));
        var img = document.createElement('img');
        img.src = IMG + bits[0];
        img.alt = '';
        img.width = 640; img.height = 800;
        img.loading = 'lazy'; img.decoding = 'async';
        if (bits[1]) img.className = bits[1];
        var n = document.createElement('span');
        n.className = 'n';
        n.textContent = String(i + 1);
        b.appendChild(img);
        b.appendChild(n);
        b.addEventListener('click', function () {
          $$('.st-ph', tilesBox).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          show(say, false);
        });
        tilesBox.appendChild(b);
      });
      var portrait = order.getAttribute('data-portrait');
      var picked = portrait || (list[0] || '').split('|')[0];
      if (picked) {
        field('picked').src = IMG + picked;
        field('picked').alt = order.getAttribute('data-portrait-label') || 'The photo you picked';
      }
      field('picked-label').textContent = order.getAttribute('data-portrait-label') || 'The photo you picked';
      if (portrait) {
        field('proof').src = IMG + portrait;
        field('final-color').src = IMG + portrait;
        field('final-bw').src = IMG + portrait;
      }
      var face = field('face');
      face.src = IMG + order.getAttribute('data-face');
    }

    function open(order, fromTap) {
      current = order;
      orders.forEach(function (o) { if (o === order) o.setAttribute('aria-current', 'true'); else o.removeAttribute('aria-current'); });
      var key = order.getAttribute('data-key');
      field('family').textContent = order.getAttribute('data-family');
      var p = field('pill');
      p.textContent = order.getAttribute('data-state');
      p.setAttribute('data-key', key);
      var days = order.getAttribute('data-days');
      field('days-line').innerHTML = days ? ' Proof due in ' + days + '<sup class="ast">*</sup> days' : '';
      field('next').textContent = order.getAttribute('data-next');
      var ask = order.getAttribute('data-ask');
      field('ask').textContent = ask || '';
      show(field('ask'), !!ask);
      field('kids').textContent = order.getAttribute('data-kids');
      field('extras').textContent = order.getAttribute('data-extras');
      field('grans').textContent = order.getAttribute('data-grans');
      var address = order.getAttribute('data-address');
      var dd = field('address');
      dd.textContent = '';
      if (address) {
        address.split('|').forEach(function (line, i) {
          if (i) dd.appendChild(document.createElement('br'));
          dd.appendChild(document.createTextNode(line));
        });
      } else {
        dd.textContent = 'No print in this order';
      }
      show(field('print-note'), !!address && key !== 'loved');
      show(field('track-box'), !!address);

      pictures(order);
      sections(key);
      show($('#retake-box'), false);
      show($('#turndown-box'), false);
      show(say, false);
      panes.classList.add('is-detail');
      if (fromTap) {
        if (wide.matches) {
          var r = detail.getBoundingClientRect();
          if (r.top < 0 || r.top > window.innerHeight * 0.6) detail.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
        } else {
          window.scrollTo(0, panes.getBoundingClientRect().top + window.pageYOffset - 90);
        }
        detail.focus({ preventScroll: true });
      }
    }

    orders.forEach(function (o) { o.addEventListener('click', function () { open(o, true); }); });
    $$('[data-open]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var o = byFamily(b.getAttribute('data-open'));
        if (o) { clearFilter(); open(o, true); }
      });
    });
    $('#back').addEventListener('click', function () {
      panes.classList.remove('is-detail');
      window.scrollTo(0, panes.getBoundingClientRect().top + window.pageYOffset - 90);
      if (current) current.focus({ preventScroll: true });
    });

    /* the numbers at the top filter the orders */
    var stats = $$('.st-stat', root);
    function clearFilter() {
      stats.forEach(function (s) { s.setAttribute('aria-pressed', 'false'); });
      orders.forEach(function (o) { o.parentNode.hidden = false; });
      show($('#filter-line'), false);
    }
    stats.forEach(function (s) {
      s.addEventListener('click', function () {
        var key = s.getAttribute('data-filter');
        if (s.getAttribute('aria-pressed') === 'true') { clearFilter(); return; }
        stats.forEach(function (x) { x.setAttribute('aria-pressed', String(x === s)); });
        var first = null;
        orders.forEach(function (o) {
          var match = o.getAttribute('data-key') === key;
          o.parentNode.hidden = !match;
          if (match && !first) first = o;
        });
        $('#filter-name').textContent = 'Showing: ' + LABEL[key] + '.';
        show($('#filter-line'), true);
        if (first && wide.matches) open(first, false);
        if (!wide.matches) panes.classList.remove('is-detail');
        $('.st-orders', root).scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
      });
    });
    $('#filter-clear').addEventListener('click', clearFilter);

    function chosen() { return $$('.st-ph', tilesBox).filter(function (t) { return t.getAttribute('aria-pressed') === 'true'; })[0]; }

    $('#pick').addEventListener('click', function () {
      var t = chosen();
      if (!t) { tell('Tap a photo first.'); return; }
      var img = $('img', t).getAttribute('src').replace(IMG, '');
      current.setAttribute('data-portrait-label', 'The photo you picked');
      field('picked').src = IMG + img;
      field('picked-label').textContent = 'The photo you picked';
      field('next').textContent = 'Make the portrait in the app, then add the final file below.';
      setRow('making', 'Making');
      tell('Photo ' + $('.n', t).textContent + ' is picked. She is told which one, and her proof date.');
    });

    $('#retake').addEventListener('click', function () {
      var box = $('#retake-box');
      box.hidden = !box.hidden;
      this.setAttribute('aria-expanded', String(!box.hidden));
      show($('#turndown-box'), false);
      show(say, false);
      if (!box.hidden) $('#retake-tip').focus();
    });
    $('#retake-send').addEventListener('click', function () {
      show($('#retake-box'), false);
      current.setAttribute('data-done', 'true');
      $('.pill', current).textContent = 'Retake asked';
      field('pill').textContent = 'Retake asked';
      recount();
      tell('Sent. The order waits for her new photo.');
    });

    $('#turndown').addEventListener('click', function () {
      var box = $('#turndown-box');
      box.hidden = !box.hidden;
      this.setAttribute('aria-expanded', String(!box.hidden));
      show($('#retake-box'), false);
      show(say, false);
    });
    $('#turndown-no').addEventListener('click', function () { show($('#turndown-box'), false); });
    $('#turndown-yes').addEventListener('click', function () {
      show($('#turndown-box'), false);
      setRow('closed', 'Turned down');
      tell('Turned down. Her payment is on its way back to her.');
    });

    function finalAdded(name) {
      var portrait = current.getAttribute('data-portrait') || 'hero-after.jpg';
      if (portrait === 'hero-before.jpg') portrait = 'hero-after.jpg';
      current.setAttribute('data-portrait', portrait);
      field('proof').src = IMG + portrait;
      field('next').textContent = 'Her proof is with her. Nothing for you to do until she answers.';
      setRow('proof', 'Proof ready');
      tell(name + ' is in. Her proof was made from it and she has been told it is ready.');
    }
    var input = $('#final');
    input.addEventListener('change', function () {
      if (input.files && input.files[0]) finalAdded(input.files[0].name);
      input.value = '';
    });
    var fd = $('#final-drop');
    ['dragenter', 'dragover'].forEach(function (type) {
      fd.addEventListener(type, function (e) { e.preventDefault(); fd.classList.add('is-over'); });
    });
    ['dragleave', 'drop'].forEach(function (type) {
      fd.addEventListener(type, function (e) { e.preventDefault(); fd.classList.remove('is-over'); });
    });
    fd.addEventListener('drop', function (e) {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) finalAdded(e.dataTransfer.files[0].name);
    });
    $('#final-sample').addEventListener('click', function () { finalAdded(current.getAttribute('data-family').toLowerCase() + '-final.jpg'); });

    $('#tracking-save').addEventListener('click', function () {
      var v = $('#tracking').value.trim();
      if (!v) { tell('Add the tracking number first.'); $('#tracking').focus(); return; }
      current.setAttribute('data-done', 'true');
      recount();
      tell('Saved. She is told her print is on its way, with the tracking.');
    });

    /* wide screens start with the first order open; phones and iPads start on the list */
    open(orders[0], false);
    if (!wide.matches) panes.classList.remove('is-detail');
    var onWide = function () { if (wide.matches) { panes.classList.add('is-detail'); } };
    if (wide.addEventListener) wide.addEventListener('change', onWide);
    recount();
  })();
})();
