(function () {
  'use strict';
  var lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  var ar = lang === 'ar';
  var me = document.currentScript;
  var ROOT = me ? new URL('..', me.src).href : '/';
  var live = location.hostname === 'ayamoustafa9.github.io';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function gv(text, g) { return esc(text).replace(/\{([^{}|]*)\|([^{}]*)\}/g, function (_, m, f) { return g === 'f' ? f : m; }); }
  var T = ar ? {
    intro: '3 أسئلة سريعة، والموقع يفتح على اللي يخصك على طول.',
    step: function (n, all) { return n + ' من ' + all; },
    q1label: 'الصيغة', q1: 'نكلّمك بصيغة إيه؟', m: 'مذكر', f: 'مؤنث',
    q2: '{ساكن|ساكنة} فين؟', q2note: 'عشان {تشوف|تشوفي} الأسعار اللي تخصك بس.', eg: 'جوه مصر', abroad: 'برّه مصر',
    q3: '{محتاج|محتاجة} إيه؟', personalSub: 'حياتك وقراراتك', businessSub: 'شغلك ودخلك',
    companyT: 'لشركة أو فريق', companySub: 'talks و workshops', company: 'شركة أو فريق', also: '{تشوف|تشوفي} الـ [S] كمان؟',
    skip: 'الموقع كله، من غير اختيار', back: 'رجوع', close: 'اقفل',
    bar: 'اختياراتك:', change: '{غيّر|غيّري}'
  } : {
    intro: 'Two quick questions, so the site shows you only what is for you.',
    step: function (n, all) { return 'Step ' + n + ' of ' + all; },
    q2: 'Where do you live?', q2note: 'So you see only the prices that apply to you.', eg: 'In Egypt', abroad: 'Abroad',
    q3: 'What do you need?', personalSub: 'Your life and your decisions', businessSub: 'Your work and your income',
    companyT: 'For my company or team', companySub: 'Talks and workshops', company: 'Company or team', also: 'See [S] too?',
    skip: 'See everything', back: 'Back', close: 'Close',
    bar: 'Your choices:', change: 'Change'
  };
  var STEPS = ar ? ['g', 'w', 'need'] : ['w', 'need'];
  var pick = { g: get('aya-g') === 'f' ? 'f' : (get('aya-g') === 'm' ? 'm' : ''), w: get('aya-w') || '', need: get('aya-need') || '' };
  var box, at = 0, reopened = false, touched = {};
  function needUrl(n) { return ROOT + (ar ? 'ar/' : '') + (n === 'company' ? 'business/#talks' : n + '/'); }
  function opt(key, val, title, sub) {
    var on = pick[key] === val && (reopened || !!touched[key]);
    return '<button type="button" class="cf__opt" data-k="' + key + '" data-v="' + val + '" aria-pressed="' + on + '">' +
      '<span class="cf__opt-t"' + (/^[A-Za-z]/.test(title) && ar ? ' dir="ltr"' : '') + '>' + title + '</span>' +
      (sub ? '<span class="cf__opt-s">' + sub + '</span>' : '') + '</button>';
  }
  function draw() {
    var k = STEPS[at], g = pick.g || 'm', h = '';
    if (k === 'g') h = '<p class="cf__label">' + T.q1label + '</p><h1 class="cf__q" id="cf-q" tabindex="-1">' + T.q1 + '</h1>' +
      '<div class="cf__opts cf__opts--two">' + opt('g', 'm', T.m) + opt('g', 'f', T.f) + '</div>';
    if (k === 'w') h = '<h1 class="cf__q" id="cf-q" tabindex="-1">' + gv(T.q2, g) + '</h1><p class="cf__note">' + gv(T.q2note, g) + '</p>' +
      '<div class="cf__opts cf__opts--two">' + opt('w', 'eg', T.eg) + opt('w', 'abroad', T.abroad) + '</div>';
    if (k === 'need') h = '<h1 class="cf__q" id="cf-q" tabindex="-1">' + gv(T.q3, g) + '</h1>' +
      '<div class="cf__opts">' + opt('need', 'business', 'Business', T.businessSub) + opt('need', 'personal', 'Personal', T.personalSub) +
      opt('need', 'company', T.companyT, T.companySub) + '</div>';
    box.innerHTML = '<div class="cf__in">' +
      '<div class="cf__top"><img class="cf__logo" src="' + ROOT + 'assets/logo-green.png" alt="' + (ar ? 'فكّر قبل ما تقرر' : 'Reflect Before You Decide') + '" width="140" height="140">' +
      (reopened ? '' : '<a class="cf__link" href="' + ROOT + (ar ? '' : 'ar/') + '" hreflang="' + (ar ? 'en' : 'ar') + '" lang="' + (ar ? 'en' : 'ar') + '">' + (ar ? 'English' : 'العربية') + '</a>') +
      '<span class="cf__step">' + T.step(at + 1, STEPS.length) + '</span></div>' +
      '<div class="cf__dots" aria-hidden="true">' + STEPS.map(function (_, i) { return '<i' + (i <= at ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
      (at === 0 && !reopened ? '<p class="cf__intro">' + T.intro + '</p>' : '') +
      h +
      '<div class="cf__foot">' +
        (at > 0 ? '<button type="button" class="cf__link" data-back>' + T.back + '</button>' : '<span></span>') +
        (reopened ? '<button type="button" class="cf__link" data-close>' + T.close + '</button>'
                  : '<button type="button" class="cf__link cf__skip" data-skip>' + T.skip + '</button>') +
      '</div></div>';
    var q = box.querySelector('#cf-q'); if (q) q.focus({ preventScroll: true });
  }
  function finish() {
    if (!get('aya-first')) set('aya-first', (pick.g || '-') + '-' + pick.w + '-' + pick.need);
    if (pick.g) set('aya-g', pick.g);
    set('aya-w', pick.w); set('aya-need', pick.need); set('aya-start', 'done');
    var to = new URL(needUrl(pick.need));
    if (to.hash && to.pathname === location.pathname) { location.hash = to.hash; location.reload(); return; }
    location.assign(to.href);
  }
  function behind(off) {
    [].forEach.call(document.body.children, function (c) {
      if (c === box || c.tagName === 'SCRIPT') return;
      if (off) c.setAttribute('inert', ''); else c.removeAttribute('inert');
    });
  }
  function open(fromBar) {
    reopened = !!fromBar;
    if (!box) {
      box = document.createElement('div');
      box.className = 'cf'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'cf-q');
      document.body.appendChild(box);
      box.addEventListener('click', function (e) {
        var o = e.target.closest('.cf__opt');
        if (o) {
          pick[o.getAttribute('data-k')] = o.getAttribute('data-v'); touched[o.getAttribute('data-k')] = 1;
          if (at < STEPS.length - 1) { at++; draw(); } else finish();
          return;
        }
        if (e.target.closest('[data-back]')) { at = Math.max(0, at - 1); draw(); return; }
        if (e.target.closest('[data-skip]')) { set('aya-start', 'skip'); if (!get('aya-first')) set('aya-first', 'skip'); close(); return; }
        if (e.target.closest('[data-close]')) close();
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box && !box.hidden && reopened) close(); });
    }
    box.hidden = false;
    document.documentElement.classList.add('cf-open'); behind(true);
    draw();
  }
  function close() { box.hidden = true; document.documentElement.classList.remove('cf-open'); behind(false); }
  function bar() {
    if (get('aya-start') !== 'done') return;
    var main = document.getElementById('main'); if (!main) return;
    var g = get('aya-g') === 'f' ? 'f' : 'm';
    var parts = [];
    if (ar) parts.push(g === 'f' ? T.f : T.m);
    if (get('aya-w') === 'eg' || get('aya-w') === 'abroad') parts.push(T[get('aya-w')]);
    if (get('aya-need')) parts.push('<a href="' + needUrl(get('aya-need')) + '"' + (get('aya-need') === 'company' ? '>' + T.company : ' dir="ltr">' + (get('aya-need') === 'business' ? 'Business' : 'Personal')) + '</a>');
    var b = document.createElement('div');
    b.className = 'cf-bar';
    b.innerHTML = '<span class="cf-bar__label">' + T.bar + '</span> <span class="cf-bar__picks">' + parts.join(' · ') + '</span>' +
      '<button type="button" class="cf-bar__btn">' + gv(T.change, g) + '</button>';
    main.parentNode.insertBefore(b, main);
    document.documentElement.classList.add('cf-chosen');
    b.querySelector('.cf-bar__btn').addEventListener('click', function () { at = 0; open(true); });
  }
  function sides() {
    var n = get('aya-need');
    if (get('aya-start') !== 'done' || (n !== 'business' && n !== 'personal')) return;
    document.querySelectorAll('[data-sides]').forEach(function (wrap) {
      var order = wrap.getAttribute('data-sides') === 'order';
      var kids = [].filter.call(wrap.children, function (c) { return c.hasAttribute('data-side'); });
      var mine = kids.filter(function (c) { return c.getAttribute('data-side') === n; });
      var other = kids.filter(function (c) { return c.getAttribute('data-side') !== n; });
      if (!mine.length) return;
      var mark = document.createComment('');
      wrap.insertBefore(mark, order ? wrap.firstChild : kids[0]);
      mine.forEach(function (c) { wrap.insertBefore(c, mark); });
      if (!order && other.length) {
        var d = document.createElement('details'); d.className = 'side-fold';
        var label = esc(T.also).replace('[S]', '<bdi>' + (n === 'business' ? 'Personal' : 'Business') + '</bdi>')
          .replace(/\{([^{}|]*)\|([^{}]*)\}/g, function (_, m, f) { return '<span class="g" data-m="' + m + '" data-f="' + f + '">' + (get('aya-g') === 'f' ? f : m) + '</span>'; });
        d.innerHTML = '<summary><span>' + label + '</span></summary>';
        wrap.insertBefore(d, mark);
        other.forEach(function (c) { d.appendChild(c); });
      }
      mark.remove();
    });
    function openFor(hash) {
      var el = hash && hash.length > 1 && document.getElementById(hash.slice(1)), d = el && el.closest('.side-fold');
      if (d && !d.open) { d.open = true; el.scrollIntoView(); }
    }
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) openFor(a.getAttribute('href')); });
    openFor(location.hash);
  }
  function tagBooking(a) {
    try {
      var u = new URL(a.href);
      u.searchParams.set('utm_source', 'site');
      u.searchParams.set('utm_medium', lang + '-' + (document.body.getAttribute('data-page') || 'page'));
      u.searchParams.set('utm_campaign', get('aya-need') || 'none');
      u.searchParams.set('utm_content', (ar ? (get('aya-g') || '-') : '-') + '-' + (get('aya-w') || 'none'));
      u.searchParams.set('utm_term', 'first-' + (get('aya-first') || 'none'));
      a.href = u.toString();
    } catch (e) {}
  }
  var NOTE = ar ? 'اختياراتك في الموقع بتوصل مع الحجز، عشان أجهّز للمكالمة.'
                : 'Your choices on this site come with your booking, so I can prepare for the call.';
  function noteInPop() {
    var t = document.getElementById('book-pop-title'); if (!t) return;
    var ol = t.parentNode.querySelector('ol'); if (!ol || ol.querySelector('.cf-note')) return;
    var li = document.createElement('li'); li.className = 'cf-note'; li.textContent = NOTE; ol.appendChild(li);
    var go = t.parentNode.querySelector('a[data-go]'); if (go) tagBooking(go);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="calendly.com"]');
    if (!a) return;
    tagBooking(a);
    setTimeout(noteInPop, 0);
  }, true);
  function start() {
    var q = new URLSearchParams(location.search);
    var force = q.get('cf') === '1';
    if (!live && q.get('cf-g')) pick.g = q.get('cf-g');
    if (!live && q.get('cf-step')) at = Math.min(STEPS.length - 1, Math.max(0, (+q.get('cf-step') || 1) - 1));
    bar(); sides();
    if (document.body.getAttribute('data-page') !== 'home' && !force) return;
    var bot = /bot|crawl|spider|slurp|lighthouse|facebookexternalhit/i.test(navigator.userAgent);
    var fromSearch = /\/\/(www\.)?(google|bing|duckduckgo|yahoo|yandex)\./i.test(document.referrer || '');
    if (force || (!get('aya-start') && !bot && !fromSearch)) open(false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
