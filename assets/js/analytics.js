/* Cookies Encode: consent banner, Microsoft Clarity loader and GA4 key events */
(function () {
  var KEY = 'ce_consent', CLARITY = 'zsxftg8h1w';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function gt() { if (window.gtag) window.gtag.apply(null, arguments); }

  /* Public helper other scripts call: ceTrack('generate_lead', {...}) */
  window.ceTrack = function (name, params) {
    params = params || {};
    params.page_path = location.pathname;
    gt('event', name, params);
  };

  function loadClarity() {
    if (window.clarity) return;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY);
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
  }

  function grant() {
    set('granted');
    gt('consent', 'update', { analytics_storage: 'granted' });
    loadClarity();
  }
  function deny() {
    set('denied');
    gt('consent', 'update', { analytics_storage: 'denied' });
  }

  /* Banner */
  var state = get();
  if (state === 'granted') loadClarity();
  if (!state) {
    var b = document.createElement('div');
    b.className = 'cc';
    b.setAttribute('role', 'region');
    b.setAttribute('aria-label', 'Cookie preferences');
    b.innerHTML =
      '<p>We use cookies to see which pages help visitors and to improve the site. No ads, no selling data. ' +
      '<a href="' + ((document.querySelector('.nav__logo') || {}).href || '/').replace(/\/?$/, '/') + 'privacy-policy/">Privacy policy</a></p>' +
      '<div class="cc__btns"><button type="button" class="btn btn--ghost cc__no">Decline</button>' +
      '<button type="button" class="btn btn--gold cc__yes">Accept</button></div>';
    document.body.appendChild(b); document.documentElement.classList.add('cc-open');
    requestAnimationFrame(function () { b.classList.add('is-in'); });
    function close() { document.documentElement.classList.remove('cc-open'); b.classList.remove('is-in'); setTimeout(function () { b.remove(); }, 400); }
    b.querySelector('.cc__yes').onclick = function () { grant(); close(); };
    b.querySelector('.cc__no').onclick = function () { deny(); close(); };
  }

  /* Key events */
  function where(el) {
    var s = el.closest('section, header, footer, nav, aside');
    if (!s) return 'page';
    return s.id || (s.getAttribute('aria-labelledby')) || s.tagName.toLowerCase() + (s.className ? '.' + String(s.className).split(' ')[0] : '');
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a, button');
    if (!a || a.closest('.cc')) return;
    var href = a.getAttribute('href') || '';
    var text = (a.innerText || a.getAttribute('aria-label') || '').trim().slice(0, 60);
    if (/zcal\.co/.test(href) || href === '#schedule') {
      window.ceTrack('book_call_click', { link_text: text, cta_location: where(a), link_url: href });
    } else if (/^mailto:/.test(href)) {
      window.ceTrack('email_click', { link_text: href.replace('mailto:', ''), cta_location: where(a) });
    } else if (/^tel:/.test(href)) {
      window.ceTrack('phone_click', { link_text: href.replace('tel:', ''), cta_location: where(a) });
    } else if (a.classList.contains('cb__launch')) {
      window.ceTrack('chat_open', { cta_location: 'chat_widget' });
    } else if (a.classList.contains('btn')) {
      window.ceTrack('cta_click', { link_text: text, cta_location: where(a), link_url: href });
    }
  }, true);

  /* Booking completed inside the embedded zcal calendar (if zcal reports it) */
  window.addEventListener('message', function (e) {
    if (!/zcal\.co$/.test((e.origin || '').replace(/^https?:\/\//, ''))) return;
    var d = e.data; var s = typeof d === 'string' ? d : JSON.stringify(d || '');
    if (/book|schedul|confirm/i.test(s)) window.ceTrack('booking_complete', { booking_tool: 'zcal' });
  });

  /* Plan request lands on /thank-you/?plan=... */
  if (/\/thank-you\/?$/.test(location.pathname) && /[?&]plan=/.test(location.search)) {
    window.ceTrack('plan_request', {});
  }
})();
