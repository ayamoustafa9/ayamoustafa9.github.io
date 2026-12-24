(function () {
  'use strict';
  var lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  var me = document.currentScript;
  var ROOT = me ? new URL('..', me.src).href : '/';
  var CAL = 'https://calendly.com/ayamoustafa9/clarity-call-with-aya-moustafa';
  var IG = 'https://ig.me/m/aya.moustafa9';
  var WA = 'https://wa.me/201055899872';
  var KEY = 'aya-g';
  (function () {
    var q = /[?&]g=([mf])(?:&|$)/.exec(location.search); if (!q || lang !== 'ar') return;
    try { localStorage.setItem(KEY, q[1]); } catch (e) {}
    try { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]g=[mf](?=&|$)/, '').replace(/^&/, '?') + location.hash); } catch (e) {}
  })();
  function demoUrl(path, v) { return ROOT + path + (lang === 'ar' ? (v === 'f' ? '?g=f' : '') : '?lang=en'); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function gender() { try { return localStorage.getItem(KEY) === 'f' ? 'f' : 'm'; } catch (e) { return 'm'; } }
  function g(text) {
    return esc(text).replace(/\{([^{}|]*)\|([^{}]*)\}/g, function (_, m, f) {
      return '<span class="g" data-m="' + m + '" data-f="' + f + '">' + m + '</span>';
    });
  }
  function gl(m, f, rest) { return '<span>' + g('{' + m + '|' + f + '}') + (rest || '') + '</span>'; }
  var BOOK_M = 'احجز مكالمة مجانية', BOOK_F = 'احجزي مكالمة مجانية';
  function applyGender(v) {
    document.querySelectorAll('.g').forEach(function (el) {
      var t = el.getAttribute(v === 'f' ? 'data-f' : 'data-m');
      if (t !== null) el.textContent = t;
    });
    if (lang !== 'ar') return;
    document.querySelectorAll('a[href*="calendly.com"]').forEach(function (a) {
      a.childNodes.forEach(function (n) {
        if (n.nodeType === 3 && (n.nodeValue.indexOf(BOOK_M) > -1 || n.nodeValue.indexOf(BOOK_F) > -1)) {
          n.nodeValue = v === 'f' ? n.nodeValue.replace(BOOK_M, BOOK_F) : n.nodeValue.replace(BOOK_F, BOOK_M);
        }
      });
    });
    document.querySelectorAll('a[href^="' + WA + '?text="]').forEach(function (a) {
      a.href = WA + '?text=' + encodeURIComponent(v === 'f' ? 'أهلًا آية، عايزة أحجز مكالمة مجانية.' : 'أهلًا آية، عايز أحجز مكالمة مجانية.');
    });
    document.querySelectorAll('a[data-demo]').forEach(function (a) { a.href = demoUrl(a.getAttribute('data-demo'), v); });
    document.querySelectorAll('.g-bar__btn').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === v)); });
  }
  function genderBar() {
    if (lang !== 'ar') return;
    var main = document.getElementById('main');
    if (!main || !document.querySelector('.g')) return;
    var bar = document.createElement('div');
    bar.className = 'g-bar';
    bar.innerHTML = '<span id="g-bar-label">الصيغة:</span>' +
      '<button type="button" class="g-bar__btn" data-v="m" aria-pressed="true" aria-describedby="g-bar-label">مذكر</button>' +
      '<button type="button" class="g-bar__btn" data-v="f" aria-pressed="false" aria-describedby="g-bar-label">مؤنث</button>';
    main.parentNode.insertBefore(bar, main);
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('.g-bar__btn'); if (!b) return;
      var v = b.getAttribute('data-v');
      try { localStorage.setItem(KEY, v); } catch (err) {}
      applyGender(v);
    });
  }
  function tzLine() {
    var zone = '', now = '';
    try {
      zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      now = new Date().toLocaleTimeString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
    } catch (e) {}
    if (!zone) return '';
    return lang === 'ar'
      ? '<span class="pop__tz">جهازك شايف إن الساعة دلوقتي ' + esc(now) + ' (<span dir="ltr">' + esc(zone) + '</span>).</span>'
      : '<span class="pop__tz">Your device says it is ' + esc(now) + ' now (' + esc(zone) + ').</span>';
  }
  var bookPop;
  function makeBookPop() {
    bookPop = document.createElement('dialog');
    bookPop.className = 'pop';
    bookPop.setAttribute('aria-labelledby', 'book-pop-title');
    var ar = lang === 'ar';
    bookPop.innerHTML = '<div class="pop__in">' +
      (ar ? '<h2 id="book-pop-title">قبل الحجز: كام حاجة مهمة</h2>' : '<h2 id="book-pop-title">Before you book: a few things</h2>') +
      '<ol>' +
      (ar
        ? '<li><strong>الـ link بتاع المكالمة بيوصل على الـ email.</strong> بعد الحجز، بيوصل email من Calendly فيه الميعاد والـ link بتاع Google Meet. مش ظاهر في الـ Inbox؟ غالبًا في الـ Spam أو الـ Promotions، والبحث بكلمة Calendly هيطلّعه.</li>' +
          '<li><strong>المواعيد بتظهر بتوقيت مكانك، مش بتوقيت مصر بالضرورة.</strong> قبل التأكيد، المنطقة الزمنية اللي تحت التقويم لازم تكون هي المكان اللي فيه وقت المكالمة.' + tzLine() + '</li>' +
          '<li>المكالمة مجانية، 45 دقيقة، online، بالعربي أو بالإنجليزي.</li>'
        : '<li><strong>Your call link comes by email.</strong> After you book, an email from Calendly arrives with the time and your Google Meet link. Not in your inbox? It is usually in Spam or Promotions; searching for «Calendly» finds it.</li>' +
          '<li><strong>The times are shown in YOUR time zone, not necessarily Egypt\'s.</strong> Before you confirm, check that the time zone under the calendar is where you will be for the call.' + tzLine() + '</li>' +
          '<li>The call is free, 45 minutes, online, in Arabic or English.</li>') +
      '</ol>' +
      '<div class="pop__row">' +
        '<a class="btn" data-go href="' + CAL + '" target="_blank" rel="noopener">' + (ar ? 'تمام، يلا نختار ميعاد' : 'Got it, choose a time') + '<span class="visually-hidden">' + (ar ? ' (بيفتح في صفحة جديدة)' : ' (opens in a new tab)') + '</span></a>' +
        '<a class="text-link" href="' + ROOT + (ar ? 'ar/' : '') + 'booking/">' + (ar ? 'الحجز بيمشي إزاي؟' : 'How booking works') + '</a>' +
        '<button type="button" class="pop__close" data-close>' + (ar ? 'اقفل' : 'Close') + '</button>' +
      '</div></div>';
    document.body.appendChild(bookPop);
    bookPop.addEventListener('click', function (e) {
      if (e.target === bookPop || e.target.closest('[data-close]')) bookPop.close();
      if (e.target.closest('[data-go]')) setTimeout(function () { bookPop.close(); }, 50);
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="calendly.com"]');
    if (!a || a.hasAttribute('data-go')) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (typeof HTMLDialogElement === 'undefined') return;
    e.preventDefault();
    if (!bookPop) makeBookPop();
    var tz = bookPop.querySelector('.pop__tz'); if (tz) tz.outerHTML = tzLine();
    var openMenu = document.querySelector('.menu-toggle[aria-expanded="true"]'); if (openMenu) openMenu.click();
    bookPop.showModal();
  }, true);
  var WAITLIST_ENDPOINT = 'https://script.google.com/macros/s/AKfycby2TXdpT-wGOn_B5HcXiCEnccmR2r6nEsA42uI7V9UbUV_tx2XXOg5Z7DvR6dTdVDB9/exec';
  var wlPop, wlSending = false;
  function waitlistTools() {
    var S = window.AYA_SHELVES || { clients: [], custom: [] };
    return (window.AYA_TOOLS || []).filter(function (t) { return S.clients.indexOf(t.id) < 0 && S.custom.indexOf(t.id) < 0; });
  }
  function cleanPhone(v) {
    var s = String(v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
      .replace(/\(\s*0\s*\)/, '').replace(/[\s().\/\-\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '');
    if (/^00/.test(s)) s = '+' + s.slice(2);
    var eg = /^(?:\+?20)?0?(1[0125]\d{8})$/.exec(s);
    if (eg) return '+20' + eg[1];
    if (/^\+20/.test(s)) return '';
    s = s.replace(/^\+(44|49|33|31|32|34|41|43|46|61|64|90|91|92|212|213|216|218|249|961|962|963|964|965|966|967|968|970|971|973|974)0+/, '+$1');
    return /^\+[1-9]\d{7,14}$/.test(s) ? s : '';
  }
  function waLink(tool) {
    return WA + '?text=' + encodeURIComponent(lang === 'ar'
      ? 'أهلًا آية، ممكن أنضم لقائمة الانتظار' + (tool ? ' بتاعة أداة «' + tool + '»' : ' بتاعة الأدوات') + '؟'
      : "Hi Aya, I'd like to join the waitlist" + (tool ? ' for the ' + tool : ' for your tools') + '.');
  }
  function openWaitlist(toolAr, toolEn) {
    if (!wlPop) {
      wlPop = document.createElement('dialog');
      wlPop.className = 'pop';
      wlPop.setAttribute('aria-labelledby', 'wl-pop-title');
      document.body.appendChild(wlPop);
      var downOut = false;
      wlPop.addEventListener('mousedown', function (e) { downOut = e.target === wlPop; });
      wlPop.addEventListener('click', function (e) { if ((e.target === wlPop && downOut) || e.target.closest('[data-close]')) wlPop.close(); });
      wlPop.addEventListener('close', function () { if (/^#waitlist/.test(location.hash)) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} } });
      wlPop.addEventListener('submit', sendWaitlist);
    }
    if (wlSending) { wlPop.showModal(); return; }
    var ar = lang === 'ar', f = gender() === 'f';
    var tool = ar ? toolAr : toolEn;
    var nt = '<span class="visually-hidden">' + (ar ? ' (بيفتح في صفحة جديدة)' : ' (opens in a new tab)') + '</span>';
    var close = '<button type="button" class="pop__close" data-close>' + (ar ? 'اقفل' : 'Close') + '</button>';
    var head = '<h2 id="wl-pop-title">' + (ar ? 'قائمة الانتظار' : 'Waitlist') + (tool ? ': ' + esc(tool) : '') + '</h2>' +
      (ar ? '<p>الأدوات المدفوعة بتنزل في يناير. اللي في قائمة الانتظار بياخد <strong>خصم 30%</strong> قبل ما الأداة تنزل رسمي.</p>'
          : '<p>The paid tools launch in January. Everyone on the waitlist gets <strong>30% off</strong> before the official release.</p>');
    if (!WAITLIST_ENDPOINT) {
      wlPop.innerHTML = '<div class="pop__in">' + head +
        (ar ? '<p>' + (f ? 'ابعتيلي' : 'ابعتلي') + ' كلمة <strong>«الأداة»</strong> على Instagram، أو رسالة على WhatsApp، وهضيفك للقائمة.</p>'
            : '<p>Send me the word <strong>«tool»</strong> on Instagram, or a WhatsApp message, and I add you to the list.</p>') +
        '<div class="pop__row">' +
          '<a class="btn" href="' + IG + '" target="_blank" rel="noopener">Instagram' + nt + '</a>' +
          '<a class="btn btn--line" href="' + waLink(tool) + '" target="_blank" rel="noopener">WhatsApp' + nt + '</a>' + close +
        '</div></div>';
      wlPop.showModal(); return;
    }
    var opts = waitlistTools().map(function (t) {
      return '<option value="' + esc(t.id) + '"' + ((ar ? t.ar === toolAr : t.en === toolEn) ? ' selected' : '') + '>' + esc(ar ? t.ar : t.en) + '</option>';
    }).join('');
    wlPop.innerHTML = '<div class="pop__in">' + head +
      '<form class="wl" novalidate>' +
        '<div class="wl__field"><label for="wl-name">' + (ar ? 'الاسم' : 'Name') + '</label><input id="wl-name" name="name" type="text" maxlength="60" autocomplete="name" required></div>' +
        '<div class="wl__field"><label for="wl-phone">' + (ar ? 'رقم الـ WhatsApp' : 'WhatsApp number') + '</label><input id="wl-phone" name="phone" type="tel" inputmode="tel" maxlength="24" autocomplete="tel" dir="ltr" required aria-describedby="wl-hint">' +
          '<p class="wl__hint" id="wl-hint">' + (ar ? 'رقم مصري زي 01012345678. ولو برّه مصر، بكود البلد زي <bdi dir="ltr">+44</bdi>.' : 'With the country code, like <bdi dir="ltr">+44</bdi>. In Egypt, 01012345678 is fine.') + '</p></div>' +
        '<div class="wl__field"><label for="wl-tool">' + (ar ? 'الأداة' : 'Tool') + '</label><select id="wl-tool" name="tool"><option value="all">' + (ar ? 'كل الأدوات' : 'All the tools') + '</option>' + opts + '</select></div>' +
        '<div class="wl__trap" aria-hidden="true"><label>-<input name="wl_x7" type="text" tabindex="-1" autocomplete="off"></label></div>' +
        '<p class="wl__err" role="alert"></p>' +
        '<div class="pop__row"><button type="submit" class="btn">' + (ar ? (f ? 'ضيفيني للقائمة' : 'ضيفني للقائمة') : 'Add me to the list') + '</button>' + close + '</div>' +
        '<p class="wl__hint">' + (ar ? 'رقمك بيوصلني أنا، عشان أبلغك لما الأداة تنزل.' : 'Your number comes to me, so I can tell you when the tool is out.') + '</p>' +
      '</form></div>';
    wlPop.showModal();
    wlPop.querySelector('#wl-name').focus();
  }
  function sendWaitlist(e) {
    e.preventDefault();
    if (wlSending) return;
    var form = e.target, ar = lang === 'ar', f = gender() === 'f';
    var err = form.querySelector('.wl__err'), btn = form.querySelector('[type=submit]');
    var name = form.elements.name.value.replace(/\s+/g, ' ').replace(/^[\s=+\-@']+/, '').trim(), phone = cleanPhone(form.elements.phone.value), sel = form.elements.tool;
    var tool = sel.value === 'all' ? '' : sel.options[sel.selectedIndex].text;
    function bad(field, text) { err.textContent = text; field.setAttribute('aria-invalid', 'true'); field.focus(); }
    form.elements.name.removeAttribute('aria-invalid'); form.elements.phone.removeAttribute('aria-invalid'); err.textContent = '';
    if (name.length < 2) return bad(form.elements.name, ar ? (f ? 'اكتبي اسمك.' : 'اكتب اسمك.') : 'Please write your name.');
    if (!phone) return bad(form.elements.phone, ar ? 'الرقم دا مش كامل. رقم مصري 11 رقم، أو رقم بيبدأ بـ + وبعدها كود البلد.' : 'This number is not complete. Start with + and the country code, like +44.');
    var label = btn.textContent;
    wlSending = true; btn.disabled = true; btn.textContent = ar ? 'لحظة…' : 'One moment…';
    var stop = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (stop) stop.abort(); }, 20000);
    fetch(WAITLIST_ENDPOINT, { method: 'POST', signal: stop ? stop.signal : undefined, body: new URLSearchParams({
      name: name, phone: phone, tool: sel.value, lang: lang, voice: ar ? (f ? 'f' : 'm') : '', wl_x7: form.elements.wl_x7.value }) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (!r || r.ok !== true) throw new Error('refused');
        wlPop.querySelector('.pop__in').innerHTML = '<h2 id="wl-pop-title" tabindex="-1">' + (ar ? (f ? 'اتضفتِ للقائمة' : 'اتضفت للقائمة') : 'You are on the list') + '</h2>' +
          '<p>' + (ar ? 'شكرًا يا ' + esc(name) + '. أول ما ' + (tool ? '«' + esc(tool) + '»' : 'الأدوات') + ' تنزل، هبلغك على WhatsApp، وخصم 30% محفوظ ' + (f ? 'ليكِ' : 'ليك') + '.'
                       : 'Thank you, ' + esc(name) + '. When ' + (tool ? '«' + esc(tool) + '»' : 'the tools') + ' come' + (tool ? 's' : '') + ' out, I will tell you on WhatsApp, and your 30% off is kept for you.') + '</p>' +
          '<div class="pop__row"><button type="button" class="btn" data-close>' + (ar ? 'تمام' : 'Done') + '</button></div>';
        wlPop.querySelector('#wl-pop-title').focus();
        document.dispatchEvent(new CustomEvent('aya:joined'));
      })
      .catch(function (x) {
        var sure = x && x.message === 'refused';
        err.innerHTML = (ar ? (sure ? 'الاسم متسجّلش، المشكلة من عندي مش من عندك. ' : 'مش متأكدة إن الاسم وصلني. ') + (f ? 'جرّبي' : 'جرّب') + ' تاني، أو ' + (f ? 'ابعتيلي' : 'ابعتلي') + ' على '
                            : (sure ? 'Your name was not saved. The problem is on my side, not yours. ' : 'I am not sure your name reached me. ') + 'Try again, or message me on ') +
          '<a href="' + waLink(tool) + '" target="_blank" rel="noopener">WhatsApp</a>.';
        btn.disabled = false; btn.textContent = label;
        if (!wlPop.open) wlPop.showModal();
      })
      .then(function () { clearTimeout(timer); wlSending = false; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-waitlist]');
    if (!b) return;
    e.preventDefault();
    openWaitlist(b.getAttribute('data-tool-ar') || '', b.getAttribute('data-tool-en') || '');
  });
  function toolCards() {
    var lists = { open: document.getElementById('tool-grid-open'), clients: document.getElementById('tool-grid-clients'), custom: document.getElementById('tool-grid-custom') };
    if (!lists.open || !lists.clients || !lists.custom || !window.AYA_TOOLS) return;
    var S = window.AYA_SHELVES || { clients: [], custom: [] };
    function shelfOf(id) { return S.clients.indexOf(id) > -1 ? 'clients' : (S.custom.indexOf(id) > -1 ? 'custom' : 'open'); }
    var ar = lang === 'ar', f = gender() === 'f';
    var nt = ar ? ' (بيفتح في صفحة جديدة)' : ' (opens in a new tab)';
    var sorted = window.AYA_TOOLS.slice().sort(function (a, b) { return (b.demo ? 1 : 0) - (a.demo ? 1 : 0); });
    sorted.forEach(function (t) {
      var demo = !!t.demo, shelf = shelfOf(t.id);
      var price = (t.from ? (ar ? 'من ' : 'from ') : '') + t.usd + ' USD';
      var priceLine = shelf === 'clients'
        ? (ar ? 'لعملائي بس، متفصّلة على شغلك' : 'For my clients only, adapted to your work')
        : esc(price) + (ar ? ' <small>· جوه مصر بالجنيه بسعر اليوم (InstaPay)</small>' : ' <small>· in Egypt: EGP at the day\'s rate (InstaPay)</small>');
      var waAsk = WA + '?text=' + encodeURIComponent(ar ? 'أهلًا آية، عايز' + (f ? 'ة' : '') + ' أعرف أكتر عن أداة «' + t.ar + '» على مقاسي.' : "Hi Aya, I'd like to know more about a custom " + t.en + '.');
      var second = shelf === 'clients'
        ? '<a class="btn btn--small btn--line" href="' + CAL + '" target="_blank" rel="noopener">' + (ar ? gl('ابقى', 'ابقي', ' من عملائي') : 'Become a client') + '<span class="visually-hidden">' + nt + '</span></a>'
        : shelf === 'custom'
          ? '<a class="btn btn--small btn--line" href="' + waAsk + '" target="_blank" rel="noopener">' + (ar ? gl('اسأل', 'اسألي', ' عن السعر') : 'Ask for a quote') + '<span class="visually-hidden">' + nt + '</span></a>'
          : '<button type="button" class="btn btn--small btn--line" data-waitlist data-tool-ar="' + esc(t.ar) + '" data-tool-en="' + esc(t.en) + '">' + (ar ? 'قائمة الانتظار' : 'Join the waitlist') + '</button>';
      var li = document.createElement('li');
      li.className = 'tool-card' + (demo ? ' tool-card--demo' : '');
      li.innerHTML =
        '<div class="tool-card__top">' +
          '<span class="tool-card__level">' + esc(t.level) + '</span>' +
          (demo ? '' : '<span class="tool-card__badge tool-card__badge--soon">' + (ar ? 'قريب' : 'Soon') + '</span>') +
        '</div>' +
        '<h3>' + (ar ? esc(t.ar) + '<span class="tool-card__en">' + esc(t.en) + '</span>' : esc(t.en)) + '</h3>' +
        '<p>' + (ar ? g(t.tAr) : esc(t.tEn)) + '</p>' +
        '<p class="tool-card__price">' + priceLine + '</p>' +
        '<div class="tool-card__actions">' +
          (demo ? '<a class="btn btn--small" data-demo="' + esc(t.demo) + '" href="' + esc(demoUrl(t.demo, f ? 'f' : 'm')) + '" target="_blank" rel="noopener">' + (ar ? gl('جرّب', 'جرّبي') : 'Try it') + '<span class="visually-hidden">' + nt + '</span></a>' : '') +
          second +
        '</div>';
      var soon = document.getElementById('tool-grid-open-soon');
      (shelf === 'open' && !demo && soon ? soon : lists[shelf]).appendChild(li);
    });
  }
  function previewFlag() {
    if (location.hostname === 'ayamoustafa9.github.io') return;
    var f = document.createElement('div'); f.className = 'preview-flag'; f.setAttribute('aria-hidden', 'true');
    f.textContent = 'PREVIEW · not live'; document.body.appendChild(f);
  }
  var WKEY = 'aya-w';
  function applyWhere(w) {
    var h = document.documentElement;
    h.classList.remove('where-eg', 'where-abroad'); h.classList.add('where-' + w);
    document.querySelectorAll('.w-bar__btn').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-w') === w)); });
  }
  function whereBar() {
    if (!document.querySelector('.w-bar')) return;
    var w = null; try { w = localStorage.getItem(WKEY); } catch (e) {}
    if (w !== 'eg' && w !== 'abroad') w = lang === 'ar' ? 'eg' : 'abroad';
    applyWhere(w);
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.w-bar__btn'); if (!b) return;
      var v = b.getAttribute('data-w');
      try { localStorage.setItem(WKEY, v); } catch (err) {}
      applyWhere(v);
    });
  }
  function start() {
    whereBar();
    toolCards();
    genderBar();
    applyGender(gender());
    previewFlag();
    var m = /^#waitlist(?:-([\w-]+))?$/.exec(location.hash);
    if (m && window.AYA_TOOLS) {
      var t = null;
      waitlistTools().forEach(function (x) { if (x.id === m[1]) t = x; });
      if (m[1] && !t) return;
      openWaitlist(t ? t.ar : '', t ? t.en : '');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.addEventListener('load', function () { applyGender(gender()); });
})();
