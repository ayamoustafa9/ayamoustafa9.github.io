(function () {
  var f = document.querySelector('form[data-talk]');
  if (!f) return;
  var ar = f.getAttribute('data-lang') === 'ar';
  var L = ar ? ['الشركة أو الفريق', 'مين هيحضر', 'اللي بيحصل دلوقتي', 'الشكل والميعاد']
             : ['Company / team', 'Who attends', 'What is happening now', 'Format and timing'];
  var N = ['company', 'who', 'now', 'when'];
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var lines = [ar ? 'Talk / workshop للشركات' : 'Company talk / workshop'];
    N.forEach(function (n, i) {
      var v = (f.elements[n].value || '').trim();
      if (v) lines.push(L[i] + ': ' + v);
    });
    var u = new URL(f.getAttribute('data-cal'));
    u.searchParams.set('a5', lines.join('\n').slice(0, 1500));
    u.searchParams.set('utm_source', 'site');
    u.searchParams.set('utm_medium', (ar ? 'ar' : 'en') + '-business');
    u.searchParams.set('utm_campaign', 'talk');
    window.open(u.toString(), '_blank', 'noopener');
  });
})();
