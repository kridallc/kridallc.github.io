/* Swarm Dodge pages — store-button tracking (1 Dec 2026, for Reach › Results › Website).
 * Sends sd_store_click (store: app_store | google_play, place: page path) when a visitor taps an
 * App Store or Google Play link. Named sd_ so CommandHQ's store_click count stays its own.
 * Our own visits: a browser opened once with ?internal=on on any kridallc.com page is tagged
 * traffic_type=internal in the page's gtag config (see the inline snippet), and GA filters it out.
 */
(function () {
  try {
    var m = /[?&]internal=(on|off)\b/.exec(location.search);
    if (m) { if (m[1] === 'on') localStorage.setItem('krida-internal', '1'); else localStorage.removeItem('krida-internal'); }
  } catch (e) {}
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
    var h = a.getAttribute('href') || '';
    var store = /apps\.apple\.com/.test(h) ? 'app_store' : /play\.google\.com/.test(h) ? 'google_play' : null;
    if (!store) return;
    try { window.gtag('event', 'sd_store_click', { store: store, place: location.pathname, transport_type: 'beacon' }); } catch (err) {}
  }, true);
})();
