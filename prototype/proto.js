/* Childhood Heirloom Portraiture: prototype pages.
   Plain JavaScript, no libraries. Each block runs only on the page that has its elements.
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
      show($('#parent-group'), !gift);
      show($('#parent-line'), $('input[name="parent"]:checked', form).value === 'no');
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
      if (!$('#grans .pt-field[hidden]')) addGran.hidden = true;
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
          $('.pt-player', root).scrollIntoView({ block: 'center' });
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

  /* ---------- studio.html ---------- */
  (function studio() {
    var root = $('#studio');
    if (!root) return;

    var orders = $$('.pt-order', root);
    var tiles = $$('#studio-tiles .pt-tile');
    var say = $('#studio-say');
    var finalSay = $('#final-say');
    var current = orders[0];

    function field(name) { return $('[data-f="' + name + '"]', root); }
    function tell(el, text) { el.textContent = text; show(el, true); }

    function setRowState(state) {
      current.setAttribute('data-state', state);
      $('.st', current).textContent = state;
      field('state').textContent = state;
    }

    function open(order, moveFocus) {
      current = order;
      orders.forEach(function (o) { if (o === order) o.setAttribute('aria-current', 'true'); else o.removeAttribute('aria-current'); });
      field('family').textContent = order.getAttribute('data-family');
      field('state').textContent = order.getAttribute('data-state');
      var days = order.getAttribute('data-days');
      field('days-line').innerHTML = days ? ' · proof due in ' + days + '<sup class="ast">*</sup> days' : '';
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
      show(field('print-note'), !!address);

      tiles.forEach(function (t) { t.setAttribute('aria-pressed', 'false'); });
      show($('#retake-box'), false);
      show($('#turndown-box'), false);
      show(say, false);
      show(finalSay, false);
      root.classList.add('is-detail');
      if (moveFocus) window.scrollTo(0, 0);
    }

    orders.forEach(function (o) { o.addEventListener('click', function () { open(o, true); }); });
    $('#back').addEventListener('click', function () { root.classList.remove('is-detail'); window.scrollTo(0, 0); });

    tiles.forEach(function (t) {
      t.addEventListener('click', function () {
        tiles.forEach(function (x) { x.setAttribute('aria-pressed', String(x === t)); });
        show(say, false);
      });
    });

    function chosen() { return tiles.filter(function (t) { return t.getAttribute('aria-pressed') === 'true'; })[0]; }

    $('#pick').addEventListener('click', function () {
      var t = chosen();
      if (!t) { tell(say, 'Tap a photo first.'); return; }
      setRowState('Making');
      tell(say, 'Photo ' + $('.n', t).textContent + ' is picked. She is told which one, and her proof date.');
    });

    $('#retake').addEventListener('click', function () {
      var box = $('#retake-box');
      box.hidden = !box.hidden;
      show($('#turndown-box'), false);
      show(say, false);
      if (!box.hidden) $('#retake-tip').focus();
    });
    $('#retake-send').addEventListener('click', function () {
      show($('#retake-box'), false);
      setRowState('Retake asked');
      tell(say, 'Sent. The order waits for her new photo.');
    });

    $('#turndown').addEventListener('click', function () {
      var box = $('#turndown-box');
      box.hidden = !box.hidden;
      show($('#retake-box'), false);
      show(say, false);
    });
    $('#turndown-no').addEventListener('click', function () { show($('#turndown-box'), false); });
    $('#turndown-yes').addEventListener('click', function () {
      show($('#turndown-box'), false);
      setRowState('Turned down');
      tell(say, 'Turned down. Her payment is on its way back to her.');
    });

    function finalAdded(name) {
      setRowState('Proof ready');
      tell(finalSay, name + ' is in. Her proof was made from it and she has been told it is ready.');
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
    $('#final-sample').addEventListener('click', function () { finalAdded('hartwell-final.jpg'.replace('hartwell', current.getAttribute('data-family').toLowerCase())); });

    /* wide screens start with the first order open; phones start on the list */
    open(orders[0], false);
    if (window.matchMedia('(max-width: 759px)').matches) root.classList.remove('is-detail');
  })();
})();
