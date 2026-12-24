(function () {
  function fmt(n, ar) {
    var r = Math.round(n * 10) / 10;
    return r.toLocaleString('en-US', { maximumFractionDigits: 1 }) + (ar ? ' للساعة' : ' an hour');
  }
  function init() {
    var form = document.querySelector('[data-hour]');
    if (!form) return;
    var out = document.querySelector('[data-hour-result]');
    var ar = (document.documentElement.lang || '').indexOf('ar') === 0;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var price = parseFloat(form.price.value), planned = parseFloat(form.planned.value), real = parseFloat(form.real.value);
      if (!(price > 0) || !(real > 0)) {
        (!(price > 0) ? form.price : form.real).focus();
        return;
      }
      var hasPlan = planned > 0;
      out.querySelector('[data-slot="real"]').textContent = fmt(price / real, ar);
      out.querySelector('[data-hour-planned-line]').hidden = !hasPlan;
      out.querySelector('[data-hour-gap-line]').hidden = !(hasPlan && real > planned);
      if (hasPlan) {
        out.querySelector('[data-slot="planned"]').textContent = fmt(price / planned, ar);
        out.querySelector('[data-slot="pct"]').textContent = Math.round(planned / real * 100) + '%';
      }
      out.hidden = false;
      out.focus();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
