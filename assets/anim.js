(function () {
  'use strict';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  function all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function onStill(fn) { if (still.addEventListener) still.addEventListener('change', function () { if (still.matches) fn(); }); }
  function curtain() {
    var h = document.documentElement, hero = document.querySelector('.hero');
    if (!hero || still.matches || !h.classList.contains('an-hero') || !('IntersectionObserver' in window)) return;
    var held = false;
    var io = new IntersectionObserver(function (es) {
      var e = es[es.length - 1], seen = e.intersectionRect.height / Math.min(e.boundingClientRect.height || 1, window.innerHeight);
      if (!e.isIntersecting) {
        if (held) return;
        held = true;
        h.classList.remove('an-hero'); void hero.offsetWidth;
        h.classList.add('an-hero', 'an-hold');
      } else if (held && seen > 0.45) { held = false; h.classList.remove('an-hold'); }
    }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8] });
    io.observe(hero);
    function open() { io.disconnect(); h.classList.remove('an-hero', 'an-hold'); }
    window.addEventListener('beforeprint', open);
    onStill(open);
  }
  function numbers() {
    var list = document.querySelector('.proof-strip');
    if (!list || still.matches || !('IntersectionObserver' in window)) return;
    var items = [], turn = 0, off = false;
    function arm() {
      if (items.length || off) return;
      all('strong', list).forEach(function (el) {
        var node = el.firstChild;
        var m = node && node.nodeType === 3 ? node.nodeValue.match('[0-9][0-9,]*') : null;
        if (!m) return;
        var rest = node.splitText(m.index), box = document.createElement('span');
        rest.splitText(m[0].length);
        box.className = 'an-num';
        box.innerHTML = '<span class="an-num__real"></span><span class="an-num__show" aria-hidden="true">0</span>';
        box.firstChild.textContent = m[0];
        el.replaceChild(box, rest);
        items.push({ el: el, box: box, text: m[0], to: Number(m[0].split(',').join('')), comma: m[0].indexOf(',') > -1 });
      });
    }
    function finish() {
      turn++;
      items.forEach(function (it) { it.el.replaceChild(document.createTextNode(it.text), it.box); it.el.normalize(); });
      items = [];
    }
    function run() {
      var t0 = null, mine = ++turn;
      requestAnimationFrame(function step(t) {
        if (mine !== turn) return;
        if (t0 === null) t0 = t;
        var p = Math.min(1, (t - t0) / 1200), e = 1 - Math.pow(1 - p, 3);
        items.forEach(function (it) {
          var n = Math.round(it.to * e);
          it.box.lastChild.textContent = it.comma ? n.toLocaleString('en-US') : String(n);
        });
        if (p < 1) requestAnimationFrame(step); else finish();
      });
    }
    var running = false;
    var io = new IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      if (!e.isIntersecting) { running = false; finish(); arm(); }
      else if (!running && items.length && e.intersectionRatio >= 0.3) { running = true; run(); }
    }, { threshold: [0, 0.3] });
    io.observe(list);
    function stop() { off = true; io.disconnect(); finish(); }
    window.addEventListener('beforeprint', stop);
    onStill(stop);
  }
  function story() {
    var el = document.querySelector('[data-story-line]');
    if (!el || still.matches) return;
    var best = 0, waiting = false, off = false;
    function full() { best = 1; el.style.removeProperty('--an-p'); el.classList.remove('is-growing'); }
    function end() { off = true; full(); window.removeEventListener('scroll', ask); window.removeEventListener('resize', ask); }
    function draw() {
      waiting = false;
      if (off) return;
      var r = el.getBoundingClientRect();
      if (r.top > window.innerHeight) best = 0;
      else if (best >= 1) return;
      best = Math.max(best, Math.min(1, Math.max(0, (window.innerHeight * 0.68 - r.top) / Math.max(1, r.height))));
      if (best >= 1) { full(); return; }
      el.classList.add('is-growing');
      el.style.setProperty('--an-p', best.toFixed(3));
    }
    function ask() { if (!waiting) { waiting = true; requestAnimationFrame(draw); } }
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    window.addEventListener('beforeprint', end);
    onStill(end);
    draw();
  }
  function ask(sec) {
    var box = sec.querySelector('.coin'), btn = sec.querySelector('[data-coin-toss]'), disc = sec.querySelector('.coin__disc');
    var feel = sec.querySelector('[data-coin-feel]'), result = sec.querySelector('[data-coin-result]'), label = sec.querySelector('[data-again]');
    var opts = all('[data-coin-opt]', sec), first = all('.coin__face', sec).map(function (f) { return f.textContent; });
    var names = first.slice(), side = 0, busy = false;
    sec.hidden = false;
    function clear() { feel.hidden = true; result.hidden = true; }
    function name() {
      var typed = opts.map(function (o) { return o.value.trim(); }), any = typed.some(Boolean);
      names = first.map(function (w, i) { return typed[i] || (any ? opts[i].parentNode.firstChild.textContent : w); });
      all('[data-side]', sec).forEach(function (el) {
        var w = names[el.getAttribute('data-side')];
        el.textContent = w;
        if (el.classList.contains('coin__face')) el.classList.toggle('coin__face--long', w.length > 15);
      });
    }
    opts.forEach(function (o) { o.addEventListener('input', function () { name(); if (!busy) clear(); }); });
    name();
    function land() {
      busy = false;
      box.classList.remove('is-tossing');
      disc.style.setProperty('--rest', side * 180 + 'deg');
      btn.removeAttribute('aria-disabled');
      opts.forEach(function (o) { o.readOnly = false; });
      label.textContent = label.getAttribute('data-again');
      sec.querySelector('[data-coin-got]').textContent = names[side];
      feel.hidden = false;
    }
    btn.addEventListener('click', function () {
      if (busy) return;
      busy = true;
      var from = side * 180;
      side = Math.random() < 0.5 ? 0 : 1;
      clear();
      box.classList.add('is-used');
      opts.forEach(function (o) { o.readOnly = true; });
      btn.setAttribute('aria-disabled', 'true');
      if (still.matches) { setTimeout(land, 60); return; }
      disc.style.setProperty('--from', from + 'deg');
      disc.style.setProperty('--to', 1800 + side * 180 + 'deg');
      box.classList.add('is-tossing');
      setTimeout(land, 1620);
    });
    all('[data-feel]', sec).forEach(function (b) {
      b.addEventListener('click', function () {
        var want = b.getAttribute('data-feel') === 'good' ? side : 1 - side;
        sec.querySelector('[data-coin-want]').textContent = names[want];
        all('[data-step]', sec).forEach(function (s) { s.hidden = Number(s.getAttribute('data-step')) !== want; });
        feel.hidden = true; result.hidden = false;
        result.focus({ preventScroll: true });
      });
    });
  }
  function voice() { try { return localStorage.getItem('aya-g') === 'f' ? 'f' : 'm'; } catch (e) { return 'm'; } }
  function coin(sec) {
    var box = sec.querySelector('[data-coin]'), btn = sec.querySelector('[data-coin-toss]');
    var disc = sec.querySelector('.coin__disc'), out = sec.querySelector('[data-coin-out]'), src = sec.querySelector('[data-coin-src]');
    var label = sec.querySelector('[data-again]'), yours = sec.querySelector('[data-coin-write]');
    if (!box || !btn || !disc || !out || !src) return;
    var side = 0, busy = false;
    if (!document.body.hasAttribute('data-page')) {
      all('.g', sec).forEach(function (g) { g.textContent = g.getAttribute(voice() === 'f' ? 'data-f' : 'data-m') || ''; });
    }
    function show() {
      var q = src.querySelector('[data-coin-q]');
      sec.hidden = !(q && q.textContent.trim());
      if (sec.hidden) out.textContent = '';
    }
    show();
    new MutationObserver(show).observe(src, { childList: true, characterData: true, subtree: true });
    function land() {
      busy = false;
      box.classList.remove('is-tossing');
      disc.style.setProperty('--rest', side * 180 + 'deg');
      btn.removeAttribute('aria-disabled');
      if (label && label.getAttribute('data-again')) label.textContent = label.getAttribute('data-again');
      var copy = document.createElement('div');
      copy.innerHTML = src.innerHTML;
      all('[data-when]', copy).forEach(function (el) { if (el.getAttribute('data-when') !== (side ? 'b' : 'a')) el.remove(); });
      var slot = copy.querySelector('[data-coin-yours]'), text = yours ? yours.value.trim() : '';
      if (slot) { if (text) slot.textContent = text; else slot.remove(); }
      out.appendChild(copy);
    }
    btn.addEventListener('click', function () {
      if (busy) return;
      busy = true;
      var from = side * 180;
      side = Math.random() < 0.5 ? 0 : 1;
      out.textContent = '';
      btn.setAttribute('aria-disabled', 'true');
      if (still.matches) { setTimeout(land, 60); return; }
      disc.style.setProperty('--from', from + 'deg');
      disc.style.setProperty('--to', 1800 + side * 180 + 'deg');
      box.classList.add('is-tossing');
      setTimeout(land, 1620);
    });
  }
  function party() {
    var pop = document.querySelector('dialog.pop[open]');
    if (!pop || still.matches) return;
    var colours = ['#2f5547', '#c18a3f', '#6f9282', '#abc3b6'], wrap = document.createElement('div'), i, bit, a, d;
    wrap.className = 'an-party';
    wrap.setAttribute('aria-hidden', 'true');
    for (i = 0; i < 20; i++) {
      bit = document.createElement('i');
      a = Math.PI * 2 * i / 20 + Math.random() * 0.3; d = 70 + Math.random() * 80;
      bit.style.setProperty('--c', colours[i % 4]);
      bit.style.setProperty('--x', Math.round(Math.cos(a) * d * 1.3) + 'px');
      bit.style.setProperty('--y', Math.round(Math.sin(a) * d * 0.8 + 30) + 'px');
      bit.style.setProperty('--r', Math.round(Math.random() * 360) + 'deg');
      bit.style.setProperty('--w', i % 5 * 25 + 'ms');
      wrap.appendChild(bit);
    }
    pop.appendChild(wrap);
    setTimeout(function () { wrap.remove(); }, 1400);
  }
  document.addEventListener('aya:joined', party);
  function start() { curtain(); numbers(); story(); all('[data-coin-ask]').forEach(ask); all('[data-coin-sec]').forEach(coin); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
