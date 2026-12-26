(function () {
  'use strict';
  function cairoDay(date) {
    try {
      var got = {};
      new Intl.DateTimeFormat('en-US-u-ca-gregory-nu-latn', { timeZone: 'Africa/Cairo', year: 'numeric', month: 'numeric', day: 'numeric' })
        .formatToParts(date).forEach(function (p) { got[p.type] = Number(p.value); });
      var d = Date.UTC(got.year, got.month - 1, got.day) / 864e5;
      if (d === d) return d;
    } catch (e) {}
    return Math.floor((date.getTime() + 72e5) / 864e5);
  }
  function pick(list, date, first) {
    var n = list.length;
    return list[(((cairoDay(date) - first) % n) + n) % n];
  }
  function open(date, first) { return cairoDay(date) >= first; }
  window.AyaDaily = { day: cairoDay, pick: pick, open: open };
  if (typeof document === 'undefined') return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  function all(sel, ctx) { return Array.prototype.slice.call(ctx.querySelectorAll(sel)); }
  function voice() { try { var v = localStorage.getItem('aya-g'); return v === 'f' || v === 'm' ? v : 'all'; } catch (e) { return 'all'; } }
  var asked = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]day=(\d{4}-\d\d-\d\d)/.exec(location.search);
  function now() { return asked ? new Date(asked[1] + 'T10:00:00Z') : new Date(); }
  function daily(box) {
    var sec = box.closest('[data-daily-sec]');
    var bank = window.AYA_DAILY, card = box.querySelector('[data-daily-card]'), q = box.querySelector('[data-daily-q]');
    var flip = box.querySelector('[data-daily-flip]'), close = box.querySelector('[data-daily-close]');
    function fill() {
      if (!bank || !open(now(), bank.first)) return;
      sec.hidden = false;
      var t = pick(bank[voice()] || bank.all, now(), bank.first);
      if (q.textContent !== t) q.textContent = t;
    }
    var turn = 0;
    function focusWhenSeen(el) {
      var mine = ++turn, tries = 0;
      (function again() {
        setTimeout(function () {
          if (mine !== turn) return;
          var on = document.activeElement;
          if (tries && on && on !== document.body && !card.contains(on)) return;
          el.focus({ preventScroll: true });
          if (document.activeElement !== el && ++tries < 25) again();
        }, tries ? 60 : still.matches ? 30 : 400);
      })();
    }
    fill();
    new MutationObserver(fill).observe(flip, { childList: true, characterData: true, subtree: true });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) fill(); });
    flip.addEventListener('click', function () { fill(); card.classList.add('is-flipped'); focusWhenSeen(q); });
    close.addEventListener('click', function () { card.classList.remove('is-flipped'); focusWhenSeen(flip); });
  }
  function bag(box) {
    var inside = box.querySelector('[data-bag-in]'), outside = box.querySelector('[data-bag-out]'), area = box.querySelector('[data-bag-outside]');
    var say = box.querySelector('[data-bag-say]'), after = box.querySelector('[data-bag-after]'), body = box.querySelector('.bag__body');
    var items = all('li', inside), total = items.length, comma = document.documentElement.lang === 'ar' ? '، ' : ', ';
    function word(k) { return box.querySelector('[data-w="' + k + '"]').textContent; }
    items.forEach(function (li) {
      var b = document.createElement('button'), hint = document.createElement('span');
      b.type = 'button'; b.className = 'bag__btn';
      while (li.firstChild) b.appendChild(li.firstChild);
      hint.className = 'visually-hidden';
      b.appendChild(hint); li.appendChild(b);
      b.addEventListener('click', function () { move(li); });
    });
    function draw(k) {
      var left = inside.children.length;
      box.style.setProperty('--w', (left / total).toFixed(2));
      area.hidden = left === total;
      after.hidden = left === 0;
      say.textContent = word(k || (left === 0 ? 'empty' : left === total ? 'start' : left === total - 1 ? 'one' : 'some'));
      items.forEach(function (li) { li.querySelector('.visually-hidden').textContent = comma + word(li.parentNode === inside ? 'take' : 'return'); });
    }
    function move(li) {
      var out = li.parentNode === inside, had = li.contains(document.activeElement), next = li.nextElementSibling || li.previousElementSibling;
      var from = li.getBoundingClientRect(), tall = body.offsetHeight;
      if (out) outside.appendChild(li);
      else inside.insertBefore(li, items.filter(function (x) { return x.parentNode === inside && items.indexOf(x) > items.indexOf(li); })[0] || null);
      draw(out ? '' : 'back');
      if (had) (next || li).querySelector('button').focus({ preventScroll: true });
      if (still.matches || !li.animate) return;
      var to = li.getBoundingClientRect(), now = body.offsetHeight, x = from.left - to.left, y = from.top - to.top;
      li.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)' }, { transform: 'translate(' + x / 2 + 'px,' + (y / 2 - 26) + 'px) rotate(4deg)' }, { transform: 'none' }],
        { duration: 520, easing: 'ease-out' });
      if (tall !== now) body.animate([{ height: tall + 'px' }, { height: now + 'px' }], { duration: 420, easing: 'ease-out' });
    }
    function fill() { items.forEach(function (li) { inside.appendChild(li); }); draw(); }
    box.querySelector('[data-bag-reset]').addEventListener('click', function () { fill(); items[0].querySelector('button').focus({ preventScroll: true }); });
    var mark = box.querySelector('[data-w="take"]'), was = mark.textContent;
    new MutationObserver(function () { if (mark.textContent !== was) { was = mark.textContent; fill(); } })
      .observe(mark, { childList: true, characterData: true, subtree: true });
    draw();
  }
  function start() { all('[data-daily]', document).forEach(daily); all('[data-bag]', document).forEach(bag); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
